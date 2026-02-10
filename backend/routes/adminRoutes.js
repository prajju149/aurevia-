const router = require("express").Router();
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const LabAttempt = require("../models/LabAttempt");

// Middleware: Admin only
function requireAdmin(req, res, next) {
  try {
    const token = req.headers.authorization;
    if (!token) return res.status(401).json({ message: "No token" });

    const user = jwt.verify(token, "secret");
    if (user.role !== "admin") {
      return res.status(403).json({ message: "Admin access only" });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Invalid token" });
  }
}

// GET /api/admin/progression — analytics
router.get("/progression", requireAdmin, async (req, res) => {
  const data = await LabAttempt.find()
    .populate("userId", "name email institution");

  res.json(data);
});

// GET /api/admin/users — list users
router.get("/users", requireAdmin, async (req, res) => {
  const users = await User.find({}, "-password");
  res.json(users);
});

module.exports = router;
