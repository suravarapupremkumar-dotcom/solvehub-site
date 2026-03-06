import express from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', (req, res) => {
  const { category } = req.query;
  let query = `
    SELECT e.*, u.name, u.avatar, u.email
    FROM experts e
    JOIN users u ON e.userId = u.id
    WHERE e.status = 'approved'
  `;
  const params: any[] = [];

  if (category) {
    query += ' AND e.categories LIKE ?';
    params.push(`%${category}%`);
  }

  const experts = db.prepare(query).all(...params);
  res.json(experts);
});

router.get('/:id', (req, res) => {
  const expert = db.prepare(`
    SELECT e.*, u.name, u.avatar, u.email
    FROM experts e
    JOIN users u ON e.userId = u.id
    WHERE e.id = ?
  `).get(req.params.id);

  if (!expert) return res.status(404).json({ message: 'Expert not found' });
  res.json(expert);
});

router.post('/apply', authenticate, (req: AuthRequest, res) => {
  const { bio, categories, hourlyRate } = req.body;
  const userId = req.user!.id;

  try {
    db.prepare(`
      INSERT INTO experts (userId, bio, categories, hourlyRate)
      VALUES (?, ?, ?, ?)
    `).run(userId, bio, JSON.stringify(categories), hourlyRate);
    
    res.status(201).json({ message: 'Application submitted' });
  } catch (error) {
    res.status(400).json({ message: 'You have already applied or are an expert' });
  }
});

router.post('/:id/book', authenticate, (req: AuthRequest, res) => {
  const { scheduledAt, duration, price } = req.body;
  const userId = req.user!.id;
  const expertId = req.params.id;

  const result = db.prepare(`
    INSERT INTO expert_sessions (expertId, userId, scheduledAt, duration, price)
    VALUES (?, ?, ?, ?, ?)
  `).run(expertId, userId, scheduledAt, duration, price);

  res.status(201).json({ id: result.lastInsertRowid });
});

export default router;
