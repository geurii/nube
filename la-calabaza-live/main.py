from __future__ import annotations

import asyncio
import logging
import re
import threading
import webbrowser
from collections import deque
from pathlib import Path
from time import time
from typing import Any

from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
WEB_DIR = BASE_DIR / "web"
MEDIA_DIR = BASE_DIR / "media"
MEDIA_DIR.mkdir(exist_ok=True)

app = Flask(__name__, static_folder=str(WEB_DIR), static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 160 * 1024 * 1024

logging.basicConfig(level=logging.INFO, format="[%(asctime)s] %(levelname)s: %(message)s")
log = logging.getLogger("calabaza")

_lock = threading.RLock()
_events: deque[dict[str, Any]] = deque(maxlen=350)
_next_event_id = 0
_status: dict[str, Any] = {
    "state": "disconnected",
    "username": "",
    "message": "Panel listo. Escribe tu usuario de TikTok para conectar.",
    "error": "",
    "room_id": None,
}
_client = None
_loop: asyncio.AbstractEventLoop | None = None
_listener_thread: threading.Thread | None = None


def emit(event_type: str, **data: Any) -> None:
    global _next_event_id
    with _lock:
        _next_event_id += 1
        item = {"id": _next_event_id, "type": event_type, "ts": time(), **data}
        _events.append(item)


def update_status(**changes: Any) -> None:
    with _lock:
        _status.update(changes)


def get_status() -> dict[str, Any]:
    with _lock:
        result = dict(_status)
        result["last_event_id"] = _next_event_id
        return result


def _listener_worker(username: str) -> None:
    global _client, _loop
    loop = asyncio.new_event_loop()
    asyncio.set_event_loop(loop)
    _loop = loop
    try:
        from TikTokLive import TikTokLiveClient
        from TikTokLive.events import ConnectEvent, CommentEvent, GiftEvent, LikeEvent

        client = TikTokLiveClient(unique_id=username)
        _client = client

        @client.on(ConnectEvent)
        async def on_connect(event: Any) -> None:
            room_id = getattr(event, "room_id", None)
            update_status(
                state="connected",
                message="Conectado al LIVE. Esperando regalos.",
                error="",
                room_id=room_id,
            )
            emit("system", message="Conexión establecida con el LIVE.")

        @client.on(GiftEvent)
        async def on_gift(event: Any) -> None:
            gift = getattr(event, "gift", None)
            if gift is None:
                return
            # TikTokLive 7.x: only process streakable gifts once, at the end.
            # Non-streakable gifts are processed immediately.
            if getattr(gift, "type", None) == 1 and getattr(event, "streaking", False):
                return
            try:
                quantity = max(1, int(getattr(event, "repeat_count", 1) or 1))
            except (TypeError, ValueError):
                quantity = 1
            user = getattr(event, "user", None)
            emit(
                "gift",
                user=getattr(user, "nickname", "Alguien"),
                gift_name=str(getattr(gift, "name", "Regalo")),
                quantity=quantity,
                diamonds=getattr(gift, "diamond_count", None),
            )

        @client.on(LikeEvent)
        async def on_like(event: Any) -> None:
            user = getattr(event, "user", None)
            emit(
                "like",
                user=getattr(user, "nickname", "Alguien"),
                count=getattr(event, "count", 1),
                total=getattr(event, "total", None),
            )

        @client.on(CommentEvent)
        async def on_comment(event: Any) -> None:
            user = getattr(event, "user", None)
            emit(
                "comment",
                user=getattr(user, "nickname", "Alguien"),
                comment=str(getattr(event, "comment", ""))[:180],
            )

        async def run_client() -> None:
            task = await client.start()
            if task is not None:
                await task

        update_status(state="connecting", message="Intentando encontrar el LIVE público...", error="")
        loop.run_until_complete(run_client())
        update_status(state="disconnected", message="La conexión terminó.", room_id=None)
        emit("system", message="La conexión con TikTok terminó.")
    except asyncio.CancelledError:
        update_status(state="disconnected", message="Conexión cerrada.", error="", room_id=None)
        emit("system", message="Conexión cerrada.")
    except Exception as exc:
        message = f"{type(exc).__name__}: {exc}"
        log.exception("TikTok listener failed")
        update_status(state="error", message="No se pudo conectar. Revisa que la cuenta esté LIVE y vuelve a intentar.", error=message, room_id=None)
        emit("error", message=message[:240])
    finally:
        try:
            pending = asyncio.all_tasks(loop)
            for task in pending:
                task.cancel()
            if pending:
                loop.run_until_complete(asyncio.gather(*pending, return_exceptions=True))
            loop.close()
        except Exception:
            pass
        _client = None
        _loop = None


def start_listener(username: str) -> tuple[bool, str]:
    global _listener_thread
    clean = username.strip().lstrip("@")
    if not re.fullmatch(r"[A-Za-z0-9._]{2,24}", clean):
        return False, "Escribe solo el usuario público de TikTok, sin enlace."
    with _lock:
        if _listener_thread and _listener_thread.is_alive():
            return False, "Ya hay una conexión iniciada. Desconéctala antes de cambiar de usuario."
        _status.update(state="connecting", username=clean, message="Preparando conexión...", error="", room_id=None)
    _listener_thread = threading.Thread(target=_listener_worker, args=(clean,), daemon=True, name="TikTokListener")
    _listener_thread.start()
    return True, "Conexión solicitada."


@app.get("/")
def home():
    return send_from_directory(WEB_DIR, "index.html")


@app.get("/api/status")
def api_status():
    return jsonify(get_status())


@app.post("/api/connect")
def api_connect():
    body = request.get_json(silent=True) or {}
    ok, message = start_listener(str(body.get("username", "")))
    return jsonify({"ok": ok, "message": message}), (202 if ok else 400)


@app.post("/api/disconnect")
def api_disconnect():
    global _client, _loop
    client, loop = _client, _loop
    if client is None or loop is None:
        update_status(state="disconnected", message="No hay conexión activa.")
        return jsonify({"ok": True, "message": "Ya estaba desconectado."})
    update_status(state="stopping", message="Cerrando conexión...")
    try:
        future = asyncio.run_coroutine_threadsafe(client.disconnect(), loop)
        future.result(timeout=8)
        return jsonify({"ok": True, "message": "Desconectado."})
    except Exception as exc:
        log.warning("Disconnect request: %s", exc)
        return jsonify({"ok": False, "message": "La desconexión puede tardar; revisa el estado."}), 202


@app.get("/api/events")
def api_events():
    try:
        since = max(0, int(request.args.get("since", "0")))
    except ValueError:
        since = 0
    with _lock:
        items = [item for item in _events if item["id"] > since]
    return jsonify({"events": items, "last_event_id": get_status()["last_event_id"]})


@app.get("/api/clips")
def api_clips():
    result: dict[str, Any] = {}
    for slot in (1, 2, 3):
        files = list(MEDIA_DIR.glob(f"coreo{slot}.*"))
        valid = next((p for p in files if p.suffix.lower() in {".mp4", ".webm", ".mov"}), None)
        result[str(slot)] = {
            "available": bool(valid),
            "url": f"/media/{valid.name}" if valid else "",
            "name": valid.name if valid else "",
        }
    return jsonify(result)


@app.post("/api/upload/<int:slot>")
def api_upload(slot: int):
    if slot not in (1, 2, 3):
        return jsonify({"ok": False, "message": "Espacio de vídeo inválido."}), 400
    file = request.files.get("video")
    if not file or not file.filename:
        return jsonify({"ok": False, "message": "Selecciona un vídeo."}), 400
    ext = Path(file.filename).suffix.lower()
    if ext not in {".mp4", ".webm", ".mov"}:
        return jsonify({"ok": False, "message": "Usa un vídeo MP4, WebM o MOV."}), 400
    for old in MEDIA_DIR.glob(f"coreo{slot}.*"):
        try:
            old.unlink()
        except OSError:
            pass
    target = MEDIA_DIR / f"coreo{slot}{ext}"
    file.save(target)
    return jsonify({"ok": True, "name": target.name, "message": f"Coreografía {slot} guardada."})


@app.get("/media/<path:filename>")
def media_file(filename: str):
    return send_from_directory(MEDIA_DIR, filename, as_attachment=False)


@app.get("/health")
def health():
    return jsonify({"ok": True, "service": "La Calabaza LIVE", "version": "0.2"})


def main() -> None:
    url = "http://127.0.0.1:8765"
    threading.Timer(1.2, lambda: webbrowser.open(url)).start()
    print("\nLA CALABAZA LIVE 0.2")
    print("Panel local:", url)
    print("Este panel solo escucha en tu propia laptop (127.0.0.1).")
    print("No necesita contrasena ni cookies de TikTok.\n")
    app.run(host="127.0.0.1", port=8765, debug=False, threaded=True, use_reloader=False)


if __name__ == "__main__":
    main()
