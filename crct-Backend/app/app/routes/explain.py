# ============================================================
# explain.py — GET /explain (multi‑country)
# ============================================================

from fastapi import APIRouter, HTTPException
from app.schemas import ExplainResponse
from app.predictor import predictor

router = APIRouter()

VALID_REGIONS = {"china", "usa", "japan", "india", "germany", "brazil", "uk"}

@router.get("/explain", response_model=ExplainResponse)
def explain(history: str, region: str):
    """
    history: comma-separated item names e.g. "ItemA,ItemB,ItemC"
    region:  one of china, usa, japan, india, germany, brazil, uk
    """
    if not predictor.loaded:
        raise HTTPException(status_code=503, detail="Model not loaded")

    region_lower = region.lower()
    if region_lower not in VALID_REGIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Region must be one of {', '.join(VALID_REGIONS)}"
        )

    history_list = [item.strip() for item in history.split(",") if item.strip()]
    if not history_list:
        raise HTTPException(status_code=400, detail="History cannot be empty")

    item_names, scores = predictor.explain(
        history=history_list,
        region=region_lower
    )

    return ExplainResponse(
        item_names=item_names,
        scores=scores,
        region=region,
        history_used=history_list
    )