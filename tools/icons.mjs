// Custom minimalist progressive-bracket & net-curve icon for br-inss-irrf (#f5f3ec on #1d5c45).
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
  const stroke = n * 0.036;
  const dotR = n * 0.052;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const u = x + 0.5;
      const v = y + 0.5;
      // 4 progressive bracket steps (7.5%, 9%, 12%, 14%) rising left-to-right
      const b1 = distToSegment(u, v, n * 0.22, n * 0.76, n * 0.22, n * 0.62);
      const b2 = distToSegment(u, v, n * 0.40, n * 0.76, n * 0.40, n * 0.50);
      const b3 = distToSegment(u, v, n * 0.58, n * 0.76, n * 0.58, n * 0.38);
      const b4 = distToSegment(u, v, n * 0.76, n * 0.76, n * 0.76, n * 0.26);
      // Baseline + subtle rising net trend line
      const base = distToSegment(u, v, n * 0.16, n * 0.76, n * 0.84, n * 0.76);
      const trend = distToSegment(u, v, n * 0.22, n * 0.46, n * 0.76, n * 0.22);
      const dot = Math.hypot(u - n * 0.76, v - n * 0.22);

      const isBar = Math.min(b1, b2, b3, b4) < stroke * 1.15;
      const isLine = Math.min(base, trend) < stroke * 0.75;
      const isDot = dot < dotR;
      const color = isDot ? 0xd9a441 : (isBar || isLine) ? 0xf5f3ec : 0x1d5c45;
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
