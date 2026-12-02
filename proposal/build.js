const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, AlignmentType, SectionType, Table, TableRow, TableCell,
  WidthType, BorderStyle, ShadingType, ImageRun, LevelFormat, PageNumber, Footer, VerticalAlign,
} = require("docx");

const FONT = "Times New Roman";
const COL_W = 5040;   // one column, DXA
const FULL_W = 10440; // full text width, DXA

// ---------- inline markup: **bold**, *italic* ----------
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), font: FONT, ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, font: FONT, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), font: FONT, ...base }));
  return out;
}

const P = (text, opts = {}) => new Paragraph({
  children: runs(text, { size: 20 }),
  alignment: AlignmentType.JUSTIFIED,
  indent: opts.noIndent ? undefined : { firstLine: 202 },
  spacing: { after: 0, line: 240 },
});

const roman = ["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII","XIII"];
let h1n = 0, h2n = 0;
const H1 = (text) => { h2n = 0; return new Paragraph({
  children: [new TextRun({ text: `${roman[h1n++]}. ${text}`, smallCaps: true, font: FONT, size: 20 })],
  alignment: AlignmentType.CENTER, spacing: { before: 200, after: 100 }, keepNext: true,
}); };
const H1u = (text) => new Paragraph({
  children: [new TextRun({ text, smallCaps: true, font: FONT, size: 20 })],
  alignment: AlignmentType.CENTER, spacing: { before: 200, after: 100 }, keepNext: true,
});
const H2 = (text) => new Paragraph({
  children: [new TextRun({ text: `${String.fromCharCode(65 + h2n++)}. ${text}`, italics: true, font: FONT, size: 20 })],
  spacing: { before: 100, after: 60 }, keepNext: true,
});
const BUL = (text) => new Paragraph({
  children: runs(text, { size: 20 }), numbering: { reference: "bul", level: 0 },
  alignment: AlignmentType.JUSTIFIED, spacing: { after: 20 },
});
const NUM = (text, ref = "num") => new Paragraph({
  children: runs(text, { size: 20 }), numbering: { reference: ref, level: 0 },
  alignment: AlignmentType.JUSTIFIED, spacing: { after: 20 },
});

let tabN = 0, figN = 0;
function tableCaption(title, n) {
  return [
    new Paragraph({ children: [new TextRun({ text: `TABLE ${roman[n-1]}`, font: FONT, size: 16, smallCaps: true })],
      alignment: AlignmentType.CENTER, spacing: { before: 120, after: 0 }, keepNext: true }),
    new Paragraph({ children: [new TextRun({ text: title, font: FONT, size: 16, smallCaps: true })],
      alignment: AlignmentType.CENTER, spacing: { after: 60 }, keepNext: true }),
  ];
}
const border = { style: BorderStyle.SINGLE, size: 4, color: "000000" };
const borders = { top: border, bottom: border, left: border, right: border };
function TABLE(header, rows, widths, opts = {}) {
  const total = widths.reduce((a, b) => a + b, 0);
  const mk = (cells, head) => new TableRow({
    cantSplit: true,
    children: cells.map((c, i) => new TableCell({
      borders, width: { size: widths[i], type: WidthType.DXA },
      shading: head ? { fill: "E6E6E6", type: ShadingType.CLEAR, color: "auto" } : undefined,
      margins: { top: 30, bottom: 30, left: 60, right: 60 }, verticalAlign: VerticalAlign.CENTER,
      children: [new Paragraph({ children: runs(String(c), { size: opts.size || 15, bold: head ? true : undefined }),
        alignment: head ? AlignmentType.CENTER : AlignmentType.LEFT })],
    })),
  });
  return new Table({ width: { size: total, type: WidthType.DXA }, columnWidths: widths,
    alignment: AlignmentType.CENTER, rows: [mk(header, true), ...rows.map(r => mk(r, false))] });
}
function FIG(file, wIn, hIn, caption) {
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120 }, keepNext: true,
      children: [new ImageRun({ type: "png", data: fs.readFileSync(file),
        transformation: { width: Math.round(wIn * 96), height: Math.round(hIn * 96) },
        altText: { title: caption, description: caption, name: file } })] }),
    new Paragraph({ children: runs(`Fig. ${++figN}. ${caption}`, { size: 16 }),
      alignment: AlignmentType.JUSTIFIED, spacing: { before: 60, after: 120 } }),
  ];
}
const gap = () => new Paragraph({ children: [], spacing: { after: 80 } });

// ---------- TITLE PAGE ----------
const C = (text, size, o = {}) => new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: o.after ?? 120 },
  children: [new TextRun({ text, font: FONT, size, bold: o.bold, italics: o.italics })] });
const L = (text, size) => new Paragraph({ alignment: AlignmentType.LEFT, indent: { left: 2600 }, spacing: { after: 100 },
  children: [new TextRun({ text, font: FONT, size })] });
const titlePage = [
  C("", 24, { after: 900 }),
  C("[University logo]", 22, { italics: true, after: 300 }),
  C("RIPHAH INTERNATIONAL UNIVERSITY", 32, { bold: true }),
  C("Faculty of Computing / Department of ____________", 24, { after: 700 }),
  C("Generative AI – Course Project", 28, { bold: true }),
  C("PART 1: RESEARCH PROPOSAL", 28, { bold: true, after: 700 }),
  C("Generative AI-Based Customer Complaint Classification", 30, { bold: true, after: 0 }),
  C("and Response Generation", 30, { bold: true, after: 800 }),
  L("Group Members:", 24),
  L("1. Name: Mohammed Jamil Altahrawi      Reg. ID: ________", 24),
  L("2. Name: Mansour ______________      Reg. ID: ________", 24),
  C("", 24, { after: 500 }),
  C("Instructor: Dr. Imran Khan", 24),
  C("Section: ______        Submission date: ____________", 24),
];

// ---------- BODY ----------
const head = [
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after: 200 },
    children: [new TextRun({ text: "Generative AI-Based Customer Complaint Classification and Response Generation with a Retrieval-Grounded Small Language Model", font: FONT, size: 44 })] }),
];

const abstract = new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 100 }, children: [
  new TextRun({ text: "Abstract", bold: true, italics: true, font: FONT, size: 18 }),
  new TextRun({ text: "—Customer-facing organisations receive large volumes of complaints and service requests that must be routed to the right team and answered quickly, consistently and without inventing policy details. Current practice relies either on manual triage or on classifiers that label a complaint but leave the reply to a human agent, while general-purpose chatbots answer fluently but may hallucinate. This proposal describes a two-stage pipeline in which a small, openly licensed language model (Qwen2.5-3B-Instruct), adapted with QLoRA, first classifies a complaint into one of 27 intents and 11 categories and then generates a reply grounded in retrieved intent-specific policy cards and similar resolved cases. The study uses the public Bitext Customer Support dataset (26,872 request–response pairs) as the main corpus and Banking77 as an out-of-domain test of generalisation. The pipeline will be compared with TF-IDF with logistic regression, a fine-tuned DistilBERT classifier, a retrieval-only reply baseline and zero-/few-shot prompting. Classification will be evaluated with macro precision, recall, F1, ROC-AUC and PR-AUC; responses with ROUGE-L, BERTScore, faithfulness, hallucination rate and a rubric applied by two human raters and by a validated LLM judge. The expected contribution is evidence on whether a locally deployable small model can classify complaints and draft grounded replies with accuracy comparable to fine-tuned encoders, while keeping customer data on premises.", font: FONT, size: 18, bold: true }),
] });
const keywords = new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 120 }, children: [
  new TextRun({ text: "Index Terms", bold: true, italics: true, font: FONT, size: 18 }),
  new TextRun({ text: "—complaint classification, response generation, small language models, retrieval-augmented generation, QLoRA, LLM-as-a-judge.", font: FONT, size: 18, bold: true }),
] });

const s = []; // body content (two-column)

// I. Introduction
s.push(H1("Introduction and Motivation"));
s.push(P("Complaints are one of the most direct signals a company receives about failures in its products and services. Their volume is large and growing: the U.S. Consumer Financial Protection Bureau alone reported receiving approximately 3.19 million consumer complaints in 2024, each of which had to be routed to the responsible company and answered within set time limits [1]. In typical contact centres the same work is repeated at company level: an agent reads the message, decides what the customer wants (cancel an order, recover a password, dispute a charge), selects the relevant policy and writes a reply. When this is done manually, routing is slow and inconsistent and replies vary in tone and accuracy between agents."));
s.push(P("Automatic complaint classification has been studied for several years, first with feature-based models and later with fine-tuned transformer encoders, which report strong accuracy on complaint identification and prioritisation [2], [3]. However, these systems stop at the label: the reply is still written by a person. Large language models (LLMs) changed this picture because one model can both understand a request and write a fluent answer with little or no task-specific training [4]. Two problems limit their use in customer service. First, LLMs can produce confident but unsupported content, such as invented refund periods or fees, which is a known weakness of neural text generation [5]. Second, sending customer messages to a third-party API raises privacy and cost concerns, especially for organisations in regions with limited budgets."));
s.push(P("Recent small language models (SLMs) with a few billion parameters, such as the Qwen2.5 family [6], can run on a single consumer or free cloud GPU, and parameter-efficient fine-tuning methods such as LoRA and QLoRA make it practical to adapt them on modest hardware [7], [8]. Retrieval-augmented generation (RAG) offers a way to tie the generated text to explicit evidence [9]. It is still unclear, however, whether an SLM combining these components can match a fine-tuned encoder on classification while producing replies that are faithful to company policy."));
s.push(P("**Summary of this study.** We will build and evaluate a two-stage pipeline in which a QLoRA-adapted Qwen2.5-3B-Instruct model first predicts the intent and category of a complaint and then writes a reply conditioned on the predicted intent and on evidence retrieved from the training split. We will compare it against non-generative and generative baselines on the public Bitext customer-support corpus, test its robustness on noisy inputs, class imbalance and the out-of-domain Banking77 dataset, and assess reply quality with automatic metrics, human raters and a validated LLM judge."));

// II. Problem statement
s.push(H1("Problem Statement"));
s.push(P("**Input:** a single free-text customer message (complaint or service request) in English, after removal of personal identifiers. **Output:** (i) a category label from 11 classes and an intent label from 27 classes, each with a probability distribution, and (ii) a short reply that addresses the request, follows the policy for the predicted intent, uses placeholders instead of invented specifics (e.g., {{Order Number}}) and states when a human agent is needed. **What is missing:** existing complaint systems either classify without replying [2], [3], or generate replies with large proprietary models whose faithfulness to policy is rarely measured. There is little controlled evidence on whether a locally deployable SLM, combining classification, retrieval and generation, can deliver both accurate routing and grounded replies, and how each component contributes."));

// III. RQs & objectives
s.push(H1("Research Questions and Objectives"));
s.push(H2("Research Questions"));
s.push(BUL("**RQ1.** Does a QLoRA-tuned 3B-parameter SLM reach a macro-F1 on 27-way intent classification comparable to (within one point of) a fine-tuned DistilBERT, and how much better is it than zero-shot and few-shot prompting of the same model?"));
s.push(BUL("**RQ2.** Does conditioning reply generation on the predicted intent and on retrieved policy evidence reduce the hallucination rate and increase faithfulness, compared with generating the reply directly from the complaint?"));
s.push(BUL("**RQ3.** How much does performance drop under noisy input (typos, abbreviations, colloquial text), induced class imbalance and a domain shift to banking queries (Banking77), and which method degrades least?"));
s.push(H2("Objectives"));
s.push(NUM("Build a reproducible pipeline (fixed seeds, versioned code) that outputs category, intent, class probabilities and a grounded reply for each complaint.", "obj"));
s.push(NUM("Train and evaluate at least three baselines and the proposed method on an identical held-out test set, reporting macro and per-class P/R/F1, ROC-AUC and PR-AUC.", "obj"));
s.push(NUM("Quantify the effect of each component (fine-tuning, retrieval, few-shot examples, intent conditioning, model size) through ablations.", "obj"));
s.push(NUM("Measure robustness under three stress conditions and report the relative macro-F1 drop for every method.", "obj"));
s.push(NUM("Evaluate reply quality on at least 100 samples with two human raters (target quadratic-weighted κ ≥ 0.6) and validate an LLM judge against them.", "obj"));

// IV. Literature review
s.push(H1("Literature Review"));
s.push(H2("Complaint Identification and Classification"));
s.push(P("Preoţiuc-Pietro et al. [10] introduced a public Twitter dataset for complaint identification and showed that linguistic features with neural models reach about 79 F1. Jin and Aletras [3] replaced these with pre-trained transformer networks, combining them with topic and sentiment information and reaching a macro-F1 of up to 87 on the same data. Both works treat complaint detection as binary and do not produce responses. Vairetti et al. [2] moved closer to operations: they labelled Spanish complaints by urgency using multi-criteria decision-making and classified them with BETO, a Spanish BERT, obtaining 92.1% accuracy and an AUC of 0.9785. These studies build on BERT [11] and its distilled variant DistilBERT [12], which remain strong, inexpensive baselines for supervised text classification. Their common limitation is that they need labelled data for every new label set and they stop at routing."));
s.push(H2("Large Language Models as Classifiers"));
s.push(P("LLMs can classify text through prompting alone. Sun et al. [13] proposed clue-and-reasoning prompting and reported state-of-the-art results on four of five standard text-classification benchmarks, though at the cost of large proprietary models and long prompts. In the complaint domain, Güllü et al. [14] compared LSTM, CNN, BERT, RoBERTa, GPT-2 and Llama-3.1-8B on two complaint datasets with different class distributions and found that fine-tuned LLMs obtained the highest accuracy and F1. Intent detection, which is closely related to complaint routing, has its own benchmarks; Casanueva et al. [15] released Banking77 with 77 fine-grained intents and showed that dual sentence encoders can outperform fully fine-tuned BERT-Large, especially with few examples per intent. These results suggest that generative models can be competitive classifiers, but fine-tuned SLMs below 4B parameters are rarely compared with encoders under identical splits and metrics."));
s.push(H2("Response Generation and Retrieval Grounding in Customer Service"));
s.push(P("Lewis et al. [9] showed that retrieving passages and conditioning generation on them improves factual question answering. Xu et al. [16] applied retrieval over a knowledge graph built from past support tickets at LinkedIn, improving retrieval MRR by 77.6% and BLEU by 0.32 over a text-retrieval baseline, and reducing median issue resolution time by 28.6% in deployment. Bolshinsky et al. [17] asked whether service assistants need explicit intent recognition before generating a reply, comparing intent-first and direct generation with a fine-tuned T5 and several LLMs on two public service-interaction datasets; their results question whether an explicit intent step is always needed. This directly motivates our ablation that removes intent conditioning. A recurrent concern across this line of work is hallucination, surveyed by Ji et al. [5], who distinguish content that contradicts the source from content that cannot be verified from it."));
s.push(H2("Parameter-Efficient Adaptation of Small Models"));
s.push(P("LoRA [7] freezes the pre-trained weights and learns low-rank updates, reducing trainable parameters by orders of magnitude. QLoRA [8] adds 4-bit NormalFloat quantisation and paged optimisers, enabling a 65B model to be fine-tuned on a single 48 GB GPU while keeping close to full-precision quality. Openly licensed SLMs such as Qwen2.5 [6] and the Llama 3 family [18] provide instruction-tuned checkpoints from 0.5B to 8B parameters, which makes fine-tuning on a free 16 GB GPU feasible."));
s.push(H2("Evaluating Generated Responses"));
s.push(P("Overlap metrics such as ROUGE [19] are cheap but reward surface similarity. BERTScore [20] compares contextual embeddings and correlates better with human judgement. Neither checks whether a reply is supported by evidence, which motivates reference-free metrics such as RAGAS [22], which scores faithfulness and answer relevance. Zheng et al. [21] showed that strong LLM judges agree with human preferences at a rate similar to human–human agreement, but also documented position and verbosity bias, which is why LLM-judge scores should be validated against human ratings."));
s.push(P("Table I summarises the reviewed studies."));

const litRows = [
  ["[10]", "2019", "Linguistic features + neural classifiers", "Twitter complaints (public)", "Up to 79 F1", "Binary detection only; no reply"],
  ["[3]", "2020", "Transformer networks + topic/sentiment", "Same Twitter complaints", "Macro-F1 up to 87", "Binary; English tweets only; no reply"],
  ["[2]", "2024", "MCDM labelling + BETO classifier", "Spanish complaints (company)", "Acc. 92.1%, AUC 0.9785", "Two priority classes; private data; no reply"],
  ["[14]", "2025", "LSTM/CNN, BERT/RoBERTa vs. fine-tuned GPT-2, Llama-3.1-8B", "Two complaint datasets", "Fine-tuned LLMs best Acc./F1", "8B model cost; no generation or grounding"],
  ["[13]", "2023", "Clue-and-reasoning prompting of LLMs", "5 text-classification benchmarks", "SOTA on 4 of 5", "Relies on large proprietary LLMs; long prompts"],
  ["[15]", "2020", "Dual sentence encoders (USE, ConveRT)", "Banking77 (77 intents)", "Beats BERT-Large in few-shot settings", "Classification only"],
  ["[9]", "2020", "Retrieval-augmented seq2seq (RAG)", "Open-domain QA benchmarks", "SOTA on open QA at the time", "Not tested on service replies"],
  ["[16]", "2024", "RAG over knowledge graph of tickets", "LinkedIn support tickets", "MRR +77.6%; resolution time −28.6%", "Proprietary data; no classification study"],
  ["[17]", "2025", "Intent-first vs. direct generation (T5, LLMs)", "Two public service datasets", "Explicit intent not always needed", "Limited grounding/hallucination analysis"],
  ["[8]", "2023", "QLoRA 4-bit fine-tuning", "Instruction-following benchmarks", "65B tuned on one 48 GB GPU", "General domain; not complaint-specific"],
  ["[21]", "2023", "LLM-as-a-judge (MT-Bench, Arena)", "Multi-turn dialogue", "GPT-4 judge >80% agreement with humans", "Position and verbosity bias"],
  ["[22]", "2024", "Reference-free RAG metrics (RAGAS)", "WikiEval", "Faithfulness aligned with human labels", "Depends on LLM used as scorer"],
];

// V. Gap & contribution
const s2 = [];
s2.push(H1("Research Gap and Contribution"));
s2.push(P("The review shows three gaps. (1) **Separation of tasks:** complaint studies either classify [2], [3], [14] or generate [16], [17]; few evaluate both on the same data and test set. (2) **Model scale and deployment:** strong results usually come from proprietary LLMs or 8B+ models [13], [14], which conflict with the requirement not to send customer data to external APIs; QLoRA-adapted 3B models have not been systematically compared with fine-tuned encoders for complaint routing. (3) **Grounding is rarely measured:** customer-service generation is mostly evaluated with overlap metrics such as BLEU or ROUGE [16], while faithfulness and hallucination rates, and the reliability of LLM judges [21], are seldom reported."));
s2.push(P("**Expected contributions:**"));
s2.push(BUL("A reproducible two-stage SLM pipeline that jointly classifies complaints (27 intents, 11 categories) and generates intent-conditioned, retrieval-grounded replies, runnable on a single free GPU."));
s2.push(BUL("A controlled comparison with non-generative and prompted baselines on identical splits, with an ablation of fine-tuning, retrieval, few-shot examples, intent conditioning and model size."));
s2.push(BUL("An evaluation protocol for generated replies combining overlap, semantic, faithfulness and human-validated LLM-judge scores, together with a robustness analysis under noise, imbalance and domain shift."));

// VI. Methodology
s2.push(H1("Proposed Methodology"));
s2.push(P("Fig. 1 shows the pipeline. All generative components run locally with open weights, so no customer text leaves the computing environment."));
s2.push(...FIG("arch.png", 3.2, 3.2 * 2508 / 1775, "Proposed pipeline: pre-processing, SLM classification, retrieval of intent policy cards and similar cases from the training split, grounded generation and post-check."));
s2.push(H2("Pre-processing"));
s2.push(P("Text is Unicode-normalised and whitespace-cleaned; casing and punctuation are kept because they carry tone. A regular-expression and spaCy NER pass masks e-mail addresses, phone numbers, account numbers and person names with typed placeholders. Exact and near-duplicate requests (cosine similarity ≥ 0.95 on embeddings) are removed across splits."));
s2.push(H2("Stage 1: SLM Classification"));
s2.push(P("The generative component is **fine-tuning with QLoRA** [8] of **Qwen2.5-3B-Instruct** [6] (open weights, Apache-2.0, accessed through Hugging Face Transformers). The model is trained with an instruction format that asks for the intent label of a message. At inference we use **constrained label scoring**: the log-likelihood of each of the 27 intent names is computed given the prompt and normalised with a softmax, which yields a valid probability distribution (needed for ROC-AUC and PR-AUC) and prevents invalid labels. The category is derived from the intent through the fixed Bitext mapping. Planned hyperparameters: 4-bit NF4 quantisation, LoRA rank 16, α = 32, dropout 0.05 on all attention and MLP projections, learning rate 2×10⁻⁴ with cosine schedule, 2 epochs, effective batch size 16, maximum length 512 tokens, seeds 13, 42 and 2026."));
s2.push(H2("Stage 2: Retrieval"));
s2.push(P("Two evidence sources are built from the **training split only**. (a) **Intent policy cards:** for each of the 27 intents, a short card (≤ 120 words) written by the group from the training responses, listing the steps, required placeholders and escalation rule. (b) **Similar cases:** all training (request, response) pairs embedded with **bge-small-en-v1.5** [23] and indexed with FAISS [24] (inner product on normalised vectors). For each test message we retrieve the card of the predicted intent and the top-k = 4 most similar cases, filtered to the predicted intent when possible."));
s2.push(H2("Stage 3: Grounded Generation and Post-check"));
s2.push(P("The same QLoRA-adapted model receives the complaint, the predicted intent and the retrieved evidence, and is instructed to answer only from the evidence, keep placeholders, avoid inventing amounts or dates, and recommend a human agent when the evidence is insufficient. Decoding uses temperature 0.2, top-p 0.9 and at most 256 new tokens. A rule-based post-check flags replies that drop required placeholders or contain numbers not present in the evidence; flagged replies are counted, not silently corrected, so that hallucination remains measurable."));
s2.push(H2("Baselines and Judge Model"));
s2.push(P("**B1** TF-IDF (word 1–2-grams and character 3–5-grams) with multinomial logistic regression (non-generative). **B2** DistilBERT-base-uncased [12] fine-tuned for 3 epochs (non-generative). **B3** Retrieval-only reply: the response of the nearest training neighbour is returned unchanged (non-generative generation baseline). **B4** Zero-shot and **B5** few-shot (k = 8 examples from the training split) prompting of Qwen2.5-3B-Instruct without fine-tuning. **Llama-3.1-8B-Instruct** [18], from a different model family than the generator, serves as the LLM judge to reduce self-preference bias."));

// VII. Datasets
s2.push(H1("Dataset(s)"));
s2.push(P("Table II lists the datasets. **Bitext Customer Support LLM Chatbot Training Dataset** [25] contains 26,872 English request–response pairs covering 27 intents grouped into 11 categories (e.g., ACCOUNT, ORDER, REFUND, PAYMENT, FEEDBACK), with roughly 1,000 examples per intent. Each row also carries linguistic-variation flags (e.g., colloquial, offensive, typos, abbreviations) that we use to build noisy test subsets. The data are synthetic and contain no real customer identities, which avoids the need for ethics approval. **Banking77** [15] contains 13,083 real-style online-banking queries labelled with 77 intents (10,003 train, 3,080 test); it has no reference replies and is used only for the classification part of the robustness study."));
s2.push(...tableCaption("Datasets", 2));
s2.push(TABLE(["Dataset", "Size / classes", "Fields", "Licence & access", "Use"], [
  ["Bitext Customer Support [25]", "26,872 pairs; 27 intents, 11 categories", "instruction, response, intent, category, flags", "CDLA-Sharing-1.0; public on Hugging Face", "Main train/val/test (E1–E5)"],
  ["Banking77 [15]", "13,083 queries; 77 intents", "text, label", "CC BY 4.0; public on Hugging Face", "Domain-shift test (E4)"],
], [1000, 1050, 1000, 1050, 940]));
s2.push(gap());
s2.push(P("**Links:** huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset and huggingface.co/datasets/PolyAI/banking77.", { noIndent: true }));
s2.push(P("**Splits.** Bitext is split 70/10/20 stratified by intent with seed 42 (about 18,810 / 2,687 / 5,375 examples). The test split is frozen before any experiment and is never used for training, prompt tuning, selection of few-shot examples or building the retrieval index. Banking77 keeps its official train/test split; 10% of its training set is held out for validation. **Leakage check:** after de-duplication we report the number of test items whose nearest training neighbour exceeds 0.95 cosine similarity, before and after removal."));

// VIII. Experimental design
s2.push(H1("Experimental Design"));
s2.push(P("All methods are evaluated on the same frozen test set. The configurations below are mapped to the five mandatory experiments; every configuration that involves training is run with three seeds and reported as mean ± standard deviation."));
s2.push(BUL("**E1 Baselines (≥ 2, incl. non-generative):** B1 TF-IDF + LR; B2 DistilBERT; B3 retrieval-only reply; B4/B5 zero-/few-shot Qwen2.5-3B."));
s2.push(BUL("**E2 Proposed method:** QLoRA Qwen2.5-3B + intent conditioning + RAG (k = 4) + post-check, three seeds."));
s2.push(BUL("**E3 Ablations:** A1 no fine-tuning (few-shot + RAG); A2 no retrieval; A3 retrieved cases only, no policy cards; A4 no intent conditioning (direct reply); A5 smaller models Qwen2.5-1.5B and 0.5B."));
s2.push(BUL("**E4 Robustness:** R1 noisy subset (Bitext flags for typos, abbreviations and colloquial text) plus synthetic character noise at 5% and 10%; R2 induced imbalance (six intents down-sampled to 5% in training); R3 Banking77 domain shift."));
s2.push(BUL("**E5 Output quality:** 100 stratified test replies per system rated by two humans; Llama-3.1-8B judge on 500 replies, validated on the human-rated subset."));
s2.push(P("**Metrics and reasons.** Table IV lists the metrics. For classification we report macro and per-class precision, recall and F1 plus the confusion matrix, because macro averaging gives each intent equal weight; accuracy is reported only as a secondary figure. ROC-AUC (one-vs-rest) and PR-AUC use the class probabilities from constrained scoring; PR-AUC is emphasised under the imbalance setting (R2). Differences between the proposed method and the strongest baseline are tested with McNemar’s test and 1,000-sample paired bootstrap confidence intervals for macro-F1."));
s2.push(...tableCaption("Evaluation Metrics", 4));
s2.push(TABLE(["Metric", "Reason"], [
  ["Macro / per-class P, R, F1; confusion matrix", "Equal weight per intent; shows confusable intents"],
  ["ROC-AUC, PR-AUC (macro, OvR)", "Threshold-free ranking quality; PR-AUC suits imbalance"],
  ["ROUGE-L [19]", "Lexical overlap with reference reply"],
  ["BERTScore-F1 [20]", "Semantic similarity robust to paraphrase"],
  ["Faithfulness (RAGAS-style [22])", "Share of reply claims supported by retrieved evidence"],
  ["Hallucination rate", "Share of replies with ≥ 1 unsupported claim or invented number"],
  ["Placeholder recall", "Required placeholders kept instead of fabricated details"],
  ["Rubric (1–5) + Cohen’s κ [26]", "Human-centred quality and rater reliability"],
  ["Latency, GPU hours", "Practical deployability"],
], [2300, 2740]));
s2.push(gap());
s2.push(P("**Evaluating generated text.** Automatic metrics are complemented by a five-criterion rubric scored 1–5: relevance to the request, correctness with respect to the policy card, absence of hallucination, completeness of the next steps, and tone/empathy. The two group members rate 100 stratified test replies per system independently with blinded and shuffled system identities; agreement is measured with quadratic-weighted Cohen’s κ [26], and disagreements of more than one point are discussed and logged. The LLM judge applies the same rubric to 500 replies per system with randomised order; its scores are accepted only if Spearman’s ρ with the human mean is at least 0.6 on the human-rated subset [21]."));

// IX. Expected outcomes
s2.push(H1("Expected Outcomes"));
s2.push(P("**H1 (RQ1).** Because Bitext intents are well separated, we expect B2 and the proposed model to reach macro-F1 above 0.95, and zero-shot prompting to be clearly lower because several intents are semantically close (e.g., *track_refund* vs. *get_refund*). H1 is supported if the proposed method is within one macro-F1 point of B2 (95% bootstrap interval) and at least five points above B5. **H2 (RQ2).** We expect intent conditioning and policy-card retrieval to lower the hallucination rate and raise faithfulness relative to A2 and A4, with smaller differences in ROUGE-L. H2 is supported if the hallucination rate of E2 is lower than A2 and A4 in all three seeds and the human correctness score improves by at least 0.3 points. **H3 (RQ3).** We expect TF-IDF to degrade most on noisy text and all supervised models to drop sharply on Banking77; we expect the instruction-tuned SLM, which can read label descriptions, to retain more performance under domain shift. H3 is supported if its relative macro-F1 drop is the smallest among the methods. If a hypothesis is not supported, the error analysis will report which intents and input types are responsible."));

// X. Ethics
s2.push(H1("Ethical Considerations and Risks"));
s2.push(P("Table V lists one technical risk and one mitigation for each area."));

// XI. Work plan
const s3 = [];
s3.push(H1("Work Plan"));
s3.push(P("Fig. 2 shows the schedule from proposal to presentation. The work is shared between the two group members, Mohammed and Mansour. Each member owns at least one mandatory experiment, both act as the two independent human raters in E5, and both commit to the shared GitHub repository."));

// XII. Resources
const s4 = [];
s4.push(H1("Resources and Budget"));
s4.push(P("**Compute.** Google Colab and Kaggle notebooks with an NVIDIA T4 (16 GB) are sufficient for QLoRA on a 3B model and for 4-bit inference of the 8B judge. We estimate about 6 GPU-hours per fine-tuning seed and 25–30 GPU-hours in total. **Software.** Python 3.11, PyTorch, Hugging Face Transformers, PEFT, bitsandbytes, sentence-transformers, FAISS, scikit-learn, evaluate (ROUGE, BERTScore), spaCy and matplotlib; all versions will be pinned in requirements.txt. **API.** No customer text is sent to external APIs. Table VI gives the cost estimate at an assumed rate of about 280 PKR per USD."));
s4.push(...tableCaption("Estimated Budget", 6));
s4.push(TABLE(["Item", "Cost"], [
  ["Colab / Kaggle T4 GPU (free tiers)", "USD 0"],
  ["Colab Pro, one month (optional, for queue-free runs)", "≈ USD 10 (≈ PKR 2,800)"],
  ["Optional judge cross-check with a commercial API on the synthetic Bitext data only", "≈ USD 1 (≈ PKR 280)"],
  ["GitHub private repository, open-weight models and datasets", "USD 0"],
  ["**Total (upper bound)**", "**≈ USD 11 (≈ PKR 3,100)**"],
], [3440, 1600]));

// Ethics table (full-width)
const ethicsTable = [
  ...tableCaption("Ethical Risks and Mitigations", 5),
  TABLE(["Area", "Technical risk", "Mitigation"], [
    ["Privacy", "Real deployment data may contain names, account numbers and contact details that leak into prompts, logs or model weights.", "Use only public synthetic/benchmark data; automatic PII masking before any processing; local open-weight models, so no text is sent to third-party APIs."],
    ["Bias", "Colloquial, non-native or offensive phrasings may be classified worse, so some customers receive wrong routing or poorer replies.", "Report per-flag (colloquial, typos, offensive) and per-intent F1; analyse failure cases by input style; discuss gaps in the report."],
    ["Hallucination", "The generator may invent refund periods, fees or order details that contradict policy.", "Policy-card grounding, explicit placeholders, numeric post-check, hallucination rate as a primary metric, and human-in-the-loop recommendation for flagged replies."],
    ["Misuse", "Fully automatic replies could be used to deflect legitimate complaints or to mass-produce misleading responses.", "Position the system as an agent-assist draft tool; always expose the predicted intent and evidence; escalation rule for complaints and low-confidence predictions."],
    ["Data licensing", "Using data outside licence terms or redistributing it incorrectly.", "Verify licences (CDLA-Sharing-1.0, CC BY 4.0); cite sources; share only derived splits and code, with attribution, in the repository."],
  ], [1300, 4300, 4840], { size: 16 }),
  gap(),
];
const litTable = [
  ...tableCaption("Comparison of Reviewed Studies", 1),
  TABLE(["Ref.", "Year", "Method", "Dataset", "Result", "Limitation"], litRows, [600, 600, 2500, 2000, 2100, 2640], { size: 15 }),
  gap(),
];
const ganttFig = FIG("gantt.png", 7.0, 7.0 * 960 / 2160, "Gantt chart of the work plan (weeks W1–W13, from proposal to presentation). Colours indicate the responsible member (grey: both members); dashed lines mark the Part 1 and Part 2 deadlines.");

// ---------- References ----------
const refs = [
  "Consumer Financial Protection Bureau, “Consumer Response Annual Report: January 1 – December 31, 2024,” Washington, DC, USA, May 2025. [Online]. Available: https://www.consumerfinance.gov/data-research/research-reports/2024-consumer-response-annual-report/",
  "C. Vairetti, I. Aránguiz, S. Maldonado, J. P. Karmy, and A. Leal, “Analytics-driven complaint prioritisation via deep learning and multicriteria decision-making,” *Eur. J. Oper. Res.*, vol. 312, no. 3, pp. 1108–1118, 2024.",
  "M. Jin and N. Aletras, “Complaint identification in social media with transformer networks,” in *Proc. 28th Int. Conf. Comput. Linguistics (COLING)*, Barcelona, Spain, 2020, pp. 1765–1771.",
  "T. B. Brown *et al.*, “Language models are few-shot learners,” in *Adv. Neural Inf. Process. Syst. (NeurIPS)*, vol. 33, 2020, pp. 1877–1901.",
  "Z. Ji *et al.*, “Survey of hallucination in natural language generation,” *ACM Comput. Surv.*, vol. 55, no. 12, pp. 1–38, 2023.",
  "Qwen Team, A. Yang *et al.*, “Qwen2.5 technical report,” *arXiv preprint* arXiv:2412.15115, 2024.",
  "E. J. Hu *et al.*, “LoRA: Low-rank adaptation of large language models,” in *Proc. Int. Conf. Learn. Represent. (ICLR)*, 2022.",
  "T. Dettmers, A. Pagnoni, A. Holtzman, and L. Zettlemoyer, “QLoRA: Efficient finetuning of quantized LLMs,” in *Adv. Neural Inf. Process. Syst. (NeurIPS)*, vol. 36, 2023.",
  "P. Lewis *et al.*, “Retrieval-augmented generation for knowledge-intensive NLP tasks,” in *Adv. Neural Inf. Process. Syst. (NeurIPS)*, vol. 33, 2020, pp. 9459–9474.",
  "D. Preoţiuc-Pietro, M. Gaman, and N. Aletras, “Automatically identifying complaints in social media,” in *Proc. 57th Annu. Meeting Assoc. Comput. Linguistics (ACL)*, Florence, Italy, 2019, pp. 5008–5019.",
  "J. Devlin, M.-W. Chang, K. Lee, and K. Toutanova, “BERT: Pre-training of deep bidirectional transformers for language understanding,” in *Proc. NAACL-HLT*, Minneapolis, MN, USA, 2019, pp. 4171–4186.",
  "V. Sanh, L. Debut, J. Chaumond, and T. Wolf, “DistilBERT, a distilled version of BERT: Smaller, faster, cheaper and lighter,” *arXiv preprint* arXiv:1910.01108, 2019.",
  "X. Sun *et al.*, “Text classification via large language models,” in *Findings Assoc. Comput. Linguistics: EMNLP 2023*, Singapore, 2023.",
  "M. Güllü, E. Atagün, S. Biroğul, and N. Barışçı, “Customer complaint classification with large language models,” in *Proc. 2nd Int. Conf. Artif. Intell., Comput., Data Sci. Appl. (ACDSA)*, Antalya, Türkiye, 2025, doi: 10.1109/ACDSA65407.2025.11166338.",
  "I. Casanueva, T. Temčinas, D. Gerz, M. Henderson, and I. Vulić, “Efficient intent detection with dual sentence encoders,” in *Proc. 2nd Workshop Natural Lang. Process. Conversational AI*, 2020, pp. 38–45.",
  "Z. Xu *et al.*, “Retrieval-augmented generation with knowledge graphs for customer service question answering,” in *Proc. 47th Int. ACM SIGIR Conf. Res. Develop. Inf. Retrieval*, Washington, DC, USA, 2024, pp. 2905–2909.",
  "I. Bolshinsky, S. Kupiec, A. Sasson, Y. Aperstein, and A. Apartsin, “Do large language models need intent? Revisiting response generation strategies for service assistant,” *arXiv preprint* arXiv:2509.05006, 2025.",
  "A. Dubey *et al.*, “The Llama 3 herd of models,” *arXiv preprint* arXiv:2407.21783, 2024.",
  "C.-Y. Lin, “ROUGE: A package for automatic evaluation of summaries,” in *Text Summarization Branches Out*, Barcelona, Spain, 2004, pp. 74–81.",
  "T. Zhang, V. Kishore, F. Wu, K. Q. Weinberger, and Y. Artzi, “BERTScore: Evaluating text generation with BERT,” in *Proc. Int. Conf. Learn. Represent. (ICLR)*, 2020.",
  "L. Zheng *et al.*, “Judging LLM-as-a-judge with MT-Bench and Chatbot Arena,” in *Adv. Neural Inf. Process. Syst. (NeurIPS) Datasets Benchmarks Track*, vol. 36, 2023.",
  "S. Es, J. James, L. Espinosa-Anke, and S. Schockaert, “RAGAS: Automated evaluation of retrieval augmented generation,” in *Proc. 18th Conf. Eur. Chapter Assoc. Comput. Linguistics: System Demonstrations*, St. Julian’s, Malta, 2024, pp. 150–158.",
  "S. Xiao, Z. Liu, P. Zhang, N. Muennighoff, D. Lian, and J.-Y. Nie, “C-Pack: Packed resources for general Chinese embeddings,” in *Proc. 47th Int. ACM SIGIR Conf. Res. Develop. Inf. Retrieval*, 2024, pp. 641–649.",
  "J. Johnson, M. Douze, and H. Jégou, “Billion-scale similarity search with GPUs,” *IEEE Trans. Big Data*, vol. 7, no. 3, pp. 535–547, 2021.",
  "Bitext Innovations, “Bitext customer support LLM chatbot training dataset,” Hugging Face, 2023. [Online]. Available: https://huggingface.co/datasets/bitext/Bitext-customer-support-llm-chatbot-training-dataset",
  "J. Cohen, “A coefficient of agreement for nominal scales,” *Educ. Psychol. Meas.*, vol. 20, no. 1, pp. 37–46, 1960.",
];
const refParas = refs.map((r, i) => new Paragraph({
  children: [new TextRun({ text: `[${i + 1}]\t`, font: FONT, size: 16 }), ...runs(r, { size: 16 })],
  tabStops: [{ type: "left", position: 360 }], indent: { left: 360, hanging: 360 },
  alignment: AlignmentType.JUSTIFIED, spacing: { after: 30 },
}));

const decl = [
  H1u("AI-Use Declaration"),
  P("Claude (Anthropic), an AI assistant, was used to help draft and structure the text of this proposal, to search for candidate literature and dataset documentation, and to produce Fig. 1 and Fig. 2. Every reference was checked against its publisher, ACL Anthology, arXiv or official web page. The group reviewed and edited all content and takes full responsibility for it.", { noIndent: true }),
];

// ---------- Assemble sections ----------
const page = { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1440, left: 900, right: 900 } };
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER,
  children: [new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 18 })] })] });
const two = { count: 2, space: 360, equalWidth: true };

const doc = new Document({
  styles: { default: { document: { run: { font: FONT, size: 20 } } } },
  numbering: { config: [
    { reference: "bul", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 300, hanging: 200 } } } }] },
    { reference: "obj", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "O%1.", alignment: AlignmentType.LEFT,
      style: { paragraph: { indent: { left: 400, hanging: 400 } } } }] },
  ] },
  sections: [
    { properties: { page }, children: titlePage },
    { properties: { page, type: SectionType.NEXT_PAGE }, footers: { default: footer }, children: head },
    { properties: { page, type: SectionType.CONTINUOUS, column: two }, footers: { default: footer }, children: [abstract, keywords, ...s] },
    { properties: { page, type: SectionType.CONTINUOUS }, footers: { default: footer }, children: litTable },
    { properties: { page, type: SectionType.CONTINUOUS, column: two }, footers: { default: footer }, children: s2 },
    { properties: { page, type: SectionType.CONTINUOUS }, footers: { default: footer }, children: ethicsTable },
    { properties: { page, type: SectionType.CONTINUOUS, column: two }, footers: { default: footer }, children: s3 },
    { properties: { page, type: SectionType.CONTINUOUS }, footers: { default: footer }, children: ganttFig },
    { properties: { page, type: SectionType.CONTINUOUS, column: two }, footers: { default: footer },
      children: [...s4, H1u("References"), ...refParas, ...decl] },
  ],
});
Packer.toBuffer(doc).then(b => { fs.writeFileSync("Proposal.docx", b); console.log("ok"); });
