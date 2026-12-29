const http = require('http');
const fs = require('fs');
const path = require('path');

const KEY = process.env.GEMINI_API_KEY;
if (!KEY) { console.error('Set GEMINI_API_KEY first.'); process.exit(1); }
const RULES = fs.readFileSync(path.join(__dirname, 'rules.txt'), 'utf8');
const PAGE = fs.readFileSync(path.join(__dirname, 'index.html'));
const DAILY_LIMIT = 300; // total replies per day, to cap your bill
let day = '', used = 0;

function send(res, status, body) {
  res.writeHead(status, { 'content-type': 'application/json' });
  res.end(JSON.stringify(body));
}

http.createServer((req, res) => {
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    return res.end(PAGE);
  }
  if (req.method !== 'POST' || req.url !== '/api/chat') return send(res, 404, { error: 'Not found' });

  let raw = '';
  req.on('data', c => { raw += c; if (raw.length > 20000) req.destroy(); });
  req.on('end', async () => {
    const today = new Date().toISOString().slice(0, 10);
    if (today !== day) { day = today; used = 0; }
    if (used >= DAILY_LIMIT) return send(res, 429, { error: 'Daily limit reached. Try tomorrow.' });
    try {
      const messages = JSON.parse(raw).messages.slice(-11).map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: String(m.content).slice(0, 1000)
      }));
      used++;
      const url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent';
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-goog-api-key': KEY },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: RULES }] },
          contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content }] }))
        })
      });
      const data = await r.json();
      if (r.status === 429) return send(res, 429, { error: 'Free limit reached. Try again later.' });
      if (!r.ok) { console.error(data); return send(res, 502, { error: 'The AI service returned an error.' }); }
      const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
      if (!text) return send(res, 502, { error: 'No reply came back.' });
      send(res, 200, { text });
    } catch (e) {
      console.error(e);
      send(res, 400, { error: 'Send your message again.' });
    }
  });
}).listen(process.env.PORT || 3000, () => console.log('Running on port ' + (process.env.PORT || 3000)));
