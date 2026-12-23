import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Compass,
  Copy,
  FileCode2,
  Search,
  Sun,
} from 'lucide-react';
import { PORTFOLIO } from '../data/portfolio';
import { ProjectItem, SceneMood } from '../types';
import { MOOD_ORDER, MOOD_PALETTES } from '../scene/moodConfig';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onSetMood: (mood: SceneMood) => void;
  onToggleExplore: () => void;
  onToggleTelemetry: () => void;
  onCopyEmail: () => void;
}

interface CommandAction {
  id: string;
  group: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onClose,
  onSelectProject,
  onSetMood,
  onToggleExplore,
  onToggleTelemetry,
  onCopyEmail,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const actions = useMemo<CommandAction[]>(() => {
    const nav = [
      { id: 'hero', label: 'Jump to Overview', hint: 'Top' },
      { id: 'about', label: 'Jump to About', hint: 'Section' },
      { id: 'work', label: 'Jump to Projects', hint: 'Section' },
      { id: 'stack', label: 'Jump to Technical Stack', hint: 'Section' },
      { id: 'experience', label: 'Jump to Experience & Education', hint: 'Section' },
      { id: 'contact', label: 'Jump to Contact', hint: 'Section' },
    ].map((item) => ({
      id: `nav-${item.id}`,
      group: 'Navigation',
      label: item.label,
      hint: item.hint,
      icon: <ArrowRight className="w-3.5 h-3.5" />,
      run: () => {
        if (item.id === 'hero') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth' });
        }
      },
    }));

    const projects = PORTFOLIO.projects.map((p) => ({
      id: `project-${p.id}`,
      group: 'Case Studies',
      label: `${p.title} — ${p.category}`,
      hint: p.year,
      icon: <FileCode2 className="w-3.5 h-3.5" />,
      run: () => onSelectProject(p),
    }));

    const scene: CommandAction[] = [
      {
        id: 'explore-3d',
        group: '3D Scene Controls',
        label: 'Toggle Free 3D Orbit Mode',
        hint: 'E',
        icon: <Compass className="w-3.5 h-3.5" />,
        run: onToggleExplore,
      },
      {
        id: 'telemetry',
        group: '3D Scene Controls',
        label: 'Toggle WebGL Telemetry HUD',
        hint: 'T',
        icon: <Activity className="w-3.5 h-3.5" />,
        run: onToggleTelemetry,
      },
      ...MOOD_ORDER.map((m) => ({
        id: `mood-${m}`,
        group: 'Lighting Mood',
        label: `Switch Studio to ${MOOD_PALETTES[m].label}`,
        hint: 'Theme',
        icon: <Sun className="w-3.5 h-3.5" />,
        run: () => onSetMood(m),
      })),
      {
        id: 'copy-email',
        group: 'Quick Actions',
        label: `Copy Email (${PORTFOLIO.email})`,
        hint: 'Copy',
        icon: <Copy className="w-3.5 h-3.5" />,
        run: onCopyEmail,
      },
    ];

    return [...nav, ...projects, ...scene];
  }, [onSelectProject, onSetMood, onToggleExplore, onToggleTelemetry, onCopyEmail]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => (i + 1) % Math.max(filtered.length, 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => (i - 1 + Math.max(filtered.length, 1)) % Math.max(filtered.length, 1));
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIndex, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center pt-[14vh] px-4 bg-black/65 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong w-full max-w-xl rounded-2xl overflow-hidden border border-[var(--border-strong)] shadow-2xl"
          >
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border)]">
              <Search className="w-4 h-4 text-[var(--muted)]" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Jump to section, open project, switch 3D mood…"
                className="flex-1 bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              <kbd className="font-mono text-[10px] px-2 py-0.5 rounded border border-[var(--border)] text-[var(--muted)]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[52vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="py-10 text-center text-xs font-mono text-[var(--muted)]">
                  No matching commands for “{query}”
                </p>
              ) : (
                filtered.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-colors ${
                      idx === activeIndex
                        ? 'bg-[var(--accent-soft)] text-[var(--ink)]'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="text-[var(--accent)] shrink-0">{item.icon}</span>
                      <span className="truncate font-medium">{item.label}</span>
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-wider shrink-0 opacity-75">
                      {item.hint}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
