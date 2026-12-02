"""Load Bitext, make the stratified 70/10/20 split (seed 42), draw the
1,000-sample test set and check train/test leakage at cosine >= 0.95."""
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
    test_sample = test.groupby("label", group_keys=False).apply(
        lambda g: g.sample(frac=TEST_SIZE / len(test), random_state=SPLIT_SEED))

    os.makedirs(OUT, exist_ok=True)
    for name, df in [("train", train), ("dev", dev), ("test", test), ("test_sample", test_sample)]:
        df.to_csv(os.path.join(OUT, f"{name}.csv"), index=False)
    print({k: len(v) for k, v in
           {"train": train, "dev": dev, "test": test, "test_sample": test_sample}.items()})

    # Leakage check: exact-duplicate instructions across splits, then embedding similarity.
    train_set = set(train["text"].str.lower().str.strip())
    dup = int(test["text"].str.lower().str.strip().isin(train_set).sum())
    print("exact duplicate test-vs-train:", dup)
    from sentence_transformers import SentenceTransformer
    m = SentenceTransformer(EMBED_ID)
    tr = m.encode(train["text"].tolist(), normalize_embeddings=True, batch_size=256)
    te = m.encode(test["text"].tolist(), normalize_embeddings=True, batch_size=256)
    maxsim = np.max(te @ tr.T, axis=1)
    leak = int((maxsim >= LEAKAGE_COS).sum())
    print(f"test items with cosine >= {LEAKAGE_COS} to train:", leak)
    json.dump({"exact_duplicates": dup, "near_duplicates_cos_ge_0.95": leak},
              open(os.path.join(OUT, "leakage_check.json"), "w"), indent=2)


if __name__ == "__main__":
    sys.exit(main())
