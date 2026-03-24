import { useState } from "react";
import GamePage from "./pages/GamePage";
import LandingPage from "./pages/LandingPage";

export type AppView = "landing" | "game";

export default function App() {
  const [view, setView] = useState<AppView>("landing");

  return (
    <div className="min-h-screen bg-background">
      {view === "landing" ? (
        <LandingPage onPlayNow={() => setView("game")} />
      ) : (
        <GamePage onExit={() => setView("landing")} />
      )}
    </div>
  );
}
