import express from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.get('/leaderboard', (req, res) => {
  const users = db.prepare(`
    SELECT id, name, avatar, points, level
    FROM users
    ORDER BY points DESC
    LIMIT 10
  `).all();
  res.json(users);
});

router.get('/:id/profile', (req, res) => {
  const user = db.prepare(`
    SELECT id, name, email, role, points, level, avatar, created_at
    FROM users
    WHERE id = ?
  `).get(req.params.id) as any;

  if (!user) return res.status(404).json({ message: 'User not found' });

  const questions = db.prepare('SELECT * FROM questions WHERE authorId = ? ORDER BY created_at DESC').all(user.id);
  const answers = db.prepare('SELECT * FROM answers WHERE authorId = ? ORDER BY created_at DESC').all(user.id);
  const badges = db.prepare('SELECT * FROM badges WHERE userId = ?').all(user.id);

  res.json({ ...user, questions, answers, badges });
});

router.get('/notifications', authenticate, (req: AuthRequest, res) => {
  const notifications = db.prepare(`
    SELECT * FROM notifications
    WHERE userId = ?
    ORDER BY created_at DESC
    LIMIT 20
  `).all(req.user!.id);
  res.json(notifications);
});

router.post('/notifications/:id/read', authenticate, (req: AuthRequest, res) => {
  db.prepare('UPDATE notifications SET isRead = 1 WHERE id = ? AND userId = ?').run(req.params.id, req.user!.id);
  res.json({ success: true });
});

export default router;
