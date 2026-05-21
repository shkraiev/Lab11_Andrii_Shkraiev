#!/usr/bin/env node
/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const jsPDF = require('jspdf').jsPDF;

const MEDIA_DIR = path.join(__dirname, '..', '..', 'media');

const SETS = {
  6259: {
    name: 'Pirate Patrol',
    color: [200, 100, 80],
    parts: [
      ['3001', 'Brick 2x4', 'Red', 6, 0.15],
      ['3003', 'Brick 2x2', 'Black', 4, 0.10],
      ['3023', 'Plate 1x2', 'Brown', 8, 0.05],
      ['3024', 'Plate 1x1', 'White', 10, 0.03],
      ['3839b', 'Plate 1x2 with Handles', 'Black', 2, 0.18],
      ['2412b', 'Tile Modified 1x2 Grille', 'Light Gray', 4, 0.07],
      ['30374', 'Bar 4L', 'Silver', 2, 0.12],
    ],
  },
  6277: {
    name: 'Imperial Trading Post',
    color: [120, 90, 160],
    parts: [
      ['3001', 'Brick 2x4', 'Red', 8, 0.15],
      ['3003', 'Brick 2x2', 'Blue', 4, 0.10],
      ['3020', 'Plate 2x4', 'Yellow', 6, 0.08],
      ['3023', 'Plate 1x2', 'White', 12, 0.05],
      ['3024', 'Plate 1x1', 'Black', 20, 0.03],
      ['4070', 'Brick 1x1 with Headlight', 'Light Gray', 2, 0.20],
      ['3622', 'Brick 1x3', 'Green', 3, 0.12],
    ],
  },
  6541: {
    name: 'Intercoastal Seaport',
    color: [80, 140, 180],
    parts: [
      ['3004', 'Brick 1x2', 'Blue', 12, 0.07],
      ['3005', 'Brick 1x1', 'White', 18, 0.04],
      ['3068b', 'Tile 2x2', 'Light Gray', 8, 0.09],
      ['3069b', 'Tile 1x2', 'Dark Gray', 14, 0.06],
      ['4032a', 'Plate 2x2 Round', 'Yellow', 4, 0.08],
      ['3795', 'Plate 2x6', 'White', 5, 0.12],
      ['2654', 'Plate 2x2 Round Hole', 'Black', 6, 0.07],
      ['3666', 'Plate 1x6', 'Red', 4, 0.10],
    ],
  },
  6592: {
    name: 'Vacation Hideaway',
    color: [220, 170, 90],
    parts: [
      ['3010', 'Brick 1x4', 'White', 8, 0.10],
      ['3022', 'Plate 2x2', 'Green', 10, 0.06],
      ['3037', 'Slope 45 2x4', 'Red', 4, 0.14],
      ['3040', 'Slope 45 2x1', 'Yellow', 6, 0.09],
      ['3245c', 'Brick 1x2x2', 'Blue', 2, 0.16],
      ['3957', 'Antenna 4H', 'Black', 1, 0.20],
    ],
  },
  6594: {
    name: 'Surfside Sailboat',
    color: [70, 160, 160],
    parts: [
      ['3001', 'Brick 2x4', 'White', 4, 0.15],
      ['3795', 'Plate 2x6', 'Blue', 3, 0.12],
      ['2412b', 'Tile Modified 1x2 Grille', 'Light Gray', 6, 0.07],
      ['4070', 'Brick 1x1 with Headlight', 'Red', 2, 0.20],
      ['3023', 'Plate 1x2', 'White', 10, 0.05],
    ],
  },
};

function makeSolidPng(width, height, [r, g, b]) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;   // bit depth
  ihdr[9] = 2;   // color type RGB
  ihdr[10] = 0;  // compression
  ihdr[11] = 0;  // filter
  ihdr[12] = 0;  // interlace

  const rowBytes = 1 + width * 3;
  const raw = Buffer.alloc(rowBytes * height);
  for (let y = 0; y < height; y++) {
    const off = y * rowBytes;
    raw[off] = 0; // filter: none
    for (let x = 0; x < width; x++) {
      const p = off + 1 + x * 3;
      // soft gradient for visual variety
      const t = x / width;
      raw[p] = Math.round(r * (1 - 0.25 * t) + 255 * 0.25 * t);
      raw[p + 1] = Math.round(g * (1 - 0.25 * t) + 255 * 0.25 * t);
      raw[p + 2] = Math.round(b * (1 - 0.25 * t) + 255 * 0.25 * t);
    }
  }
  const idat = zlib.deflateSync(raw);

  const chunk = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, 'ascii');
    const crc = Buffer.alloc(4);
    const c = zlib.crc32(Buffer.concat([typeBuf, data]));
    crc.writeUInt32BE(c >>> 0, 0);
    return Buffer.concat([len, typeBuf, data, crc]);
  };

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

function makeCsv(parts) {
  const rows = [['PartNum', 'Name', 'Color', 'Quantity', 'Price']];
  for (const p of parts) rows.push(p.map(String));
  return rows.map((r) => r.join(',')).join('\n') + '\n';
}

function makeInstructionPdf(id, name) {
  const doc = new jsPDF();
  doc.setFontSize(20);
  doc.text(`Instrukcja zestawu ${id}`, 20, 30);
  doc.setFontSize(12);
  doc.text(name, 20, 40);
  doc.setFontSize(10);
  doc.text('Plik wygenerowany automatycznie przez seed script.', 20, 55);
  doc.text(`Data: ${new Date().toISOString().slice(0, 10)}`, 20, 62);
  doc.setFontSize(11);
  let y = 80;
  for (const line of [
    'Krok 1. Przygotuj wszystkie elementy.',
    'Krok 2. Posortuj elementy po kolorze.',
    'Krok 3. Postepuj zgodnie z numerami stron.',
    'Krok 4. Sprawdz koncowy efekt.',
  ]) {
    doc.text(line, 20, y);
    y += 8;
  }
  return Buffer.from(doc.output('arraybuffer'));
}

function writeIfMissing(filePath, buffer, label) {
  if (fs.existsSync(filePath)) {
    console.log(`  [skip] ${label} already exists`);
    return false;
  }
  fs.writeFileSync(filePath, buffer);
  console.log(`  [+]    ${label}`);
  return true;
}

function main() {
  if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR, { recursive: true });
  console.log(`Seeding ${MEDIA_DIR}\n`);

  for (const [id, def] of Object.entries(SETS)) {
    console.log(`Set ${id} — ${def.name}`);

    const previewJpg = path.join(MEDIA_DIR, `${id}_preview.jpg`);
    const previewPng = path.join(MEDIA_DIR, `${id}_preview.png`);
    if (!fs.existsSync(previewJpg) && !fs.existsSync(previewPng)) {
      writeIfMissing(previewPng, makeSolidPng(240, 160, def.color), `${id}_preview.png`);
    } else {
      console.log(`  [skip] preview already exists`);
    }

    writeIfMissing(
      path.join(MEDIA_DIR, `${id}_parts.csv`),
      Buffer.from(makeCsv(def.parts), 'utf8'),
      `${id}_parts.csv`,
    );

    writeIfMissing(
      path.join(MEDIA_DIR, `${id}_instruction.pdf`),
      makeInstructionPdf(id, def.name),
      `${id}_instruction.pdf`,
    );

    console.log('');
  }

  console.log('Done.');
}

main();
