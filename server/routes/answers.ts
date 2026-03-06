import express from 'express';
import db from '../db';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

router.post('/', authenticate, (req: AuthRequest, res) => {
  const { questionId, content, isAI } = req.body;
  const authorId = req.user!.id;

  const result = db.prepare(`
    INSERT INTO answers (questionId, authorId, content, isAI)
    VALUES (?, ?, ?, ?)
  `).run(questionId, authorId, content, isAI ? 1 : 0);

  // Award points for answering
  if (!isAI) {
    db.prepare('UPDATE users SET points = points + 10 WHERE id = ?').run(authorId);
  }

  // Notify question author
  const question = db.prepare('SELECT authorId FROM questions WHERE id = ?').get(questionId) as any;
  if (question && question.authorId !== authorId) {
    db.prepare(`
      INSERT INTO notifications (userId, message, type)
      VALUES (?, ?, ?)
    `).run(question.authorId, `Someone answered your question!`, 'answer');
    
    const io = req.app.get('io');
    io.to(`user-${question.authorId}`).emit('notification', { message: 'New answer on your question!' });
  }

  res.status(201).json({ id: result.lastInsertRowid });
});

router.post('/:id/vote', authenticate, (req: AuthRequest, res) => {
  const { type } = req.body;
  const column = type === 'up' ? 'upvotes' : 'downvotes';
  
  db.prepare(`UPDATE answers SET ${column} = ${column} + 1 WHERE id = ?`).run(req.params.id);
  
  // Award points to answer author if upvoted
  if (type === 'up') {
    const answer = db.prepare('SELECT authorId FROM answers WHERE id = ?').get(req.params.id) as any;
    if (answer) {
      db.prepare('UPDATE users SET points = points + 2 WHERE id = ?').run(answer.authorId);
    }
  }

  res.json({ success: true });
});

router.post('/:id/accept', authenticate, (req: AuthRequest, res) => {
  const answerId = req.params.id;
  const answer = db.prepare('SELECT questionId, authorId FROM answers WHERE id = ?').get(answerId) as any;
  
  if (!answer) return res.status(404).json({ message: 'Answer not found' });

  const question = db.prepare('SELECT authorId FROM questions WHERE id = ?').get(answer.questionId) as any;
  
  if (question.authorId !== req.user!.id) {
    return res.status(403).json({ message: 'Only the question author can accept an answer' });
  }

  db.prepare('UPDATE questions SET bestAnswerId = ? WHERE id = ?').run(answerId, answer.questionId);
  
  // Award bonus points for best answer
  db.prepare('UPDATE users SET points = points + 25 WHERE id = ?').run(answer.authorId);

  res.json({ success: true });
});

export default router;
