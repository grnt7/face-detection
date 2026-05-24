require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

const users = new Map();
let nextId = 1;

const sanitizeUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  entries: user.entries,
  joined: user.joined,
});

app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'Face detection API is running' });
});

app.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json('Name, email, and password are required');
  }

  if (users.has(email)) {
    return res.status(400).json('Unable to register');
  }

  const hash = await bcrypt.hash(password, 10);
  const user = {
    id: nextId++,
    name,
    email,
    password: hash,
    entries: 0,
    joined: new Date().toDateString(),
  };

  users.set(email, user);
  res.json(sanitizeUser(user));
});

app.post('/signin', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json('Email and password are required');
  }

  const user = users.get(email);
  if (!user) {
    return res.status(400).json('Unable to sign in');
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    return res.status(400).json('Unable to sign in');
  }

  res.json(sanitizeUser(user));
});

app.put('/image', (req, res) => {
  const { id } = req.body;

  if (!id) {
    return res.status(400).json('User id is required');
  }

  const user = [...users.values()].find((entry) => entry.id === id);
  if (!user) {
    return res.status(404).json('User not found');
  }

  user.entries += 1;
  res.json(user.entries);
});

const server = app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Port ${PORT} is already in use. Run "npm run stop" and try again.`);
    process.exit(1);
  }

  throw error;
});
