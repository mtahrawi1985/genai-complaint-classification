# Approved design (Part 1 proposal as submitted)

Any change from this file must be listed in the Part 2 "Changes from Proposal" paragraph.

| Item | Approved |
|---|---|
| Task | Complaint classification (27 intents, 11 categories) and grounded reply generation |
| Main data | Bitext Customer Support LLM Chatbot Training Dataset (CDLA-Sharing-1.0) |
| Out-of-domain test | Banking77 (CC BY 4.0), 77 intents |
| Generative model | Qwen2.5-3B-Instruct, QLoRA fine-tuning (4-bit NF4, LoRA r=16, alpha=32), 2 epochs |
| Classification | Constrained label scoring over the 27 intents, softmax probabilities |
| Retrieval | bge-small-en-v1.5 + FAISS, training split only; intent policy cards + top-k=4 similar pairs |
| Non-generative baselines | B1 TF-IDF + logistic regression; B2 DistilBERT-base-uncased (3 epochs) |
| Other baselines | B3 retrieval-only reply; B4 zero-shot and B5 few-shot (k=8) prompting |
| Judge | Llama-3.1-8B-Instruct, validated on human-rated subset |
| Seeds | 13, 42, 2026 (3 runs where training is involved) |
| Test set | Frozen; never used for training, prompt tuning or few-shot examples |
| Ablations | A1 no fine-tuning, A2 no retrieval, A3 retrieved cases only, A4 no intent conditioning, A5 Qwen2.5-1.5B / 0.5B |
| Robustness | R1 noisy subset + character noise 5% / 10%; R2 imbalance (6 intents to 5%); R3 Banking77 |
| Human evaluation | 100 replies per system, 2 raters, quadratic-weighted Cohen's kappa >= 0.6 target |
| Team | Mohammed and Mansour |
| Part 2 deadline | 05/12/2026 |

Known gap to resolve before Part 2: the AI-Use Declaration in the proposal states Claude helped draft the text. The course policy allows AI only for grammar/language polishing. Decide the wording with the team before Part 2.
