import json
import os


sub_name = ["Python", "Java", "MongoDB", "Maths", "Science"]
num_sub = len(sub_name)
pass_mark = 35
pass_per = 35.0

data_file = "stud_data.json"

# Data store
students = {}  # dictionary
undo_stack = []  # stack for undo delete

# file
def save_data():
    with open(data_file, "w") as f:
        json.dump(students, f)
    print("Data saved.")

def load_data():
    global students
    if os.path.exists(data_file):
        with open(data_file, "r") as f:
            students = json.load(f)
        print("Previous data loaded")
    else:
        print("No previous data found")
 

def calculate_total_and_per(marks):
    total = sum(marks)
    percentage = (total / (100 * num_sub)) * 100
    return total, percentage

def determine_grade(percentage):
    if percentage >= 80: return "A"
    if percentage >= 65: return "B"
    if percentage >= 50: return "C"
    if percentage >= 35: return "D"
    return "E"

def clamp_mark(m):
    if m < 0 or m > 100:
        raise ValueError("Marks must be 0 to 100 only")
    return m


def input_marks():
    marks = []
    for s in sub_name:
        while True:
            try:
                m = int(input(f"Enter marks for {s}: ").strip())
                m = clamp_mark(m)
                marks.append(m)
                break
            except ValueError:
                print("Enter valid number 0-100")
    return marks


def add_stud():
    sid = input("Enter student ID: ").strip()
    if sid in students:
        print("Student id already exists")
        return

    name = input("Enter student name: ").strip()
    marks = input_marks()
    students[sid] = {"name": name, "marks": marks}
    undo_stack.append(("add", sid))
    save_data()
    print("Student added successfully")

def update_stud():
    sid = input("Enter id to update: ").strip()
    if sid not in students:
        print("Student not found")
        return

    new_name = input("Enter new name otherwise leave empty: ").strip()
    if new_name:
        students[sid]["name"] = new_name

    if input("Change marks (y/n): ").strip() == "y":
        students[sid]["marks"] = input_marks()

    save_data()
    print("Student updated")

def delete_stud():
    sid = input("Enter id to delete: ").strip()
    if sid not in students:
        print("No such student")
        return

    undo_stack.append(("del", sid, students[sid]))
    del students[sid]
    save_data()
    print("Student deleted")

def undo_last_action():
    if not undo_stack:
        print("Nothing to undo")
        return

    action = undo_stack.pop()
    if action[0] == "add":
        del students[action[1]]
        print("Undo add successful")
    elif action[0] == "del":
        students[action[1]] = action[2]
        print("Undo delete successful")
    
    save_data()

# Searching

def search_by_name():
    name = input("Enter name to search: ").strip().lower()
    found = False
    for sid, info in students.items():
        if info["name"].lower() == name:
            found = True
            marks = info["marks"]
            total, percent = calculate_total_and_per(marks)
            grade = determine_grade(percent)
            result = "Pass" if percent >= pass_per else "Fail"
            print(f"Found: {sid} | {info['name']} | {percent:.2f}% | {grade} | {result}")
    if not found:
        print(" No student found")

# Sorting

def bubble_sort_per():
    arr = []
    for sid, info in students.items():
        total, percent = calculate_total_and_per(info["marks"])
        arr.append([sid, info["name"], percent])

    n = len(arr)
    for i in range(n):
        for j in range(n - i - 1):  # compare value
            if arr[j][2] < arr[j + 1][2]: # descending order
                arr[j], arr[j + 1] = arr[j + 1], arr[j]  # swaping

    print("\nSorted by percentage:")
    for a in arr:
        print(f"{a[0]} | {a[1]} | {a[2]:.2f}%")
    print()

def insertion_sort_name():
    arr = list(students.items())
    for i in range(1, len(arr)):
        key = arr[i]
        j = i - 1 # compare with previous index
        while j >= 0 and arr[j][1]["name"].lower() > key[1]["name"].lower(): # swap ke liye shift karta rahega
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key

    print("\nSorted by Name (Insertion sort):")
    for sid, info in arr:
        print(f"{sid} | {info['name']}")
    print()

# Report

def student_report():
    sid = input("Enter student id: ").strip()
    if sid not in students:
        print("Not found")
        return

    info = students[sid]
    marks = info["marks"]
    total, percent = calculate_total_and_per(marks)
    grade = determine_grade(percent)
    result = "Pass" if percent >= pass_per else "Fail"

    print("\n----- Student Report -----")
    print(f"ID: {sid}")
    print(f"Name: {info['name']}")
    for s, m in zip(sub_name, marks):
        print(f"{s}: {m}")
    print(f"Total: {total}")
    print(f"Percentage: {percent:.2f}%")
    print(f"Grade: {grade}")
    print(f"Result: {result}")
    print("-----------------------\n")

def display_all():
    if not students:
        print("No data")
        return

    print("\n----- All students -----")
    print("ID   | Name       | %       | Grade | Result")
    print("-----------------------------------------------")

    for sid, info in students.items():
        marks = info["marks"]
        total, percent = calculate_total_and_per(marks)
        grade = determine_grade(percent)
        result = "Pass" if percent >= pass_per else "Fail"
        print(f"{sid:4} | {info['name']:<10} | {percent:6.2f}% |  {grade}    | {result}")

    print("-----------------------------------------------\n")


# Class analysis

def class_analysis():
    if not students:
        print("No records")
        return

    total_students = len(students)
    subject_totals = [0] * num_sub
    stud_percent_list = []
    pass_count = 0
    fail_list = []

    for sid, info in students.items():
        marks = info["marks"]
        for i in range(num_sub):
            subject_totals[i] += marks[i]

        total, percent = calculate_total_and_per(marks)
        stud_percent_list.append([sid, info["name"], percent])

        if percent >= pass_per:
            pass_count += 1
        else:
            fail_list.append(info["name"])

    subject_avg = [st / total_students for st in subject_totals]

    stud_percent_list.sort(key=lambda x: x[2], reverse=True)

    topper = stud_percent_list[0]
    lowest = stud_percent_list[-1]
    pass_rate = (pass_count / total_students) * 100

    print("\n----- Class analysis -----")
    for i in range(num_sub):
        print(f"{sub_name[i]} Average: {subject_avg[i]:.2f}")
    print(f"\nPass Rate: {pass_rate:.2f}% ({pass_count}/{total_students})")
    print(f"Topper: {topper[0]} | {topper[1]} | {topper[2]:.2f}%")
    print(f"Lowest: {lowest[0]} | {lowest[1]} | {lowest[2]:.2f}%")

    if fail_list:
        print("\nFailed students:")
        for name in fail_list:
            print(f"- {name}")
    else:
        print("No failures!")

    print("--------------------------\n")



def menu():
    while True:
        print("\n------- MENU -------")
        print("1. Add student")
        print("2. Update student")
        print("3. Delete student")
        print("4. Undo last action (Stack)")
        print("5. Search by name")
        print("6. Sort by percentage")
        print("7. Sort by name")
        print("8. View student report")
        print("9. View all students")
        print("10. Class analysis")
        print("11. Exit")
        print("---------------------------")

        choice = input("Enter choice: ")

        if choice == "1":
             add_stud()

        elif choice == "2":
             update_stud()

        elif choice == "3":
             delete_stud()

        elif choice == "4":
             undo_last_action()

        elif choice == "5":
             search_by_name()

        elif choice == "6":
             bubble_sort_per()

        elif choice == "7":
             insertion_sort_name()

        elif choice == "8":
             student_report()

        elif choice == "9":
             display_all()

        elif choice == "10":
             class_analysis()

        elif choice == "11":
             break
        
        else: print("Invalid choice")


if __name__ == "__main__":
    load_data()
    menu()
