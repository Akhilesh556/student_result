// backend/server.js
const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const path = require("path");
const fs = require("fs");
const { exec } = require("child_process");  
require("dotenv").config();

const multer = require("multer");
const csv = require("csv-parser");


// Import Student model
const Student = require("./models/Student");

const app = express();
const PORT = process.env.PORT || 4000;


app.use("/python", express.static(path.join(__dirname, "python")));

// ------------------ Middleware ------------------
app.use(cors());
app.use(bodyParser.json());
app.use(express.json());

// ------------------ MongoDB Connection ------------------
mongoose
  .connect(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/studentdb")
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

// ------------------ Frontend Serving ------------------
const frontendPath = path.join(__dirname, "../frontend");

// Serve static files from frontend
app.use(express.static(frontendPath));

// Default route to dashboard
app.get("/", (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html")); // Login page
});

// ------------------ File Upload Setup ------------------
const upload = multer({ dest: "uploads/" });

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// ------------------ API Routes ------------------

// Auth Routes
const authRoutes = require("./routes/authRoutes");
// app.use("/api/auth", authRoutes);

// Get all students
// GET students (supports optional ?search= query)
app.get("/api/students", async (req, res) => {
  try {
    const search = req.query.search;
    let query = {};
    if (search) {
      query = {
        $or: [
          { id: { $regex: search, $options: "i" } },
          { name: { $regex: search, $options: "i" } }
        ]
      };
    }
    const students = await Student.find(query).sort({ id: 1 });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Seed sample data
app.get("/api/seed", async (req, res) => {
  try {
    await Student.deleteMany({});
    await Student.insertMany([
      { id: "1", name: "Akhilesh", marks: [85, 90, 75, 80, 88] },
      { id: "2", name: "John", marks: [75, 70, 78, 82, 69] },
    ]);
    res.send("Sample Students Seeded Successfully!");
  } catch (err) {
    console.error("Seed Error:", err);
    res.status(500).send("Seeding Failed!");
  }
});

// Add student
app.post("/api/students", async (req, res) => {
  try {
    const newStudent = new Student(req.body);
    await newStudent.save();
    res.json({ message: "Student Added", student: newStudent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update student
// Update student using custom ID (S001)
// GET single student by custom id (S001 etc.)
app.get("/api/students/:id", async (req, res) => {
  try {
    const student = await Student.findOne({ id: req.params.id });
    if (!student) return res.status(404).json({ message: "Student not found" });
    res.json(student);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update student using custom id (S001)
app.put("/api/students/:id", async (req, res) => {
  try {
    const updated = await Student.findOneAndUpdate(
      { id: req.params.id },   // use custom id S001, S002
      req.body,
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Delete student
app.delete("/api/students/:id", async (req, res) => {
  try {
    await Student.findOneAndDelete({ id: req.params.id });
    res.json({ message: "Student Removed" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// Correct CSV Upload Route (maps to Python,Java,MongoDB,Maths,Science)
app.post("/api/upload", upload.single("file"), (req, res) => {
  const results = [];
  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (row) => {
      results.push({
        id: row.student_id || row.id || row.StudentID || "",
        name: row.name || row.Name || "",
        marks: [
          Number(row.Python || 0),
          Number(row.Java || 0),
          Number(row.MongoDB || row.mongodb || 0),
          Number(row.Maths || row.Mathematics || row.Maths || 0),
          Number(row.Science || row.science || 0)
        ],
        semester: row.semester || "",
        total: Number(row.total || 0),
        percentage: Number(row.percentage || 0)
      });
    })
    .on("end", async () => {
      fs.unlinkSync(req.file.path);
      await Student.deleteMany({});
      await Student.insertMany(results);
      res.json({
        message: "CSV uploaded and imported successfully",
        inserted: results.length
      });
    });
});


// Login Authentication
app.post("/api/auth/login", (req, res) => {
  const { username, password } = req.body;

  if (username === "admin" && password === "admin123") {
    const token = jwt.sign({ username }, process.env.JWT_SECRET, {
      expiresIn: "2h",
    });

    return res.json({
      success: true,
      message: "Login Successful",
      token,
    });
  }

  res.status(401).json({ success: false, message: "Invalid Username or Password" });
});


// Reports
// Reports with JWT auth
app.get("/api/reports/summary", (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "No Token Provided" });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, process.env.JWT_SECRET, async (err) => {
    if (err) return res.status(401).json({ message: "Invalid Token" });

    const students = await Student.find();

    const total = students.length;
    const passRate =
      total > 0
        ? (students.filter(s => s.marks.reduce((a, b) => a + b, 0) / 5 >= 40).length / total) * 100
        : 0;

    const avgPerSubject = students.length > 0 ?
      students.reduce((acc, s) => {
        return acc.map((v, i) => v + (s.marks[i] || 0));
      }, [0, 0, 0, 0, 0]).map(v => v / students.length)
      : [0, 0, 0, 0, 0];

    const topper = students.sort((a, b) =>
      b.marks.reduce((x, y) => x + y, 0) - a.marks.reduce((x, y) => x + y, 0)
    )[0] || null;

    res.json({ total, passRate, avgPerSubject, topper });
  });
});

app.get("/api/import-json", async (req, res) => {
  try {
    const filePath = path.join(__dirname, "data", "students_dataset.json");

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: "JSON dataset file not found" });
    }

    const raw = fs.readFileSync(filePath, "utf8");
    const json = JSON.parse(raw);

    // ---- FIX REQUIRED ID FIELD + MARKS MAPPING ----
    const docs = json.map(item => ({
      id: item.student_id || item.id || item.studentId || "",
      name: item.name || "",
      marks: [
        Number(item.Python || item.python || 0),
        Number(item.Java || item.java || 0),
        Number(item.MongoDB || item.mongodb || 0),
        Number(item.Maths || item.Mathematics || 0),
        Number(item.Science || item.science || 0)
      ],
      semester: item.semester || "",
      total: Number(item.total || 0),
      percentage: Number(item.percentage || 0)
    }));

    await Student.deleteMany({});
    await Student.insertMany(docs);

    res.json({ message: "JSON dataset imported successfully", count: docs.length });

  } catch (err) {
    console.error("Import JSON error:", err);
    res.status(500).json({ message: "Import failed", error: err.message });
  }
});

// serve python outputs (images + result json)
app.use("/python", express.static(path.join(__dirname, "python")));

// Export/copy JSON into python folder then run Python analysis (Option A)
app.get("/api/run-ds-analysis", async (req, res) => {
  try {
    // STEP 1: Fetch students from MongoDB
    const students = await Student.find();

    // STEP 2: Convert to Python-friendly JSON
    const formatted = students.map(s => ({
      student_id: s.id,
      name: s.name,
      semester: s.semester,
      Python: s.marks?.[0] || 0,
      Java: s.marks?.[1] || 0,
      MongoDB: s.marks?.[2] || 0,
      Maths: s.marks?.[3] || 0,
      Science: s.marks?.[4] || 0
    }));

    // STEP 3: Save JSON for python
    const jsonPath = path.join(__dirname, "python", "students_live.json");
    fs.writeFileSync(jsonPath, JSON.stringify(formatted, null, 2));

    // STEP 4: Run python with LIVE DATA
    const pythonScript = path.join(__dirname, "python", "analysis.py");

    exec(`py "${pythonScript}" "${jsonPath}"`, (err, stdout, stderr) => {
      if (err) {
        console.log("PYTHON ERROR:", stderr);
        return res.status(500).json({ error: stderr });
      }

      const resultPath = path.join(__dirname, "python", "result.json");

      if (!fs.existsSync(resultPath)) {
        return res.status(500).json({ error: "result.json not created" });
      }

      const result = JSON.parse(fs.readFileSync(resultPath, "utf8"));
      res.json(result);
    });

  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});



// ------------------ Start Server ------------------
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
