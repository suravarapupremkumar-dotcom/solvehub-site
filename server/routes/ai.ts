import express from 'express';
import { GoogleGenAI } from "@google/genai";
import db from '../db';

const router = express.Router();

router.post('/generate-answer', async (req, res) => {
  const { questionId, title, content } = req.body;

  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ message: 'AI service not configured' });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `As an expert problem solver, provide a helpful, concise, and accurate answer to the following question:
      
      Title: ${title}
      Content: ${content}
      
      Format your response in Markdown.`,
    });

    const aiAnswer = response.text;

    // Save AI answer to database
    // We'll use a special user ID for AI (e.g., 0)
    const result = db.prepare(`
      INSERT INTO answers (questionId, authorId, content, isAI)
      VALUES (?, ?, ?, ?)
    `).run(questionId, 0, aiAnswer, 1);

    res.json({ id: result.lastInsertRowid, content: aiAnswer });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ message: 'Failed to generate AI answer' });
  }
});

export default router;
