import React from 'react';
import { Compass, Menu, Search, Sun, Volume2, VolumeX, X } from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';
import { SceneMood } from '../types';
import { MOOD_ORDER, MOOD_PALETTES } from '../scene/moodConfig';

interface NavbarProps {
  mood: SceneMood;
  onCycleMood: () => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  onOpenCommand: () => void;
  exploreMode: boolean;
  onToggleExplore: () => void;
  activeSection: string;
}

const NAV_ITEMS = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'stack', label: 'Stack' },
  { id: 'experience', label: 'Trajectory' },
  { id: 'contact', label: 'Contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  mood,
  onCycleMood,
  audioEnabled,
  onToggleAudio,
  onOpenCommand,
  exploreMode,
  onToggleExplore,
  activeSection,
}) => {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const jumpTo = (id: string) => {
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const nextMoodLabel = MOOD_PALETTES[MOOD_ORDER[(MOOD_ORDER.indexOf(mood) + 1) % MOOD_ORDER.length]].label;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-8 pt-4 sm:pt-5 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Identity chip */}
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="pointer-events-auto glass-panel rounded-full px-3.5 py-2 flex items-center gap-2.5 group"
          aria-label="Back to top"
        >
          <span
            className="w-6 h-6 rounded-full flex items-center justify-center font-mono text-[10px] font-semibold tracking-wider"
            style={{ backgroundColor: 'var(--accent)', color: '#09090b' }}
          >
            {PORTFOLIO.monogram}
          </span>
          <span className="font-display text-sm font-medium tracking-tight hidden sm:inline">
            {PORTFOLIO.name}
          </span>
          <span
            className="w-1.5 h-1.5 rounded-full animate-pulse hidden md:inline-block"
            style={{ backgroundColor: '#34d399' }}
            title={PORTFOLIO.availability}
          />
        </button>

        {/* Desktop navigation pill */}
        <nav
          aria-label="Primary navigation"
          className={`pointer-events-auto hidden md:flex items-center gap-1 glass-panel rounded-full px-2 py-1.5 transition-opacity duration-300 ${
            exploreMode ? 'opacity-25 hover:opacity-100' : 'opacity-100'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => jumpTo(item.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all duration-200 ${
                  isActive
                    ? 'text-[var(--ink)] bg-[var(--accent-soft)]'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right utility controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenCommand}
            className="glass-panel rounded-full px-3 py-2 flex items-center gap-2 text-xs text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
            aria-label="Open command palette"
            title="Command Palette (Ctrl/Cmd + K)"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="hidden lg:inline font-mono text-[11px]">⌘K</span>
          </button>

          <button
            type="button"
            onClick={onToggleExplore}
            className={`glass-panel rounded-full px-3 py-2 flex items-center gap-1.5 text-xs transition-colors ${
              exploreMode
                ? 'border-[var(--accent)] text-[var(--accent)]'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
            title="Toggle Free 3D Orbit Mode (E)"
          >
            <Compass className="w-3.5 h-3.5" />
            <span className="hidden sm:inline font-mono text-[11px]">
              {exploreMode ? 'Exit 3D' : 'Orbit'}
            </span>
          </button>

          <button
            type="button"
            onClick={onCycleMood}
            className="glass-panel rounded-full p-2 text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
            title={`Switch lighting mood (Next: ${nextMoodLabel})`}
            aria-label={`Switch lighting mood to ${nextMoodLabel}`}
          >
            <Sun className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            className={`glass-panel rounded-full p-2 transition-colors ${
              audioEnabled ? 'text-[var(--accent)]' : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
            title={audioEnabled ? 'Mute tactile audio' : 'Enable subtle tactile audio'}
            aria-label={audioEnabled ? 'Mute audio' : 'Enable audio'}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden glass-panel rounded-full p-2 text-[var(--muted)] hover:text-[var(--ink)]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mt-3 glass-strong rounded-2xl p-3 flex flex-col gap-1 max-w-xs ml-auto">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => jumpTo(item.id)}
              className="text-left px-3.5 py-2.5 rounded-xl text-sm font-medium text-[var(--ink)] hover:bg-[var(--accent-soft)] transition-colors"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
