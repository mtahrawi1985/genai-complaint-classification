"""B1: TF-IDF (word 1-2-grams) + multinomial logistic regression, 11 categories."""
import json, os, sys
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline
from sklearn.metrics import classification_report, f1_score, roc_auc_score
from config import *

D = os.path.join(os.path.dirname(__file__), "..", "results")


def run(seed):
    tr = pd.read_csv(f"{D}/splits/train.csv")
    te = pd.read_csv(f"{D}/splits/test_sample.csv")
    clf = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), sublinear_tf=True),
                        LogisticRegression(max_iter=2000, random_state=seed))
    clf.fit(tr["text"], tr["label"])
    pred = clf.predict(te["text"])
    proba = clf.predict_proba(te["text"])
    y = pd.get_dummies(te["label"])[clf.classes_].values
    return {
        "seed": seed,
        "macro_f1": f1_score(te["label"], pred, average="macro"),
        "roc_auc_macro_ovr": roc_auc_score(y, proba, average="macro", multi_class="ovr"),
        "report": classification_report(te["label"], pred, output_dict=True),
    }


if __name__ == "__main__":
    out = [run(s) for s in SEEDS]
    os.makedirs(f"{D}/metrics", exist_ok=True)
    json.dump(out, open(f"{D}/metrics/B1_tfidf.json", "w"), indent=2, default=float)
    print([round(o["macro_f1"], 4) for o in out])
