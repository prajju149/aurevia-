const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const usersPath = path.join(__dirname, "../data/users.json");
const JWT_SECRET = "bioskillx_secret_key"; // move to env later

const getUsers = () => {
  if (!fs.existsSync(usersPath)) return [];
  return JSON.parse(fs.readFileSync(usersPath));
};

const writeUsers = (users) => {
  const dir = path.dirname(usersPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(usersPath, JSON.stringify(users, null, 2));
};

exports.register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password)
    return res.status(400).json({ error: "All fields required" });

  const users = getUsers();
  const existingUser = users.find(u => u.email === email);
  if (existingUser)
    return res.status(400).json({ error: "User already exists" });

  const hashedPassword = await bcrypt.hash(password, 10);

  users.push({
    name,
    email,
    password: hashedPassword,
    profile: { completed: false }
  });
  try {
    writeUsers(users);
    return res.status(201).json({ success: true, message: "User registered" });
  } catch (err) {
    console.error('Failed to write users file', err);
    return res.status(500).json({ error: 'Could not save user (file write error)' });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const users = getUsers();

  const user = users.find(u => u.email === email);
  if (!user)
    return res.status(400).json({ error: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch)
    return res.status(400).json({ error: "Invalid credentials" });

  const token = jwt.sign(
    { email: user.email },
    JWT_SECRET,
    { expiresIn: "2h" }
  );

  // indicate whether profile is completed
  const profileExists = !!(user.profile && user.profile.completed);

  res.json({ success: true, token, profileCompleted: profileExists });
};

// simple auth middleware using JWT in Authorization header
exports.verifyToken = (req, res, next) => {
  const auth = req.headers.authorization || req.headers.Authorization;
  if (!auth) return res.status(401).json({ error: 'No token' });
  const parts = auth.split(' ');
  const token = parts.length === 2 && parts[0] === 'Bearer' ? parts[1] : parts[0];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // contains email
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
};

exports.getProfile = (req, res) => {
  const users = getUsers();
  const user = users.find(u => u.email === req.user.email);
  if (!user) return res.status(404).json({ error: 'User not found' });
  const { password, ...safe } = user;
  res.json({ success: true, user: safe });
};

exports.updateProfile = (req, res) => {
  const users = getUsers();
  const idx = users.findIndex(u => u.email === req.user.email);
  if (idx === -1) return res.status(404).json({ error: 'User not found' });
  const user = users[idx];
  const profile = Object.assign({}, user.profile || {}, req.body);
  profile.completed = true;
  users[idx] = { ...user, profile };
  writeUsers(users);
  const { password, ...safe } = users[idx];
  res.json({ success: true, user: safe });
};
