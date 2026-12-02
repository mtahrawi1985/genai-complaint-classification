"""Single source of truth for the approved design (see DECISIONS.md).
Every script imports from here; do not hard-code these values elsewhere."""

import os

# Works as a script (__file__ defined) and in a notebook (run from code/).
try:
    _HERE = os.path.dirname(os.path.abspath(__file__))
except NameError:
    _HERE = os.getcwd()
RESULTS = os.path.abspath(os.path.join(_HERE, "..", "results"))

DATASET_ID = "bitext/Bitext-customer-support-llm-chatbot-training-dataset"
LLM_ID = "Qwen/Qwen2.5-3B-Instruct"        # prompting only, no fine-tuning
LLM_SMALL_ID = "Qwen/Qwen2.5-1.5B-Instruct"  # ablation A3
EMBED_ID = "BAAI/bge-small-en-v1.5"
BERT_ID = "distilbert-base-uncased"

SEEDS = [13, 42, 2026]
SPLIT = {"train": 0.70, "dev": 0.10, "test": 0.20}
SPLIT_SEED = 42
LEAKAGE_COS = 0.95
TEST_SIZE = None          # not used: evaluation set = all leakage-free test items (see DECISIONS.md)
REPLY_EVAL_SIZE = 300     # reply-metric subset of the test sample

FEWSHOT_K = 8             # classification examples retrieved per query
REPLY_TOPK = 3            # complaint-reply pairs in the reply prompt
TEMPERATURE = 0.2
TOP_P = 0.9
MAX_NEW_TOKENS = 200

CATEGORIES = [
    "ACCOUNT", "CANCEL", "CONTACT", "DELIVERY", "FEEDBACK", "INVOICE",
    "ORDER", "PAYMENT", "REFUND", "SHIPPING", "SUBSCRIPTION",
]
