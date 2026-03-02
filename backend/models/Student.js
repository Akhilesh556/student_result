const mongoose = require("mongoose");

const StudentSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  name: { type: String, default: "" },
  marks: { type: [Number], default: [0,0,0,0,0] }, // 5-subject array
  semester: { type: String, default: "" },
  total: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 }
});

module.exports = mongoose.model("Student", StudentSchema);
