const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../database/db');
const { JWT_SECRET, authMiddleware } = require('../middleware/auth');

const router = express.Router();

// Cadastro
router.post('/register', (req, res) => {
  const { name, phone, password } = req.body;

  if (!name || !phone || !password) {
    return res.status(400).json({ error: 'Preencha todos os campos' });
  }

  if (name.trim().length < 2) {
    return res.status(400).json({ error: 'Nome deve ter pelo menos 2 caracteres' });
  }

  const cleanPhone = phone.replace(/\D/g, '');
  if (cleanPhone.length < 10 || cleanPhone.length > 11) {
    return res.status(400).json({ error: 'Telefone inválido' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
  }

  const db = getDb();
  const exists = db.prepare('SELECT id FROM users WHERE phone = ?').get(cleanPhone);
  if (exists) {
    return res.status(409).json({ error: 'Telefone já cadastrado' });
  }

  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO users (name, phone, password) VALUES (?, ?, ?)').run(name.trim(), cleanPhone, hash);

  const token = jwt.sign({ id: result.lastInsertRowid, name: name.trim(), phone: cleanPhone, role: 'user' }, JWT_SECRET, { expiresIn: '7d' });

  res.status(201).json({ token, user: { id: result.lastInsertRowid, name: name.trim(), phone: cleanPhone, role: 'user' } });
});

// Login
router.post('/login', (req, res) => {
  const { phone, password } = req.body;

  if (!phone || !password) {
    return res.status(400).json({ error: 'Preencha todos os campos' });
  }

  const cleanPhone = phone.replace(/\D/g, '');
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(cleanPhone);

  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Telefone ou senha incorretos' });
  }

  const token = jwt.sign({ id: user.id, name: user.name, phone: user.phone, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

  res.json({ token, user: { id: user.id, name: user.name, phone: user.phone, role: user.role } });
});

// Me
router.get('/me', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

module.exports = router;
