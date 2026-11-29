"""Pull real Instagram professional-account video Insights and rank them."""
from __future__ import annotations

import json
import os
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from app.meta_graph import DEFAULT_METRICS, MetaGraphClient, MetaGraphError
from app.models import RankRequest, VideoMetric
from app.ranking import rank_videos


def _as_int(value: Any) -> int | None:
    if value is None:
        return None
    try:
        number = int(float(value))
    except (TypeError, ValueError, OverflowError):
        return None
    return max(0, number)


def _parse_timestamp(value: str) -> datetime:
    normalized = value.replace("Z", "+00:00")
    parsed = datetime.fromisoformat(normalized)
    if parsed.tzinfo is None:
        raise ValueError("Meta media timestamp must include a timezone.")
    return parsed


def sync_instagram() -> tuple[Path, Path]:
    token = os.environ.get("META_ACCESS_TOKEN", "")
    instagram_user_id = os.environ.get("META_IG_USER_ID", "")
    graph_host = os.environ.get("META_GRAPH_HOST", "graph.facebook.com")
    api_version = os.environ.get("META_GRAPH_VERSION", "v27.0")
    max_media = int(os.environ.get("MAX_MEDIA", "100"))
    metrics = os.environ.get("META_IG_MEDIA_METRICS", DEFAULT_METRICS)

    client = MetaGraphClient(token, graph_host, api_version)
    media_items = client.list_instagram_videos(instagram_user_id, max_media=max_media)
    if not media_items:
        raise MetaGraphError(
            "No owned Instagram VIDEO media were returned. Check account type, ID, "
            "permissions, token, and account media visibility."
        )

    captured_at = datetime.now(timezone.utc)
    normalized_videos: list[VideoMetric] = []
    raw_rows: list[dict[str, Any]] = []

    for media in media_items:
        media_id = str(media["id"])
        insight_values = client.get_instagram_media_insights(media_id, metrics)
        published_at = _parse_timestamp(str(media["timestamp"]))
        normalized = {
            "video_id": media_id,
            "platform": "instagram",
            "format": "video",
            "published_at": published_at,
            "captured_at": captured_at,
            "reach": _as_int(insight_values.get("reach")),
            "likes": _as_int(insight_values.get("likes")),
            "comments": _as_int(insight_values.get("comments")),
            "shares": _as_int(insight_values.get("shares")),
            "plays": _as_int(insight_values.get("views")),
        }
        video = VideoMetric.model_validate(normalized)
        normalized_videos.append(video)
        raw_rows.append({
            **video.model_dump(mode="json"),
            "permalink": media.get("permalink"),
            "saved": _as_int(insight_values.get("saved")),
            "total_interactions": _as_int(insight_values.get("total_interactions")),
            "source_metrics": insight_values,
        })

    output_dir = Path(os.environ.get("META_OUTPUT_DIR", "output/meta-sync"))
    output_dir.mkdir(parents=True, exist_ok=True)
    metrics_path = output_dir / "instagram_metrics.json"
    ranking_path = output_dir / "instagram_ranking.json"

    metrics_document = {
        "source": "Meta Graph API / Instagram Insights",
        "api_version": api_version,
        "graph_host": graph_host,
        "instagram_user_id": instagram_user_id,
        "synced_at": captured_at.isoformat(),
        "video_count": len(raw_rows),
        "note": (
            "Official account Insights. Metric availability depends on media type, "
            "permissions, login flow and Meta processing delays."
        ),
        "videos": raw_rows,
    }
    ranking_document = rank_videos(RankRequest(videos=normalized_videos))
    metrics_path.write_text(
        json.dumps(metrics_document, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    ranking_path.write_text(
        ranking_document.model_dump_json(indent=2), encoding="utf-8"
    )
    print(
        f"Synced {len(raw_rows)} real Instagram video records from Meta Graph API. "
        f"Files: {metrics_path} and {ranking_path}"
    )
    return metrics_path, ranking_path


if __name__ == "__main__":
    try:
        sync_instagram()
    except (MetaGraphError, ValueError, KeyError) as exc:
        print(f"SYNC FAILED: {exc}", file=sys.stderr)
        raise SystemExit(1) from None
