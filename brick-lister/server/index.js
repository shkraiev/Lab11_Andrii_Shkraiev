const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

const app = express();
const PORT = 3001;
const MEDIA_DIR = path.join(__dirname, '..', 'media');

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${ms}ms`);
  });
  next();
});

app.use('/media', express.static(MEDIA_DIR));

const FILE_RE = /^(\d+)_(preview|parts|instruction)\.(jpg|jpeg|png|csv|pdf)$/i;

function readSets() {
  if (!fs.existsSync(MEDIA_DIR)) return [];
  const files = fs.readdirSync(MEDIA_DIR);
  const sets = new Map();

  for (const file of files) {
    const m = file.match(FILE_RE);
    if (!m) continue;
    const [, id, kind, ext] = m;
    const lowerKind = kind.toLowerCase();
    const lowerExt = ext.toLowerCase();

    if (!sets.has(id)) {
      sets.set(id, {
        id,
        hasImage: false,
        hasParts: false,
        hasInstruction: false,
        imageUrl: null,
      });
    }
    const entry = sets.get(id);

    if (lowerKind === 'preview' && (lowerExt === 'jpg' || lowerExt === 'jpeg' || lowerExt === 'png')) {
      entry.hasImage = true;
      entry.imageUrl = `/media/${file}`;
    } else if (lowerKind === 'parts' && lowerExt === 'csv') {
      entry.hasParts = true;
    } else if (lowerKind === 'instruction' && lowerExt === 'pdf') {
      entry.hasInstruction = true;
    }
  }

  return Array.from(sets.values()).sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

function findFile(id, kind, exts) {
  for (const ext of exts) {
    const candidate = path.join(MEDIA_DIR, `${id}_${kind}.${ext}`);
    if (fs.existsSync(candidate)) return candidate;
  }
  return null;
}

app.get('/api/sets', (req, res) => {
  res.json(readSets());
});

app.get('/api/sets/:id/parts', (req, res) => {
  const { id } = req.params;
  const filePath = findFile(id, 'parts', ['csv']);
  if (!filePath) {
    return res.status(404).json({ error: `Parts file for set ${id} not found` });
  }
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const records = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true,
    });
    const mapped = records.map((r) => ({
      PartNum: r.PartNum ?? r.partNum ?? r.elementId ?? r.ElementId ?? '',
      Name: r.Name ?? r.name ?? '',
      Quantity: r.Quantity ?? r.quantity ?? '0',
      Price: r.Price ?? r.price ?? '0',
      imageUrl: r.imageUrl ?? r.image ?? r.Image ?? '',
    }));
    res.json(mapped);
  } catch (err) {
    console.error('CSV parse error:', err);
    res.status(500).json({ error: 'Failed to parse CSV' });
  }
});

app.get('/api/sets/:id/instruction', (req, res) => {
  const { id } = req.params;
  const filePath = findFile(id, 'instruction', ['pdf']);
  if (!filePath) {
    return res.status(404).json({ error: `Instruction for set ${id} not found` });
  }
  res.redirect(`/media/${id}_instruction.pdf`);
});

app.post('/api/contact', (req, res) => {
  const { author, title, message } = req.body || {};
  console.log('Contact form:', { author, title, message });
  res.json({ ok: true, message: 'Wiadomość wysłana (mock)' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
  console.log(`Media directory: ${MEDIA_DIR}`);
});
