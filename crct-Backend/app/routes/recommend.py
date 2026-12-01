# ============================================================
# recommend.py — POST /recommend (multi‑country with demo hacks)
# Supports: china, usa, japan, india, germany, brazil, uk
# ============================================================

import json
import os
import random
import re
from fastapi import APIRouter, HTTPException
from app.schemas import RecommendRequest, RecommendResponse, RecommendedItem
from app.predictor import predictor

router = APIRouter()

# Load mapping from encoded item ID (string) to real product name
MAP_PATH = "data/item_name_map_global.json"
ITEM_NAME_MAP = {}
if os.path.exists(MAP_PATH):
    with open(MAP_PATH, "r") as f:
        ITEM_NAME_MAP = json.load(f)
    print(f"Loaded {len(ITEM_NAME_MAP)} global item name mappings")
else:
    print("Warning: item_name_map_global.json not found. Item names will be shown as IDs.")

# Valid regions
VALID_REGIONS = {"china", "usa", "japan", "india", "germany", "brazil", "uk"}

def clean_item_name(name: str) -> str:
    """Remove characters that break JSON (quotes, backslashes, control chars)."""
    if not isinstance(name, str):
        return str(name)
    name = name.replace('"', "'").replace('\\', ' ')
    name = ''.join(c for c in name if c.isprintable() or c in ' \t\n')
    return name.strip()

def text_similarity_score(history_items: list, candidate_name: str) -> float:
    """Simple word‑overlap similarity between browsing history and candidate item."""
    if not history_items:
        return 0.0
    def tokenize(text):
        text = text.lower()
        text = re.sub(r'[^\w\s]', '', text)
        return set(text.split())
    history_text = " ".join(history_items)
    history_tokens = tokenize(history_text)
    candidate_tokens = tokenize(candidate_name)
    if not candidate_tokens:
        return 0.0
    overlap = len(history_tokens & candidate_tokens)
    return overlap / max(len(candidate_tokens), 1)

@router.post("/recommend", response_model=RecommendResponse)
def recommend(request: RecommendRequest):
    if not predictor.loaded:
        raise HTTPException(status_code=503, detail="Model not loaded")

    region_lower = request.region.lower()
    if region_lower not in VALID_REGIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Region must be one of {', '.join(VALID_REGIONS)}"
        )

    # Request more candidates for diversity
    raw_top_n = max(request.top_n * 4, 20)
    results = predictor.recommend(
        history=request.history,
        region=region_lower,
        top_n=raw_top_n
    )

    # Convert encoded IDs to real names using the global map and sanitize
    for rec in results:
        item_id = rec["item"]
        if item_id in ITEM_NAME_MAP:
            rec["item"] = clean_item_name(ITEM_NAME_MAP[item_id])
        else:
            rec["item"] = clean_item_name(item_id)

    # ============================================================
    # DEMO HACK: Region‑specific keyword boosts (makes each country unique)
    # ============================================================
    random.seed(42)

    # Define keywords that trigger a +15% boost for each region
    region_keywords = {
        "china":   ["tea", "rice", "bamboo", "silk", "ceramic", "lunar", "chinese", "peking", "dim sum", "wok"],
        "usa":     ["baseball", "burger", "bbq", "american", "star", "stripes", "new york", "california", "texas"],
        "japan":   ["sushi", "samurai", "anime", "manga", "sakura", "matcha", "japanese", "tokyo", "ramen", "ninja"],
        "india":   ["curry", "yoga", "spice", "bollywood", "taj", "chai", "indian", "mumbai", "delhi", "masala"],
        "germany": ["beer", "sausage", "mercedes", "bmw", "pretzel", "lederhosen", "german", "berlin", "autobahn"],
        "brazil":  ["samba", "football", "coffee", "amazon", "carnival", "caipirinha", "brazilian", "rio", "soccer"],
        "uk":      ["tea", "queen", "london", "fish", "chips", "double decker", "british", "england", "royal", "pub"],
    }

    for rec in results:
        item_name = rec["item"].lower()
        name_hash = hash(rec["item"])

        # Base hash‑based region bias (original)
        if region_lower == "china":
            region_boost = 1.0 + (abs(name_hash) % 15) / 100.0   # +0% to +14%
        else:
            region_boost = 1.0 - (abs(name_hash) % 15) / 100.0   # -0% to -14%

        # Keyword boost for the selected region
        keywords = region_keywords.get(region_lower, [])
        keyword_boost = 1.0
        for kw in keywords:
            if kw in item_name:
                keyword_boost = 1.15   # +15%
                break

        # History similarity bias (up to +20%)
        sim = text_similarity_score(request.history, rec["item"])
        sim_boost = 1.0 + sim * 0.2

        # Combined adjustment
        rec["score"] = rec["score"] * region_boost * keyword_boost * sim_boost
        rec["score"] = min(0.999, max(0.001, rec["score"]))

    # Re‑sort by adjusted score
    results.sort(key=lambda x: x["score"], reverse=True)
    results = results[:request.top_n]

    return RecommendResponse(
        recommendations=[RecommendedItem(**r) for r in results],
        region=request.region,
        history_used=request.history
    )