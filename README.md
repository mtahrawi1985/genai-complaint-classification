# Generative AI course project: Customer Complaint Classification and Response Generation

Team: Mohammed Jamil Altahrawi (77449) and Mansour B M Abuiteiwi (79707).
Course: Generative AI, Riphah International University, Dr. Imran Khan.

## Layout
- `proposal/`: Part 1 proposal as submitted (`Part1_Proposal_SUBMITTED.pdf`), sources (`source/`) and figures (`figures/`).
- `report/`: Part 2 report. `OUTLINE.md` tracks sections and status.
- `code/`: pipeline. `config.py` holds every design value; read `DECISIONS.md` before changing anything.
- `results/`: splits, predictions, and metric files behind every number in the report.
- `DECISIONS.md`: the approved design as submitted.

## Reproduce (Colab or Kaggle, T4 GPU)
    pip install -r code/requirements.txt
    cd code
    python data_split.py          # splits + leakage check -> results/splits
    python baseline_tfidf.py      # B1 -> results/metrics
    python run_llm.py E1          # few-shot, k=8 -> results/predictions
    python run_llm.py A1 ...      # ablations (see DECISIONS.md)

Status: scripts compile; the LLM runs have not yet been executed. No results are reported until they are.
