"""E2: grounded reply generation. Top-3 training complaint-reply pairs (retrieved by
complaint similarity, training split only) go into the prompt; Qwen2.5-3B generates
the reply with temperature 0.2, top-p 0.9, max 200 new tokens. Requires GPU."""
import os, numpy as np, pandas as pd, torch, faiss
from sentence_transformers import SentenceTransformer
from transformers import AutoTokenizer, AutoModelForCausalLM
from config import *
from prompts import reply_prompt


def main(system="E2", seed=SEEDS[1], n=REPLY_EVAL_SIZE):
    torch.manual_seed(seed); np.random.seed(seed)
    tr = pd.read_csv(f"{RESULTS}/splits/train.csv")
    te = pd.read_csv(f"{RESULTS}/splits/test_sample.csv")
    te = te.sample(n=min(n, len(te)), random_state=SPLIT_SEED).reset_index(drop=True)  # fixed reply subset

    emb = SentenceTransformer(EMBED_ID)
    X = emb.encode(tr["text"].tolist(), normalize_embeddings=True).astype("float32")
    index = faiss.IndexFlatIP(X.shape[1]); index.add(X)
    Q = emb.encode(te["text"].tolist(), normalize_embeddings=True).astype("float32")
    nn = index.search(Q, REPLY_TOPK)[1]  # training split only

    tok = AutoTokenizer.from_pretrained(LLM_ID)
    model = AutoModelForCausalLM.from_pretrained(LLM_ID, dtype=torch.float16, device_map="auto").eval()
    rows = []
    for i, row in enumerate(te.itertuples()):
        if i % 25 == 0:
            print(f"{system} seed {seed}: {i}/{len(te)}", flush=True)
        pairs = [(tr.text.iloc[j], tr.response.iloc[j]) for j in nn[i]]
        msgs = reply_prompt(row.text, pairs)
        prompt = tok.apply_chat_template(msgs, tokenize=False, add_generation_prompt=True)
        enc = tok(prompt, return_tensors="pt").to(model.device)
        with torch.no_grad():
            out = model.generate(**enc, do_sample=True, temperature=TEMPERATURE, top_p=TOP_P,
                                 max_new_tokens=MAX_NEW_TOKENS, pad_token_id=tok.eos_token_id)
        reply = tok.decode(out[0][enc.input_ids.shape[1]:], skip_special_tokens=True).strip()
        rows.append({"complaint": row.text, "gold_reply": row.response, "gold_label": row.label,
                     "reply": reply, "retrieved_replies": [p[1] for p in pairs]})
    out_path = os.path.join(RESULTS, "predictions", f"{system}_seed{seed}.jsonl")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    pd.DataFrame(rows).to_json(out_path, orient="records", lines=True, force_ascii=False)
    print(system, seed, "saved", len(rows), "->", out_path)


if __name__ == "__main__":
    main()
