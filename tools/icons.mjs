// Custom minimalist isometric box + dimension icon for br-correios-size (#f5f3ec ink on #2f5746 sage).
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len2 = dx * dx + dy * dy;
  if (len2 === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / len2));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

mkdirSync('icons', { recursive: true });
for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = n * 0.038;
  // Isometric hexagon box vertices
  const top = [n * 0.50, n * 0.18];
  const topL = [n * 0.22, n * 0.34];
  const topR = [n * 0.78, n * 0.34];
  const mid = [n * 0.50, n * 0.50];
  const botL = [n * 0.22, n * 0.68];
  const botR = [n * 0.78, n * 0.68];
  const bot = [n * 0.50, n * 0.84];

  const edges = [
    [top, topL], [top, topR], [topL, mid], [topR, mid],
    [topL, botL], [mid, bot], [topR, botR],
    [botL, bot], [botR, bot]
  ];
  // Dimension measure bar underneath
  const dimBar = [[n * 0.22, n * 0.88], [n * 0.78, n * 0.88]];

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      let minEdge = Infinity;
      for (const [a, b] of edges) {
        minEdge = Math.min(minEdge, distToSegment(u, v, a[0], a[1], b[0], b[1]));
      }
      const dBar = distToSegment(u, v, dimBar[0][0], dimBar[0][1], dimBar[1][0], dimBar[1][1]);
      const isBox = minEdge < stroke;
      const isGold = dBar < stroke * 0.8;
      const color = isGold ? 0xd9a441 : isBox ? 0xf5f3ec : 0x2f5746;
      data.writeUIntBE(color, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }
  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
