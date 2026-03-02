const express = require("express");
const router = express.Router();

const adminUser = {
  username: "admin",
  password: "admin123",
};

// Login Endpoint
router.post("/login", (req, res) => {
  const { username, password } = req.body;
  
  if (username === adminUser.username && password === adminUser.password) {
    res.json({ message: "Login Successful" });
  } else {
    res.status(401).json({ message: "Invalid Credentials" });
  }
});

module.exports = router;
