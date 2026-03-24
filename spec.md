# Gun1 - 3D Tactical Shooter Game

## Current State
New project with no existing application.

## Requested Changes (Diff)

### Add
- 3D first-person shooter game using React Three Fiber
- Playable game scene with enemies, shooting mechanics, and scoring
- In-game HUD: health bar, ammo counter, crosshair, score, wave indicator
- Enemy wave system with increasing difficulty
- Weapon system with shooting and reload mechanics
- Game states: main menu, playing, game over
- Virtual joystick for mobile movement
- Leaderboard stored on backend
- Marketing landing page matching the dark tactical aesthetic

### Modify
- N/A (new project)

### Remove
- N/A (new project)

## Implementation Plan
1. Backend: leaderboard with score submission and retrieval, player nickname storage
2. Frontend: 
   - Landing page (dark military/tactical style, teal accents)
   - 3D game scene with React Three Fiber
   - FPS controls (mouse + keyboard on desktop, virtual joystick on mobile)
   - Enemy AI (simple patrol/chase with collision)
   - Wave-based spawning system
   - HUD components (health, ammo, score, crosshair)
   - Game over screen with score submission to leaderboard
   - Leaderboard screen
