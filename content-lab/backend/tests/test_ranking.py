from datetime import datetime, timedelta, timezone

from app.models import RankRequest, VideoMetric
from app.ranking import rank_videos


NOW = datetime(2026, 11, 29, 12, tzinfo=timezone.utc)


def make_video(video_id: str, likes: int | None, reach: int | None = 1000) -> VideoMetric:
    return VideoMetric(
        video_id=video_id,
        platform="instagram",
        format="reel",
        published_at=NOW - timedelta(days=1),
        captured_at=NOW,
        reach=reach,
        likes=likes,
        comments=0 if likes is not None else None,
        shares=0 if likes is not None else None,
    )


def test_low_rate_gets_higher_priority_than_median_peers():
    request = RankRequest(videos=[
        make_video("a", 1),
        make_video("b", 10),
        make_video("c", 20),
    ])
    response = rank_videos(request)
    by_id = {item.video_id: item for item in response.ranked}
    assert by_id["a"].priority_score == 90.0
    assert by_id["b"].priority_score == 0.0
    assert by_id["c"].priority_score == 0.0


def test_missing_metrics_are_not_treated_as_zero():
    request = RankRequest(videos=[
        make_video("a", None),
        make_video("b", 10),
        make_video("c", 20),
    ])
    response = rank_videos(request)
    by_id = {item.video_id: item for item in response.ranked}
    assert by_id["a"].data_status == "insufficient_data"
    assert by_id["a"].priority_score is None


def test_small_cohort_does_not_produce_false_precision():
    response = rank_videos(RankRequest(videos=[make_video("a", 1), make_video("b", 2)]))
    assert all(item.priority_score is None for item in response.ranked)
    assert all(item.confidence == "low" for item in response.ranked)
