import json
import os

INPUT = "students_dataset.json"       # your current file
OUTPUT = "students_converted.json"    # new output file

# Subject mapping
subject_map = {
    "Mathematics": "python",
    "Physics": "java",
    "Chemistry": "mongodb",
    "Biology": "maths",
    "English": "science"
}

new_data = []

with open(INPUT, "r") as f:
    old_data = json.load(f)

for s in old_data:
    new_student = {
        "id": s.get("student_id"),
        "name": s.get("name"),
        "semester": s.get("semester"),
        "python": s.get("Mathematics", 0),
        "java": s.get("Physics", 0),
        "mongodb": s.get("Chemistry", 0),
        "maths": s.get("Biology", 0),
        "science": s.get("English", 0),
        "marks": [
            s.get("Mathematics", 0),
            s.get("Physics", 0),
            s.get("Chemistry", 0),
            s.get("Biology", 0),
            s.get("English", 0)
        ]
    }
    new_data.append(new_student)

# Save new JSON
with open(OUTPUT, "w") as f:
    json.dump(new_data, f, indent=2)

print("Dataset converted successfully →", OUTPUT)
