# Sumit Patra — 3D Developer Portfolio

An interactive, **100% client-side** 3D developer portfolio built with **React**, **TypeScript**, **Three.js / React Three Fiber**, **custom GLSL shaders**, **Framer Motion**, and **Tailwind CSS** — zero backend and zero database.

## Highlights

- **Scroll-driven 3D camera choreography** across 6 chapters:
  1. **Hero**: Seamless 360° 4-view sculpted 3D bust built from Sumit's turnaround photos (`/public/avatar/{front,right,left,back}.png`) with curved depth relief, silhouette Fresnel rim glow, pedestal halo, and counter-rotating gyroscopic rings.
  2. **About**: Expanding geodesic wireframe halo and gentle portrait turn paired with resume highlights and engineering principles.
  3. **Selected Work**: Curved gallery of 4 floating 3D portal slabs rendered with procedural offscreen Canvas textures — synced with interactive case-study cards and modal drawer.
  4. **Technical Stack**: Fibonacci-sphere 3D orbital constellation whose clusters illuminate as you hover each discipline.
  5. **Trajectory**: Elevated architectural horizon of stepped monolith pillars synced with the experience timeline.
  6. **Contact Beacon**: Pulsing custom-shader radar halo with one-click email copy, JSON CV snapshot export, and a zero-backend `mailto:` composer.
- **3 Studio Lighting Moods** (`Obsidian`, `Blueprint`, `Daylight`) — smoothly transitions both WebGL shader uniforms/fog/lighting and CSS design tokens.
- **Free 3D Orbit Mode (`E`)** — temporarily fades the DOM overlay so visitors can drag, zoom, and click the 3D project slabs directly.
- **WebGL Telemetry HUD (`T`)** — live FPS, draw calls, triangles, geometries, scroll %, and camera XYZ coordinates.
- **Command Palette (`Ctrl/Cmd + K`)** — instant keyboard jumps to sections, case studies, lighting moods, and quick actions.
- **Zero-asset Web Audio tactile sound toggle** — muted by default; synthesizes gentle clicks/chimes purely with the Web Audio API.

## Quick Customization

Edit a single file: **`src/data/portfolio.ts`**

Update your name, role, bio, stats, projects, skills, experience, email, and social links. Both the editorial UI and the procedural 3D textures/constellations update automatically.

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `Ctrl / Cmd + K` | Open Command Palette |
| `E` | Toggle Free 3D Orbit Mode |
| `T` | Toggle WebGL Telemetry HUD |
| `M` | Cycle 3D Lighting Mood |
| `Esc` | Close Modal / Palette |

## Local Development

```bash
npm install
npm run dev
```

## Production Build & Static Hosting

```bash
npm run build
```

Outputs a pure static site to `dist/` ready for GitHub Pages, Netlify, Vercel, or Cloudflare Pages with zero server configuration.
