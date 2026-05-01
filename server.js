require('dotenv').config();

const express    = require('express');
const fs         = require('fs');
const path       = require('path');
const nodemailer = require('nodemailer');
const cors       = require('cors');

const app          = express();
const PORT         = process.env.PORT || 3000;
const DATA_FILE    = path.join(__dirname, 'data', 'reservations.json');
const MENU_FILE    = path.join(__dirname, 'data', 'menu.json');
const GALLERY_FILE = path.join(__dirname, 'data', 'gallery.json');
const CHEFS_FILE   = path.join(__dirname, 'data', 'chefs.json');

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

if (!fs.existsSync(path.join(__dirname, 'data'))) fs.mkdirSync(path.join(__dirname, 'data'));
if (!fs.existsSync(DATA_FILE))    fs.writeFileSync(DATA_FILE,    '[]', 'utf-8');
if (!fs.existsSync(MENU_FILE))    fs.writeFileSync(MENU_FILE,    '[]', 'utf-8');
if (!fs.existsSync(GALLERY_FILE)) fs.writeFileSync(GALLERY_FILE, '[]', 'utf-8');
if (!fs.existsSync(CHEFS_FILE))   fs.writeFileSync(CHEFS_FILE,   '[]', 'utf-8');

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com', port: 465, secure: true,
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

// ── Helpers ───────────────────────────────────────────────────
const readJSON  = (file)       => JSON.parse(fs.readFileSync(file, 'utf-8'));
const writeJSON = (file, data) => fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf-8');

// ════════════════════════════════════════════════════════════
// RESERVATIONS
// ════════════════════════════════════════════════════════════
app.post('/api/reserve', async (req, res) => {
  const { name, email, phone, guests, date } = req.body;
  if (!name || !email || !phone || !guests || !date)
    return res.status(400).json({ success: false, message: 'All fields are required.' });

  const reservation = { id: Date.now(), name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), guests, date, submittedAt: new Date().toISOString() };

  try {
    const list = readJSON(DATA_FILE);
    list.push(reservation);
    writeJSON(DATA_FILE, list);
    console.log('✅ Reservation saved:', reservation.name);
  } catch { return res.status(500).json({ success: false, message: 'Failed to save.' }); }

  try {
    await transporter.sendMail({ from: `"Mama Lê Bao" <${process.env.EMAIL_USER}>`, to: process.env.EMAIL_USER, subject: '🍜 New Reservation — Mama Lê Bao', html: `<div style="font-family:sans-serif;padding:24px"><h2 style="color:#b8860b">New Reservation</h2><p><b>Name:</b> ${reservation.name}</p><p><b>Email:</b> ${reservation.email}</p><p><b>Phone:</b> ${reservation.phone}</p><p><b>Guests:</b> ${reservation.guests}</p><p><b>Date:</b> ${reservation.date}</p></div>` });
    await transporter.sendMail({ from: `"Mama Lê Bao" <${process.env.EMAIL_USER}>`, to: reservation.email, subject: 'Reservation Received — Mama Lê Bao', html: `<div style="font-family:sans-serif;padding:24px"><h2 style="color:#b8860b">Thank you, ${reservation.name}!</h2><p>Reservation for <b>${reservation.date}</b> (${reservation.guests}) received.</p><p>Warm regards,<br/><b>Mama Lê Bao</b></p></div>` });
  } catch (err) { console.warn('⚠️ Email failed:', err.message); }

  res.json({ success: true, message: 'Reservation received!' });
});

app.get('/api/reservations', (req, res) => {
  try { res.json({ success: true, reservations: readJSON(DATA_FILE) }); }
  catch { res.status(500).json({ success: false }); }
});

app.delete('/api/reservations/:id', (req, res) => {
  try { writeJSON(DATA_FILE, readJSON(DATA_FILE).filter(r => r.id !== parseInt(req.params.id))); res.json({ success: true }); }
  catch { res.status(500).json({ success: false }); }
});

// ════════════════════════════════════════════════════════════
// MENU
// ════════════════════════════════════════════════════════════
app.get('/api/menu', (req, res) => {
  try { res.json({ success: true, menu: readJSON(MENU_FILE) }); }
  catch { res.status(500).json({ success: false }); }
});

app.post('/api/menu', (req, res) => {
  const { name, category, price, description, ingredients, image } = req.body;
  if (!name || !category || !price) return res.status(400).json({ success: false, message: 'Name, category and price required.' });
  try {
    const list = readJSON(MENU_FILE);
    const item = { id: Date.now(), name: name.trim(), category: category.toLowerCase().trim(), price: price.trim(), description: (description||'').trim(), ingredients: (ingredients||'').trim(), image: (image||'').trim() };
    list.push(item);
    writeJSON(MENU_FILE, list);
    res.json({ success: true, item });
  } catch { res.status(500).json({ success: false }); }
});

app.put('/api/menu/:id', (req, res) => {
  try {
    const list = readJSON(MENU_FILE);
    const idx  = list.findIndex(i => i.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    writeJSON(MENU_FILE, list);
    res.json({ success: true, item: list[idx] });
  } catch { res.status(500).json({ success: false }); }
});

app.delete('/api/menu/:id', (req, res) => {
  try { writeJSON(MENU_FILE, readJSON(MENU_FILE).filter(i => i.id !== parseInt(req.params.id))); res.json({ success: true }); }
  catch { res.status(500).json({ success: false }); }
});

// ════════════════════════════════════════════════════════════
// GALLERY
// ════════════════════════════════════════════════════════════
app.get('/api/gallery', (req, res) => {
  try { res.json({ success: true, gallery: readJSON(GALLERY_FILE) }); }
  catch { res.status(500).json({ success: false }); }
});

app.post('/api/gallery', (req, res) => {
  const { image, alt } = req.body;
  if (!image) return res.status(400).json({ success: false, message: 'Image path required.' });
  try {
    const list = readJSON(GALLERY_FILE);
    const item = { id: Date.now(), image: image.trim(), alt: (alt||'').trim(), addedAt: new Date().toISOString() };
    list.push(item);
    writeJSON(GALLERY_FILE, list);
    res.json({ success: true, item });
  } catch { res.status(500).json({ success: false }); }
});

app.put('/api/gallery/:id', (req, res) => {
  try {
    const list = readJSON(GALLERY_FILE);
    const idx  = list.findIndex(i => i.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    writeJSON(GALLERY_FILE, list);
    res.json({ success: true, item: list[idx] });
  } catch { res.status(500).json({ success: false }); }
});

app.delete('/api/gallery/:id', (req, res) => {
  try { writeJSON(GALLERY_FILE, readJSON(GALLERY_FILE).filter(i => i.id !== parseInt(req.params.id))); res.json({ success: true }); }
  catch { res.status(500).json({ success: false }); }
});

// ════════════════════════════════════════════════════════════
// CHEFS
// ════════════════════════════════════════════════════════════
app.get('/api/chefs', (req, res) => {
  try { res.json({ success: true, chefs: readJSON(CHEFS_FILE) }); }
  catch { res.status(500).json({ success: false }); }
});

app.post('/api/chefs', (req, res) => {
  const { name, role, image } = req.body;
  if (!name || !role) return res.status(400).json({ success: false, message: 'Name and role required.' });
  try {
    const list = readJSON(CHEFS_FILE);
    const item = { id: Date.now(), name: name.trim(), role: role.trim(), image: (image||'').trim() };
    list.push(item);
    writeJSON(CHEFS_FILE, list);
    res.json({ success: true, item });
  } catch { res.status(500).json({ success: false }); }
});

app.put('/api/chefs/:id', (req, res) => {
  try {
    const list = readJSON(CHEFS_FILE);
    const idx  = list.findIndex(i => i.id === parseInt(req.params.id));
    if (idx === -1) return res.status(404).json({ success: false });
    list[idx] = { ...list[idx], ...req.body, id: list[idx].id };
    writeJSON(CHEFS_FILE, list);
    res.json({ success: true, item: list[idx] });
  } catch { res.status(500).json({ success: false }); }
});

app.delete('/api/chefs/:id', (req, res) => {
  try { writeJSON(CHEFS_FILE, readJSON(CHEFS_FILE).filter(i => i.id !== parseInt(req.params.id))); res.json({ success: true }); }
  catch { res.status(500).json({ success: false }); }
});

// ── TEST EMAIL ────────────────────────────────────────────────
app.get('/test-email', async (req, res) => {
  try { await transporter.sendMail({ from: process.env.EMAIL_USER, to: process.env.EMAIL_USER, subject: 'Test', text: 'Working!' }); res.send('✅ Sent!'); }
  catch (err) { res.send('❌ ' + err.message); }
});

// ── START ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅ Server running → http://localhost:${PORT}`);
  console.log(`📧 Email    : ${process.env.EMAIL_USER}`);
  console.log(`📋 Reservations : ${DATA_FILE}`);
  console.log(`🍜 Menu     : ${MENU_FILE}`);
  console.log(`🖼️  Gallery  : ${GALLERY_FILE}`);
  console.log(`👨‍🍳 Chefs    : ${CHEFS_FILE}\n`);
});
