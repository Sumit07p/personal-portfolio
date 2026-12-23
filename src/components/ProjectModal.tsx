import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Github, Layers, X, Zap } from 'lucide-react';
import { ProjectItem } from '../types';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.article
            key={project.id}
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-strong rounded-3xl w-full max-w-3xl max-h-[88vh] overflow-y-auto relative border border-[var(--border-strong)]"
            role="dialog"
            aria-modal="true"
            aria-label={`${project.title} case study`}
          >
            {/* Header artwork banner */}
            <div
              className="relative p-7 sm:p-9 overflow-hidden rounded-t-3xl border-b border-[var(--border)]"
              style={{
                background: `radial-gradient(circle at 82% 28%, ${project.accentHex}33, transparent 58%), radial-gradient(circle at 18% 85%, ${project.secondaryHex}22, transparent 52%), var(--bg-elevated)`,
              }}
            >
              <button
                type="button"
                onClick={onClose}
                className="absolute top-5 right-5 glass-panel rounded-full p-2 text-[var(--muted)] hover:text-[var(--ink)] transition-colors"
                aria-label="Close case study"
              >
                <X className="w-4 h-4" />
              </button>

              <p
                className="font-mono text-xs uppercase tracking-[0.16em] mb-3"
                style={{ color: project.accentHex }}
              >
                {project.category} · {project.year}
              </p>

              <h3 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-[var(--ink)]">
                {project.title}
              </h3>
              <p className="mt-2.5 text-base sm:text-lg text-[var(--muted)] max-w-xl">
                {project.subtitle}
              </p>

              <div className="mt-7 grid grid-cols-3 gap-4 pt-5 border-t border-[var(--border)]">
                {project.metrics.map((metric) => (
                  <div key={metric.label}>
                    <p className="font-display text-xl sm:text-2xl font-semibold text-[var(--ink)]">
                      {metric.value}
                    </p>
                    <p className="font-mono text-[10px] sm:text-xs uppercase tracking-wider text-[var(--muted)] mt-0.5">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Body details */}
            <div className="p-7 sm:p-9 space-y-7">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] mb-2">
                  Overview — {project.role}
                </p>
                <p className="text-[15px] leading-relaxed text-[var(--ink)]/90">
                  {project.summary}
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-5">
                <div className="rounded-2xl p-5 border border-[var(--border)] bg-[var(--bg)]/40">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Zap className="w-4 h-4" style={{ color: project.accentHex }} />
                    <h4 className="font-display text-sm font-semibold">The Challenge</h4>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {project.challenge}
                  </p>
                </div>

                <div className="rounded-2xl p-5 border border-[var(--border)] bg-[var(--bg)]/40">
                  <div className="flex items-center gap-2 mb-2.5">
                    <Layers className="w-4 h-4" style={{ color: project.accentHex }} />
                    <h4 className="font-display text-sm font-semibold">System Architecture</h4>
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--muted)]">
                    {project.architecture}
                  </p>
                </div>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--muted)] mb-3">
                  Core Stack
                </p>
                <div className="flex flex-wrap gap-2">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="font-mono text-xs px-3 py-1.5 rounded-full border border-[var(--border)] text-[var(--ink)]/85 bg-[var(--bg)]/45"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-end gap-3">
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium border border-[var(--border-strong)] hover:border-[var(--accent)] transition-colors"
                >
                  <Github className="w-3.5 h-3.5" />
                  Source
                </a>
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs font-semibold transition-transform hover:scale-[1.02]"
                  style={{ backgroundColor: project.accentHex, color: '#09090b' }}
                >
                  Live Preview
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </motion.article>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
