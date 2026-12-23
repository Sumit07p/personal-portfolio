import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  Compass,
  Copy,
} from 'lucide-react';
import { PORTFOLIO } from './data/portfolio';
import { ProjectItem, SceneMood, SkillCategoryId, TelemetryData } from './types';
import { MOOD_ORDER } from './scene/moodConfig';
import { SceneCanvas } from './scene/SceneCanvas';
import { Navbar } from './components/Navbar';
import { ProjectModal } from './components/ProjectModal';
import { CommandPalette } from './components/CommandPalette';
import { TelemetryHud } from './components/TelemetryHud';
import { ContactSection } from './components/ContactSection';
import { sound } from './utils/sound';

const INITIAL_TELEMETRY: TelemetryData = {
  fps: 60,
  drawCalls: 0,
  triangles: 0,
  camera: [0, 0, 6.2],
  geometries: 0,
};

export const App: React.FC = () => {
  const [mood, setMood] = useState<SceneMood>('obsidian');
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [exploreMode, setExploreMode] = useState(false);
  const [telemetryEnabled, setTelemetryEnabled] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetryData>(INITIAL_TELEMETRY);
  const [commandOpen, setCommandOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [hoveredSkill, setHoveredSkill] = useState<SkillCategoryId | null>(null);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const [scrollPct, setScrollPct] = useState(0);
  const [copied, setCopied] = useState(false);

  // High-frequency ref consumed directly inside Three.js useFrame (zero re-render overhead)
  const scrollRef = useRef(0);

  // Apply lighting mood CSS tokens to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-mood', mood);
  }, [mood]);

  // Smooth passive scroll listener updating scrollRef + throttled HUD percentage
  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const progress = Math.min(Math.max(window.scrollY / maxScroll, 0), 1);
      scrollRef.current = progress;

      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          setScrollPct(Math.round(progress * 100));
          rafId = 0;
        });
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Track active editorial section for navbar pill highlight
  useEffect(() => {
    const ids = ['hero', 'about', 'work', 'stack', 'experience', 'contact'];
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { rootMargin: '-40% 0px -45% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const cycleMood = useCallback(() => {
    setMood((prev) => {
      const next = MOOD_ORDER[(MOOD_ORDER.indexOf(prev) + 1) % MOOD_ORDER.length];
      sound.chime();
      return next;
    });
  }, []);

  const toggleAudio = useCallback(() => {
    setAudioEnabled((prev) => {
      const next = !prev;
      sound.setEnabled(next);
      if (next) sound.chime();
      return next;
    });
  }, []);

  const toggleExplore = useCallback(() => {
    setExploreMode((prev) => {
      sound.pulse();
      return !prev;
    });
  }, []);

  const toggleTelemetry = useCallback(() => {
    setTelemetryEnabled((prev) => {
      sound.tick();
      return !prev;
    });
  }, []);

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(PORTFOLIO.email).catch(() => {});
    }
    setCopied(true);
    sound.chime();
    setTimeout(() => setCopied(false), 2600);
  }, []);

  const handleSelectProject = useCallback((project: ProjectItem) => {
    sound.chime();
    setSelectedProject(project);
  }, []);

  // Global keyboard shortcuts (ignored while typing inside form fields)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        sound.tick();
        setCommandOpen((open) => !open);
        return;
      }

      if (isTyping || commandOpen || selectedProject) return;

      const key = e.key.toLowerCase();
      if (key === 'e') {
        toggleExplore();
      } else if (key === 't') {
        toggleTelemetry();
      } else if (key === 'm') {
        cycleMood();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commandOpen, selectedProject, toggleExplore, toggleTelemetry, cycleMood]);

  return (
    <div className="relative min-h-screen text-[var(--ink)] selection:bg-[var(--selection-bg)]">
      {/* Persistent full-bleed procedural WebGL canvas */}
      <SceneCanvas
        mood={mood}
        scrollRef={scrollRef}
        hoveredProjectId={hoveredProjectId}
        hoveredSkill={hoveredSkill}
        exploreMode={exploreMode}
        onSelectProject={handleSelectProject}
        onHoverProject={setHoveredProjectId}
        onTelemetry={setTelemetry}
        telemetryEnabled={telemetryEnabled}
      />

      {/* Subtle architectural film grain */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Left vertical scroll progress hairline */}
      <div
        className="fixed left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 hidden md:flex flex-col items-center pointer-events-none"
        aria-hidden="true"
      >
        <div className="w-[2px] h-24 bg-[var(--border)] rounded-full overflow-hidden">
          <div
            className="w-full rounded-full transition-all duration-150"
            style={{
              height: `${Math.max(scrollPct, 6)}%`,
              backgroundColor: 'var(--accent)',
            }}
          />
        </div>
      </div>

      {/* Floating header navigation */}
      <Navbar
        mood={mood}
        onCycleMood={cycleMood}
        audioEnabled={audioEnabled}
        onToggleAudio={toggleAudio}
        onOpenCommand={() => {
          sound.tick();
          setCommandOpen(true);
        }}
        exploreMode={exploreMode}
        onToggleExplore={toggleExplore}
        activeSection={activeSection}
      />

      {/* Main editorial DOM overlay (gracefully fades out during Free 3D Orbit Mode) */}
      <main
        className={`relative z-10 transition-opacity duration-500 ${
          exploreMode ? 'opacity-10 pointer-events-none select-none' : 'opacity-100'
        }`}
      >
        {/* ================================================================
            HERO — Full-screen spatial opening
           ================================================================ */}
        <section
          id="hero"
          className="min-h-screen flex flex-col justify-between px-6 sm:px-10 lg:px-16 pt-28 pb-10"
        >
          <div className="max-w-7xl mx-auto w-full flex-1 flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="max-w-2xl"
            >
              <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] mb-5">
                {PORTFOLIO.role}
              </p>

              <h1 className="font-display text-5xl sm:text-7xl lg:text-[84px] font-semibold tracking-[-0.035em] leading-[0.98]">
                {PORTFOLIO.firstName}{' '}
                <span className="font-serif italic font-normal text-[var(--accent)] pr-2">
                  {PORTFOLIO.lastName}
                </span>
              </h1>

              <p className="mt-7 text-base sm:text-lg text-[var(--muted)] leading-relaxed max-w-xl">
                {PORTFOLIO.heroSummary}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() =>
                    document.getElementById('work')?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full text-sm font-semibold transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: 'var(--accent)', color: '#09090b' }}
                >
                  Explore Selected Work
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={toggleExplore}
                  className="glass-panel rounded-full px-5 py-3.5 inline-flex items-center gap-2 text-sm font-medium hover:border-[var(--accent)]"
                >
                  <Compass className="w-4 h-4 text-[var(--accent)]" />
                  Orbit 3D Scene
                </button>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="px-4 py-3 text-xs font-mono text-[var(--muted)] hover:text-[var(--ink)] inline-flex items-center gap-1.5 transition-colors"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[var(--accent)]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Email copied' : PORTFOLIO.email}
                </button>
              </div>
            </motion.div>
          </div>

          {/* Bottom Hero metadata bar (with right padding so Scroll cue never overlaps HUD pill) */}
          <div className="max-w-7xl mx-auto w-full flex flex-wrap items-end justify-between gap-4 pt-8 pr-20 sm:pr-24">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] space-y-1">
              <p>{PORTFOLIO.availability}</p>
              <p className="opacity-70">{PORTFOLIO.location}</p>
            </div>

            <button
              type="button"
              onClick={() =>
                document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' })
              }
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] hover:text-[var(--accent)] transition-colors"
            >
              Scroll to descend
              <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
            </button>
          </div>
        </section>

        {/* ================================================================
            ABOUT — Exploded kinetic core + Bento metrics & principles
           ================================================================ */}
        <section
          id="about"
          className="min-h-screen flex items-center px-6 sm:px-10 lg:px-16 py-28"
        >
          <div className="max-w-6xl mx-auto w-full">
            <div className="grid lg:grid-cols-12 gap-10 items-start">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
                className="lg:col-span-7 space-y-6"
              >
                <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.06]">
                  {PORTFOLIO.aboutHeadline}
                </h2>
                <div className="space-y-4 text-base text-[var(--muted)] leading-relaxed max-w-2xl">
                  {PORTFOLIO.aboutParagraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </motion.div>

              {/* Bento metrics grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="lg:col-span-5 grid grid-cols-2 gap-3.5"
              >
                {PORTFOLIO.stats.map((stat) => (
                  <div key={stat.label} className="glass-panel rounded-2xl p-5">
                    <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[var(--ink)]">
                      {stat.value}
                    </p>
                    <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--accent)] mt-1.5">
                      {stat.label}
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-1">{stat.detail}</p>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* 3 Engineering principles */}
            <div className="mt-10 grid md:grid-cols-3 gap-4">
              {PORTFOLIO.principles.map((p, idx) => (
                <motion.div
                  key={p.index}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: idx * 0.08 }}
                  className="glass-panel rounded-2xl p-6"
                >
                  <h3 className="font-display text-lg font-semibold mb-2">
                    {p.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">{p.body}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ================================================================
            WORK — Synced with floating 3D portal gallery
           ================================================================ */}
        <section
          id="work"
          className="min-h-screen flex flex-col justify-center px-6 sm:px-10 lg:px-16 py-28"
        >
          <div className="max-w-6xl mx-auto w-full">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
              <div>
                <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
                  Selected Projects
                </h2>
              </div>
              <p className="text-xs text-[var(--muted)] max-w-sm">
                {PORTFOLIO.projectsNote}
              </p>
            </div>

            {/* Subtle breathing window so the 3D floating slabs shine behind */}
            <div className="grid md:grid-cols-2 gap-5">
              {PORTFOLIO.projects.map((project, idx) => {
                const isHovered = hoveredProjectId === project.id;
                return (
                  <motion.button
                    key={project.id}
                    type="button"
                    initial={{ opacity: 0, y: 22 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.55, delay: idx * 0.06 }}
                    onMouseEnter={() => {
                      setHoveredProjectId(project.id);
                      sound.tick();
                    }}
                    onMouseLeave={() => setHoveredProjectId(null)}
                    onClick={() => handleSelectProject(project)}
                    className={`group text-left glass-panel rounded-3xl p-6 sm:p-7 relative overflow-hidden transition-all duration-300 ${
                      isHovered ? 'translate-y-[-3px]' : ''
                    }`}
                    style={{
                      borderColor: isHovered ? `${project.accentHex}80` : undefined,
                    }}
                  >
                    <div
                      className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                      style={{
                        background: `radial-gradient(circle at 90% 10%, ${project.accentHex}1f, transparent 58%)`,
                      }}
                    />

                    <div className="relative flex items-start justify-between gap-4">
                      <div>
                        <span
                          className="font-mono text-[11px] uppercase tracking-[0.14em]"
                          style={{ color: project.accentHex }}
                        >
                          {project.category} · {project.year}
                        </span>
                        <h3 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight mt-2">
                          {project.title}
                        </h3>
                      </div>

                      <span
                        className="w-10 h-10 rounded-full border border-[var(--border)] flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:rotate-12"
                        style={{
                          borderColor: isHovered ? project.accentHex : undefined,
                          color: isHovered ? project.accentHex : 'var(--muted)',
                        }}
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>

                    <p className="relative mt-3 text-sm leading-relaxed text-[var(--muted)]">
                      {project.summary}
                    </p>

                    <div className="relative mt-6 pt-5 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.stack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="font-mono text-[10px] px-2.5 py-1 rounded-full border border-[var(--border)] text-[var(--muted)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                      <span className="font-mono text-[11px] text-[var(--ink)]">
                        {project.metrics[0]?.value} {project.metrics[0]?.label}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            STACK — Linked with 3D Fibonacci-sphere orbital constellation
           ================================================================ */}
        <section
          id="stack"
          className="min-h-screen flex items-center px-6 sm:px-10 lg:px-16 py-28"
        >
          <div className="max-w-6xl mx-auto w-full">
            <div className="max-w-2xl mb-10">
              <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
                Technical Stack
              </h2>
              <p className="mt-3 text-base text-[var(--muted)]">
                Languages, frameworks, databases, and ML tools I work with across projects.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:w-[68%] gap-4">
              {PORTFOLIO.skills.map((category) => {
                const isActive = hoveredSkill === category.id;
                return (
                  <div
                    key={category.id}
                    onMouseEnter={() => {
                      setHoveredSkill(category.id);
                      sound.tick();
                    }}
                    onMouseLeave={() => setHoveredSkill(null)}
                    className="glass-panel rounded-2xl p-6 transition-all duration-300 cursor-default"
                    style={{
                      borderColor: isActive ? `${category.color}88` : undefined,
                    }}
                  >
                    <div className="flex items-center gap-2.5 mb-2.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{
                          backgroundColor: category.color,
                          boxShadow: isActive ? `0 0 14px ${category.color}` : 'none',
                        }}
                      />
                      <h3 className="font-display text-lg font-semibold">
                        {category.label}
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-[var(--muted)] mb-4">
                      {category.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {category.items.map((item) => (
                        <span
                          key={item}
                          className="font-mono text-[11px] px-2.5 py-1 rounded-full bg-[var(--bg)]/50 border border-[var(--border)] text-[var(--ink)]/90"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================================================================
            EXPERIENCE — Hairline architectural trajectory
           ================================================================ */}
        <section
          id="experience"
          className="min-h-screen flex items-center px-6 sm:px-10 lg:px-16 py-28"
        >
          <div className="max-w-5xl mx-auto w-full lg:ml-auto lg:mr-12">
            <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mb-12">
              Experience & Education
            </h2>

            <div className="space-y-5 relative">
              {PORTFOLIO.experience.map((item, idx) => (
                <motion.div
                  key={`${item.company}-${item.period}`}
                  initial={{ opacity: 0, x: 20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.08 }}
                  className="glass-panel rounded-2xl p-6 sm:p-7"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold">
                        {item.role}
                      </h3>
                      <p className="text-sm text-[var(--accent)] font-medium mt-0.5">
                        {item.company} · <span className="text-[var(--muted)]">{item.location}</span>
                      </p>
                    </div>
                    <span className="font-mono text-xs uppercase tracking-wider px-3 py-1 rounded-full border border-[var(--border)] text-[var(--muted)]">
                      {item.period}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--muted)] mb-4">
                    {item.summary}
                  </p>

                  <ul className="space-y-1.5">
                    {item.highlights.map((bullet) => (
                      <li
                        key={bullet}
                        className="text-sm text-[var(--ink)]/85 flex items-start gap-2.5"
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                          style={{ backgroundColor: 'var(--accent)' }}
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              ))}
            </div>

            {/* Education & Achievements grid */}
            <div className="mt-8 grid md:grid-cols-12 gap-5">
              <div className="md:col-span-7 glass-panel rounded-2xl p-6 sm:p-7 space-y-5">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)]">
                  Education
                </p>
                {PORTFOLIO.education.map((edu) => (
                  <div
                    key={edu.institution}
                    className="pb-4 border-b border-[var(--border)] last:pb-0 last:border-b-0"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold">{edu.degree}</h3>
                      <span className="font-mono text-[11px] text-[var(--muted)]">
                        {edu.period}
                      </span>
                    </div>
                    <p className="text-sm text-[var(--muted)] mt-1">
                      {edu.institution} · {edu.location}
                    </p>
                    <span className="inline-block mt-2 font-mono text-xs px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent)]">
                      {edu.score}
                    </span>
                  </div>
                ))}
              </div>

              <div className="md:col-span-5 glass-panel rounded-2xl p-6 sm:p-7">
                <p className="font-mono text-xs uppercase tracking-[0.18em] text-[var(--accent)] mb-5">
                  Achievements & Training
                </p>
                <ul className="space-y-3.5">
                  {PORTFOLIO.achievements.map((item) => (
                    <li
                      key={item}
                      className="text-sm leading-relaxed text-[var(--ink)]/90 flex items-start gap-2.5"
                    >
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                        style={{ backgroundColor: 'var(--accent)' }}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================================================================
            CONTACT — Zero-backend mailto composer & social links
           ================================================================ */}
        <ContactSection onCopyEmail={handleCopyEmail} copied={copied} />
      </main>

      {/* Expandable WebGL Telemetry HUD */}
      <TelemetryHud
        enabled={telemetryEnabled}
        onToggle={toggleTelemetry}
        telemetry={telemetry}
        scrollPct={scrollPct}
        exploreMode={exploreMode}
        onToggleExplore={toggleExplore}
      />

      {/* Interactive Case Study Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Ctrl/Cmd + K Command Palette */}
      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        onSelectProject={handleSelectProject}
        onSetMood={(nextMood) => {
          setMood(nextMood);
          sound.chime();
        }}
        onToggleExplore={toggleExplore}
        onToggleTelemetry={toggleTelemetry}
        onCopyEmail={handleCopyEmail}
      />
    </div>
  );
};

export default App;
