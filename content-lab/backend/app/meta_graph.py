"""Read-only Meta Graph API client for owned Instagram professional media."""
from __future__ import annotations

import json
import os
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

ALLOWED_GRAPH_HOSTS = {"graph.facebook.com", "graph.instagram.com"}
DEFAULT_METRICS = (
    "views,reach,likes,comments,shares,saved,total_interactions"
)


class MetaGraphError(RuntimeError):
    """A sanitized Meta API error; never contains access-token query strings."""


class MetaGraphClient:
    def __init__(
        self,
        access_token: str,
        graph_host: str = "graph.facebook.com",
        api_version: str = "v27.0",
        timeout_seconds: int = 30,
    ) -> None:
        if not access_token or not access_token.strip():
            raise ValueError("META_ACCESS_TOKEN is required.")
        if graph_host not in ALLOWED_GRAPH_HOSTS:
            raise ValueError(
                "META_GRAPH_HOST must be graph.facebook.com or graph.instagram.com."
            )
        if not api_version.startswith("v") or not api_version[1:].replace(".", "").isdigit():
            raise ValueError("META_GRAPH_VERSION must look like v27.0.")
        self._token = access_token.strip()
        self.host = graph_host
        self.version = api_version
        self.timeout = timeout_seconds

    def get(self, path: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        clean_path = path.strip("/")
        if not clean_path or ".." in clean_path.split("/"):
            raise ValueError("Invalid Graph API path.")
        query = dict(params or {})
        query["access_token"] = self._token
        url = f"https://{self.host}/{self.version}/{clean_path}?{urlencode(query)}"
        request = Request(
            url,
            headers={"Accept": "application/json", "User-Agent": "ContentLab/0.2"},
            method="GET",
        )
        try:
            with urlopen(request, timeout=self.timeout) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except HTTPError as exc:
            body = exc.read(8192).decode("utf-8", errors="replace")
            detail = _safe_error_message(body)
            raise MetaGraphError(f"Meta Graph API returned HTTP {exc.code}: {detail}") from None
        except URLError as exc:
            raise MetaGraphError(
                f"Could not reach Meta Graph API: {type(exc.reason).__name__}"
            ) from None
        except TimeoutError:
            raise MetaGraphError("Meta Graph API request timed out.") from None
        except (UnicodeDecodeError, json.JSONDecodeError):
            raise MetaGraphError("Meta Graph API returned a non-JSON response.") from None

        if not isinstance(payload, dict):
            raise MetaGraphError("Meta Graph API response was not a JSON object.")
        if payload.get("error"):
            error = payload["error"]
            message = str(error.get("message", "Unknown API error"))[:400]
            code = error.get("code")
            suffix = f" (code {code})" if code is not None else ""
            raise MetaGraphError(f"Meta Graph API error: {message}{suffix}")
        return payload

    def list_instagram_videos(
        self, instagram_user_id: str, max_media: int = 100
    ) -> list[dict[str, Any]]:
        if not instagram_user_id.strip():
            raise ValueError("META_IG_USER_ID is required.")
        if not 1 <= max_media <= 500:
            raise ValueError("MAX_MEDIA must be between 1 and 500.")

        fields = "id,media_type,timestamp,permalink"
        cursor: str | None = None
        seen_cursors: set[str] = set()
        videos: list[dict[str, Any]] = []

        while len(videos) < max_media:
            params: dict[str, Any] = {"fields": fields, "limit": min(100, max_media - len(videos))}
            if cursor:
                params["after"] = cursor
            page = self.get(f"{instagram_user_id}/media", params)
            items = page.get("data", [])
            if not isinstance(items, list):
                raise MetaGraphError("Unexpected media-list response from Meta.")
            for item in items:
                if isinstance(item, dict) and item.get("media_type") == "VIDEO":
                    videos.append(item)
                    if len(videos) >= max_media:
                        break
            next_cursor = (
                page.get("paging", {}).get("cursors", {}).get("after")
                if isinstance(page.get("paging"), dict)
                else None
            )
            if not next_cursor or next_cursor in seen_cursors:
                break
            seen_cursors.add(next_cursor)
            cursor = str(next_cursor)

        return videos

    def get_instagram_media_insights(
        self, media_id: str, metrics: str = DEFAULT_METRICS
    ) -> dict[str, int | float | str]:
        if not media_id.strip():
            raise ValueError("Instagram media ID cannot be empty.")
        response = self.get(
            f"{media_id}/insights",
            {"metric": metrics, "period": "lifetime"},
        )
        return extract_metric_values(response)


def extract_metric_values(response: dict[str, Any]) -> dict[str, int | float | str]:
    """Preserve absent metrics as absent; never convert missing data to zero."""
    result: dict[str, int | float | str] = {}
    for item in response.get("data", []):
        if not isinstance(item, dict) or not item.get("name"):
            continue
        name = str(item["name"])
        value: Any = None
        total_value = item.get("total_value")
        if isinstance(total_value, dict) and "value" in total_value:
            value = total_value["value"]
        values = item.get("values")
        if value is None and isinstance(values, list) and values:
            first = values[0]
            if isinstance(first, dict):
                value = first.get("value")
        if isinstance(value, (int, float, str)) and not isinstance(value, bool):
            result[name] = value
    return result


def _safe_error_message(body: str) -> str:
    try:
        payload = json.loads(body)
        error = payload.get("error", {}) if isinstance(payload, dict) else {}
        return str(error.get("message", "Request failed"))[:400]
    except (json.JSONDecodeError, AttributeError):
        return "Request failed (response details omitted)"
