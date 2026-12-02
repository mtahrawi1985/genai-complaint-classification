# Approved design (Part 1 proposal as submitted)

Source of truth: `proposal/Part1_Proposal_SUBMITTED.pdf` (submitted 03/11/2026).
Any change from this design must be listed in the Part 2 "Changes from Proposal" paragraph.

| Item | Approved |
|---|---|
| Task | Customer complaint classification (11 categories) and grounded reply generation |
| Main data | Bitext Customer Support LLM Chatbot Training Dataset, 26,872 pairs, 27 intents, 11 categories (CDLA-Sharing-1.0) |
| Generative model | Qwen2.5-3B-Instruct, prompting only (no fine-tuning), Apache-2.0 |
| Classification | Few-shot with k=8 retrieved examples; label scoring over the 11 categories with softmax |
| Retrieval | bge-small-en-v1.5 + FAISS, training split only |
| Reply generation | Top-k=3 retrieved complaint-reply pairs in the prompt |
| Decoding | Temperature 0.2, top-p 0.9, max 200 tokens |
| Baselines | B1 TF-IDF (word 1-2-grams) + multinomial logistic regression; B2 DistilBERT-base-uncased (3 epochs, 3 seeds) |
| Ablations | A1 zero-shot; A2 no retrieval; A3 Qwen2.5-1.5B-Instruct |
| Robustness | Noisy subset (Bitext flags) |
| Split | 70 / 10 / 20, stratified by category, seed 42; leakage check at cosine >= 0.95 |
| Test sample | Leakage-free test items (656); 300 for reply metrics. See deviation below |
| Seeds | 13, 42, 2026 |
| Reply metrics | ROUGE-L, BERTScore, hallucination rate, rubric |
| Classification metrics | Macro P/R/F1, ROC-AUC, PR-AUC, confusion matrix; McNemar test for paired comparisons |
| Human evaluation | Two raters; 50 replies from E2 and 50 from A2; quadratic-weighted Cohen's kappa |
| Compute | 3-5 GPU hours, Colab or Kaggle T4 |

Not part of the submitted design (do not use in Part 2 unless listed as a change): QLoRA fine-tuning, Banking77 out-of-domain test, intent policy cards, LLM judge (Llama-3.1-8B), 100 human-rated replies, 27-intent classification.

## Deviation from the proposal (must be listed in Part 2)
- Test set: 1,000-item stratified sample replaced by all leakage-free test items (cosine < 0.95 to train). Reason: 4,719 of 5,375 test items (88%) had a near-duplicate in the training split, so the random split leaks. The evaluation set is 656 items. Reply-metric subset: 300 of these, unless fewer are available.
- Leakage rate (88%) is reported as a dataset limitation.

## Note on the AI-Use Declaration
The submitted proposal's AI-Use Declaration states that Claude helped draft the text. The course policy allows AI only for grammar and language polishing. Part 2 must contain an accurate declaration.
