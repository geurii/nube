"""HTTP API for the Content Lab ranking MVP."""
from fastapi import FastAPI

from app.models import RankRequest, RankResponse
from app.ranking import rank_videos

app = FastAPI(
    title="Content Lab API",
    version="0.1.0",
    description="Read-only analytics helpers. This service never plays or interacts with public posts.",
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "content-lab-api"}


@app.post("/v1/rank", response_model=RankResponse)
def create_ranking(payload: RankRequest) -> RankResponse:
    return rank_videos(payload)
