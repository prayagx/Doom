# 🔫 notdoomguy

A retro first-person shooter built entirely in the browser using **HTML5 Canvas** and **TypeScript**. No external assets — every texture, sound, and sprite is procedurally generated.

> **[Play it live →](https://notdoomguy.netlify.app)**  *(update this URL after deploying)*

---

## 🎮 Controls

| Key | Action |
|-----|--------|
| `W` / `↑` | Move forward |
| `S` / `↓` | Move backward |
| `A` | Strafe left |
| `D` | Strafe right |
| `←` / `→` | Turn (or use mouse) |
| `Shift` | Sprint |
| `E` | Open doors |
| `Click` | Shoot |

## ✨ Features

- **Raycasting engine** with textured walls and Z-buffered sprite rendering
- **Multi-room map** with corridors, pillars, and connecting doors
- **Doors** that open (press E), auto-close after 3 seconds
- **Shooting** with hitscan detection, muzzle flash, and screen shake
- **Enemy AI** with state machine (Idle → Chase → Attack → Pain → Dead)
- **Enemy fireballs** — dodge incoming projectiles!
- **Pickups** — health packs, ammo boxes, and armor shields
- **Inventory system** — ammo is consumed on shot
- **Sector lighting** — different rooms have different light levels
- **Parallax night sky** with procedural stars
- **Camera head-bobbing** and sprint mechanics
- **Procedural audio** — all sound effects generated via Web Audio API
- **Retro 320×200 resolution** scaled up with pixel-perfect rendering

## 🛠️ Tech Stack

- **TypeScript** + **Vite** (build tooling)
- **HTML5 Canvas** (rendering)
- **Web Audio API** (procedural sound effects)
- Zero runtime dependencies — just `typescript` and `vite` as dev deps

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Run dev server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 📦 Deploy to Netlify

This project includes a `netlify.toml` config. To deploy:

1. Push the repo to GitHub
2. Connect the repo to [Netlify](https://app.netlify.com)
3. Netlify will auto-detect the build settings from `netlify.toml`
4. Your site will be live!

Or deploy manually:
```bash
npm run build
npx netlify-cli deploy --prod --dir=dist
```

## 📁 Project Structure

```
src/
├── main.ts          # Entry point
├── Game.ts          # Game loop, state machine, HUD, rendering pipeline
├── Player.ts        # Movement, strafe, sprint, head-bob, health/ammo/armor
├── Map.ts           # Map grid, room generation, doors, sector lighting
├── Raycaster.ts     # DDA raycasting, wall/door rendering, Z-buffer
├── Sprite.ts        # Enemy sprites, AI state machine, billboard rendering
├── Pickup.ts        # Health/ammo/armor pickups with auto-collect
├── Projectile.ts    # Fireball projectiles with collision detection
├── AssetManager.ts  # Procedural texture generation (all assets)
├── Audio.ts         # Procedural Web Audio sound effects
└── Input.ts         # Keyboard + pointer lock mouse input
```

## 📜 License

MIT
