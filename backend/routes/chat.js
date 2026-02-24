const express = require('express');
const router = express.Router();
const db = require('../db');
const docs = require('../docs.json');
const Groq = require('groq-sdk');

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const docsContext = docs.map(d => `${d.title}: ${d.content}`).join('\n');

router.post('/chat', async (req, res) => {
  const { sessionId, message } = req.body;

  if (!sessionId || !message) {
    return res.status(400).json({ error: 'sessionId and message are required.' });
  }

  db.prepare(`
    INSERT INTO sessions (id) VALUES (?)
    ON CONFLICT(id) DO UPDATE SET updated_at = CURRENT_TIMESTAMP
  `).run(sessionId);

  db.prepare(`INSERT INTO messages (session_id, role, content) VALUES (?, 'user', ?)`).run(sessionId, message);

  const history = db.prepare(`
    SELECT role, content FROM messages
    WHERE session_id = ?
    ORDER BY created_at DESC LIMIT 10
  `).all(sessionId).reverse();

  const systemPrompt = `You are a helpful support assistant. Answer ONLY based on the documentation below.
If the answer is not found in the docs, respond exactly with: "Sorry, I don't have information about that."
Do not guess or make up information.

Documentation:
${docsContext}`;

  const historyMessages = history.map(m => ({
    role: m.role,
    content: m.content
  }));

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        ...historyMessages,
        { role: 'user', content: message }
      ],
      max_tokens: 300
    });

    const reply = completion.choices[0].message.content;
    const tokensUsed = completion.usage.total_tokens;

    db.prepare(`INSERT INTO messages (session_id, role, content) VALUES (?, 'assistant', ?)`).run(sessionId, reply);

    res.json({ reply, tokensUsed });
  } catch (err) {
    console.error('LLM error:', err.message);
    res.status(502).json({ error: 'LLM API failed. Try again later.' });
  }
});

router.get('/conversations/:sessionId', (req, res) => {
  const messages = db.prepare(`
    SELECT role, content, created_at FROM messages
    WHERE session_id = ? ORDER BY created_at ASC
  `).all(req.params.sessionId);
  res.json(messages);
});

router.get('/sessions', (req, res) => {
  const sessions = db.prepare(`SELECT * FROM sessions ORDER BY updated_at DESC`).all();
  res.json(sessions);
});

module.exports = router;