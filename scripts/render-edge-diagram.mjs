#!/usr/bin/env node
// Draws the "faces per edge" diagram used as the Bambu Studio post hero and OG image: one mesh edge shared by
// 1, 2 and 3 faces, labelled boundary / manifold / non-manifold. Pure SVG built in code, rasterised with sharp.
// Usage: node scripts/render-edge-diagram.mjs   (writes public/blog/edge-faces-diagram.webp + -og.png)

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const OUT = fileURLToPath(new URL('../public/blog/', import.meta.url));
const FONT = "'Segoe UI', Arial, Helvetica, sans-serif";
const INK = '#18181b'; // zinc-900
const MUTED = '#52525b'; // zinc-600
const LINE = '#e4e4e7'; // zinc-200
const FACE_FILLS = ['#dbeafe', '#e0e7ff', '#fde68a']; // blue-100, indigo-100, amber-200
const FACE_STROKE = '#71717a'; // zinc-500

const PANELS = [
  { name: 'Boundary edge', faces: 1, color: '#b45309', apexes: [[-1, 0.12]], caption: ['An open hole: the surface', 'stops at this edge'] },
  { name: 'Manifold edge', faces: 2, color: '#047857', apexes: [[-1, 0.12], [1, -0.12]], caption: ['A closed surface: the slicer', 'knows inside from outside'] },
  { name: 'Non-manifold edge', faces: 3, color: '#b91c1c', apexes: [[-1, 0.12], [1, -0.12], [0.62, 0.5]], caption: ['An extra wall: the slicer', 'cannot tell which side is solid'] },
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// The shared edge runs vertically through (cx, cy). Each face is a triangle from the edge's two ends to an apex
// given in units of radius; faces are drawn in list order, so the third face of the non-manifold edge sits in front.
function fins({ cx, cy, length, radius, apexes, color }) {
  const top = [cx, cy - length / 2];
  const bottom = [cx, cy + length / 2];
  const faces = apexes.map(([dx, dy], i) => ({ apex: [cx + dx * radius, cy + dy * radius], fill: FACE_FILLS[i] }));
  const polys = faces
    .map(({ apex, fill }) => `<polygon points="${[top, bottom, apex].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" fill-opacity="0.95" stroke="${FACE_STROKE}" stroke-width="2.5" stroke-linejoin="round"/>`)
    .join('');
  const edge = `<line x1="${top[0]}" y1="${top[1]}" x2="${bottom[0]}" y2="${bottom[1]}" stroke="${color}" stroke-width="9" stroke-linecap="round"/>`;
  const dots = [top, bottom].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="${color}" stroke-width="5"/>`).join('');
  return polys + edge + dots;
}

function svg({ width, height, title, subtitle, layout }) {
  const { top, cardHeight, diagramY, length, radius, badgeY, nameY, captionY, nameSize, captionSize } = layout;
  const margin = 60;
  const gap = 30;
  const cardWidth = (width - 2 * margin - 2 * gap) / 3;
  const cards = PANELS.map((panel, i) => {
    const x = margin + i * (cardWidth + gap);
    const cx = x + cardWidth / 2;
    const badge = `${panel.faces} ${panel.faces === 1 ? 'face' : 'faces'}`;
    const badgeWidth = 104;
    return [
      `<rect x="${x}" y="${top}" width="${cardWidth}" height="${cardHeight}" rx="18" fill="#fff" stroke="${LINE}" stroke-width="2"/>`,
      fins({ cx, cy: diagramY, length, radius, apexes: panel.apexes, color: panel.color }),
      `<rect x="${cx - badgeWidth / 2}" y="${badgeY - 24}" width="${badgeWidth}" height="36" rx="18" fill="${panel.color}"/>`,
      `<text x="${cx}" y="${badgeY + 1}" text-anchor="middle" font-family="${FONT}" font-size="20" font-weight="700" fill="#fff">${badge}</text>`,
      `<text x="${cx}" y="${nameY}" text-anchor="middle" font-family="${FONT}" font-size="${nameSize}" font-weight="700" fill="${panel.color}">${esc(panel.name)}</text>`,
      ...panel.caption.map(
        (line, j) => `<text x="${cx}" y="${captionY + j * (captionSize + 8)}" text-anchor="middle" font-family="${FONT}" font-size="${captionSize}" fill="${MUTED}">${esc(line)}</text>`,
      ),
    ].join('');
  }).join('');
  const sub = subtitle
    ? `<text x="${width / 2}" y="${layout.subtitleY}" text-anchor="middle" font-family="${FONT}" font-size="24" fill="${MUTED}">${esc(subtitle)}</text>`
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
<rect width="${width}" height="${height}" fill="#fafafa"/>
<text x="${width / 2}" y="${layout.titleY}" text-anchor="middle" font-family="${FONT}" font-size="${layout.titleSize}" font-weight="800" fill="${INK}">${esc(title)}</text>
${sub}${cards}
<text x="${width - margin}" y="${height - 28}" text-anchor="end" font-family="${FONT}" font-size="20" font-weight="600" fill="${MUTED}">teeli.net</text>
</svg>`;
}

const hero = svg({
  width: 1200,
  height: 900,
  title: 'How many faces share one edge?',
  subtitle: 'Every edge of a printable mesh is shared by exactly two faces.',
  layout: { titleY: 92, titleSize: 46, subtitleY: 140, top: 190, cardHeight: 630, diagramY: 420, length: 250, radius: 135, badgeY: 620, nameY: 680, captionY: 722, nameSize: 30, captionSize: 21 },
});
const og = svg({
  width: 1200,
  height: 630,
  title: 'Boundary, manifold and non-manifold edges',
  layout: { titleY: 74, titleSize: 42, top: 112, cardHeight: 460, diagramY: 268, length: 190, radius: 110, badgeY: 418, nameY: 470, captionY: 506, nameSize: 28, captionSize: 20 },
});

await sharp(Buffer.from(hero)).webp({ quality: 90 }).toFile(`${OUT}edge-faces-diagram.webp`);
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(`${OUT}edge-faces-diagram-og.png`);
if (process.argv.includes('--svg')) {
  writeFileSync(`${OUT}edge-faces-diagram.svg`, hero);
}
console.log('wrote public/blog/edge-faces-diagram.webp (1200x900) and edge-faces-diagram-og.png (1200x630)');
