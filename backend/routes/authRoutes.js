const express = require("express");
const router = express.Router();
const { register, login, verifyToken, getProfile, updateProfile } = require("../controllers/authController");

router.post("/register", register);
router.post("/login", login);
router.get('/profile', verifyToken, getProfile);
router.post('/profile', verifyToken, updateProfile);

module.exports = router;
