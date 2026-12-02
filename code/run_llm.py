"""E1/E2/A1/A2/A3: few-shot classification by label scoring over the 11 categories,
and grounded reply generation. Requires a GPU (Colab T4). Not yet executed."""
import json, os, sys
import numpy as np, pandas as pd, torch, faiss
from sentence_transformers import SentenceTransformer
from transformers import AutoTokenizer, AutoModelForCausalLM
from config import *
from prompts import classify_prompt, reply_prompt

D = os.path.join(os.path.dirname(__file__), "..", "results")


def load(model_id):
    tok = AutoTokenizer.from_pretrained(model_id)
    m = AutoModelForCausalLM.from_pretrained(model_id, torch_dtype=torch.float16, device_map="auto")
    return tok, m.eval()


def label_scores(tok, model, messages):
    """Softmax over the 11 category strings, scored by sequence log-likelihood."""
    prompt = tok.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    scores = []
    for c in CATEGORIES:
        ids = tok(prompt + c, return_tensors="pt").input_ids.to(model.device)
        n_p = tok(prompt, return_tensors="pt").input_ids.shape[1]
        with torch.no_grad():
            logits = model(ids).logits[0, :-1].log_softmax(-1)
        tgt = ids[0, 1:]
        lp = logits.gather(-1, tgt[:, None]).squeeze(-1)[n_p - 1:].sum().item()
        scores.append(lp)
    s = np.array(scores)
    return np.exp(s - s.max()) / np.exp(s - s.max()).sum()


def main(system="E1", model_id=LLM_ID, k=FEWSHOT_K, seed=SEEDS[1]):
    torch.manual_seed(seed); np.random.seed(seed)
    tr = pd.read_csv(f"{D}/splits/train.csv")
    te = pd.read_csv(f"{D}/splits/test_sample.csv")
    emb = SentenceTransformer(EMBED_ID)
    X = emb.encode(tr["text"].tolist(), normalize_embeddings=True).astype("float32")
    index = faiss.IndexFlatIP(X.shape[1]); index.add(X)
    Q = emb.encode(te["text"].tolist(), normalize_embeddings=True).astype("float32")
    _, nn = index.search(Q, k)  # training split only
    tok, model = load(model_id)
    rows = []
    for i, row in enumerate(te.itertuples()):
        ex = [(tr.text.iloc[j], tr.label.iloc[j]) for j in nn[i]] if k > 0 else []
        p = label_scores(tok, model, classify_prompt(row.text, ex, CATEGORIES))
        rows.append({"text": row.text, "gold": row.label, "pred": CATEGORIES[int(p.argmax())],
                     "probs": p.tolist()})
    out = os.path.join(D, "predictions", f"{system}_seed{seed}.jsonl")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    pd.DataFrame(rows).to_json(out, orient="records", lines=True)
    print(system, seed, "accuracy:", np.mean([r["gold"] == r["pred"] for r in rows]))


# Call from the notebook: main("E1") (avoid sys.argv, which Colab fills with kernel args)
