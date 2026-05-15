const express = require('express');
const { getDb } = require('../database/db');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { emitirMoedas } = require('../../../../../shared/wallet-emit');

const router = express.Router();

const MAX_CONTENT_LENGTH = 300;
const MAX_RECIPIENT_LENGTH = 80;

// Usuário: enviar mensagem
router.post('/', authMiddleware, (req, res) => {
  const { recipient, content } = req.body;

  if (!recipient || !content) {
    return res.status(400).json({ error: 'Destinatário e mensagem são obrigatórios' });
  }

  if (recipient.trim().length < 2) {
    return res.status(400).json({ error: 'Nome do destinatário muito curto' });
  }

  if (recipient.trim().length > MAX_RECIPIENT_LENGTH) {
    return res.status(400).json({ error: `Destinatário deve ter no máximo ${MAX_RECIPIENT_LENGTH} caracteres` });
  }

  if (content.trim().length < 5) {
    return res.status(400).json({ error: 'Mensagem muito curta' });
  }

  if (content.trim().length > MAX_CONTENT_LENGTH) {
    return res.status(400).json({ error: `Mensagem deve ter no máximo ${MAX_CONTENT_LENGTH} caracteres` });
  }

  const db = getDb();
  const result = db.prepare('INSERT INTO messages (user_id, recipient, content) VALUES (?, ?, ?)').run(req.user.id, recipient.trim(), content.trim());

  const message = db.prepare('SELECT * FROM messages WHERE id = ?').get(result.lastInsertRowid);
  emitirMoedas(req.user.id, 'mensagem');
  res.status(201).json({ message });
});

// Usuário: ver suas mensagens
router.get('/my', authMiddleware, (req, res) => {
  const db = getDb();
  const messages = db.prepare('SELECT * FROM messages WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json({ messages });
});

// Admin: ver todas as mensagens
router.get('/all', adminMiddleware, (req, res) => {
  const { status } = req.query;
  const db = getDb();

  let query = `
    SELECT m.*, u.name as user_name, u.phone as user_phone
    FROM messages m
    JOIN users u ON m.user_id = u.id
  `;

  const params = [];
  if (status && status !== 'all') {
    query += ' WHERE m.status = ?';
    params.push(status);
  }

  query += ' ORDER BY m.created_at DESC';

  const messages = db.prepare(query).all(...params);
  res.json({ messages });
});

// Admin: atualizar status de mensagem
router.patch('/:id/status', adminMiddleware, (req, res) => {
  const { id } = req.params;
  const { status, admin_note } = req.body;

  const validStatuses = ['pending', 'approved', 'rejected', 'read'];
  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Status inválido' });
  }

  const db = getDb();
  const message = db.prepare('SELECT id FROM messages WHERE id = ?').get(id);
  if (!message) {
    return res.status(404).json({ error: 'Mensagem não encontrada' });
  }

  db.prepare('UPDATE messages SET status = ?, admin_note = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, admin_note || null, id);

  const updated = db.prepare(`
    SELECT m.*, u.name as user_name, u.phone as user_phone
    FROM messages m JOIN users u ON m.user_id = u.id
    WHERE m.id = ?
  `).get(id);

  res.json({ message: updated });
});

// Admin: estatísticas
router.get('/stats', adminMiddleware, (req, res) => {
  const db = getDb();
  const total = db.prepare('SELECT COUNT(*) as count FROM messages').get().count;
  const pending = db.prepare("SELECT COUNT(*) as count FROM messages WHERE status = 'pending'").get().count;
  const approved = db.prepare("SELECT COUNT(*) as count FROM messages WHERE status = 'approved'").get().count;
  const rejected = db.prepare("SELECT COUNT(*) as count FROM messages WHERE status = 'rejected'").get().count;
  const read = db.prepare("SELECT COUNT(*) as count FROM messages WHERE status = 'read'").get().count;
  const users = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'user'").get().count;

  res.json({ stats: { total, pending, approved, rejected, read, users } });
});

module.exports = router;
