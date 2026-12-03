## 1. Introduction

Service organisations receive large volumes of customer complaints. Regulators also publish complaint data at scale [1]. Routing each complaint to the right team and drafting a timely reply is costly. Automatic complaint classification has been studied for social media and public complaint data [2], [3], [10], and large language models (LLMs) now allow classification and reply drafting with little or no task-specific training [4], [13], [14]. Two practical concerns remain. LLM outputs can be fluent but unsupported [5]. Few-shot results also depend on which examples are shown to the model.

This project studies a small, open model, Qwen2.5-3B-Instruct [6], used only through prompting. This setting suits an organisation that cannot fine-tune large models. We ask three research questions. RQ1: does retrieving similar labelled complaints improve few-shot classification over zero-shot prompting and over a strong lexical baseline? RQ2: does retrieving similar complaint-reply pairs improve generated replies? RQ3: how often do replies contain unsupported numbers, and how do human raters judge them?

Our contributions are: (i) a leakage-aware evaluation protocol for the templated Bitext dataset [25], which shows that 87.8% of random test items have near-duplicates in training; (ii) a controlled comparison of zero-shot, TF-IDF, and retrieval-augmented few-shot classification with exact paired tests; (iii) an ablation of retrieval for reply generation, tested with paired tests on ROUGE-L and BERTScore; and (iv) a reproducible pipeline with a documented list of deviations from the original proposal.

Retrieval-augmented few-shot classification reaches 98.8% accuracy (macro-F1 0.981), against 80.3% for zero-shot prompting. Its advantage over a TF-IDF logistic regression baseline (97.9%) is not statistically significant (exact McNemar p = 0.26). For replies, retrieval raises ROUGE-L from 0.247 to 0.348 and BERTScore F1 from 0.880 to 0.905 (both p below 10⁻³⁰). It lowers the hallucination proxy from 7 to 4 replies out of 300, which is not significant. Section 4 describes the design, Section 5 the results, and Section 7 the limitations.

## 2. Related Work

**Complaint classification.** Early work identified complaints in social media with transformer models [3], [10]. Analytics for complaint prioritisation combined deep learning with multicriteria decision-making [2]. Recent work applies LLMs to customer complaint classification directly [14]. Our study differs in its focus on a small open model without fine-tuning, and in testing against a lexical baseline with paired statistics.

**Intent detection and encoders.** Sentence encoders with dual-encoder training achieve strong intent detection with little labelled data [15]. BERT [11] and its distilled variant DistilBERT [12] are standard fine-tuned classifiers. We use DistilBERT as a non-generative baseline (B2), and TF-IDF with logistic regression as a simpler baseline (B1).

**Few-shot prompting and LLM classification.** GPT-3 showed that LLMs can learn tasks from a handful of examples in the prompt [4]. Later work evaluates LLMs on text classification by prompting and by label scoring [13]. Our E1 system follows this line. It scores each of the 11 category names by its log-likelihood, which gives calibrated probabilities over a fixed label set.

**Retrieval augmentation.** Retrieval-augmented generation (RAG) conditions generation on retrieved documents [9]. Retrieval over past customer-service conversations improves answers in service settings [16]. Recent work shows that response strategy and intent conditioning matter for service assistants [17]. Our reply system (E2) retrieves complaint-reply pairs from the training split. Our ablation (A2) replaces retrieval with random pairs to isolate its effect.

**Fine-tuning alternatives.** LoRA [7] and QLoRA [8] make fine-tuning feasible on modest hardware. We chose not to fine-tune, following the proposal. Adapter-based training remains a natural extension, and it would need its own leakage-aware split.

**Hallucination and evaluation.** Surveys of hallucination in natural language generation define the phenomenon and its main types [5]. ROUGE [19] measures n-gram overlap with reference replies, and BERTScore [20] measures contextual-embedding similarity. Both are imperfect proxies for reply quality. LLM-as-a-judge [21] and RAG evaluation frameworks [22] are alternatives that we did not use, because of cost and because human judgement is the reference in E5. Our hallucination measure is deliberately narrow: it detects invented numbers only. We report it as a proxy.

**Tools and models.** Qwen2.5 [6] is the generator. Llama 3 [18] is a related open family that we did not evaluate. Sentence embeddings are from bge-small-en-v1.5 [23]. Similarity search uses FAISS [24]. The dataset is the Bitext customer-support corpus [25]. Agreement between raters is measured with Cohen's kappa [26].

## 3. Dataset and Split

We use the Bitext Customer Support LLM Chatbot Training Dataset (26,872 instruction-response pairs, 27 intents, 11 categories; CDLA-Sharing-1.0). The dataset labels are used as published: ACCOUNT, CANCEL, CONTACT, DELIVERY, FEEDBACK, INVOICE, ORDER, PAYMENT, REFUND, SHIPPING, SUBSCRIPTION. The proposal listed CANCEL_ORDER and SHIPPING_ADDRESS; the dataset uses the shorter names.

We split the data 70/10/20 into train (18,810), development (2,687) and test (5,375) sets, stratified by category with seed 42.

**Leakage check.** The dataset is generated from templates, so many test items have near-duplicates in training. We found 637 exact duplicates and 4,719 of 5,375 test items (87.8%) with cosine similarity of at least 0.95 to a training item (bge-small-en-v1.5 embeddings). Evaluating on the full test split would therefore mostly measure memorisation. We kept only the 656 leakage-free test items as the evaluation set. This is a deviation from the proposal (which planned 1,000 items), and it is listed in Section 8.

Category sizes in the evaluation set are uneven: ACCOUNT 156, ORDER 89, FEEDBACK 82, CONTACT 80, REFUND 55, PAYMENT 46, SHIPPING 46, DELIVERY 31, INVOICE 29, SUBSCRIPTION 23, CANCEL 19. Metrics for the smallest categories rest on few items and should be read with care.

## 4. Methods

**Classification (E1).** Qwen2.5-3B-Instruct is used with prompting only; no fine-tuning. For each complaint, the 8 most similar training complaints (bge-small-en-v1.5, FAISS inner-product index over the training split only) are placed in the prompt with their labels. The model scores each of the 11 category names by the summed log-likelihood of its tokens, scored in one batched forward pass. A softmax over the 11 scores gives the probabilities, and the prediction is the highest-scoring category.

**Zero-shot ablation (A1).** Same model and scoring, with k=0 (no retrieved examples).

**Baseline (B1).** TF-IDF (word 1-2-grams, sublinear term frequency) with multinomial logistic regression, trained on the training split.

**Reply generation (E2).** For each complaint, the 3 most similar training complaint-reply pairs are retrieved and placed in the prompt. The model generates a reply with temperature 0.2, top-p 0.9 and at most 200 new tokens. Replies are generated for 300 evaluation items chosen at random with seed 42.

**Reply ablation (A2).** Same prompt and decoding, but the 3 training pairs are drawn at random instead of retrieved.

**Hallucination proxy.** A reply counts as hallucinated if it contains a number of three or more digits that appears neither in the complaint nor in the retrieved example replies. This proxy only detects invented numbers, not unsupported claims; it is therefore reported as a proxy and complemented by human evaluation (E5).

**Metrics.** Classification: accuracy, macro-averaged precision, recall and F1, and per-category results. Replies: ROUGE-L (F-measure, stemmed), BERTScore F1 (roberta-large, default settings without baseline rescaling), and the hallucination proxy.

**Statistical tests.** Classification systems are compared on the same 656 items with the exact McNemar test. Reply systems are compared on the same 300 items with the Wilcoxon signed-rank test on per-item scores.

**Seeds.** Retrieval, scoring and B1 are deterministic, so repeated seeds give identical outputs (confirmed for B1 across seeds 13, 42 and 2026). Reply generation samples tokens, and it was run with seed 42 only. Human evaluation is described in Section 5.4 [TBD].

## 5. Experimental Setup and Results

**Environment.** Google Colab, one Tesla T4 GPU (15 GB), Python 3.13, PyTorch with float16 inference. Runtime: about 15 to 25 minutes per classification run and about 10 minutes per reply run.

### 5.1 Classification (E1, A1, B1)

| System | Accuracy | Macro-F1 | Wrong (of 656) |
|---|---|---|---|
| A1: zero-shot | 0.803 | 0.728 | 129 |
| B1: TF-IDF + logistic regression | 0.979 | 0.979 | 14 |
| E1: few-shot, k=8 | 0.988 | 0.981 | 8 |

B1 reaches a macro ROC-AUC of 0.999 on the same items. Exact McNemar tests:

- E1 against B1: E1 correct and B1 wrong in 13 items; B1 correct and E1 wrong in 7 items; p = 0.263 (not significant).
- E1 against A1: 121 against 0; p = 7.5 × 10⁻³⁷.
- B1 against A1: 124 against 9; p = 5.4 × 10⁻²⁷.

Retrieved examples are the main source of the gain over zero-shot prompting. On this dataset, however, a lexical baseline is already close to the few-shot model, and the difference between E1 and B1 is not statistically significant.

### 5.2 Reply Generation (E2 and A2)

| System | ROUGE-L | BERTScore F1 | Hallucination proxy |
|---|---|---|---|
| A2: random examples | 0.247 | 0.880 | 7 of 300 (2.3%) |
| E2: retrieved examples | 0.348 | 0.905 | 4 of 300 (1.3%) |

Wilcoxon signed-rank tests on the 300 paired items: ROUGE-L p = 3.5 × 10⁻³¹, BERTScore F1 p = 4.4 × 10⁻³¹. Hallucination: E2 only 1, A2 only 4 (exact p = 0.375, not significant).

### 5.3 Error Analysis

[TBD: misclassified items from `E1_seed42.jsonl`, grouped by category; the confusions between the small categories CANCEL, SUBSCRIPTION and INVOICE are expected to dominate.]

### 5.4 Human Evaluation (E5)

[TBD: two raters, 50 replies from E2 and 50 from A2, rubric scores; quadratic-weighted Cohen's kappa; result of the agreement check.]

## 6. Discussion

The retrieval-augmented few-shot setting improves both classification and reply quality over the ablations. The comparison with the baseline is the more important finding: on this templated dataset, a simple TF-IDF classifier is already strong, so the value of the large model lies in the reply generation and in the flexibility of prompting, not in classification accuracy alone.

## 7. Limitations

- **Templated data and leakage.** 87.8% of the random test split had near-duplicates in training. The evaluation set is restricted to the 656 leakage-free items, so results may not transfer to real customer messages.
- **Small categories.** CANCEL (19), SUBSCRIPTION (23) and INVOICE (29) are small in the evaluation set; per-category estimates are unstable.
- **Single seed for generation and classification.** Reply generation samples tokens, and it was run with one seed. Variance across seeds is not reported.
- **Proxy metrics.** The hallucination measure detects invented numbers only. BERTScore uses default settings and is not rescaled to a baseline.
- **Scope.** The model is 3B parameters, prompting only, and evaluated on English data.

## 8. Changes from the Proposal

| Item | Proposal | Submitted work | Reason |
|---|---|---|---|
| Evaluation set | 1,000 stratified complaints | 656 leakage-free test items | 87.8% of the random test split had near-duplicates in training |
| Category names | CANCEL_ORDER, SHIPPING_ADDRESS | CANCEL, SHIPPING | Names as published in the dataset |
| Reply metric sample | 300 items | 300 items (from the 656) | None; stated for completeness |

[TBD: any further change, for example if E5 is conducted differently from the proposal.]

## 9. AI-Use Declaration

This project used Claude (Anthropic), a large language model, for the following tasks:

- drafting and structuring the text of the Part 1 proposal and of this report;
- writing and debugging the experiment code (data split, baseline, prompting pipeline, evaluation scripts) and the Colab notebook;
- drafting the statistical analysis code and the human-evaluation tools;
- searching for candidate literature and dataset documentation.

All experiments were run by the team on Google Colab, and the reported numbers were taken from the result files in `results/`. [TBD: the team must confirm that every AI-generated passage was read, checked and edited by a member of the team before submission.]

The course policy permits AI tools only for grammar and language polishing. The uses listed above go beyond that policy. [TBD: discuss this with Dr. Imran Khan before submission, and state in this section what was agreed. The declaration in the submitted proposal describes the same uses and should be read together with this section.]
