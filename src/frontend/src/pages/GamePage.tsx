import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ArrowLeft, Heart, Target, Trophy, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { useLeaderboard, useSubmitScore } from "../hooks/useQueries";

// ---- Types ----
interface Enemy {
  id: number;
  position: THREE.Vector3;
  health: number;
  speed: number;
}

type GameStatus = "playing" | "gameover" | "between_waves";

interface GameState {
  status: GameStatus;
  health: number;
  ammo: number;
  score: number;
  wave: number;
  enemies: Enemy[];
}

// ---- Shared game state ref (to avoid React re-renders in game loop) ----
interface GameRefs {
  keys: Set<string>;
  mouseX: number;
  mouseY: number;
  yaw: number;
  pitch: number;
  isLocked: boolean;
  justShot: boolean;
  enemyIdCounter: number;
}

// ---- Floor component ----
function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#0d1217" roughness={0.9} />
    </mesh>
  );
}

// ---- Ceiling component ----
function Ceiling() {
  return (
    <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 6, 0]}>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial color="#080c10" roughness={1} />
    </mesh>
  );
}

// ---- Wall component ----
function Wall({
  position,
  size,
}: { position: [number, number, number]; size: [number, number, number] }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#141a20" roughness={0.8} />
    </mesh>
  );
}

// ---- Obstacle (cover boxes) ----
function Obstacle({ position }: { position: [number, number, number] }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <boxGeometry args={[2, 1.5, 2]} />
      <meshStandardMaterial color="#1a2530" roughness={0.7} />
    </mesh>
  );
}

// ---- Enemy mesh ----
function EnemyMesh({ enemy }: { enemy: Enemy }) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = clock.getElapsedTime() * 1.5;
    }
  });
  return (
    <mesh
      ref={meshRef}
      position={[enemy.position.x, enemy.position.y, enemy.position.z]}
      castShadow
    >
      <boxGeometry args={[0.9, 1.8, 0.9]} />
      <meshStandardMaterial
        color="#cc2020"
        emissive="#660000"
        emissiveIntensity={0.3}
        roughness={0.5}
      />
    </mesh>
  );
}

// ---- Teal accent lights on walls ----
function AccentLights() {
  return (
    <>
      <pointLight
        position={[20, 4, 0]}
        color="#00b6c8"
        intensity={3}
        distance={20}
      />
      <pointLight
        position={[-20, 4, 0]}
        color="#00b6c8"
        intensity={3}
        distance={20}
      />
      <pointLight
        position={[0, 4, 20]}
        color="#00b6c8"
        intensity={3}
        distance={20}
      />
      <pointLight
        position={[0, 4, -20]}
        color="#00b6c8"
        intensity={3}
        distance={20}
      />
    </>
  );
}

// ---- Main game scene ----
interface SceneProps {
  gameRefs: React.MutableRefObject<GameRefs>;
  onUpdateGameState: (updater: (prev: GameState) => GameState) => void;
  gameStatus: GameStatus;
}

function Scene({ gameRefs, onUpdateGameState, gameStatus }: SceneProps) {
  const { camera, gl } = useThree();
  const playerPosRef = useRef(new THREE.Vector3(0, 1.7, 0));
  const shootCooldown = useRef(0);
  const waveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Setup pointer lock
  useEffect(() => {
    const canvas = gl.domElement;
    const onLockChange = () => {
      gameRefs.current.isLocked = document.pointerLockElement === canvas;
    };
    const onMouseMove = (e: MouseEvent) => {
      if (!gameRefs.current.isLocked) return;
      gameRefs.current.yaw -= e.movementX * 0.002;
      gameRefs.current.pitch -= e.movementY * 0.002;
      gameRefs.current.pitch = Math.max(
        -Math.PI / 3,
        Math.min(Math.PI / 3, gameRefs.current.pitch),
      );
    };
    const onClick = () => {
      if (!gameRefs.current.isLocked) canvas.requestPointerLock();
    };
    document.addEventListener("pointerlockchange", onLockChange);
    document.addEventListener("mousemove", onMouseMove);
    canvas.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("pointerlockchange", onLockChange);
      document.removeEventListener("mousemove", onMouseMove);
      canvas.removeEventListener("click", onClick);
      if (waveTimer.current) clearTimeout(waveTimer.current);
    };
  }, [gl, gameRefs]);

  // Shoot
  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (!gameRefs.current.isLocked || gameStatus !== "playing") return;
      if (e.button === 0) {
        gameRefs.current.justShot = true;
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, [gameRefs, gameStatus]);

  useFrame((_, delta) => {
    if (gameStatus !== "playing") return;
    const refs = gameRefs.current;
    const speed = 6;
    const pos = playerPosRef.current;

    // Euler from yaw/pitch
    const euler = new THREE.Euler(refs.pitch, refs.yaw, 0, "YXZ");
    camera.rotation.copy(euler);

    // Movement
    const forward = new THREE.Vector3(
      -Math.sin(refs.yaw),
      0,
      -Math.cos(refs.yaw),
    );
    const right = new THREE.Vector3(Math.cos(refs.yaw), 0, -Math.sin(refs.yaw));
    const move = new THREE.Vector3();
    if (refs.keys.has("KeyW") || refs.keys.has("ArrowUp")) move.add(forward);
    if (refs.keys.has("KeyS") || refs.keys.has("ArrowDown")) move.sub(forward);
    if (refs.keys.has("KeyA") || refs.keys.has("ArrowLeft")) move.sub(right);
    if (refs.keys.has("KeyD") || refs.keys.has("ArrowRight")) move.add(right);
    if (move.lengthSq() > 0) move.normalize().multiplyScalar(speed * delta);
    pos.add(move);
    pos.x = Math.max(-35, Math.min(35, pos.x));
    pos.z = Math.max(-35, Math.min(35, pos.z));
    camera.position.copy(pos);

    // Shoot cooldown
    if (shootCooldown.current > 0) shootCooldown.current -= delta;

    if (refs.justShot && shootCooldown.current <= 0) {
      refs.justShot = false;
      shootCooldown.current = 0.3;

      onUpdateGameState((prev) => {
        if (prev.ammo <= 0) return prev;
        // Raycast
        const raycaster = new THREE.Raycaster();
        raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
        // Check each enemy
        let hitEnemyId = -1;
        let minDist = Number.POSITIVE_INFINITY;
        for (const enemy of prev.enemies) {
          const dir = enemy.position.clone().sub(camera.position);
          const dot = dir.normalize().dot(raycaster.ray.direction);
          if (dot > 0.99) {
            const dist = enemy.position.distanceTo(camera.position);
            if (dist < minDist) {
              minDist = dist;
              hitEnemyId = enemy.id;
            }
          }
        }
        const newAmmo = prev.ammo - 1;
        if (hitEnemyId === -1) return { ...prev, ammo: newAmmo };
        const newEnemies = prev.enemies
          .map((e) =>
            e.id === hitEnemyId ? { ...e, health: e.health - 50 } : e,
          )
          .filter((e) => e.health > 0);
        const scoreGain = Math.floor(minDist * 5 + 50);
        return {
          ...prev,
          ammo: newAmmo,
          enemies: newEnemies,
          score: prev.score + scoreGain,
        };
      });
    }

    // Move enemies toward player
    onUpdateGameState((prev) => {
      if (prev.status !== "playing") return prev;
      let newHealth = prev.health;
      const newEnemies = prev.enemies.map((enemy) => {
        const dir = pos.clone().sub(enemy.position);
        const dist = dir.length();
        if (dist < 1.2) {
          // Enemy reached player
          newHealth -= 20 * delta;
          return enemy;
        }
        dir.normalize().multiplyScalar(enemy.speed * delta);
        return { ...enemy, position: enemy.position.clone().add(dir) };
      });
      if (newHealth <= 0) {
        document.exitPointerLock();
        return {
          ...prev,
          enemies: newEnemies,
          health: 0,
          status: "gameover" as GameStatus,
        };
      }
      return { ...prev, enemies: newEnemies, health: newHealth };
    });
  });

  return null;
}

// ---- Game HUD ----
interface HUDProps {
  health: number;
  ammo: number;
  score: number;
  wave: number;
  isLocked: boolean;
}

function GameHUD({ health, ammo, score, wave, isLocked }: HUDProps) {
  return (
    <div
      className="absolute inset-0 pointer-events-none"
      style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
    >
      {/* Top left - health */}
      <div className="absolute top-6 left-6 text-white">
        <div className="flex items-center gap-2 mb-1">
          <Heart className="w-4 h-4 text-red-400" />
          <span className="text-xs tracking-widest text-red-300/80">
            HEALTH
          </span>
        </div>
        <div className="w-40 h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${Math.max(0, health)}%`,
              background:
                health > 50 ? "#00b6c8" : health > 25 ? "#f59e0b" : "#ef4444",
            }}
          />
        </div>
        <span className="text-xs text-white/60 mt-0.5">
          {Math.max(0, Math.floor(health))}%
        </span>
      </div>

      {/* Top right - score + wave */}
      <div className="absolute top-6 right-6 text-right text-white">
        <div className="text-xs tracking-widest text-white/60">SCORE</div>
        <div className="text-2xl font-bold text-cyan-400">
          {score.toLocaleString()}
        </div>
        <div className="text-xs tracking-widest text-white/60 mt-2">WAVE</div>
        <div className="text-lg font-bold">{wave}</div>
      </div>

      {/* Bottom right - ammo */}
      <div className="absolute bottom-8 right-6 text-white text-right">
        <div className="flex items-center gap-2 justify-end">
          <Zap className="w-4 h-4 text-cyan-400" />
          <span className="text-xs tracking-widest text-white/60">AMMO</span>
        </div>
        <div className="text-2xl font-bold">
          <span className="text-cyan-400">{ammo}</span>
          <span className="text-white/30">/30</span>
        </div>
      </div>

      {/* Center crosshair */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="relative w-6 h-6">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-2 bg-cyan-400/80" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-2 bg-cyan-400/80" />
          <div className="absolute left-0 top-1/2 -translate-y-1/2 h-px w-2 bg-cyan-400/80" />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 h-px w-2 bg-cyan-400/80" />
          <div className="absolute inset-0 m-auto w-1 h-1 rounded-full bg-cyan-400/60" />
        </div>
      </div>

      {/* Enemies count bottom left */}
      <div className="absolute bottom-8 left-6 text-white">
        <div className="flex items-center gap-2">
          <Target className="w-4 h-4 text-red-400" />
          <span className="text-xs tracking-widest text-white/60">
            HOSTILES
          </span>
        </div>
        <div className="text-lg font-bold text-red-400">ACTIVE</div>
      </div>

      {/* Click to play notice */}
      {!isLocked && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="bg-black/60 border border-cyan-400/30 px-8 py-4 text-center">
            <div className="text-cyan-400 text-lg font-bold tracking-widest">
              CLICK TO PLAY
            </div>
            <div className="text-white/60 text-sm mt-1">
              WASD = Move &bull; Mouse = Aim &bull; Click = Shoot
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Game Over screen ----
interface GameOverProps {
  score: number;
  wave: number;
  onRestart: () => void;
  onExit: () => void;
}

function GameOverScreen({ score, wave, onRestart, onExit }: GameOverProps) {
  const [nickname, setNickname] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { mutate: submitScore, isPending } = useSubmitScore();
  const { data: leaderboard } = useLeaderboard();

  const handleSubmit = () => {
    if (!nickname.trim()) return;
    submitScore(
      { nickname: nickname.trim().toUpperCase(), score },
      {
        onSuccess: () => setSubmitted(true),
      },
    );
  };

  return (
    <div
      className="absolute inset-0 flex items-center justify-center"
      style={{
        background: "rgba(0,0,0,0.85)",
        fontFamily: "'Barlow Condensed', sans-serif",
      }}
    >
      <div className="border border-cyan-500/40 bg-black/90 p-8 max-w-lg w-full mx-4">
        <div className="text-center mb-8">
          <div className="text-red-400 text-6xl font-bold tracking-widest">
            GAME OVER
          </div>
          <div className="text-white/60 text-sm tracking-widest mt-2">
            MISSION FAILED
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="border border-white/10 p-4 text-center">
            <div className="text-white/50 text-xs tracking-widest">
              FINAL SCORE
            </div>
            <div className="text-cyan-400 text-3xl font-bold mt-1">
              {score.toLocaleString()}
            </div>
          </div>
          <div className="border border-white/10 p-4 text-center">
            <div className="text-white/50 text-xs tracking-widest">
              WAVE REACHED
            </div>
            <div className="text-white text-3xl font-bold mt-1">{wave}</div>
          </div>
        </div>
        {!submitted ? (
          <div className="mb-6">
            <div className="text-white/70 text-sm tracking-widest mb-2">
              ENTER CALLSIGN FOR LEADERBOARD
            </div>
            <div className="flex gap-2">
              <input
                data-ocid="gameover.input"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value.slice(0, 12))}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                placeholder="YOUR CALLSIGN"
                className="flex-1 bg-white/5 border border-white/20 text-white px-3 py-2 text-sm tracking-wider placeholder:text-white/30 focus:border-cyan-500 outline-none uppercase"
              />
              <button
                type="button"
                data-ocid="gameover.submit_button"
                onClick={handleSubmit}
                disabled={isPending || !nickname.trim()}
                className="px-4 py-2 bg-cyan-500 text-black text-sm font-bold tracking-wider hover:bg-cyan-400 disabled:opacity-50 transition-colors"
              >
                {isPending ? "..." : "SUBMIT"}
              </button>
            </div>
          </div>
        ) : (
          <div data-ocid="gameover.success_state" className="mb-6 text-center">
            <div className="text-cyan-400 text-sm tracking-widest">
              ✓ SCORE SUBMITTED TO LEADERBOARD
            </div>
          </div>
        )}

        {leaderboard && leaderboard.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-cyan-400" />
              <span className="text-white/60 text-xs tracking-widest">
                TOP SCORES
              </span>
            </div>
            <div className="space-y-1">
              {leaderboard.slice(0, 5).map((entry, i) => (
                <div
                  key={String(entry.score) + entry.nickname}
                  data-ocid={`gameover.leaderboard.item.${i + 1}`}
                  className="flex justify-between text-sm"
                >
                  <span className="text-white/50">
                    #{i + 1} {entry.nickname}
                  </span>
                  <span className={i === 0 ? "text-cyan-400" : "text-white/70"}>
                    {Number(entry.score).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-4">
          <button
            type="button"
            data-ocid="gameover.primary_button"
            onClick={onRestart}
            className="flex-1 py-3 bg-cyan-500 text-black font-bold tracking-widest text-sm hover:bg-cyan-400 transition-colors"
          >
            PLAY AGAIN
          </button>
          <button
            type="button"
            data-ocid="gameover.secondary_button"
            onClick={onExit}
            className="flex-1 py-3 border border-white/20 text-white/70 font-bold tracking-widest text-sm hover:border-cyan-500 hover:text-cyan-400 transition-colors"
          >
            MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- Wave Between screen ----
function WaveBanner({ wave }: { wave: number }) {
  return (
    <div
      className="absolute inset-x-0 top-1/3 flex justify-center pointer-events-none"
      style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
    >
      <div className="border border-cyan-400/50 bg-black/70 px-10 py-5 text-center">
        <div className="text-white/60 text-xs tracking-widest">INCOMING</div>
        <div className="text-cyan-400 text-4xl font-bold tracking-widest">
          WAVE {wave}
        </div>
        <div className="text-white/60 text-xs tracking-widest mt-1">
          BRACE FOR IMPACT
        </div>
      </div>
    </div>
  );
}

// ---- Spawn helper ----
function spawnEnemies(
  wave: number,
  idCounter: React.MutableRefObject<number>,
): Enemy[] {
  const count = 3 + (wave - 1) * 2;
  return Array.from({ length: count }, () => {
    const angle = Math.random() * Math.PI * 2;
    const dist = 15 + Math.random() * 15;
    idCounter.current += 1;
    return {
      id: idCounter.current,
      position: new THREE.Vector3(
        Math.cos(angle) * dist,
        0.9,
        Math.sin(angle) * dist,
      ),
      health: 100,
      speed: 2.5 + wave * 0.3,
    };
  });
}

// ---- Mobile virtual joystick ----
interface VirtualJoystickProps {
  gameRefs: React.MutableRefObject<GameRefs>;
}

function VirtualJoystick({ gameRefs }: VirtualJoystickProps) {
  const baseRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    startRef.current = { x: t.clientX, y: t.clientY };
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (!startRef.current) return;
    const t = e.touches[0];
    const dx = t.clientX - startRef.current.x;
    const dy = t.clientY - startRef.current.y;
    const deadzone = 10;
    gameRefs.current.keys.clear();
    if (Math.abs(dx) > deadzone || Math.abs(dy) > deadzone) {
      if (dy < -deadzone) gameRefs.current.keys.add("KeyW");
      if (dy > deadzone) gameRefs.current.keys.add("KeyS");
      if (dx < -deadzone) gameRefs.current.keys.add("KeyA");
      if (dx > deadzone) gameRefs.current.keys.add("KeyD");
    }
  };

  const onTouchEnd = () => {
    startRef.current = null;
    gameRefs.current.keys.clear();
  };

  return (
    <div
      ref={baseRef}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      className="absolute bottom-24 left-8 w-24 h-24 rounded-full border-2 border-cyan-400/30 bg-white/5 flex items-center justify-center"
    >
      <div className="w-10 h-10 rounded-full border-2 border-cyan-400/60 bg-cyan-400/10" />
    </div>
  );
}

function initGameState(): GameState {
  return {
    status: "between_waves",
    health: 100,
    ammo: 30,
    score: 0,
    wave: 1,
    enemies: [],
  };
}

// ---- Main GamePage ----
export default function GamePage({ onExit }: { onExit: () => void }) {
  const enemyIdCounter = useRef(0);
  const gameRefs = useRef<GameRefs>({
    keys: new Set(),
    mouseX: 0,
    mouseY: 0,
    yaw: 0,
    pitch: 0,
    isLocked: false,
    justShot: false,
    enemyIdCounter: 0,
  });
  const isLockedState = useRef(false);
  const [isLocked, setIsLocked] = useState(false);

  const [gameState, setGameState] = useState<GameState>(initGameState);

  // Keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      gameRefs.current.keys.add(e.code);
      if (e.code === "Escape") {
        document.exitPointerLock();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => gameRefs.current.keys.delete(e.code);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, []);

  // Pointer lock state sync
  useEffect(() => {
    const onLockChange = () => {
      const locked = !!document.pointerLockElement;
      gameRefs.current.isLocked = locked;
      isLockedState.current = locked;
      setIsLocked(locked);
    };
    document.addEventListener("pointerlockchange", onLockChange);
    return () =>
      document.removeEventListener("pointerlockchange", onLockChange);
  }, []);

  // Ammo reload
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === "KeyR") {
        setGameState((prev) => ({ ...prev, ammo: 30 }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Wave system
  useEffect(() => {
    if (gameState.status === "between_waves") {
      const timer = setTimeout(() => {
        const newEnemies = spawnEnemies(gameState.wave, enemyIdCounter);
        setGameState((prev) => ({
          ...prev,
          status: "playing",
          enemies: newEnemies,
          ammo: 30,
        }));
      }, 3000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [gameState.status, gameState.wave]);

  // Wave completion check
  useEffect(() => {
    if (gameState.status === "playing" && gameState.enemies.length === 0) {
      setGameState((prev) => ({
        ...prev,
        status: "between_waves",
        wave: prev.wave + 1,
        score: prev.score + prev.wave * 100,
      }));
    }
    // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  }, [gameState.enemies.length, gameState.status]);

  const handleRestart = useCallback(() => {
    enemyIdCounter.current = 0;
    setGameState(initGameState());
  }, []);

  const updateGameState = useCallback(
    (updater: (prev: GameState) => GameState) => {
      setGameState(updater);
    },
    [],
  );

  return (
    <div className="fixed inset-0 bg-black" style={{ zIndex: 100 }}>
      {/* Back button */}
      <button
        type="button"
        data-ocid="game.back_button"
        onClick={onExit}
        className="absolute top-4 left-4 z-50 flex items-center gap-2 text-white/60 hover:text-cyan-400 transition-colors"
        style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
      >
        <ArrowLeft className="w-4 h-4" />
        <span className="text-xs tracking-widest uppercase">Exit</span>
      </button>

      {/* 3D Canvas */}
      <Canvas
        shadows
        camera={{ fov: 75, near: 0.1, far: 200 }}
        style={{ position: "absolute", inset: 0 }}
        gl={{ antialias: true }}
      >
        {/* Lighting */}
        <ambientLight intensity={0.3} />
        <directionalLight position={[10, 20, 10]} intensity={0.8} castShadow />
        <AccentLights />
        <fog attach="fog" args={["#080c10", 20, 60]} />

        {/* Environment */}
        <Floor />
        <Ceiling />
        {/* Walls */}
        <Wall position={[0, 3, -38]} size={[76, 6, 1]} />
        <Wall position={[0, 3, 38]} size={[76, 6, 1]} />
        <Wall position={[-38, 3, 0]} size={[1, 6, 76]} />
        <Wall position={[38, 3, 0]} size={[1, 6, 76]} />
        {/* Obstacles */}
        <Obstacle position={[8, 0.75, -8]} />
        <Obstacle position={[-8, 0.75, -10]} />
        <Obstacle position={[12, 0.75, 12]} />
        <Obstacle position={[-10, 0.75, 10]} />
        <Obstacle position={[0, 0.75, -18]} />
        <Obstacle position={[18, 0.75, 0]} />
        <Obstacle position={[-18, 0.75, 0]} />

        {/* Enemies */}
        {gameState.enemies.map((enemy) => (
          <EnemyMesh key={enemy.id} enemy={enemy} />
        ))}

        {/* Game logic */}
        {gameState.status !== "gameover" && (
          <Scene
            gameRefs={gameRefs}
            onUpdateGameState={updateGameState}
            gameStatus={gameState.status}
          />
        )}
      </Canvas>

      {/* HUD */}
      {gameState.status !== "gameover" && (
        <GameHUD
          health={gameState.health}
          ammo={gameState.ammo}
          score={gameState.score}
          wave={gameState.wave}
          isLocked={isLocked}
        />
      )}

      {/* Wave banner */}
      {gameState.status === "between_waves" && (
        <WaveBanner wave={gameState.wave} />
      )}

      {/* Mobile virtual joystick */}
      {gameState.status === "playing" && (
        <VirtualJoystick gameRefs={gameRefs} />
      )}

      {/* Mobile shoot button */}
      {gameState.status === "playing" && (
        <button
          type="button"
          data-ocid="game.canvas_target"
          onTouchStart={() => {
            gameRefs.current.justShot = true;
          }}
          className="absolute bottom-24 right-8 w-20 h-20 rounded-full border-2 border-red-500/50 bg-red-500/10 flex items-center justify-center text-red-400 text-xs tracking-widest uppercase"
          style={{ fontFamily: "'Barlow Condensed', sans-serif" }}
        >
          FIRE
        </button>
      )}

      {/* Game Over */}
      {gameState.status === "gameover" && (
        <GameOverScreen
          score={gameState.score}
          wave={gameState.wave}
          onRestart={handleRestart}
          onExit={onExit}
        />
      )}
    </div>
  );
}
