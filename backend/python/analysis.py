# backend/python/analysis.py
import json
import os
import sys
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')

# ----------------------------
# Read dataset path from Node
# ----------------------------
if len(sys.argv) < 2:
    print(json.dumps({"error": "Dataset path missing"}))
    sys.exit()

DATA_FILE = sys.argv[1]      # <-- NOW READING THE FILE NODE SENDS
RESULT_FILE = "result.json"
CHART_FILE = "subject_avg.png"

def safe_load(path):
    with open(path, "r", encoding="utf8") as f:
        return json.load(f)

def main():

    if not os.path.exists(DATA_FILE):
        print(json.dumps({"error": f"Dataset not found at {DATA_FILE}"}))
        return

    raw = safe_load(DATA_FILE)

    if not isinstance(raw, list):
        print(json.dumps({"error": "Invalid dataset format"}))
        return

    # Convert to dataframe
    df = pd.DataFrame(raw)

    # Make sure marks exist from 5 subjects
    subjects = ["Python", "Java", "MongoDB", "Maths", "Science"]
    for s in subjects:
        if s not in df.columns:
            df[s] = 0

        df[s] = pd.to_numeric(df[s], errors="coerce").fillna(0)

    # Compute totals/percentage
    df["total"] = df[subjects].sum(axis=1)
    df["percentage"] = df["total"] / 5

    # Summary
    total_students = len(df)
    average_percentage = float(df["percentage"].mean()) if total_students else 0
    pass_rate = float((df["percentage"] >= 40).mean() * 100) if total_students else 0

    topper = ""
    if total_students:
        topper_row = df.loc[df["percentage"].idxmax()]
        topper = topper_row.get("name", "")

    subject_avg = df[subjects].mean().tolist()

    # Generate bar chart
    plt.figure(figsize=(8,4))
    plt.bar(subjects, subject_avg, color="skyblue")
    plt.ylim(0,100)
    plt.title("Average Marks per Subject")
    plt.ylabel("Average")
    plt.tight_layout()
    plt.savefig(CHART_FILE)
    plt.close()

    # Write output JSON
    result = {
        "total_students": total_students,
        "average_percentage": average_percentage,
        "pass_rate": pass_rate,
        "topper": topper,
        "subject_avg": subject_avg
    }

    with open(RESULT_FILE, "w", encoding="utf8") as f:
        json.dump(result, f, indent=2)

    print(json.dumps(result))

if __name__ == "__main__":
    main()
