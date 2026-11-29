from app.meta_graph import extract_metric_values
from app.meta_sync import _as_int, _parse_timestamp


def test_extract_metric_values_preserves_zero_and_missing():
    result = extract_metric_values({
        "data": [
            {"name": "views", "values": [{"value": 0}]},
            {"name": "reach", "values": [{"value": 12}]},
            {"name": "likes", "values": []},
        ]
    })
    assert result == {"views": 0, "reach": 12}
    assert "likes" not in result


def test_extract_metric_values_supports_total_value():
    result = extract_metric_values({
        "data": [{"name": "total_views", "total_value": {"value": 44}}]
    })
    assert result["total_views"] == 44


def test_as_int_handles_absent_and_invalid_values():
    assert _as_int(None) is None
    assert _as_int("not-a-number") is None
    assert _as_int("9.8") == 9
    assert _as_int(-3) == 0


def test_parse_timestamp_requires_timezone():
    parsed = _parse_timestamp("2026-11-29T12:00:00+00:00")
    assert parsed.tzinfo is not None
