# Skyline Scramble

A browser-based 3D parkour game using models from the Fall Guys asset pack.

## How to play

- **Mobile/tablet:** Tap LET'S PLAY, drag the left joystick to move, and tap JUMP on the right. You can move and jump at the same time.
- **Computer:** Use WASD or the arrow keys to move, and Space to jump.
- Reach the finish line. Falling after the halfway point returns you to the checkpoint. Use RESTART to start over.

## Play the included build

The `dist` folder contains the ready-to-host game. Upload its contents to any static web host, or run a local web server in that folder. For example, with Python installed:

```sh
cd dist
python -m http.server 8000
```

Then open `http://localhost:8000` on that computer. To play on another device, serve the folder on a network-accessible host and open that host's address. Do not open `index.html` directly as a file: the game needs a web server to load its assets.

## Edit or rebuild

Install Node.js (version 20.19+ or 22.12+), then run:

```sh
npm install
npm run dev
```

Open the URL printed by Vite. Run `npm run build` to create a fresh production build in `dist`. The original game assets are in `public/assets/fall-guys`.
