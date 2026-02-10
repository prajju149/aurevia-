const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "../data/contacts.json");

exports.saveContact = (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: "Name and Email are required" });
  }

  const newEntry = {
    name,
    email,
    message,
    timestamp: new Date().toISOString()
  };

  let existingData = [];

  if (fs.existsSync(dataPath)) {
    existingData = JSON.parse(fs.readFileSync(dataPath));
  }

  existingData.push(newEntry);

  fs.writeFileSync(dataPath, JSON.stringify(existingData, null, 2));

  res.status(201).json({
    success: true,
    message: "Pilot request received"
  });
};
