from pydantic import BaseModel
from typing import List, Optional

# ── /recommend ──────────────────────────────────────────────

class RecommendRequest(BaseModel):
    history: List[str]          # product names the user browsed
    region: str                 # one of: china, usa, japan, india, germany, brazil, uk
    top_n: Optional[int] = 10   # number of recommendations to return


class RecommendedItem(BaseModel):
    item: str
    score: float


class RecommendResponse(BaseModel):
    recommendations: List[RecommendedItem]
    region: str
    history_used: List[str]


# ── /explain ────────────────────────────────────────────────

class ExplainResponse(BaseModel):
    item_names: List[str]       # items in the user's recent history (ordered)
    scores: List[float]         # attention‑based relevance scores for each item
    region: str
    history_used: List[str]