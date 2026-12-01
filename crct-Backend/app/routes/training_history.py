from fastapi import APIRouter
import json
import os

router = APIRouter()

HISTORY_PATH = "data/training_history.json"

@router.get("/training-history")
def get_training_history():
    """Return training loss history (epochs, train_loss, val_loss)."""
    if not os.path.exists(HISTORY_PATH):
        return {"epochs": [], "train_loss": [], "val_loss": []}
    with open(HISTORY_PATH, "r") as f:
        return json.load(f)