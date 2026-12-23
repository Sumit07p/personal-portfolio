import * as THREE from 'three';
import { ProjectItem } from '../types';

/**
 * Generates crisp offscreen procedural CanvasTextures for each floating 3D
 * project slab so zero external image assets or network calls are required.
 */
export function createProjectTexture(project: ProjectItem): THREE.CanvasTexture {
  const width = 1024;
  const height = 640;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  // Rich dark editorial backdrop gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, '#0b0c10');
  bg.addColorStop(0.55, '#12151c');
  bg.addColorStop(1, '#090a0d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient radial glow
  const glow = ctx.createRadialGradient(
    width * 0.68,
    height * 0.42,
    20,
    width * 0.68,
    height * 0.42,
    460
  );
  glow.addColorStop(0, hexToRgba(project.accentHex, 0.34));
  glow.addColorStop(0.5, hexToRgba(project.secondaryHex, 0.14));
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Architectural hairline grid
  ctx.strokeStyle = 'rgba(242, 239, 233, 0.05)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let x = step; x < width; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = step; y < height; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Pattern-specific procedural artwork
  ctx.save();
  if (project.pattern === 'orbit') {
    const cx = width * 0.68;
    const cy = height * 0.48;
    for (let i = 1; i <= 7; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, cy, i * 44, i * 24, -0.28, 0, Math.PI * 2);
      ctx.strokeStyle =
        i % 2 === 0
          ? hexToRgba(project.accentHex, 0.55 - i * 0.05)
          : hexToRgba(project.secondaryHex, 0.42 - i * 0.035);
      ctx.lineWidth = i === 3 ? 2.4 : 1.2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    const core = ctx.createRadialGradient(cx - 12, cy - 12, 4, cx, cy, 48);
    core.addColorStop(0, '#fff4dc');
    core.addColorStop(0.55, project.accentHex);
    core.addColorStop(1, '#1a1510');
    ctx.fillStyle = core;
    ctx.fill();

    // Small orbital nodes
    [0.6, 2.3, 4.1, 5.4].forEach((angle, idx) => {
      const rx = (idx + 2) * 44;
      const ry = (idx + 2) * 24;
      const px = cx + Math.cos(angle) * rx;
      const py = cy + Math.sin(angle) * ry;
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#f2efe9';
      ctx.fill();
    });
  } else if (project.pattern === 'grid') {
    // Layered architectural cards
    const cards = [
      { x: 520, y: 120, w: 380, h: 170, alpha: 0.2 },
      { x: 470, y: 185, w: 380, h: 170, alpha: 0.34 },
      { x: 560, y: 265, w: 360, h: 190, alpha: 0.55 },
    ];
    cards.forEach((c, idx) => {
      ctx.fillStyle = `rgba(18, 26, 38, ${0.55 + idx * 0.12})`;
      ctx.strokeStyle = hexToRgba(idx === 2 ? project.accentHex : project.secondaryHex, c.alpha + 0.3);
      ctx.lineWidth = idx === 2 ? 2 : 1.2;
      roundRect(ctx, c.x, c.y, c.w, c.h, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = hexToRgba('#edf2f7', 0.16);
      roundRect(ctx, c.x + 24, c.y + 26, 120, 12, 6);
      ctx.fill();
      ctx.fillStyle = hexToRgba(project.accentHex, 0.45);
      roundRect(ctx, c.x + 24, c.y + 54, 210, 8, 4);
      ctx.fill();
      ctx.fillStyle = hexToRgba('#edf2f7', 0.08);
      roundRect(ctx, c.x + 24, c.y + 78, 290, 8, 4);
      ctx.fill();
    });
  } else if (project.pattern === 'waves') {
    // Harmonic audio ribbons
    for (let j = 0; j < 10; j++) {
      ctx.beginPath();
      const baseY = height * 0.5 + (j - 4.5) * 20;
      for (let x = 360; x <= width - 30; x += 6) {
        const norm = (x - 360) / (width - 390);
        const env = Math.sin(norm * Math.PI);
        const y =
          baseY +
          Math.sin(norm * Math.PI * 5 + j * 0.42) * 58 * env +
          Math.cos(norm * Math.PI * 2.5 - j * 0.25) * 24 * env;
        if (x === 360) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = hexToRgba(
        j % 2 === 0 ? project.accentHex : project.secondaryHex,
        0.22 + (1 - Math.abs(j - 4.5) / 5) * 0.55
      );
      ctx.lineWidth = j === 4 || j === 5 ? 2.6 : 1.4;
      ctx.stroke();
    }
  } else if (project.pattern === 'prism') {
    // Isometric node graph
    const nodes = [
      { x: 540, y: 170 },
      { x: 710, y: 130 },
      { x: 860, y: 215 },
      { x: 640, y: 310 },
      { x: 820, y: 375 },
      { x: 525, y: 420 },
      { x: 715, y: 480 },
    ];
    const edges: [number, number][] = [
      [0, 1],
      [1, 2],
      [0, 3],
      [1, 3],
      [2, 4],
      [3, 4],
      [3, 5],
      [3, 6],
      [4, 6],
      [5, 6],
    ];
    ctx.strokeStyle = hexToRgba(project.accentHex, 0.42);
    ctx.lineWidth = 1.6;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(nodes[a].x, nodes[a].y);
      ctx.lineTo(nodes[b].x, nodes[b].y);
      ctx.stroke();
    });
    nodes.forEach((n, idx) => {
      ctx.beginPath();
      ctx.arc(n.x, n.y, idx === 3 ? 16 : 9, 0, Math.PI * 2);
      ctx.fillStyle = idx === 3 ? project.accentHex : '#14191e';
      ctx.fill();
      ctx.strokeStyle = idx === 3 ? '#fff' : project.secondaryHex;
      ctx.lineWidth = 2;
      ctx.stroke();
    });
  }
  ctx.restore();

  // Editorial typography baked into slab
  ctx.fillStyle = project.accentHex;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(`${project.category.toUpperCase()}  ·  ${project.year}`, 58, 86);

  ctx.fillStyle = '#f2efe9';
  ctx.font = '600 66px "Space Grotesk", system-ui, sans-serif';
  ctx.fillText(project.title, 58, 290);

  ctx.fillStyle = 'rgba(242, 239, 233, 0.65)';
  ctx.font = '400 25px Inter, system-ui, sans-serif';
  wrapText(ctx, project.subtitle, 58, 344, 420, 34);

  // Metric strip
  const metricY = height - 92;
  project.metrics.slice(0, 3).forEach((m, i) => {
    const mx = 58 + i * 168;
    ctx.fillStyle = '#f2efe9';
    ctx.font = '600 30px "Space Grotesk", system-ui, sans-serif';
    ctx.fillText(m.value, mx, metricY);
    ctx.fillStyle = 'rgba(242, 239, 233, 0.45)';
    ctx.font = '500 14px "JetBrains Mono", monospace';
    ctx.fillText(m.label.toUpperCase(), mx, metricY + 26);
  });

  // Outer frame border
  ctx.strokeStyle = hexToRgba(project.accentHex, 0.35);
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, width - 36, height - 36);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = text.split(' ');
  let line = '';
  let currY = y;
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line.trim(), x, currY);
}
