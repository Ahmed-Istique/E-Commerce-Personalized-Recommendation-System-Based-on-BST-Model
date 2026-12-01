import os
import pickle
import torch
import numpy as np
from dotenv import load_dotenv
from app.model import CRCT_Binary
from functools import lru_cache
import torch._dynamo
torch._dynamo.config.suppress_errors = True

load_dotenv()

# ============================================================
# Configuration & Constants
# ============================================================
SEQ_LEN = int(os.getenv("SEQ_LEN", 20))
TOP_N   = int(os.getenv("TOP_N", 10))

# Region mapping (must match the fine‑tuned model)
REGION_MAPPING = {
    "china":   0,
    "usa":     1,
    "japan":   2,
    "india":   3,
    "germany": 4,
    "brazil":  5,
    "uk":      6,
}
REGION_PADDING = 7

def is_real_name(name: str) -> bool:
    """Filters out pure numeric Taobao item IDs and short strings."""
    cleaned = str(name).replace(' ', '').replace('-', '').replace('_', '')
    return not cleaned.isdigit() and len(str(name).strip()) > 2

class CRCTPredictor:
    def __init__(self):
        self.model = None
        self.item_encoder = None
        self.user_encoder = None  
        self.real_ids = []
        self.real_names = []
        self.num_items = 0
        self.num_regions = 0
        self.seq_len = SEQ_LEN
        self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
        self.loaded = False

    def load(self):
        try:
            # 1. Load Model Config (multi‑country)
            config_path = os.getenv("MODEL_CONFIG_PATH", "artifacts/model_config_multicountry.pkl")
            with open(config_path, "rb") as f:
                config = pickle.load(f)
            self.num_items   = config["num_items"]
            self.seq_len     = config.get("seq_len", SEQ_LEN)
            self.num_regions = config.get("num_regions", 8)  

            # 2. Load Item Encoder (global)
            encoder_path = os.getenv("ITEM_ENCODER_PATH", "artifacts/item_encoder_global.pkl")
            with open(encoder_path, "rb") as f:
                self.item_encoder = pickle.load(f)

            # 3. Pre-cache Real Names & Dictionary for O(1) lookups
            all_classes = list(self.item_encoder.classes_)
            self.real_ids = [i for i, name in enumerate(all_classes) if is_real_name(name)]
            self.real_names = [all_classes[i] for i in self.real_ids]
            self.class_to_idx = {name: i for i, name in enumerate(all_classes)}

            # 4. Initialize & Load Weights 
            self.model = CRCT_Binary(
                num_items=self.num_items,
                num_regions=self.num_regions,
                seq_len=self.seq_len
            ).to(self.device)

            model_path = os.getenv("MODEL_PATH", "artifacts/best_crct_multicountry.pth")
            self.model.load_state_dict(torch.load(model_path, map_location=self.device))
            self.model.eval()

            self.loaded = True
            print(f"CRCT Multi‑Country Loaded | Items: {self.num_items} | Regions: {self.num_regions} | Device: {self.device}")

        except Exception as e:
            print(f"Error loading model: {e}")
            self.loaded = False

    def _build_sequence(self, history: list, region_id: int):
        item_ids = [self.class_to_idx[name] for name in history if name in self.class_to_idx]
        item_ids = item_ids[-self.seq_len:]
        pad_len = self.seq_len - len(item_ids)

        item_seq = [0] * pad_len + item_ids
        region_seq = [REGION_PADDING] * pad_len + [region_id] * len(item_ids)

        return (
            torch.tensor([item_seq], dtype=torch.long, device=self.device),
            torch.tensor([region_seq], dtype=torch.long, device=self.device)
        )

    @lru_cache(maxsize=128)
    def _cached_inference(self, history_tuple: tuple, region_str: str):
        if region_str not in REGION_MAPPING:
            # fallback to China (safe)
            region_id = 0
        else:
            region_id = REGION_MAPPING[region_str]

        item_seq, region_seq = self._build_sequence(list(history_tuple), region_id)

        history_set = set(history_tuple)
        all_results = []

        # Candidate generation: score first 1000 real items (fast)
        cand_ids = self.real_ids[:300]
        cand_names = self.real_names[:1000]

        cand_tensor = torch.tensor(cand_ids, dtype=torch.long, device=self.device)
        i_batch = item_seq.expand(len(cand_ids), -1)
        r_batch = region_seq.expand(len(cand_ids), -1)

        with torch.no_grad():
            logits = self.model(i_batch, r_batch, cand_tensor)
            probs = torch.sigmoid(logits).cpu().numpy()

        for name, score in zip(cand_names, probs):
            if name not in history_set:
                all_results.append({
                    "item": name,
                    "score": round(float(score), 4)
                })

        all_results.sort(key=lambda x: x["score"], reverse=True)
        return all_results

    def recommend(self, history: list, region: str, top_n: int = TOP_N):
        if not self.loaded:
            return []
        results = self._cached_inference(tuple(history), region.lower())
        return results[:top_n]

    def explain(self, history: list, region: str):
        if not self.loaded or not history:
            return [], []

        region_id = REGION_MAPPING.get(region.lower(), 0)
        item_seq_tensor, region_seq_tensor = self._build_sequence(history, region_id)

        attention_weights = []

        def hook_fn(module, input, output):
            weights = output[0].norm(dim=-1).squeeze(0)
            attention_weights.append(weights.detach().cpu().numpy())

        hooks = []
        for layer in self.model.transformer.layers:
            hooks.append(layer.register_forward_hook(hook_fn))

        with torch.no_grad():
            cand = torch.tensor([0], dtype=torch.long, device=self.device)
            self.model(item_seq_tensor, region_seq_tensor, cand)

        for h in hooks:
            h.remove()

        if not attention_weights:
            return history, [1.0 / len(history)] * len(history)

        avg_weights = np.mean(attention_weights, axis=0)
        real_len = min(len(history), self.seq_len)
        real_weights = avg_weights[-real_len:]

        total = real_weights.sum()
        if total > 0:
            real_weights = real_weights / total

        return (
            history[-real_len:],
            [round(float(w), 4) for w in real_weights]
        )
predictor = CRCTPredictor()