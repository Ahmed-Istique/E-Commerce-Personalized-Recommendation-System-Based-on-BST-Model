import json
import os
import pickle  # <-- ADD THIS IMPORT
from contextlib import asynccontextmanager
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from fastapi import Response
from app.predictor import predictor
from app.routes import recommend, explain

load_dotenv()

# ── Load model once when server starts ───────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    predictor.load()
    yield

# ── FastAPI app ───────────────────────────────────────────────
app = FastAPI(
    title       = "CRCT Recommendation API",
    description = "Cross-Regional Contextual Transformer — Graduation Project",
    version     = "1.0.0",
    lifespan    = lifespan
)


@app.get("/favicon.ico", include_in_schema=False)
async def favicon():
    return Response(status_code=204)

# ── CORS — allows React frontend to call this API ────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins     = ["http://localhost:5173", "https://*.vercel.app"],
    allow_credentials = True,
    allow_methods     = ["*"],
    allow_headers     = ["*"],
)

# ── Register routes ───────────────────────────────────────────
app.include_router(recommend.router, tags=["Recommendations"])
app.include_router(explain.router,   tags=["Explainability"])


# ── Health check ──────────────────────────────────────────────
@app.get("/health", tags=["System"])
def health():
    return {
        "status":       "ok" if predictor.loaded else "model not loaded",
        "model_loaded": predictor.loaded,
        "num_items":    predictor.num_items,
        "device":       str(predictor.device)
    }


# ── Metrics — serves your Kaggle results ─────────────────────
@app.get("/metrics", tags=["Analytics"])
def metrics():
    metrics_path = os.getenv("METRICS_PATH", "data/metrics.json")
    with open(metrics_path, "r") as f:
        return json.load(f)


# ── Training history endpoint ───────────────────────────
@app.get("/training-history", tags=["Analytics"])
def training_history():
    """Returns training loss history (epochs, train_loss, val_loss)."""
    history_path = os.getenv("TRAINING_HISTORY_PATH", "data/training_history.json")
    if not os.path.exists(history_path):
        return {"epochs": [], "train_loss": [], "val_loss": []}
    with open(history_path, "r") as f:
        return json.load(f)


# ── Get product list from item encoder ──────────────────
@app.get("/items", tags=["Products"])
def get_items(
    region: str = Query(None, description="Filter by region: 'china' or 'usa'"),
    limit: int = Query(100, description="Maximum number of items to return")
):
    """
    Returns a list of product names from the item encoder.
    If region='usa', returns only real product names (non‑numeric).
    If region='china', returns only numeric Taobao IDs.
    Otherwise returns all items.
    """
    encoder_path = os.getenv("ITEM_ENCODER_PATH", "artifacts/item_encoder.pkl")
    try:
        with open(encoder_path, "rb") as f:
            item_enc = pickle.load(f)
        all_items = list(item_enc.classes_)
        if region == "usa":
            filtered = [name for name in all_items 
                        if not name.replace(' ', '').replace('-', '').replace('_', '').isdigit()]
        elif region == "china":
            # Keep only numeric IDs (Taobao)
            filtered = [name for name in all_items 
                        if name.replace(' ', '').replace('-', '').replace('_', '').isdigit()]
        else:
            filtered = all_items

        return filtered[:limit]
    except Exception as e:
        return {"error": str(e)}


# ── Root ──────────────────────────────────────────────────────
@app.get("/", tags=["System"])
def root():
    return {
        "project": "CRCT Recommendation System",
        "docs":    "/docs",
        "health":  "/health",
        "endpoints": [
            "POST /recommend",
            "GET  /explain",
            "GET  /metrics",
            "GET  /training-history",
            "GET  /items",
            "GET  /health"
        ]
    }