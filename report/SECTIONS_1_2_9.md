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

## 9. AI-Use Declaration

This project used Claude (Anthropic), a large language model, for the following tasks:

- drafting and structuring the text of the Part 1 proposal and of this report;
- writing and debugging the experiment code (data split, baseline, prompting pipeline, evaluation scripts) and the Colab notebook;
- drafting the statistical analysis code and the human-evaluation tools;
- searching for candidate literature and dataset documentation.

All experiments were run by the team on Google Colab, and the reported numbers were taken from the result files in `results/`. [TBD: the team must confirm that every AI-generated passage was read, checked and edited by a member of the team before submission.]

The course policy permits AI tools only for grammar and language polishing. The uses listed above go beyond that policy. [TBD: discuss this with Dr. Imran Khan before submission, and state in this section what was agreed. The declaration in the submitted proposal describes the same uses and should be read together with this section.]
