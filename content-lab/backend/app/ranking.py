"""Explainable, cohort-based ranking. No platform interaction is performed."""
from __future__ import annotations

from collections import defaultdict
from statistics import median

from app.models import RankRequest, RankResponse, RankedVideo

ALGORITHM_VERSION = "0.1.0"
MIN_COHORT_SIZE = 3


def _interaction_rate(video) -> float | None:
    # Do not turn missing metrics into zero. A valid denominator and at least
    # one interaction field are required to calculate a rate.
    if video.reach is None or video.reach <= 0:
        return None
    interaction_fields = (video.likes, video.comments, video.shares)
    if all(value is None for value in interaction_fields):
        return None
    interactions = sum(value or 0 for value in interaction_fields)
    return interactions / video.reach


def _cohort_key(video) -> tuple[str, str, str]:
    age_days = max(0, (video.captured_at - video.published_at).days)
    if age_days <= 2:
        age_bucket = "0-2d"
    elif age_days <= 7:
        age_bucket = "3-7d"
    elif age_days <= 30:
        age_bucket = "8-30d"
    else:
        age_bucket = "31d+"
    return video.platform.casefold(), video.format.casefold(), age_bucket


def rank_videos(request: RankRequest) -> RankResponse:
    """Rank videos with weak interaction rates against comparable peers.

    A score of 0 means at/above cohort median; 100 means no measured
    interactions while the cohort has a positive median. Scores are not
    probabilities and must not be interpreted as expected view counts.
    """
    rates = {v.video_id: _interaction_rate(v) for v in request.videos}
    cohorts: dict[tuple[str, str, str], list[float]] = defaultdict(list)
    for video in request.videos:
        rate = rates[video.video_id]
        if rate is not None:
            cohorts[_cohort_key(video)].append(rate)

    results: list[RankedVideo] = []
    for video in request.videos:
        rate = rates[video.video_id]
        cohort = cohorts[_cohort_key(video)]
        cohort_median = median(cohort) if cohort else None
        cohort_size = len(cohort)

        if rate is None:
            results.append(RankedVideo(
                video_id=video.video_id,
                priority_score=None,
                confidence="insufficient_data",
                cohort_size=cohort_size,
                interaction_rate=None,
                cohort_median_rate=cohort_median,
                reason="No se puede calcular la tasa: falta alcance válido o métricas de interacción.",
                data_status="insufficient_data",
            ))
            continue

        if cohort_size < MIN_COHORT_SIZE or cohort_median is None:
            results.append(RankedVideo(
                video_id=video.video_id,
                priority_score=None,
                confidence="low",
                cohort_size=cohort_size,
                interaction_rate=round(rate, 6),
                cohort_median_rate=round(cohort_median, 6) if cohort_median is not None else None,
                reason=f"Cohorte pequeña ({cohort_size}); se necesita un mínimo de {MIN_COHORT_SIZE} vídeos con datos comparables.",
                data_status="insufficient_data",
            ))
            continue

        if cohort_median <= 0:
            score = 0.0
        else:
            # Relative shortfall, capped to 100. Above-median content scores 0.
            score = max(0.0, min(100.0, (cohort_median - rate) / cohort_median * 100))

        if cohort_size >= 10:
            confidence = "high"
        elif cohort_size >= 5:
            confidence = "medium"
        else:
            confidence = "low"

        if score >= 50:
            reason = "Tasa de interacción muy por debajo de la mediana de su cohorte; revisar contenido y contexto."
        elif score > 0:
            reason = "Tasa de interacción por debajo de la mediana de su cohorte; conviene una revisión editorial."
        else:
            reason = "Tasa igual o superior a la mediana; no aparece una señal de bajo apoyo en esta comparación."

        results.append(RankedVideo(
            video_id=video.video_id,
            priority_score=round(score, 2),
            confidence=confidence,
            cohort_size=cohort_size,
            interaction_rate=round(rate, 6),
            cohort_median_rate=round(cohort_median, 6),
            reason=reason,
            data_status="ranked",
        ))

    results.sort(
        key=lambda item: (
            item.priority_score is None,
            -(item.priority_score or 0),
            item.video_id,
        )
    )
    return RankResponse(algorithm_version=ALGORITHM_VERSION, ranked=results)
