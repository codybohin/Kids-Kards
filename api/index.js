import express from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: '10mb' }));

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Serve the main HTML page
app.get('/', (req, res) => {
  const html = readFileSync(join(__dirname, '../public/index.html'), 'utf8');
  res.setHeader('Content-Type', 'text/html');
  res.send(html);
});

// ── API: Save order interest ─────────────────────────────────────────
// In production this would write to a DB / send an email
const waitlist = [];

app.post('/api/waitlist', (req, res) => {
  const { email, name } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  waitlist.push({ email, name, ts: new Date().toISOString() });
  console.log(`Waitlist signup: ${email}`);
  res.json({ success: true, message: "You're on the list!" });
});

// ── API: Save card order request ─────────────────────────────────────
const orders = [];

app.post('/api/orders', (req, res) => {
  const { firstName, lastName, email, address, sport, playerName } = req.body;
  if (!email || !firstName) return res.status(400).json({ error: 'Name and email required' });
  const order = {
    id: `ORD-${Date.now()}`,
    firstName, lastName, email, address,
    sport, playerName,
    status: 'pending_launch',
    createdAt: new Date().toISOString()
  };
  orders.push(order);
  console.log(`Order request: ${order.id} for ${firstName} ${lastName}`);
  res.json({ success: true, orderId: order.id, message: "Order received! We'll contact you at launch." });
});

// ── Health check ──────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', ts: new Date().toISOString(), waitlist: waitlist.length, orders: orders.length });
});

export default app;
