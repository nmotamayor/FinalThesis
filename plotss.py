import json
import pandas as pd
import matplotlib.pyplot as plt
import seaborn as sns
from collections import Counter

# Load Slither report
with open("slither-report.json", "r") as f:
    data = json.load(f)

# Count issues by type
detectors = data["results"]["detectors"]
issue_counts = Counter([d["check"] for d in detectors])
summary_df = pd.DataFrame(issue_counts.items(), columns=["Issue Type", "Count"]).sort_values(by="Count", ascending=False)

# Plot styling
sns.set_theme(style="whitegrid")

# Create bar chart
plt.figure(figsize=(12, 6))
chart = sns.barplot(x="Issue Type", y="Count", data=summary_df, palette="deep")

# Annotate bar tops
for p in chart.patches:
    height = int(round(p.get_height()))
    chart.annotate(str(height),
                   (p.get_x() + p.get_width() / 2., height),
                   ha='center', va='center',
                   xytext=(0, 9),
                   textcoords='offset points',
                   fontsize=10)

# Add titles and labels
plt.title("Summary of Issues Detected by Slither", fontsize=16, fontweight='bold')
plt.xlabel("Issue Type", fontsize=12)
plt.ylabel("Count", fontsize=12)
plt.xticks(rotation=45, ha='right')
plt.tight_layout()
plt.grid(axis='y')

# Show plot
plt.show()
