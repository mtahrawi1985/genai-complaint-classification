"""Prompt builders for classification (few-shot, k=8) and reply generation (top-3 pairs)."""

CLASSIFY_SYSTEM = (
    "You classify customer complaints into exactly one category from this list: {cats}. "
    "Answer with the category name only."
)


def classify_prompt(query, examples, cats):
    """examples: list of (text, label) retrieved from the TRAINING split only."""
    shots = "\n\n".join(f"Complaint: {t}\nCategory: {l}" for t, l in examples)
    return [
        {"role": "system", "content": CLASSIFY_SYSTEM.format(cats=", ".join(cats))},
        {"role": "user", "content": f"{shots}\n\nComplaint: {query}\nCategory:"},
    ]


REPLY_SYSTEM = (
    "You are a customer support agent. Write a short, polite reply to the complaint. "
    "Use only facts stated in the complaint or the example replies; do not invent order numbers, "
    "dates, amounts or policies."
)


def reply_prompt(query, pairs):
    """pairs: list of (complaint, reply) retrieved from the TRAINING split only (top-3)."""
    ex = "\n\n".join(f"Complaint: {c}\nReply: {r}" for c, r in pairs)
    return [
        {"role": "system", "content": REPLY_SYSTEM},
        {"role": "user", "content": f"Example pairs:\n{ex}\n\nComplaint: {query}\nReply:"},
    ]
