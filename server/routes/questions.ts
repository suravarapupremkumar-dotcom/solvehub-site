import express from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/', (req, res) => {
  const { category, search } = req.query;
  let query = `
    SELECT q.*, u.name as authorName, u.avatar as authorAvatar,
    (SELECT COUNT(*) FROM answers WHERE questionId = q.id) as answersCount
    FROM questions q
    JOIN users u ON q.authorId = u.id
  `;
  const params: any[] = [];

  if (category) {
    query += ' WHERE q.category = ?';
    params.push(category);
  }

  if (search) {
    query += category ? ' AND' : ' WHERE';
    query += ' (q.title LIKE ? OR q.content LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY q.created_at DESC';

  const questions = db.prepare(query).all(...params);
  res.json(questions);
});

router.get('/:id', (req, res) => {
  const question = db.prepare(`
    SELECT q.*, u.name as authorName, u.avatar as authorAvatar
    FROM questions q
    JOIN users u ON q.authorId = u.id
    WHERE q.id = ?
  `).get(req.params.id) as any;

  if (!question) return res.status(404).json({ message: 'Question not found' });

  const answers = db.prepare(`
    SELECT a.*, u.name as authorName, u.avatar as authorAvatar
    FROM answers a
    JOIN users u ON a.authorId = u.id
    WHERE a.questionId = ?
    ORDER BY a.upvotes DESC, a.created_at ASC
  `).all(req.params.id);

  res.json({ ...question, answers });
});

router.post('/', authenticate, (req: AuthRequest, res) => {
  const { title, content, category, tags } = req.body;
  const authorId = req.user!.id;

  const result = db.prepare(`
    INSERT INTO questions (title, content, authorId, category, tags)
    VALUES (?, ?, ?, ?, ?)
  `).run(title, content, authorId, category, JSON.stringify(tags || []));

  // Award points for asking
  db.prepare('UPDATE users SET points = points + 5 WHERE id = ?').run(authorId);

  res.status(201).json({ id: result.lastInsertRowid });
});

router.post('/:id/vote', authenticate, (req: AuthRequest, res) => {
  const { type } = req.body; // 'up' or 'down'
  const column = type === 'up' ? 'upvotes' : 'downvotes';
  
  db.prepare(`UPDATE questions SET ${column} = ${column} + 1 WHERE id = ?`).run(req.params.id);
  
  res.json({ success: true });
});

export default router;
