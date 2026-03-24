import {
  ChevronLeft,
  ChevronRight,
  Crosshair,
  Shield,
  Star,
  Trophy,
  Users,
  Wrench,
} from "lucide-react";
import { motion } from "motion/react";
import { SiDiscord } from "react-icons/si";
import { useLeaderboard } from "../hooks/useQueries";

interface LandingPageProps {
  onPlayNow: () => void;
}

export default function LandingPage({ onPlayNow }: LandingPageProps) {
  const { data: leaderboard } = useLeaderboard();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded border-2 border-teal flex items-center justify-center">
              <Crosshair className="w-4 h-4 text-teal" />
            </div>
            <span className="font-display text-xl font-700 tracking-widest text-teal uppercase">
              GUN1
            </span>
          </div>

          {/* Nav Links */}
          <div className="hidden md:flex items-center gap-8">
            {["HOME", "GAMEPLAY", "NEWS", "COMMUNITY"].map((link, i) => (
              <a
                key={link}
                href="/"
                data-ocid={`nav.link.${i + 1}`}
                className={`font-ui text-xs tracking-widest uppercase transition-colors hover:text-teal ${
                  i === 0 ? "text-teal nav-underline" : "text-muted-foreground"
                }`}
              >
                {link}
              </a>
            ))}
          </div>

          {/* CTA */}
          <button
            type="button"
            data-ocid="nav.primary_button"
            onClick={onPlayNow}
            className="font-ui text-xs tracking-widest uppercase px-6 py-2 border border-teal text-teal hover:bg-teal hover:text-background transition-all duration-200 glow-teal"
          >
            PLAY NOW
          </button>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-16" data-ocid="hero.section">
        <div className="relative overflow-hidden">
          <img
            src="/assets/generated/gun1-hero.dim_1200x600.jpg"
            alt="GUN1 Game Screenshot"
            className="w-full object-cover"
            style={{ maxHeight: "600px" }}
          />
          {/* HUD Overlay */}
          <div className="absolute inset-0 pointer-events-none scanlines">
            {/* Top left - rank */}
            <div className="absolute top-6 left-6 text-teal font-ui text-xs">
              <div className="border border-teal/50 bg-background/60 px-2 py-1 mb-1">
                <span className="opacity-60">RANK</span>
                <span className="ml-2 font-bold">SGT-IV</span>
              </div>
              <div className="border border-teal/50 bg-background/60 px-2 py-1">
                <span className="opacity-60">LVL</span>
                <span className="ml-2 font-bold">47</span>
              </div>
            </div>
            {/* Top right - score */}
            <div className="absolute top-6 right-6 text-right text-teal font-ui text-xs">
              <div className="border border-teal/50 bg-background/60 px-2 py-1 mb-1">
                <span className="opacity-60">SCORE</span>
                <span className="ml-2 font-bold">12,480</span>
              </div>
              <div className="border border-teal/50 bg-background/60 px-2 py-1">
                <span className="opacity-60">K/D</span>
                <span className="ml-2 font-bold">3.2</span>
              </div>
            </div>
            {/* Center crosshair */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-8 h-8">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-3 bg-teal opacity-80" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-px h-3 bg-teal opacity-80" />
                <div className="absolute left-0 top-1/2 -translate-y-1/2 h-px w-3 bg-teal opacity-80" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 h-px w-3 bg-teal opacity-80" />
                <div className="absolute inset-0 m-auto w-1.5 h-1.5 rounded-full border border-teal opacity-80" />
              </div>
            </div>
            {/* Bottom left - minimap */}
            <div className="absolute bottom-6 left-6">
              <div className="w-20 h-20 border border-teal/50 bg-background/70 rounded-sm relative overflow-hidden">
                <div
                  className="absolute inset-0 opacity-20"
                  style={{
                    backgroundImage:
                      "repeating-linear-gradient(0deg, rgba(0,182,200,0.3) 0px, rgba(0,182,200,0.3) 1px, transparent 1px, transparent 25%), repeating-linear-gradient(90deg, rgba(0,182,200,0.3) 0px, rgba(0,182,200,0.3) 1px, transparent 1px, transparent 25%)",
                  }}
                />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-teal rounded-full" />
              </div>
            </div>
            {/* Bottom right - weapons */}
            <div className="absolute bottom-6 right-6 text-teal font-ui text-xs">
              <div className="flex gap-2">
                <div className="border border-teal/50 bg-background/60 px-2 py-1">
                  AR-15
                </div>
                <div className="border border-teal/30 bg-background/40 px-2 py-1 opacity-50">
                  DEG
                </div>
              </div>
              <div className="mt-1 text-right">
                <span className="font-bold">28</span>
                <span className="opacity-60">/30</span>
              </div>
            </div>
            {/* Dark gradient overlay at bottom */}
            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent" />
          </div>
        </div>
      </section>

      {/* Tagline + CTA */}
      <section className="py-20 text-center" data-ocid="tagline.section">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          viewport={{ once: true }}
        >
          <h1 className="font-display text-6xl md:text-8xl font-900 uppercase leading-none">
            <span className="text-teal text-glow-teal">GUN1:</span>{" "}
            <span className="text-foreground">TACTICAL</span>
            <br />
            <span className="text-foreground">WARFARE EVOLVED</span>
          </h1>
          <p className="mt-4 font-ui text-muted-foreground text-lg tracking-wider">
            The Premier 3D Mobile Shooter.
          </p>
          <div className="mt-8 flex justify-center gap-4 flex-wrap">
            <button
              type="button"
              data-ocid="hero.primary_button"
              onClick={onPlayNow}
              className="font-ui text-sm tracking-widest uppercase px-8 py-3 bg-teal text-background hover:shadow-teal transition-all duration-200 font-600"
            >
              ▶ PLAY NOW
            </button>
            <button
              type="button"
              data-ocid="hero.secondary_button"
              className="font-ui text-sm tracking-widest uppercase px-8 py-3 border border-border text-muted-foreground hover:border-teal hover:text-teal transition-all duration-200"
            >
              GET ON APP STORE
            </button>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section
        className="py-20 max-w-7xl mx-auto px-6"
        data-ocid="features.section"
      >
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
        >
          <h2 className="font-display text-5xl font-700 uppercase text-foreground mb-12 tracking-wider">
            IMMERSE YOURSELF
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                img: "/assets/generated/gun1-feature-combat.dim_400x225.jpg",
                icon: <Shield className="w-4 h-4" />,
                title: "TACTICAL COMBAT",
                desc: "Precision-based gunplay with realistic ballistics, destructible environments, and deep tactical options.",
              },
              {
                img: "/assets/generated/gun1-feature-team.dim_400x225.jpg",
                icon: <Users className="w-4 h-4" />,
                title: "TEAM MODES",
                desc: "Squad up in 5v5 tactical matches, battle royale, or co-op survival missions against endless waves.",
              },
              {
                img: "/assets/generated/gun1-feature-custom.dim_400x225.jpg",
                icon: <Wrench className="w-4 h-4" />,
                title: "CUSTOMIZATION",
                desc: "Hundreds of weapon skins, operator outfits, and tactical gear to make your loadout unique.",
              },
            ].map((feat, i) => (
              <motion.div
                key={feat.title}
                data-ocid={`features.item.${i + 1}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="overflow-hidden border border-border group-hover:border-teal transition-colors duration-300">
                  <img
                    src={feat.img}
                    alt={feat.title}
                    className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="pt-4">
                  <div className="flex items-center gap-2 text-teal mb-2">
                    {feat.icon}
                    <span className="font-display text-lg font-600 uppercase tracking-wider">
                      {feat.title}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {feat.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* News */}
      <section className="py-20 bg-card" data-ocid="news.section">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-12">
            <h2 className="font-display text-5xl font-700 uppercase text-foreground tracking-wider">
              LATEST NEWS
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                data-ocid="news.pagination_prev"
                className="w-8 h-8 border border-border hover:border-teal text-muted-foreground hover:text-teal flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-ocid="news.pagination_next"
                className="w-8 h-8 border border-border hover:border-teal text-muted-foreground hover:text-teal flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                img: "/assets/generated/gun1-news1.dim_400x225.jpg",
                title: "SEASON 3 DROPS WITH NEW OPERATORS & WEAPONS",
                date: "MAR 18, 2026",
                tag: "UPDATE",
              },
              {
                img: "/assets/generated/gun1-news2.dim_400x225.jpg",
                title: "ABANDONED FACILITY MAP NOW AVAILABLE",
                date: "MAR 10, 2026",
                tag: "MAP",
              },
              {
                img: "/assets/generated/gun1-news3.dim_400x225.jpg",
                title: "GUN1 WORLD CHAMPIONSHIP — $500K PRIZE POOL",
                date: "MAR 01, 2026",
                tag: "ESPORTS",
              },
            ].map((news, i) => (
              <motion.article
                key={news.title}
                data-ocid={`news.item.${i + 1}`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
              >
                <div className="overflow-hidden border border-border group-hover:border-teal transition-colors duration-300">
                  <img
                    src={news.img}
                    alt={news.title}
                    className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="pt-4">
                  <span className="font-ui text-xs tracking-widest text-teal uppercase">
                    {news.tag}
                  </span>
                  <h3 className="font-display text-lg font-600 uppercase text-foreground mt-1 leading-tight group-hover:text-teal transition-colors">
                    {news.title}
                  </h3>
                  <p className="font-ui text-xs text-muted-foreground mt-2 tracking-wider">
                    {news.date}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Join + Agents */}
      <section className="py-20 max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          {/* Join the Force */}
          <motion.div
            data-ocid="community.section"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl font-700 uppercase text-foreground tracking-wider mb-4">
              JOIN THE FORCE
            </h2>
            <div className="w-16 h-0.5 bg-teal mb-6" />
            <p className="text-muted-foreground leading-relaxed mb-8">
              Connect with millions of tactical shooters worldwide. Share
              strategies, form squads, and climb the global rankings together.
            </p>
            <div className="flex gap-4 flex-wrap">
              <button
                type="button"
                data-ocid="community.discord_button"
                className="flex items-center gap-2 px-5 py-2 bg-[#5865F2] text-white font-ui text-sm uppercase tracking-wider hover:opacity-90 transition-opacity"
              >
                <SiDiscord className="w-4 h-4" />
                DISCORD
              </button>
              <button
                type="button"
                data-ocid="community.forums_button"
                className="px-5 py-2 border border-border text-muted-foreground font-ui text-sm uppercase tracking-wider hover:border-teal hover:text-teal transition-colors"
              >
                FORUMS
              </button>
              <button
                type="button"
                data-ocid="community.social_button"
                className="px-5 py-2 border border-border text-muted-foreground font-ui text-sm uppercase tracking-wider hover:border-teal hover:text-teal transition-colors"
              >
                SOCIAL
              </button>
            </div>
          </motion.div>

          {/* Meet the Agents */}
          <motion.div
            data-ocid="agents.section"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="font-display text-4xl font-700 uppercase text-foreground tracking-wider mb-4">
              MEET THE AGENTS
            </h2>
            <div className="w-16 h-0.5 bg-teal mb-6" />
            <div className="grid grid-cols-3 gap-4">
              {[
                { name: "PHANTOM", role: "ASSAULT", color: "from-teal/20" },
                { name: "VIPER", role: "SNIPER", color: "from-red-900/20" },
                { name: "GHOST", role: "SUPPORT", color: "from-purple-900/20" },
              ].map((agent, i) => (
                <div
                  key={agent.name}
                  data-ocid={`agents.item.${i + 1}`}
                  className="border border-border hover:border-teal transition-colors group cursor-pointer"
                >
                  <div
                    className={`aspect-square bg-gradient-to-b ${agent.color} to-background flex flex-col items-center justify-center relative overflow-hidden`}
                  >
                    <div className="w-10 h-10 border-2 border-teal/50 rounded-full flex items-center justify-center text-teal text-lg font-display font-700">
                      {agent.name[0]}
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-px bg-teal/30" />
                  </div>
                  <div className="p-2 text-center">
                    <div className="font-display text-sm font-600 text-foreground uppercase">
                      {agent.name}
                    </div>
                    <div className="font-ui text-xs text-teal uppercase tracking-wider">
                      {agent.role}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Leaderboard */}
      <section className="py-20 bg-card" data-ocid="leaderboard.section">
        <div className="max-w-3xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="flex items-center gap-3 mb-8">
              <Trophy className="w-6 h-6 text-teal" />
              <h2 className="font-display text-4xl font-700 uppercase text-foreground tracking-wider">
                GLOBAL LEADERBOARD
              </h2>
            </div>
            <div className="border border-border">
              <div className="grid grid-cols-3 bg-muted px-4 py-2 font-ui text-xs text-muted-foreground uppercase tracking-widest">
                <span>RANK</span>
                <span>PLAYER</span>
                <span className="text-right">SCORE</span>
              </div>
              {leaderboard && leaderboard.length > 0 ? (
                leaderboard.slice(0, 10).map((entry, i) => (
                  <div
                    key={entry.nickname + String(entry.score)}
                    data-ocid={`leaderboard.item.${i + 1}`}
                    className={`grid grid-cols-3 px-4 py-3 border-t border-border font-ui text-sm ${
                      i === 0 ? "text-teal" : "text-foreground"
                    } hover:bg-muted/50 transition-colors`}
                  >
                    <div className="flex items-center gap-2">
                      {i === 0 && <Star className="w-3 h-3 text-teal" />}
                      {i === 1 && (
                        <Star className="w-3 h-3 text-muted-foreground" />
                      )}
                      {i === 2 && <Star className="w-3 h-3 text-amber-700" />}
                      {i > 2 && <span className="w-3" />}
                      <span className="text-muted-foreground">#{i + 1}</span>
                    </div>
                    <span className="font-600 uppercase tracking-wider">
                      {entry.nickname}
                    </span>
                    <span className="text-right font-600">
                      {Number(entry.score).toLocaleString()}
                    </span>
                  </div>
                ))
              ) : (
                <div
                  data-ocid="leaderboard.empty_state"
                  className="px-4 py-8 text-center text-muted-foreground font-ui text-sm"
                >
                  BE THE FIRST TO CLAIM THE TOP SPOT
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-background py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded border border-teal flex items-center justify-center">
                  <Crosshair className="w-3.5 h-3.5 text-teal" />
                </div>
                <span className="font-display text-lg font-700 tracking-widest text-teal">
                  GUN1
                </span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                The premier 3D tactical mobile shooter experience. Compete
                globally.
              </p>
            </div>
            <div>
              <h4 className="font-ui text-xs tracking-widest uppercase text-muted-foreground mb-4">
                QUICK LINKS
              </h4>
              <ul className="space-y-2">
                {["Home", "Gameplay", "Lore", "News", "Community"].map(
                  (link) => (
                    <li key={link}>
                      <a
                        href="/"
                        className="font-ui text-sm text-muted-foreground hover:text-teal transition-colors uppercase tracking-wide"
                      >
                        {link}
                      </a>
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div>
              <h4 className="font-ui text-xs tracking-widest uppercase text-muted-foreground mb-4">
                SOCIAL
              </h4>
              <ul className="space-y-2">
                {["Discord", "Twitter/X", "YouTube", "Twitch"].map((link) => (
                  <li key={link}>
                    <a
                      href="/"
                      className="font-ui text-sm text-muted-foreground hover:text-teal transition-colors uppercase tracking-wide"
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-ui text-xs tracking-widest uppercase text-muted-foreground mb-4">
                DOWNLOAD
              </h4>
              <div className="space-y-2">
                <button
                  type="button"
                  className="w-full border border-border px-4 py-2 text-left font-ui text-sm text-muted-foreground hover:border-teal hover:text-teal transition-colors uppercase tracking-wide"
                >
                  APP STORE
                </button>
                <button
                  type="button"
                  className="w-full border border-border px-4 py-2 text-left font-ui text-sm text-muted-foreground hover:border-teal hover:text-teal transition-colors uppercase tracking-wide"
                >
                  GOOGLE PLAY
                </button>
              </div>
            </div>
          </div>
          <div className="border-t border-border pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="font-ui text-xs text-muted-foreground tracking-wider">
              © {new Date().getFullYear()} GUN1. ALL RIGHTS RESERVED.
            </p>
            <p className="font-ui text-xs text-muted-foreground">
              Built with ❤️ using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-teal hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
