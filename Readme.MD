# 🐦 Flappy Bird - Web Game

A fun, browser-based recreation of the classic **Flappy Bird** game, built entirely with HTML5 Canvas and vanilla JavaScript. No external libraries or image assets required—everything is drawn procedurally!

---

## 📋 Table of Contents

- [Features](#features)
- [How to Play](#how-to-play)
- [Controls](#controls)
- [Game Mechanics](#game-mechanics)
- [Customization](#customization)
- [File Structure](#file-structure)
- [Browser Compatibility](#browser-compatibility)
- [Installation & Running](#installation--running)

---

## ✨ Features

- **Procedural Graphics**: All game elements (bird, pipes, clouds, ground) are drawn using Canvas 2D, no image assets needed
- **Responsive Design**: Automatically scales to fit your screen while maintaining aspect ratio
- **Smooth Animations**: Flapping wings, rotating bird, parallax scrolling clouds
- **Sound Effects**: Retro-style sounds for jumps, scoring, and collisions (Web Audio API)
- **Score Tracking**: Current score display and high score saved in browser's localStorage
- **Progressive Difficulty**: Game speed increases every 5 points
- **Pause Function**: Press `P` or `ESC` to pause/resume, or click the ⏸ button
- **Multiple Input Methods**: Keyboard, mouse click, or touch support
- **Collision Detection**: Precise hitbox checking for ground, pipes, and obstacles

---

## 🎮 How to Play

1. **Start**: Open `index.html` in your web browser
2. **Begin Game**: Press any key (Space/Arrow Up), click, or tap to start
3. **Navigate**: Avoid the green pipes by flying through the gaps
4. **Score**: Successfully passing through a pair of pipes increases your score by 1
5. **Game Over**: Touching the ground or pipes ends the game
6. **Restart**: Press any key or click to play again after game over

**Goal**: Survive as long as possible and beat your high score!

---

## ⌨️ Controls

| Input | Action |
|-------|--------|
| **Space** / **Arrow Up** | Jump/Flap (start game or mid-play) |
| **Mouse Click** | Jump/Flap |
| **Touch/Tap** | Jump/Flap (mobile) |
| **P** or **ESC** | Toggle Pause (during gameplay) |
| **Pause Button (⏸)** | Toggle Pause (during gameplay) |

---

## 🎯 Game Mechanics

### Bird Physics
- **Gravity**: Bird falls naturally at a constant acceleration (0.28 px/frame²)
- **Jump Force**: Each flap applies an upward velocity of -5.5 px/frame
- **Rotation**: Bird rotates based on velocity for visual feedback
- **Wing Animation**: Wings flap continuously using a sine wave pattern

### Obstacles
- **Pipes**: Green pipes spawn at random heights with a fixed gap of 155 pixels
- **Spawn Rate**: New pipe pair appears every 1700ms (1.7 seconds)
- **Speed**: Pipes scroll from right to left at 1.8 px/frame (increases with difficulty)

### Difficulty Progression
- **Base Speed**: 1.8 px/frame
- **Speed Increase**: Every 5 points scored, speed increases by 0.08 px/frame
- **Formula**: `New Speed = 1.8 + (Score / 5) × 0.08`

### Collision Detection
- AABB (Axis-Aligned Bounding Box) collision detection
- Bird hitbox is slightly smaller than sprite for fairness
- Collision triggers with ground, top pipe, or bottom pipe

### Scoring
- **+1 Point**: When bird successfully passes through the gap between pipes
- **High Score**: Automatically saved to browser's localStorage as "flappyHS"
- **HUD**: Real-time score display in top-left corner

---

## 🛠️ Customization

You can easily adjust game difficulty and feel by modifying the constants in `script.js` (around line 51):

```javascript
const GRAVITY       = 0.28;   // Lower = slower fall (try 0.2-0.4)
const JUMP_FORCE    = -5.5;   // Less negative = lower jump (try -4 to -8)
const BASE_SPEED    = 1.8;    // Lower = slower pipes (try 1.0-3.0)
const SPEED_INC     = 0.08;   // Difficulty increase per 5 points
const PIPE_GAP      = 155;    // Vertical gap size (try 130-180)
const PIPE_INTERVAL = 1700;   // Milliseconds between pipe spawns (try 1200-2500)
```

### Example Presets

**Easy Mode**:
```javascript
const GRAVITY = 0.20;
const JUMP_FORCE = -4.5;
const BASE_SPEED = 1.2;
const PIPE_GAP = 180;
```

**Hard Mode**:
```javascript
const GRAVITY = 0.40;
const JUMP_FORCE = -7.0;
const BASE_SPEED = 2.5;
const PIPE_GAP = 130;
```

---

## 📁 File Structure

```
flapy bird/
├── index.html          # Main HTML file (canvas + HUD)
├── script.js           # Core game logic (450+ lines)
├── styles.css          # Game styling & responsive design
└── Readme.MD           # This file
```

### Key Script.js Sections
1. **Canvas Setup & Sizing** - Responsive canvas initialization
2. **Game Constants** - Customizable game parameters
3. **Game State & Variables** - Score, pipes, bird position
4. **Asset Helpers** - Procedural drawing functions (bird, pipes, clouds)
5. **Sound Helpers** - Web Audio API for sound effects
6. **Bird Logic** - Physics simulation and animation
7. **Pipe Logic** - Spawn, movement, and cleanup
8. **Background & Scenery** - Sky, clouds, ground parallax
9. **Collision Detection** - AABB hitbox testing
10. **Scoring System** - Point tracking and difficulty scaling
11. **Input Handling** - Keyboard, mouse, touch events
12. **Game-State Transitions** - Start, play, pause, game over
13. **Rendering** - Main draw loop and visual composition
14. **Game Loop** - requestAnimationFrame update cycle
15. **Bootstrap** - Initialization on page load

---

## 🌐 Browser Compatibility

| Browser | Support | Notes |
|---------|---------|-------|
| Chrome | ✅ Full | Recommended, best performance |
| Firefox | ✅ Full | Excellent support |
| Safari | ✅ Full | iOS Safari supported (touch input) |
| Edge | ✅ Full | Chromium-based, full support |
| Opera | ✅ Full | Chromium-based, full support |
| IE 11 | ❌ Not supported | Uses modern Canvas API & ES6 features |

### Requirements
- HTML5 Canvas 2D Context
- Web Audio API (for sound - gracefully degrades if unavailable)
- ES6 JavaScript support (`const`, arrow functions, etc.)
- Responsive viewport support

---

## 💻 Installation & Running

### Method 1: Local File (Easiest)
1. Extract or open the game folder
2. Double-click `index.html` 
3. Game opens in your default browser

### Method 2: Local Web Server (Recommended)
1. Install Node.js or Python
2. Navigate to the game folder in terminal
3. Run a local server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Node.js (if http-server installed)
   http-server
   ```
4. Open `http://localhost:8000` in your browser

### Method 3: Deploy Online
Upload all three files (index.html, script.js, styles.css) to any web host:
- GitHub Pages
- Netlify
- Vercel
- Any static hosting service

---

## 🎨 Visual Design

- **Bird**: Golden yellow with animated wings, eyes, and orange beak
- **Pipes**: Gradient green with rounded caps (designed like real pipes)
- **Sky**: Blue gradient with parallax clouds
- **Ground**: Grass and dirt with scrolling pattern
- **Colors**: Vibrant and retro-inspired design

---

## 🔊 Audio

The game uses the **Web Audio API** to generate synthetic sound effects:
- **Jump Sound**: High sine wave tone (520 Hz)
- **Score Sound**: Two-tone chime (880 Hz + 1100 Hz)
- **Death Sound**: Low sawtooth chirp (200 Hz + 120 Hz)

All sounds are generated in real-time—no audio files needed!

---

## 📊 Performance

- **Optimized**: 60 FPS target (depends on device)
- **Lightweight**: ~15 KB total (uncompressed)
- **Mobile-Friendly**: Works smoothly on smartphones and tablets
- **No Dependencies**: Pure vanilla JavaScript, no libraries

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Game not starting | Check browser console for errors (F12) |
| No sound | Check browser volume; some browsers require interaction before audio works |
| Screen not fitting | Try pressing F11 for fullscreen or zoom out (Ctrl + -) |
| Touch not working | Make sure mobile browser has touch enabled |
| High score not saving | Check if localStorage is enabled in browser |

---

## 📝 License

This is a hobby project recreation of Flappy Bird. Original concept by Dong Nguyen.

---

## 🎓 Learning Resources

This game demonstrates several web technologies:
- **HTML5 Canvas 2D** - Drawing graphics programmatically
- **Web Audio API** - Real-time sound generation
- **requestAnimationFrame** - Smooth animation loops
- **JavaScript Game Loop** - Update/render cycle pattern
- **AABB Collision Detection** - Game physics
- **Responsive Design** - Mobile-friendly layouts
- **localStorage API** - Persistent data storage

---

## 🚀 Future Enhancements

Possible features to add:
- Leaderboard system
- Power-ups (shield, slow-motion)
- Different bird skins
- Sound toggle option
- Multiple difficulty levels
- Mobile app wrapper (Cordova/React Native)
- Multiplayer mode
- Night mode theme

---

## 💡 Tips for Better Gameplay

1. **Timing**: Click/tap slightly before you reach obstacles
2. **Patience**: Don't panic—smooth, controlled taps beat frantic clicking
3. **Pattern Recognition**: Learn pipe patterns to predict gaps
4. **Consistency**: Practice improves your reaction time
5. **Music**: Play your own background music for immersion!

---

## 📞 Support

If you find bugs or have suggestions, feel free to reach out or open an issue!

Enjoy playing! 🎮

---

**Last Updated**: April 2026
