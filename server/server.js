const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'], allowedHeaders: ['Content-Type'] }));
app.use(express.json());

// Health endpoint
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

// Single endpoint compatible with existing frontend contract
app.post('/api/auth', async (req, res) => {
  try {
    const { action, name, email, password } = req.body || {};
    if (!action || !email || !password || (action === 'signup' && !name)) {
      return res.status(400).json({ success: false, message: 'Missing fields', data: null });
    }

    if (action === 'signup') {
      const existing = await db.getUserByEmail(email);
      if (existing) {
        return res.json({ success: false, message: 'Email already registered', data: null });
      }
      const passwordHash = await bcrypt.hash(password, 10);
      const created = await db.createUser({ name, email, passwordHash });
      return res.json({ success: true, message: 'Account created successfully', data: { name: created.name, email: created.email } });
    }

    if (action === 'login') {
      const user = await db.getUserByEmail(email);
      if (!user) {
        return res.json({ success: false, message: 'Email not found', data: null });
      }
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) {
        return res.json({ success: false, message: 'Invalid password', data: null });
      }
      await db.updateLastLogin(email);
      return res.json({ success: true, message: 'Login successful', data: { name: user.name, email: user.email } });
    }

    return res.status(400).json({ success: false, message: 'Invalid action', data: null });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Server error: ' + err.message, data: null });
  }
});

app.listen(PORT, () => {
  console.log(`VoiceFlow API listening on http://localhost:${PORT}`);
});
