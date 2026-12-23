import React, { Suspense, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { PORTFOLIO } from '../data/portfolio';
import { ProjectItem, SceneMood, SkillCategoryId, TelemetryData } from '../types';
import { MOOD_PALETTES } from './moodConfig';
import {
  haloFragmentShader,
  haloVertexShader,
} from './shaders';
import { createProjectTexture } from './proceduralTextures';
import { HeroAvatar3D } from './HeroAvatar3D';

interface PortfolioSceneProps {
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

const CAMERA_WAYPOINTS = [
  { t: 0.0, pos: new THREE.Vector3(-0.65, 0.15, 6.2), target: new THREE.Vector3(-1.45, 0.02, 0.0) },
  { t: 0.22, pos: new THREE.Vector3(2.2, 0.42, 5.2), target: new THREE.Vector3(-0.35, 0.0, 0.0) },
  { t: 0.45, pos: new THREE.Vector3(-0.4, -4.3, 5.5), target: new THREE.Vector3(0.0, -4.5, -1.8) },
  { t: 0.68, pos: new THREE.Vector3(0.8, -8.8, 5.4), target: new THREE.Vector3(-0.6, -9.0, 0.0) },
  { t: 0.85, pos: new THREE.Vector3(3.1, -12.6, 5.9), target: new THREE.Vector3(0.0, -13.1, -0.8) },
  { t: 1.0, pos: new THREE.Vector3(0.0, -16.4, 5.8), target: new THREE.Vector3(0.0, -17.3, -0.5) },
];

export const PortfolioScene: React.FC<PortfolioSceneProps> = ({
  mood,
  scrollRef,
  hoveredProjectId,
  hoveredSkill,
  exploreMode,
  onSelectProject,
  onHoverProject,
  onTelemetry,
  telemetryEnabled,
}) => {
  const { gl, camera, pointer, size } = useThree();
  const palette = MOOD_PALETTES[mood];
  const isLight = mood === 'alabaster' ? 1 : 0;

  // Refs for imperative smooth animation
  const coreGroupRef = useRef<THREE.Group>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const constellationRef = useRef<THREE.Group>(null);
  const pillarsRef = useRef<THREE.Group>(null);
  const dustRef = useRef<THREE.Points>(null);

  const smoothScroll = useRef(0);
  const smoothPointer = useRef(new THREE.Vector2(0, 0));
  const explodeFactorRef = useRef(0);
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const currentTarget = useRef(new THREE.Vector3(-1.45, 0.02, 0));

  // Telemetry frame counters
  const fpsFrames = useRef(0);
  const fpsTime = useRef(0);

  // Contact beacon shader material
  const haloMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: haloVertexShader,
        fragmentShader: haloFragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(palette.accent) },
          uOpacity: { value: 0.9 },
        },
      }),
    []
  );

  // Procedural ambient dust particles spanning all chapters
  const dustGeometry = useMemo(() => {
    const count = 780;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 24;
      positions[i * 3 + 1] = 5 - Math.random() * 28;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, []);

  // Procedural CanvasTextures for floating project monoliths
  const projectTextures = useMemo(() => {
    return PORTFOLIO.projects.map((project) => ({
      project,
      texture: createProjectTexture(project),
    }));
  }, []);

  // Fibonacci sphere skill constellation nodes + connecting filaments
  const constellation = useMemo(() => {
    const nodes: {
      pos: THREE.Vector3;
      categoryId: SkillCategoryId;
      color: string;
      scale: number;
    }[] = [];

    const total = 24;
    const radius = 2.15;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < total; i++) {
      const y = 1 - (i / (total - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = goldenAngle * i;
      const pos = new THREE.Vector3(Math.cos(theta) * r * radius, y * radius, Math.sin(theta) * r * radius);
      const cat = PORTFOLIO.skills[i % PORTFOLIO.skills.length];
      nodes.push({
        pos,
        categoryId: cat.id,
        color: cat.color,
        scale: i % 3 === 0 ? 0.12 : 0.075,
      });
    }

    const linePositions: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        if (nodes[i].pos.distanceTo(nodes[j].pos) < 1.75) {
          linePositions.push(
            nodes[i].pos.x,
            nodes[i].pos.y,
            nodes[i].pos.z,
            nodes[j].pos.x,
            nodes[j].pos.y,
            nodes[j].pos.z
          );
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));

    return { nodes, lineGeo };
  }, []);

  // Dispose GPU assets cleanly
  useEffect(() => {
    return () => {
      haloMaterial.dispose();
      dustGeometry.dispose();
      constellation.lineGeo.dispose();
      projectTextures.forEach(({ texture }) => texture.dispose());
    };
  }, [haloMaterial, dustGeometry, constellation.lineGeo, projectTextures]);

  // Smoothly update palette uniforms when mood toggles
  useEffect(() => {
    gl.setClearColor(new THREE.Color(palette.bg), 1);
  }, [gl, palette.bg]);

  const bgTarget = useMemo(() => new THREE.Color(palette.bg), [palette.bg]);
  const coreHighlightTarget = useMemo(() => new THREE.Color(palette.coreHighlight), [palette.coreHighlight]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Smooth scroll and pointer interpolation
    smoothScroll.current = THREE.MathUtils.lerp(smoothScroll.current, scrollRef.current, dt * 4.5);
    smoothPointer.current.lerp(pointer, dt * 4.0);

    // Explode core orbital layers subtly during About chapter (~0.15 - 0.30)
    const explodeFactor = Math.exp(-Math.pow((smoothScroll.current - 0.22) / 0.14, 2));
    explodeFactorRef.current = explodeFactor;

    haloMaterial.uniforms.uTime.value = t;
    haloMaterial.uniforms.uColor.value.lerp(coreHighlightTarget, dt * 5);
    haloMaterial.uniforms.uOpacity.value = isLight ? 0.65 : 0.92;

    if (coreGroupRef.current) {
      coreGroupRef.current.position.y = Math.sin(t * 0.65) * 0.065;
    }

    if (ringARef.current) {
      ringARef.current.rotation.x = Math.PI * 0.44 + Math.sin(t * 0.18) * 0.06;
      ringARef.current.rotation.y = Math.cos(t * 0.14) * 0.08;
      ringARef.current.rotation.z = t * 0.08;
      const s = 1 + explodeFactor * 0.14;
      ringARef.current.scale.set(s, s, s);
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.x = -Math.PI * 0.36 + Math.cos(t * 0.2) * 0.06;
      ringBRef.current.rotation.y = -t * 0.11;
      const s = 1 + explodeFactor * 0.22;
      ringBRef.current.scale.set(s, s, s);
    }

    if (constellationRef.current) {
      constellationRef.current.rotation.y = t * 0.1 + smoothPointer.current.x * 0.25;
      constellationRef.current.rotation.x = Math.sin(t * 0.18) * 0.14;
    }

    if (pillarsRef.current) {
      pillarsRef.current.children.forEach((child, idx) => {
        child.position.y = Math.sin(t * 0.55 + idx * 0.65) * 0.08 + idx * 0.24 - 1.1;
      });
    }

    if (dustRef.current) {
      dustRef.current.rotation.y = t * 0.014;
    }

    // Scroll-driven camera choreography (disabled while user drags in Explore 3D mode)
    if (!exploreMode) {
      const s = THREE.MathUtils.clamp(smoothScroll.current, 0, 1);
      let prev = CAMERA_WAYPOINTS[0];
      let next = CAMERA_WAYPOINTS[CAMERA_WAYPOINTS.length - 1];

      for (let i = 0; i < CAMERA_WAYPOINTS.length - 1; i++) {
        if (s >= CAMERA_WAYPOINTS[i].t && s <= CAMERA_WAYPOINTS[i + 1].t) {
          prev = CAMERA_WAYPOINTS[i];
          next = CAMERA_WAYPOINTS[i + 1];
          break;
        }
      }

      const span = Math.max(next.t - prev.t, 0.0001);
      const localT = THREE.MathUtils.smoothstep((s - prev.t) / span, 0, 1);

      desiredPos.current.lerpVectors(prev.pos, next.pos, localT);
      desiredTarget.current.lerpVectors(prev.target, next.target, localT);

      // Center hero slightly on mobile/narrow viewports
      const mobileFactor = size.width < 900 ? 0.15 : 1;
      desiredTarget.current.x *= mobileFactor;

      // Subtle tactile cursor parallax
      desiredPos.current.x += smoothPointer.current.x * 0.38;
      desiredPos.current.y += smoothPointer.current.y * 0.24;

      camera.position.lerp(desiredPos.current, dt * 4.2);
      currentTarget.current.lerp(desiredTarget.current, dt * 4.5);
      camera.lookAt(currentTarget.current);
    }

    // Subtle telemetry sampling (max ~4 updates/sec)
    if (telemetryEnabled) {
      fpsFrames.current += 1;
      fpsTime.current += delta;
      if (fpsTime.current >= 0.28) {
        const fps = Math.round(fpsFrames.current / fpsTime.current);
        fpsFrames.current = 0;
        fpsTime.current = 0;
        onTelemetry({
          fps,
          drawCalls: gl.info.render.calls,
          triangles: gl.info.render.triangles,
          geometries: gl.info.memory.geometries,
          camera: [
            Number(camera.position.x.toFixed(2)),
            Number(camera.position.y.toFixed(2)),
            Number(camera.position.z.toFixed(2)),
          ],
        });
      }
    }

    // Keep background fog smoothly synced
    if (state.scene.fog && 'color' in state.scene.fog) {
      (state.scene.fog as THREE.Fog).color.lerp(bgTarget, dt * 5);
    }
  });

  return (
    <>
      <color attach="background" args={[palette.bg]} />
      <fog attach="fog" args={[palette.fog, 7, 24]} />

      {/* Studio 3-point lighting rig */}
      <ambientLight intensity={palette.ambientIntensity} />
      <directionalLight position={[6, 8, 6]} intensity={palette.keyIntensity} color={palette.primary} />
      <directionalLight position={[-6, 2, -4]} intensity={palette.rimIntensity} color={palette.secondary} />
      <pointLight position={[2.5, 1.5, 3]} intensity={1.8} color={palette.accent} distance={12} />

      {/* Optional free-orbit camera explorer */}
      {exploreMode && (
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          enablePan={false}
          minDistance={2.8}
          maxDistance={18}
          target={currentTarget.current}
        />
      )}

      {/* Ambient spatial dust field */}
      <points ref={dustRef} geometry={dustGeometry}>
        <pointsMaterial
          size={0.036}
          color={palette.particleColor}
          transparent
          opacity={palette.particleOpacity}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      {/* ================================================================
          CHAPTER 1 & 2 — Hero / About 3D Multi-View Avatar Sculpture
         ================================================================ */}
      <group ref={coreGroupRef} position={[0, 0, 0]}>
        {/* 4-view seamless 3D bust built from Sumit's turnaround photos */}
        <Suspense fallback={null}>
          <HeroAvatar3D
            palette={palette}
            isLight={isLight}
            explodeFactorRef={explodeFactorRef}
            smoothPointerRef={smoothPointer}
            exploreMode={exploreMode}
          />
        </Suspense>

        {/* Precision orbital ring A (tightly framed so it never hits hero text) */}
        <mesh ref={ringARef} position={[0, 0.08, -0.25]}>
          <torusGeometry args={[1.64, 0.0085, 16, 128]} />
          <meshStandardMaterial
            color={palette.accent}
            metalness={0.85}
            roughness={0.22}
            emissive={palette.accent}
            emissiveIntensity={isLight ? 0.12 : 0.4}
            transparent
            opacity={0.78}
          />
        </mesh>

        {/* Precision orbital ring B (delicate cool secondary ring) */}
        <mesh ref={ringBRef} position={[0, 0.08, -0.35]}>
          <torusGeometry args={[1.88, 0.0055, 12, 128]} />
          <meshStandardMaterial
            color={palette.primary}
            metalness={0.7}
            roughness={0.35}
            transparent
            opacity={0.28}
          />
        </mesh>
      </group>

      {/* ================================================================
          CHAPTER 3 — Floating Curved 3D Project Portal Gallery
         ================================================================ */}
      <group position={[0, -4.5, -1.8]}>
        {projectTextures.map(({ project, texture }, i) => {
          const offset = (i - 1.5) * 2.55;
          const archZ = -Math.pow(Math.abs(i - 1.5), 1.65) * 0.68;
          const rotY = -(i - 1.5) * 0.22;
          const isHovered = hoveredProjectId === project.id;

          return (
            <ProjectPortalSlab
              key={project.id}
              position={[offset, (i % 2 === 0 ? 0.25 : -0.25), archZ]}
              rotation={[0, rotY, 0]}
              texture={texture}
              project={project}
              isHovered={isHovered}
              accentColor={project.accentHex}
              onClick={() => onSelectProject(project)}
              onPointerOver={() => {
                onHoverProject(project.id);
                document.body.style.cursor = 'pointer';
              }}
              onPointerOut={() => {
                onHoverProject(null);
                document.body.style.cursor = 'auto';
              }}
            />
          );
        })}
      </group>

      {/* ================================================================
          CHAPTER 4 — Fibonacci Sphere Skill Constellation
         ================================================================ */}
      <group ref={constellationRef} position={[1.1, -9.0, -0.5]}>
        <lineSegments geometry={constellation.lineGeo}>
          <lineBasicMaterial
            color={hoveredSkill ? MOOD_PALETTES[mood].accent : palette.primary}
            transparent
            opacity={hoveredSkill ? 0.24 : 0.14}
          />
        </lineSegments>

        {constellation.nodes.map((node, idx) => {
          const isActive = !hoveredSkill || hoveredSkill === node.categoryId;
          const s = isActive && hoveredSkill ? node.scale * 1.6 : node.scale;
          return (
            <mesh key={idx} position={node.pos} scale={s}>
              <octahedronGeometry args={[1, 1]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={isActive ? (hoveredSkill ? 1.5 : 0.65) : 0.08}
                transparent
                opacity={isActive ? 1 : 0.22}
                roughness={0.25}
                metalness={0.6}
              />
            </mesh>
          );
        })}

        {/* Inner translucent sphere core */}
        <mesh>
          <sphereGeometry args={[0.72, 32, 32]} />
          <meshStandardMaterial
            color={palette.metal}
            wireframe
            transparent
            opacity={0.18}
          />
        </mesh>
      </group>

      {/* ================================================================
          CHAPTER 5 — Architectural Stepped Trajectory Monoliths
         ================================================================ */}
      <group ref={pillarsRef} position={[-1.4, -13.1, -1.6]} rotation={[0.12, 0.35, 0]}>
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh
            key={i}
            position={[(i - 3) * 0.92, i * 0.24 - 1.1, -i * 0.18]}
          >
            <boxGeometry args={[0.56, 1.4 + i * 0.48, 0.56]} />
            <meshStandardMaterial
              color={i === 6 ? palette.accent : palette.metal}
              metalness={0.65}
              roughness={0.32}
              transparent
              opacity={i === 6 ? 0.9 : 0.72}
              emissive={i === 6 ? palette.accent : '#000000'}
              emissiveIntensity={i === 6 ? 0.3 : 0}
            />
          </mesh>
        ))}
      </group>

      {/* ================================================================
          CHAPTER 6 — Contact Harmonic Signal Beacon
         ================================================================ */}
      <group position={[0, -17.3, -0.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} material={haloMaterial}>
          <planeGeometry args={[9.5, 9.5]} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <octahedronGeometry args={[0.38, 0]} />
          <meshStandardMaterial
            color={palette.accent}
            emissive={palette.accent}
            emissiveIntensity={0.85}
            metalness={0.8}
            roughness={0.15}
          />
        </mesh>
      </group>
    </>
  );
};

interface ProjectPortalSlabProps {
  position: [number, number, number];
  rotation: [number, number, number];
  texture: THREE.CanvasTexture;
  project: ProjectItem;
  isHovered: boolean;
  accentColor: string;
  onClick: () => void;
  onPointerOver: () => void;
  onPointerOut: () => void;
}

const ProjectPortalSlab: React.FC<ProjectPortalSlabProps> = ({
  position,
  rotation,
  texture,
  isHovered,
  accentColor,
  onClick,
  onPointerOver,
  onPointerOut,
}) => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const hoverZ = isHovered ? 0.55 : 0;
    const floatY = Math.sin(state.clock.elapsedTime * 0.8 + position[0]) * 0.07;
    groupRef.current.position.z = THREE.MathUtils.lerp(
      groupRef.current.position.z,
      position[2] + hoverZ,
      dt * 6
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      position[1] + floatY,
      dt * 6
    );
    const targetScale = isHovered ? 1.06 : 1;
    const nextScale = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, dt * 6);
    groupRef.current.scale.set(nextScale, nextScale, nextScale);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onClick={onClick}
      onPointerOver={onPointerOver}
      onPointerOut={onPointerOut}
    >
      {/* Solid machined bevel backing plate */}
      <mesh position={[0, 0, -0.045]}>
        <boxGeometry args={[2.32, 1.48, 0.06]} />
        <meshStandardMaterial
          color="#16181f"
          metalness={0.85}
          roughness={0.28}
          emissive={isHovered ? accentColor : '#000000'}
          emissiveIntensity={isHovered ? 0.25 : 0}
        />
      </mesh>
      {/* Procedural high-DPI art face */}
      <mesh>
        <planeGeometry args={[2.2, 1.38]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
};
