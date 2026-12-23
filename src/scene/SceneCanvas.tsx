import React, { Component, ReactNode, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ProjectItem, SceneMood, SkillCategoryId, TelemetryData } from '../types';
import { PortfolioScene } from './PortfolioScene';

interface SceneCanvasProps {
  mood: SceneMood;
  scrollRef: React.MutableRefObject<number>;
  hoveredProjectId: string | null;
  hoveredSkill: SkillCategoryId | null;
  exploreMode: boolean;
  onSelectProject: (project: ProjectItem) => void;
  onHoverProject: (id: string | null) => void;
  onTelemetry: (data: TelemetryData) => void;
  telemetryEnabled: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode; fallback: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

const StaticArchitecturalFallback: React.FC = () => (
  <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
    <div
      className="absolute inset-0 opacity-25"
      style={{
        backgroundImage:
          'radial-gradient(circle at 72% 40%, var(--accent-soft), transparent 48%), linear-gradient(to right, var(--grid-line) 1px, transparent 1px), linear-gradient(to bottom, var(--grid-line) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 72px 72px, 72px 72px',
      }}
    />
  </div>
);

export const SceneCanvas: React.FC<SceneCanvasProps> = (props) => {
  const [supported, setSupported] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    setSupported(isWebGLAvailable());
  }, []);

  if (!supported || contextLost) {
    return <StaticArchitecturalFallback />;
  }

  return (
    <div
      className={`fixed inset-0 z-0 transition-opacity duration-700 ${
        props.exploreMode ? 'pointer-events-auto cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      }`}
    >
      <CanvasErrorBoundary fallback={<StaticArchitecturalFallback />}>
        <Canvas
          dpr={[1, 1.75]}
          camera={{ fov: 40, near: 0.1, far: 60, position: [-0.65, 0.15, 6.2] }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            alpha: false,
          }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener('webglcontextlost', (e) => {
              e.preventDefault();
              setContextLost(true);
            });
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <PortfolioScene {...props} />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};
