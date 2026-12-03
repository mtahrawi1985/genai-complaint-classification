"""E5: agreement and system comparison from the two completed rating sheets.
Usage: python score_agreement.py rating_sheet_R1.csv rating_sheet_R2.csv
Reads key_private.csv from results/human_eval. Reports quadratic-weighted Cohen's kappa
per criterion, mean score per system (averaged over raters), and a Wilcoxon test E2 vs A2."""
import os, sys
import pandas as pd
from sklearn.metrics import cohen_kappa_score
from scipy.stats import wilcoxon
from config import RESULTS

CRITERIA = ["relevance", "accuracy", "helpfulness", "fluency"]
HE = os.path.join(RESULTS, "human_eval")

r1 = pd.read_csv(sys.argv[1]).set_index("item_id")
r2 = pd.read_csv(sys.argv[2]).set_index("item_id")
key = pd.read_csv(os.path.join(HE, "key_private.csv")).set_index("item_id")
assert r1.index.sort_values().equals(r2.index.sort_values()), "rating sheets cover different items"
for name, r in [("R1", r1), ("R2", r2)]:
    missing = r[CRITERIA].isna().sum().sum()
    print(f"{name}: missing ratings = {missing}")
    assert missing == 0, f"{name} has unrated cells"

print("\nQuadratic-weighted Cohen's kappa (target >= 0.6):")
for c in CRITERIA:
    k = cohen_kappa_score(r1.loc[r2.index, c].astype(int), r2[c].astype(int), weights="quadratic")
    print(f"  {c}: {k:.3f}")

avg = (r1[CRITERIA] + r2.loc[r1.index, CRITERIA]) / 2
avg = avg.join(key)
print("\nMean score by system (average of both raters):")
print(avg.groupby("system")[CRITERIA].mean().round(3).to_string())

print("\nWilcoxon signed-rank E2 vs A2 (paired by item, averaged over raters):")
e = avg[avg.system == "E2"].sort_index(); a = avg[avg.system == "A2"].sort_index()
for c in CRITERIA:
    ea, aa = e[c].values, a[c].values
    if len(ea) == len(aa) and (ea != aa).any():
        print(f"  {c}: p = {wilcoxon(ea, aa).pvalue:.3g}")
    else:
        print(f"  {c}: not enough paired differences")
