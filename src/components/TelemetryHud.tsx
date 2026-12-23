import React from 'react';
import { Activity, Compass, X } from 'lucide-react';
import { TelemetryData } from '../types';

interface TelemetryHudProps {
  enabled: boolean;
  onToggle: () => void;
  telemetry: TelemetryData;
  scrollPct: number;
  exploreMode: boolean;
  onToggleExplore: () => void;
}

export const TelemetryHud: React.FC<TelemetryHudProps> = ({
  enabled,
  onToggle,
  telemetry,
  scrollPct,
  exploreMode,
  onToggleExplore,
}) => {
  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-2 pointer-events-none">
      {/* Expandable live WebGL metrics card */}
      {enabled && (
        <div className="pointer-events-auto glass-strong rounded-2xl p-3.5 w-64 font-mono text-[11px] space-y-2 border border-[var(--border-strong)]">
          <div className="flex items-center justify-between pb-2 border-b border-[var(--border)]">
            <span className="flex items-center gap-1.5 text-[var(--accent)] uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] animate-pulse" />
              WebGL Telemetry
            </span>
            <button
              type="button"
              onClick={onToggle}
              className="text-[var(--muted)] hover:text-[var(--ink)]"
              aria-label="Hide telemetry"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <div className="grid grid-cols-2 gap-y-1.5 gap-x-3 text-[var(--muted)]">
            <span>FPS</span>
            <span className="text-right text-[var(--ink)]">{telemetry.fps || 60}</span>
            <span>Draw Calls</span>
            <span className="text-right text-[var(--ink)]">{telemetry.drawCalls}</span>
            <span>Triangles</span>
            <span className="text-right text-[var(--ink)]">
              {telemetry.triangles.toLocaleString()}
            </span>
            <span>Geometries</span>
            <span className="text-right text-[var(--ink)]">{telemetry.geometries}</span>
            <span>Scroll</span>
            <span className="text-right text-[var(--ink)]">{scrollPct}%</span>
            <span>Cam XYZ</span>
            <span className="text-right text-[var(--ink)] text-[10px]">
              {telemetry.camera[0]}, {telemetry.camera[1]}, {telemetry.camera[2]}
            </span>
          </div>
        </div>
      )}

      {/* Compact status trigger pills */}
      <div className="pointer-events-auto flex items-center gap-2">
        {exploreMode && (
          <button
            type="button"
            onClick={onToggleExplore}
            className="glass-strong rounded-full px-3.5 py-2 flex items-center gap-2 text-xs font-mono border-[var(--accent)] text-[var(--accent)]"
          >
            <Compass className="w-3.5 h-3.5" />
            Drag to orbit · Scroll to zoom · Click slab
          </button>
        )}

        <button
          type="button"
          onClick={onToggle}
          className={`glass-panel rounded-full px-3 py-2 flex items-center gap-2 font-mono text-[11px] transition-colors ${
            enabled
              ? 'border-[var(--accent)] text-[var(--accent)]'
              : 'text-[var(--muted)] hover:text-[var(--ink)]'
          }`}
          title="Toggle live WebGL telemetry (T)"
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{enabled ? `${telemetry.fps || 60} FPS` : 'HUD'}</span>
        </button>
      </div>
    </div>
  );
};
