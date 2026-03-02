const mongoose = require("mongoose");
const Student = require("./models/Student");

// Change DB name if different
const MONGO_URI = "mongodb://127.0.0.1:27017/student_db";

mongoose.connect(MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch(err => console.error("MongoDB Error:", err));

async function seedData() {
  try {
    console.log("Clearing old records...");
    await Student.deleteMany({});

    const students = [];
    for (let i = 1; i <= 100; i++) {
      students.push({
        id: i,
        name: "Student_" + i,
        marks: [
          Math.floor(Math.random() * 41) + 60,
          Math.floor(Math.random() * 41) + 60,
          Math.floor(Math.random() * 41) + 60,
          Math.floor(Math.random() * 41) + 60,
          Math.floor(Math.random() * 41) + 60
        ]
      });
    }

    await Student.insertMany(students);
    console.log("🎯 100 Students Inserted Successfully!");
    process.exit();
  } catch (err) {
    console.error("❌ Seed Error:", err);
    process.exit(1);
  }
}

seedData();
