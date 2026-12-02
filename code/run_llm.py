"""E1/E2/A1/A2/A3: few-shot classification by label scoring over the 11 categories,
and grounded reply generation. Requires a GPU (Colab T4). Not yet executed."""
import json, os, sys
import numpy as np, pandas as pd, torch, faiss
from sentence_transformers import SentenceTransformer
from transformers import AutoTokenizer, AutoModelForCausalLM
from config import *
from prompts import classify_prompt, reply_prompt

D = RESULTS


def load(model_id):
    tok = AutoTokenizer.from_pretrained(model_id)
    tok.padding_side = "right"
    if tok.pad_token is None:
        tok.pad_token = tok.eos_token
    m = AutoModelForCausalLM.from_pretrained(model_id, torch_dtype=torch.float16, device_map="auto")
    return tok, m.eval()


def label_scores(tok, model, messages):
    """Softmax over the 11 category strings. All 11 candidates are scored in one batched
    forward pass by summed log-likelihood of the category tokens."""
    prompt = tok.apply_chat_template(messages, tokenize=False, add_generation_prompt=True)
    n_p = len(tok(prompt).input_ids)
    enc = tok([prompt + c for c in CATEGORIES], return_tensors="pt", padding=True).to(model.device)
    with torch.no_grad():
        logp = model(**enc).logits[:, :-1].float().log_softmax(-1)
    ids = enc.input_ids[:, 1:]
    lp = logp.gather(-1, ids.unsqueeze(-1)).squeeze(-1)
    mask = enc.attention_mask[:, 1:].clone()
    mask[:, : n_p - 1] = 0  # score only the category tokens
    s = (lp * mask).sum(1).cpu().numpy()
    e = np.exp(s - s.max())
    return e / e.sum()


def main(system="E1", model_id=LLM_ID, k=FEWSHOT_K, seed=SEEDS[1]):
    torch.manual_seed(seed); np.random.seed(seed)
    tr = pd.read_csv(f"{D}/splits/train.csv")
    te = pd.read_csv(f"{D}/splits/test_sample.csv")
    emb = SentenceTransformer(EMBED_ID)
    X = emb.encode(tr["text"].tolist(), normalize_embeddings=True).astype("float32")
    index = faiss.IndexFlatIP(X.shape[1]); index.add(X)
    Q = emb.encode(te["text"].tolist(), normalize_embeddings=True).astype("float32")
    nn = index.search(Q, k)[1] if k > 0 else None  # training split only; zero-shot skips retrieval
    tok, model = load(model_id)
    rows = []
    for i, row in enumerate(te.itertuples()):
        if i % 50 == 0:
            print(f"{system} seed {seed}: {i}/{len(te)}", flush=True)
        ex = [(tr.text.iloc[j], tr.label.iloc[j]) for j in nn[i]] if k > 0 else []
        p = label_scores(tok, model, classify_prompt(row.text, ex, CATEGORIES))
        rows.append({"text": row.text, "gold": row.label, "pred": CATEGORIES[int(p.argmax())],
                     "probs": p.tolist()})
    out = os.path.join(D, "predictions", f"{system}_seed{seed}.jsonl")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    pd.DataFrame(rows).to_json(out, orient="records", lines=True)
    print(system, seed, "accuracy:", np.mean([r["gold"] == r["pred"] for r in rows]))


# Call from the notebook: main("E1") (avoid sys.argv, which Colab fills with kernel args)
