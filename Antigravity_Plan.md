# Antigravity Action Plan: Browser Doom Clone

When you are ready, I (Antigravity) can build this project for you step-by-step. Here is the structured plan we will follow. **Tell me to start Step 1 when you are ready.**

## 🔍 Step 1: Research & Reference Existing Doom Clones
**Goal:** Analyze existing open-source JavaScript/TypeScript raycasters (e.g., `terremoth/js-raycast-engine`, `DakotaTalley/DoomJS`, or Emscripten WebAssembly ports of the original Doom engine) to borrow rendering techniques, collision math, and best practices.
- Search GitHub for robust raycasting/Doom clone repositories.
- Review their codebase for efficient DDA (Digital Differential Analyzer) math implementations and sprite handling.
- Adapt relevant math formulas and architecture patterns into our project structure to save time and ensure standard performance.

## 🏁 Step 2: Project Setup & Canvas Initialization
**Goal:** Establish the foundation of the web project and get a drawing surface ready using 100% free open-source tools.
- Initialize a new Vite project (Vanilla TS or JS) using `npm` (Free).
- Clean up default boilerplate HTML/CSS.
- Create the core `Game` class and the requestAnimationFrame loop.
- Set up the HTML5 `<canvas>` element, ensuring it scales correctly to the browser window while maintaining a retro 320x200 pixelated look.
- Implement basic keyboard input listeners (W, A, S, D, Left/Right Arrows).

## 🧱 Step 3: The Level Map & 2D Player Movement
**Goal:** Create the basic world data and allow the player to move around a 2D grid.
- Define a 2D array representing a simple map (0 = empty space, 1 = solid walls).
- Give the player (X, Y) coordinates and an angle of rotation.
- Implement forward/backward movement and turning left/right based on keyboard input.
- Add basic collision detection to stop the player's X/Y coordinates from entering wall tiles.
- *Testing Phase:* Temporarily draw a top-down 2D mini-map view to verify movement and collision before adding 3D math.

## 🕶️ Step 4: The 3D Raycasting Engine
**Goal:** Convert the 2D map into a 3D perspective view using raycasting math.
- Implement the core raycasting algorithm (DDA—Digital Differential Analyzer) to cast rays from the player's position across the Field of View (FOV).
- Calculate the exact distance from the player to the camera plane.
- Calculate perpendicular wall distance (to avoid the classic fish-eye distortion effect common in early raycasters).
- Draw vertical, untextured lines on the canvas to represent walls based on distance calculations.
- Implement a basic floor and ceiling color separation.

## 🖼️ Step 5: Texturing Walls & Managing Assets (Zero Cost)
**Goal:** Replace solid color lines with pixelated textures using only free resources.
- Create an `AssetManager` class to preload images asynchronously before the game starts.
- Sourcing Assets: Use 100% free, CC0 (public domain) pixel art textures from sites like OpenGameArt.org or itch.io free asset packs.
- Modify the raycaster to map exact wall intersections (hit points X/Y) to the UV coordinates of the loaded texture images.
- Draw vertical slices of the texture images onto the canvas instead of solid colors.

## 💥 Step 6: Sprites (Entities) & Audio Integration (Zero Cost)
**Goal:** Add objects, enemies, and sound effects using free audio and sprites.
- Implement sprite casting: calculating distances to 2D billboards (objects that always face the camera) and rendering them behind walls.
- Sourcing Entities: Use free CC0 sprite sheets (e.g., from OpenGameArt).
- Sourcing Audio: Generate free SFX using tools like jsfxr/sfxr, or use CC0 sounds from FreeSound.org.
- Initialize the Web Audio API to tie sounds to specific events.

## 🚀 Step 7: Polish UI & Free Hosting Deployment
**Goal:** Bundle the final game and deploy it at exactly $0.
- Overlay a HUD (Heads Up Display) on the canvas to show health, weapons, or a crosshair.
- Add a mouse-look option (Pointer Lock API) for more modern controls.
- Bundle all assets locally using `npm run build` (Free).
  - **GitHub Pages:** Push the repo to GitHub and host the game for free via GitHub Pages.

---

# Phase 2: The True Doom Experience 
The foundation is built, but here are the steps to transition from a basic Raycaster into a fully-fledged engine that mimics the complexity of the original 1993 Doom.

## 🏃 Step 8: Advanced Movement & Feel
**Goal:** Make the game control like a real retro shooter.
- Refactor the `Input` and `Player` classes to support **Strafing** (`A` and `D` step left/right instead of turning).
- Implement vertical **Camera Bobbing** while walking to simulate footsteps.
- Add Sprinting (`Shift`) mechanics.

## 🚪 Step 9: Interactive Architecture (Doors & Push-walls)
**Goal:** Break the static nature of the 16x16 grid and allow exploration.
- Expand `Map.ts` to support dynamic tile states (e.g., a door block that transitions from closed to open over time).
- Add an Interaction key (`E` or Spacebar) to the input manager.
- Update the `Raycaster.ts` to calculate and render partially opened doors (requires tracking the offset of the door block).

## 🎒 Step 10: Inventory & Pickups
**Goal:** Add a resource management aspect to the maps.
- Create new asset pipelines for item sprites: Health (Stims/Medikits), Armor, Ammo, and Keycards (Red/Blue/Yellow).
- Expand `Player.ts` with inventory slots and tracking arrays.
- Add collision bounds to `SpriteManager.ts` so walking over a pickup consumes it and applies the buff.

## 🔫 Step 11: Projectiles & Weapon Arsenal
**Goal:** Expand combat beyond instant hitscan.
- Implement an array of player weapons (Pistol, Shotgun, Chaingun) with distinct fire rates, ammo types, and frame-animated sprites instead of static bobbing.
- Implement **Projectiles:** Create moving entity objects (like the Imp's fireball or Rocket Launcher) that have X/Y velocities, travel time, and collision hitboxes.

## 👿 Step 12: Directional Enemy AI & Animations
**Goal:** Make enemies smarter and visually accurate to 3D space.
- Implement an AI State Machine (Idle, Chase, Attack, Pain, Die) for the `SpriteManager`.
- Add **8-Way Directional Sprites:** Modify the rendering math to calculate the angle between the player's camera and the enemy's facing direction, drawing the correct sprite perspective (front, back, sides).

## 💡 Step 13: Lighting, Skyboxes & Sector Architecture
**Goal:** Push the visual boundaries of the raycaster.
- **Lighting:** Assign varying light values to different map tiles to create dark rooms or flickering strobe lights.
- **Skyboxes:** Replace the solid ceiling flat color with a wrapping texture that uses parallax scrolling based on the player's rotation.
- **Advanced Engine Math (Optional):** Emulate Doom's ability to have varying floor heights (stairs/lifts) by adding verticality variables to the raycaster's DDA slices.
