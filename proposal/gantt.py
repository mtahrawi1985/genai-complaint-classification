import matplotlib; matplotlib.use("Agg")
import matplotlib.pyplot as plt
plt.rcParams["font.family"]="Liberation Serif"
tasks=[("Proposal writing & literature review","Both",1,2),
("Data download, EDA, splits, leakage checks","Mansour",2,2),
("Baselines: TF-IDF+LR, DistilBERT, retrieval reply","Mansour",3,2),
("Prompting & RAG pipeline (zero/few-shot)","Mohammed",3,3),
("QLoRA fine-tuning of Qwen2.5-3B (3 seeds)","Mohammed",5,3),
("Ablations (E3) & robustness tests (E4)","Mansour",6,3),
("Human rating + LLM-as-judge validation (E5)","Both",8,2),
("Error analysis & report writing","Both",9,3),
("Code clean-up, README, GitHub, submission","Mohammed",11,1),
("Slides, live demo & rehearsal (Part 3)","Both",12,2)]
col={"Both":"#7F7F7F","Mohammed":"#4C72B0","Mansour":"#55A868"}
fig,ax=plt.subplots(figsize=(7.2,3.2),dpi=300)
for i,(t,m,s,d) in enumerate(tasks):
    ax.barh(i,d,left=s-0.5,color=col[m],height=0.6,edgecolor="white")
    ax.text(s-0.5+d+0.1,i,m,va="center",fontsize=7)
ax.set_yticks(range(len(tasks))); ax.set_yticklabels([t[0] for t in tasks],fontsize=7.5)
ax.invert_yaxis(); ax.set_xticks(range(1,14)); ax.set_xticklabels([f"W{i}" for i in range(1,14)],fontsize=7.5)
ax.set_xlim(0.5,14.6); ax.grid(axis="x",ls=":",lw=0.5)
for s in ["top","right"]: ax.spines[s].set_visible(False)
ax.axvline(2.5,color="k",lw=0.8,ls="--"); ax.text(2.55,-0.9,"Part 1",fontsize=7)
ax.axvline(11.5,color="k",lw=0.8,ls="--"); ax.text(11.55,-0.9,"Part 2",fontsize=7)
ax.text(13.55,-0.9,"Part 3",fontsize=7,ha="right")
plt.tight_layout(); plt.savefig("gantt.png")
