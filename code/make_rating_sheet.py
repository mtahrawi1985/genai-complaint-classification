"""E5: builds blinded rating sheets for two human raters.
Samples 50 E2 replies and 50 A2 replies (seed 42), gives them random item IDs 1-100,
and writes one sheet per rater with the rows in a different order.
The key (item_id -> system) is written separately and must not be opened until rating is done.
Run in the notebook after E2 and A2 have finished."""
import os
import numpy as np, pandas as pd
from config import RESULTS, SPLIT_SEED

PRED = os.path.join(RESULTS, "predictions")
OUT = os.path.join(RESULTS, "human_eval")
os.makedirs(OUT, exist_ok=True)

e2 = pd.read_json(f"{PRED}/E2_seed42.jsonl", lines=True).sample(50, random_state=SPLIT_SEED).assign(system="E2")
a2 = pd.read_json(f"{PRED}/A2_seed42.jsonl", lines=True).sample(50, random_state=SPLIT_SEED).assign(system="A2")
items = pd.concat([e2, a2], ignore_index=True)

rng = np.random.default_rng(SPLIT_SEED)
items["item_id"] = rng.permutation(len(items)) + 1  # blind IDs 1..100

key = items[["item_id", "system"]].sort_values("item_id")
key.to_csv(os.path.join(OUT, "key_private.csv"), index=False)

sheet = items[["item_id", "complaint", "reply"]].sort_values("item_id")
for rater, seed in [("R1", 1), ("R2", 2)]:
    s = sheet.sample(frac=1, random_state=seed).reset_index(drop=True)
    for col in ["relevance", "accuracy", "helpfulness", "fluency"]:
        s[col] = ""
    s.to_csv(os.path.join(OUT, f"rating_sheet_{rater}.csv"), index=False)
print("wrote sheets and key to", OUT)
