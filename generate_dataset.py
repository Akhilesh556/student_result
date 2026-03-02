import pandas as pd
import random
import json

def generate_dataset():
    num_students = 100
    subjects = ["Python", "Java", "MongoDB", "Math", "Science"]
    data = []

    # 60 pass students (percentage >= 40)
    for i in range(60):
        marks = [random.randint(50, 100) for _ in subjects]
        total = sum(marks)
        percent = round(total / (len(subjects) * 100) * 100, 2)
        data.append([i + 1, f"Student_{i+1}", *marks, percent, "Pass"])

    # 40 fail students (percentage < 40)
    for i in range(40):
        marks = [random.randint(0, 39) for _ in subjects]
        total = sum(marks)
        percent = round(total / (len(subjects) * 100) * 100, 2)
        data.append([60 + i + 1, f"Student_{60+i+1}", *marks, percent, "Fail"])

    columns = ["ID", "Name"] + subjects + ["Percentage", "Result"]
    df = pd.DataFrame(data, columns=columns)

    # Save to CSV
    df.to_csv("student_dataset.csv", index=False)

    # Save to JSON
    df.to_json("student_dataset.json", orient="records", indent=4)

    print("✔ Dataset generated successfully!")
    print("📂 Files created: student_dataset.csv & student_dataset.json")

if __name__ == "__main__":
    generate_dataset()
