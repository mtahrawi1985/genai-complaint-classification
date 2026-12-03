"""Reply metrics for E2 predictions: ROUGE-L, BERTScore (F1), and a
hallucination proxy: share of replies containing a number (3+ digits) that appears
in neither the complaint nor the retrieved example replies."""
import re, sys, numpy as np, pandas as pd
from rouge_score import rouge_scorer
from bert_score import score as bert_score
from config import *

NUM = re.compile(r"\b\d{3,}\b")


def hallucinated(reply, complaint, retrieved):
    allowed = set(NUM.findall(complaint)) | {n for r in retrieved for n in NUM.findall(r)}
    return any(n not in allowed for n in NUM.findall(reply))


def main(path):
    df = pd.read_json(path, lines=True)
    sc = rouge_scorer.RougeScorer(["rougeL"], use_stemmer=True)
    df["rougeL"] = [sc.score(g, p)["rougeL"].fmeasure for g, p in zip(df.gold_reply, df.reply)]
    _, _, F = bert_score(df.reply.tolist(), df.gold_reply.tolist(), lang="en", verbose=False)
    df["bertscore_f1"] = F.numpy()
    df["hallucinated"] = [hallucinated(r, c, rr) for r, c, rr in zip(df.reply, df.complaint, df.retrieved_replies)]
    summary = {"n": len(df), "rougeL_mean": df.rougeL.mean(), "bertscore_f1_mean": df.bertscore_f1.mean(),
               "hallucination_rate_proxy": df.hallucinated.mean()}
    print(summary)
    out = path.replace(".jsonl", "_metrics.json")
    pd.Series(summary).to_json(out)
    per_item = path.replace(".jsonl", "_per_item.jsonl")
    df[["complaint", "rougeL", "bertscore_f1", "hallucinated"]].to_json(per_item, orient="records", lines=True, force_ascii=False)
    print("saved", out, "and", per_item)


if __name__ == "__main__":
    main(sys.argv[1])
