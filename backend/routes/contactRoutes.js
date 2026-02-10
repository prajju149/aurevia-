const express = require("express");
const router = express.Router();
const { saveContact } = require("../controllers/contactController");

router.post("/", saveContact);

router.post("/", (req, res) => {
  console.log(req.body);
  res.status(200).json({ message: "Contact saved" });
});

module.exports = router;
