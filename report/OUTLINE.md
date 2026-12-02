# Part 2 report: outline and status

Format: IEEE conference template, 8-12 pages excluding references and appendix, 10-11 pt. Build from the IEEE template (not a hand-made imitation). Final file name: `77449_79707_Part2.pdf` (report) inside `77449_79707_Part2.zip` with `code/`, `results/`, and the GitHub link.

## Sections
| # | Section | Status |
|---|---|---|
| 1 | Introduction and contributions | Draft from proposal |
| 2 | Related work (at least 10 papers, cited in IEEE style) | Draft from proposal; verify each reference |
| 3 | Dataset and split (Bitext, 26,872 pairs, 11 categories, 70/10/20, seed 42, leakage check) | Code ready (`code/data_split.py`); numbers pending run |
| 4 | Methods (few-shot classification k=8, label scoring; retrieval-grounded replies top-3; decoding settings) | Prompts in `code/prompts.py`; pending run |
| 5 | Experimental setup (seeds 13, 42, 2026; hardware; runtime) | Pending run |
| 6 | Results: E1 main, E2 baselines B1/B2, E3 ablations A1-A3, E4 robustness, E5 human evaluation | Pending run |
| 7 | Error analysis | Pending predictions |
| 8 | Discussion, limitations, "Changes from Proposal" | Pending |
| 9 | AI-use declaration (accurate; see Notes) | Must be written by the team |
| 10 | Conclusion | Last |
| | References (IEEE) | Verify every entry against its source |
| | Appendix: prompts, config, logs | Pending |

## Mandatory checks before submission
- Experiments E1-E5 run by the team, with raw predictions in `results/`.
- Every number in the report traces to a file in `results/`.
- Each seed-based result shows mean and standard deviation over 3 seeds where applicable.
- McNemar test reported for paired comparisons.
- Cohen's kappa (quadratic weighted) reported for human evaluation.
- Commits from both members in the GitHub repository.
- Contribution table included.

## Notes
- The proposal's AI-use declaration must be reviewed with Dr. Imran Khan. Part 2 declaration must state exactly which tools were used and for what (course policy: language polishing only).
- No result is written into the report before the run exists.
