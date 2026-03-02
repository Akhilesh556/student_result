const express = require("express");
const router = express.Router();
const Student = require("../models/Student");

// GET students (admin)
router.get("/students", async (req, res) => {
  const semester = req.query.semester;
  const students = await Student.find(semester ? { semester } : {});
  res.json(students);
});

// GET student by ID (student dashboard)
router.get("/student/:id", async (req, res) => {
  const student = await Student.findOne({ student_id: req.params.id });
  res.json(student);
});

// Admin upload JSON
router.post("/upload-json", async (req, res) => {
  try {
    const students = req.body;

    for (const s of students) {
      const marks = {
        Mathematics: s.Mathematics,
        Physics: s.Physics,
        Chemistry: s.Chemistry,
        Biology: s.Biology,
        English: s.English
      };

      const total = Object.values(marks).reduce((a, b) => a + b, 0);
      const percentage = total / 5;

      await Student.findOneAndUpdate(
        { student_id: s.student_id },
        {
          name: s.name,
          semester: s.semester,
          marks,
          total,
          percentage
        },
        { upsert: true }
      );
    }

    res.json({ message: "Upload successful!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin update marks
router.put("/student/:id/marks", async (req, res) => {
  const marks = req.body;
  const total = Object.values(marks).reduce((a, b) => a + b, 0);
  const percentage = total / 5;

  await Student.findOneAndUpdate(
    { student_id: req.params.id },
    { marks, total, percentage }
  );

  res.json({ message: "Marks updated!" });
});

module.exports = router;
