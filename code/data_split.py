"""Load Bitext, make the stratified 70/10/20 split (seed 42), check train/test leakage
at cosine >= 0.95, and build the evaluation test set from leakage-free test items only.

Deviation from the proposal (see DECISIONS.md): 88% of test items have a near-duplicate
in train, so the 1,000-item sample is replaced by all leakage-free test items."""
import json, os, sys
import numpy as np
from datasets import load_dataset
from sklearn.model_selection import train_test_split
from config import *

OUT = os.path.join(RESULTS, "splits")


def main():
    ds = load_dataset(DATASET_ID, split="train").to_pandas()
    ds = ds.rename(columns={"instruction": "text"})
    ds["label"] = ds["category"]
    found = ds["label"].value_counts().to_dict()
    print("categories in dataset:", found)
    if set(found) != set(CATEGORIES):
        raise SystemExit(f"Category mismatch. Dataset has {sorted(found)}; config.CATEGORIES is {CATEGORIES}. Fix config.py.")

    train, rest = train_test_split(ds, test_size=0.30, stratify=ds["label"], random_state=SPLIT_SEED)
    dev, test = train_test_split(rest, test_size=2 / 3, stratify=rest["label"], random_state=SPLIT_SEED)

    # Leakage check against training split (exact duplicates, then embedding similarity).
    train_set = set(train["text"].str.lower().str.strip())
    dup = int(test["text"].str.lower().str.strip().isin(train_set).sum())
    print("exact duplicate test-vs-train:", dup)
    from sentence_transformers import SentenceTransformer
    m = SentenceTransformer(EMBED_ID)
    tr = m.encode(train["text"].tolist(), normalize_embeddings=True, batch_size=256)
    te = m.encode(test["text"].tolist(), normalize_embeddings=True, batch_size=256)
    maxsim = np.max(te @ tr.T, axis=1)
    leaky = maxsim >= LEAKAGE_COS
    print(f"test items with cosine >= {LEAKAGE_COS} to train:", int(leaky.sum()), "of", len(test))

    clean = test[~leaky].reset_index(drop=True)
    print("leakage-free test items:", len(clean))
    print("per category in clean test:", clean["label"].value_counts().to_dict())

    os.makedirs(OUT, exist_ok=True)
    train.to_csv(os.path.join(OUT, "train.csv"), index=False)
    dev.to_csv(os.path.join(OUT, "dev.csv"), index=False)
    test.to_csv(os.path.join(OUT, "test_all.csv"), index=False)
    clean.to_csv(os.path.join(OUT, "test_sample.csv"), index=False)  # evaluation set
    json.dump({"n_train": len(train), "n_dev": len(dev), "n_test_all": len(test),
               "exact_duplicates": dup, "near_duplicates_cos_ge_0.95": int(leaky.sum()),
               "n_test_clean": len(clean)},
              open(os.path.join(OUT, "leakage_check.json"), "w"), indent=2)


if __name__ == "__main__":
    sys.exit(main())
