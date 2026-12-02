# Generative AI course project: Customer Complaint Classification and Response Generation

Team: Mohammed Jamil Altahrawi and Mansour (2 members).
Course: Generative AI, Riphah International University, Dr. Imran Khan.

## Layout
- `proposal/`: Part 1 proposal as submitted (EN + AR), build scripts and figures. Source of truth for the approved design.
- `report/`: Part 2 final IEEE report (to be built from the same title page layout).
- `code/`: pipeline code, `requirements.txt`, reproduction steps.
- `results/`: raw predictions, logs and metric files behind every number in the report.
- `DECISIONS.md`: the approved design. Read before changing anything.

## Reproducing the proposal
    cd proposal
    node build.js        # English proposal (Proposal.docx)
    node build_ar.js     # Arabic translation (Proposal_AR.docx)
    python3 gantt.py     # Gantt chart
    dot -Tpng arch.dot -o arch.png
