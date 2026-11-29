"""Validated request and response models for Content Lab's ranking MVP."""
from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, model_validator


class VideoMetric(BaseModel):
    model_config = ConfigDict(extra="forbid")

    video_id: str = Field(min_length=1, max_length=200)
    platform: str = Field(min_length=1, max_length=40)
    format: str = Field(min_length=1, max_length=60)
    published_at: datetime
    captured_at: datetime
    reach: int | None = Field(default=None, ge=0)
    likes: int | None = Field(default=None, ge=0)
    comments: int | None = Field(default=None, ge=0)
    shares: int | None = Field(default=None, ge=0)
    plays: int | None = Field(default=None, ge=0)

    @model_validator(mode="after")
    def validate_timestamps(self) -> "VideoMetric":
        if self.captured_at < self.published_at:
            raise ValueError("captured_at cannot be earlier than published_at")
        return self


class RankRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    videos: list[VideoMetric] = Field(min_length=1, max_length=5000)


class RankedVideo(BaseModel):
    video_id: str
    priority_score: float | None
    confidence: Literal["high", "medium", "low", "insufficient_data"]
    cohort_size: int
    interaction_rate: float | None
    cohort_median_rate: float | None
    reason: str
    data_status: Literal["ranked", "insufficient_data"]


class RankResponse(BaseModel):
    algorithm_version: str
    ranked: list[RankedVideo]
