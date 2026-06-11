import express from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '20mb' }));

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ── Serve frontend ─────────────────────────────────────────────────────
app.get('/', (req, res) => {
  const html = readFileSync(join(__dirname, '../public/index.html'), 'utf8');
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// ── Sport theme configs ────────────────────────────────────────────────
const SPORT_THEMES = {
  soccer:     { bg: 'linear-gradient(160deg,#1a6b3c,#0d3d22)', accent: '#22c55e', venue: 'soccer field', action: 'mid-kick' },
  baseball:   { bg: 'linear-gradient(160deg,#1a3a6b,#0d1f3d)', accent: '#3b82f6', venue: 'baseball diamond', action: 'batting stance' },
  basketball: { bg: 'linear-gradient(160deg,#8b2500,#3d1000)', accent: '#f97316', venue: 'basketball court', action: 'dribbling' },
  football:   { bg: 'linear-gradient(160deg,#4a3000,#1a1000)', accent: '#eab308', venue: 'football field', action: 'throwing' },
  swimming:   { bg: 'linear-gradient(160deg,#004e6b,#001e2b)', accent: '#06b6d4', venue: 'swimming pool', action: 'racing' },
  gymnastics: { bg: 'linear-gradient(160deg,#6b004e,#3d0028)', accent: '#d946ef', venue: 'gymnastics floor', action: 'tumbling' },
  tennis:     { bg: 'linear-gradient(160deg,#4e6b00,#283d00)', accent: '#84cc16', venue: 'tennis court', action: 'serving' },
  hockey:     { bg: 'linear-gradient(160deg,#00356b,#001a3d)', accent: '#60a5fa', venue: 'ice rink', action: 'skating' },
  volleyball: { bg: 'linear-gradient(160deg,#6b4400,#3d2600)', accent: '#fb923c', venue: 'volleyball court', action: 'spiking' },
};

// ── AI card generation endpoint ────────────────────────────────────────
app.post('/api/generate-card', async (req, res) => {
  const {
    photoBase64, sport, playerName, teamName,
    jerseyNumber, season, stat1Label, stat1Value, stat2Label, stat2Value
  } = req.body;

  if (!photoBase64) return res.status(400).json({ error: 'Photo required' });
  if (!playerName)  return res.status(400).json({ error: 'Player name required' });

  const theme = SPORT_THEMES[sport] || SPORT_THEMES.soccer;

  try {
    // Call Claude API with vision to analyze the photo and generate card details
    const claudeRes = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-opus-4-6',
        max_tokens: 500,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: 'image/jpeg',
                data: photoBase64,
              }
            },
            {
              type: 'text',
              text: `You are a sports card designer. Analyze this photo of a child athlete named ${playerName} who plays ${sport} for ${teamName}.

Generate a JSON response (no markdown, just raw JSON) with these fields:
{
  "description": "A vivid 1-sentence sports card caption for this player (e.g. 'Lightning-fast midfielder with unstoppable vision')",
  "nickname": "A cool sports nickname (e.g. 'The Rocket', 'Ice', 'Flash')",
  "themeColor": "A CSS gradient string matching the sport and energy of the photo (e.g. 'linear-gradient(160deg,#1a6b3c,#0d3d22)')",
  "cardStyle": "one of: dynamic, classic, retro, holographic",
  "photoTip": "A short tip about what makes this photo great for a sports card OR how to enhance it"
}

Make it feel like a REAL professional sports card — exciting, energetic, and personalized. Sport: ${sport}. Default gradient if unsure: ${theme.bg}`
            }
          ]
        }]
      })
    });

    if (!claudeRes.ok) {
      const err = await claudeRes.text();
      console.error('Claude API error:', err);
      // Return sensible defaults so the card still renders
      return res.json({
        description: `${playerName} — rising ${sport} star with incredible skill and heart.`,
        nickname: 'The Pro',
        themeColor: theme.bg,
        cardStyle: 'dynamic',
        photoTip: 'Great photo for a sports card!',
      });
    }

    const claudeData = await claudeRes.json();
    const rawText = claudeData.content?.[0]?.text || '{}';

    // Parse JSON from Claude's response
    let cardData;
    try {
      // Strip any accidental markdown fences
      const clean = rawText.replace(/```json|```/g, '').trim();
      cardData = JSON.parse(clean);
    } catch {
      cardData = {
        description: `${playerName} — a rising ${sport} star.`,
        nickname: 'The Champ',
        themeColor: theme.bg,
        cardStyle: 'dynamic',
        photoTip: 'Looking great!',
      };
    }

    res.json({
      description: cardData.description || `${playerName} — rising ${sport} star.`,
      nickname: cardData.nickname || '',
      themeColor: cardData.themeColor || theme.bg,
      cardStyle: cardData.cardStyle || 'dynamic',
      photoTip: cardData.photoTip || '',
    });

  } catch (err) {
    console.error('Generate card error:', err);
    res.json({
      description: `${playerName} — a ${sport} legend in the making.`,
      nickname: '',
      themeColor: theme.bg,
      cardStyle: 'dynamic',
      photoTip: '',
    });
  }
});

// ── Waitlist ───────────────────────────────────────────────────────────
const waitlist = [];
app.post('/api/waitlist', (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  waitlist.push({ email, name, ts: new Date().toISOString() });
  res.json({ success: true });
});

// ── Orders ─────────────────────────────────────────────────────────────
const orders = [];
app.post('/api/orders', (req, res) => {
  const { firstName, lastName, email, address, sport, playerName } = req.body;
  if (!email || !firstName) return res.status(400).json({ error: 'Name and email required' });
  const order = { id: `ORD-${Date.now()}`, firstName, lastName, email, address, sport, playerName, status: 'pending_launch', createdAt: new Date().toISOString() };
  orders.push(order);
  res.json({ success: true, orderId: order.id });
});

// ── Health ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '2.0.0', ai: 'claude-opus-4-6', ts: new Date().toISOString() });
});

export default app;
