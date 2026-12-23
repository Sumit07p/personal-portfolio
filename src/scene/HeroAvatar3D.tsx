import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { MoodPalette } from './moodConfig';

interface HeroAvatar3DProps {
  palette: MoodPalette;
  isLight: number;
  explodeFactorRef: React.MutableRefObject<number>;
  smoothPointerRef: React.MutableRefObject<THREE.Vector2>;
  exploreMode: boolean;
}

const avatarVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uRelief;
  varying vec2 vUv;
  varying float vDepth;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Centered normalized coordinates [-1, 1]
    vec2 p = uv * 2.0 - 1.0;

    // Smooth anatomical bust relief (gentle depth for natural parallax without distortion)
    float headDist = length((p - vec2(0.0, 0.24)) / vec2(0.42, 0.50));
    float headDome = exp(-headDist * headDist * 2.2) * 0.26;

    float faceDist = length((p - vec2(0.0, 0.16)) / vec2(0.22, 0.26));
    float faceLift = exp(-faceDist * faceDist * 2.8) * 0.10;

    float shoulderDist = length((p - vec2(0.0, -0.78)) / vec2(0.90, 0.36));
    float shoulderDome = exp(-shoulderDist * shoulderDist * 1.9) * 0.12;

    float disp = (headDome + faceLift + shoulderDome) * uRelief;
    pos.z += disp;

    // Subtle organic breathing motion
    float breath = sin(uTime * 1.25) * 0.008 * smoothstep(0.05, -0.85, p.y);
    pos.y += breath;

    vDepth = disp;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const avatarFragmentShader = /* glsl */ `
  uniform sampler2D uFront;
  uniform sampler2D uRight;
  uniform sampler2D uLeft;
  uniform sampler2D uBack;
  uniform float uAngle; // radians: 0=front, -pi/2=right, +pi/2=left, +-pi=back
  uniform float uTime;
  uniform vec3 uAccentColor;
  uniform vec3 uRimColor;
  uniform float uIsLight;

  varying vec2 vUv;
  varying float vDepth;

  void main() {
    // 4-way normalized angular weights around the Y-axis
    vec2 dir = vec2(sin(uAngle), cos(uAngle));

    float wFront = pow(max(dot(dir, vec2(0.0, 1.0)), 0.0), 5.0);
    float wLeft  = pow(max(dot(dir, vec2(1.0, 0.0)), 0.0), 5.0);
    float wRight = pow(max(dot(dir, vec2(-1.0, 0.0)), 0.0), 5.0);
    float wBack  = pow(max(dot(dir, vec2(0.0, -1.0)), 0.0), 5.0);

    float sumW = max(wFront + wLeft + wRight + wBack, 0.0001);
    wFront /= sumW;
    wLeft  /= sumW;
    wRight /= sumW;
    wBack  /= sumW;

    vec4 texF = texture2D(uFront, vUv);
    vec4 texR = texture2D(uRight, vUv);
    vec4 texL = texture2D(uLeft, vUv);
    vec4 texB = texture2D(uBack, vUv);

    // Premultiplied alpha crossfade prevents dark halos during transitions
    vec3 col = texF.rgb * texF.a * wFront
             + texR.rgb * texR.a * wRight
             + texL.rgb * texL.a * wLeft
             + texB.rgb * texB.a * wBack;

    float alpha = texF.a * wFront
                + texR.a * wRight
                + texL.a * wLeft
                + texB.a * wBack;

    if (alpha < 0.015) discard;
    col /= max(alpha, 0.001);

    // Soft studio vignette strictly on shoulders/bottom (never clips hair, ears, or nose!)
    float shoulderSoftX = smoothstep(0.02, 0.22, vUv.x) * smoothstep(0.98, 0.78, vUv.x);
    float bottomSoftY = smoothstep(0.08, 0.32, vUv.y);
    float portraitMask = bottomSoftY * mix(shoulderSoftX, 1.0, smoothstep(0.24, 0.48, vUv.y));
    alpha *= clamp(portraitMask, 0.0, 1.0);

    // Subtle lift so hair detail and natural skin tones read clearly (fixes crushed shadows)
    col = pow(max(col, vec3(0.0)), vec3(0.92));
    col += vec3(0.012, 0.011, 0.010) * (1.0 - uIsLight);

    // Crisp, delicate rim glow tracing the hair/jaw silhouette
    float edgeMask = smoothstep(0.88, 0.16, alpha) * smoothstep(0.03, 0.24, alpha);
    float rimStrength = mix(0.42, 0.16, uIsLight);
    vec3 rimTint = mix(uAccentColor, uRimColor, smoothstep(0.35, 0.88, vUv.y));
    col += rimTint * edgeMask * rimStrength;

    // Gentle holographic scan shimmer ONLY while actively rotating between views
    float transitionAmt = smoothstep(0.96, 0.35, max(max(wFront, wBack), max(wLeft, wRight)));
    float scan = sin(vUv.y * 180.0 - uTime * 3.0) * 0.5 + 0.5;
    col += uAccentColor * scan * 0.045 * transitionAmt * (1.0 - uIsLight * 0.6);

    gl_FragColor = vec4(col, alpha);

    // Exact Three.js color management: converts linear shader math back to sRGB!
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

// Soft atmospheric glow shader (replaces the harsh flat brown circle)
const auraVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const auraFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSecondary;
  uniform float uTime;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float d = length(p);

    // Ultra-smooth Gaussian falloff (zero hard ring edge)
    float coreGlow = exp(-d * d * 2.8) * 0.42;
    float wideGlow = exp(-d * d * 1.15) * 0.18;

    // Delicate breathing radial pulse
    float pulse = 0.94 + sin(uTime * 1.1) * 0.06;
    float alpha = (coreGlow + wideGlow) * pulse * uOpacity * smoothstep(1.0, 0.2, d);

    vec3 color = mix(uColor, uSecondary, smoothstep(0.15, 0.85, d));
    gl_FragColor = vec4(color, alpha);
    #include <colorspace_fragment>
  }
`;

export const HeroAvatar3D: React.FC<HeroAvatar3DProps> = ({
  palette,
  isLight,
  explodeFactorRef,
  smoothPointerRef,
  exploreMode,
}) => {
  const { camera } = useThree();
  const billboardRef = useRef<THREE.Group>(null);
  const ringTickRef = useRef<THREE.LineSegments>(null);
  const headWorldPos = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  const virtualYaw = useRef(0);

  // Load all 4 cleanly segmented turnaround portrait PNGs
  const [frontTex, rightTex, leftTex, backTex] = useLoader(THREE.TextureLoader, [
    '/avatar/front.png',
    '/avatar/right.png',
    '/avatar/left.png',
    '/avatar/back.png',
  ]);

  useEffect(() => {
    [frontTex, rightTex, leftTex, backTex].forEach((tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.needsUpdate = true;
    });
  }, [frontTex, rightTex, leftTex, backTex]);

  const avatarMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: avatarVertexShader,
        fragmentShader: avatarFragmentShader,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: {
          uFront: { value: frontTex },
          uRight: { value: rightTex },
          uLeft: { value: leftTex },
          uBack: { value: backTex },
          uAngle: { value: 0 },
          uTime: { value: 0 },
          uRelief: { value: 1.0 },
          uAccentColor: { value: new THREE.Color(palette.accent) },
          uRimColor: { value: new THREE.Color(palette.coreRim) },
          uIsLight: { value: isLight },
        },
      }),
    [frontTex, rightTex, leftTex, backTex]
  );

  const auraMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: auraVertexShader,
        fragmentShader: auraFragmentShader,
        transparent: true,
        depthWrite: false,
        blending: THREE.NormalBlending,
        uniforms: {
          uColor: { value: new THREE.Color(palette.accent) },
          uSecondary: { value: new THREE.Color(palette.coreRim) },
          uTime: { value: 0 },
          uOpacity: { value: 0.45 },
        },
      }),
    []
  );

  // Subtle precision vertical compass dial behind the portrait (never crosses face)
  const dialTickGeo = useMemo(() => {
    const pos: number[] = [];
    const count = 64;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const inner = i % 8 === 0 ? 1.48 : 1.54;
      const outer = i % 8 === 0 ? 1.63 : 1.59;
      pos.push(
        Math.cos(a) * inner,
        Math.sin(a) * inner,
        0,
        Math.cos(a) * outer,
        Math.sin(a) * outer,
        0
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    return geo;
  }, []);

  const accentTarget = useMemo(() => new THREE.Color(palette.accent), [palette.accent]);
  const rimTarget = useMemo(() => new THREE.Color(palette.coreRim), [palette.coreRim]);

  useEffect(() => {
    return () => {
      avatarMaterial.dispose();
      auraMaterial.dispose();
      dialTickGeo.dispose();
    };
  }, [avatarMaterial, auraMaterial, dialTickGeo]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    avatarMaterial.uniforms.uTime.value = t;
    avatarMaterial.uniforms.uAccentColor.value.lerp(accentTarget, dt * 5);
    avatarMaterial.uniforms.uRimColor.value.lerp(rimTarget, dt * 5);
    avatarMaterial.uniforms.uIsLight.value = THREE.MathUtils.lerp(
      avatarMaterial.uniforms.uIsLight.value,
      isLight,
      dt * 5
    );

    auraMaterial.uniforms.uTime.value = t;
    auraMaterial.uniforms.uColor.value.lerp(accentTarget, dt * 5);
    auraMaterial.uniforms.uSecondary.value.lerp(rimTarget, dt * 5);
    auraMaterial.uniforms.uOpacity.value = isLight ? 0.25 : 0.52;

    const explode = explodeFactorRef.current;
    avatarMaterial.uniforms.uRelief.value = 1.0 + explode * 0.35;

    if (billboardRef.current) {
      billboardRef.current.getWorldPosition(headWorldPos);
      toCam.subVectors(camera.position, headWorldPos);
      const camYaw = Math.atan2(toCam.x, toCam.z);

      billboardRef.current.rotation.y = camYaw;
      billboardRef.current.rotation.x = THREE.MathUtils.lerp(
        billboardRef.current.rotation.x,
        exploreMode ? 0 : -smoothPointerRef.current.y * 0.06,
        dt * 5
      );

      // Angle selection:
      // 1) In Explore 3D mode, follow true camera orbit 360 degrees
      // 2) Otherwise, gentle subtle mouse glance around the front profile
      if (exploreMode) {
        virtualYaw.current = THREE.MathUtils.lerp(virtualYaw.current, 0, dt * 4);
        avatarMaterial.uniforms.uAngle.value = camYaw;
      } else {
        const targetOffset = -smoothPointerRef.current.x * 0.42;
        virtualYaw.current = THREE.MathUtils.lerp(virtualYaw.current, targetOffset, dt * 3.5);
        avatarMaterial.uniforms.uAngle.value = virtualYaw.current;
      }
    }

    if (ringTickRef.current) {
      ringTickRef.current.rotation.z = t * 0.06;
    }
  });

  return (
    <group position={[0, 0.08, 0]}>
      <group ref={billboardRef}>
        {/* Soft volumetric radial atmospheric glow behind the bust (no hard circle edge!) */}
        <mesh material={auraMaterial} position={[0, 0.14, -0.58]} renderOrder={0}>
          <planeGeometry args={[4.4, 4.4]} />
        </mesh>

        {/* Subtle recessed dark obsidian vignette plate keeping the backdrop super clean */}
        <mesh position={[0, 0.12, -0.44]} renderOrder={1}>
          <circleGeometry args={[1.38, 96]} />
          <meshBasicMaterial
            color={palette.bg}
            transparent
            opacity={isLight ? 0.35 : 0.48}
            depthWrite={false}
          />
        </mesh>

        {/* Precision thin circular architectural frame BEHIND Sumit (never crosses face) */}
        <mesh position={[0, 0.12, -0.36]} renderOrder={2}>
          <ringGeometry args={[1.41, 1.425, 128]} />
          <meshBasicMaterial
            color={palette.accent}
            transparent
            opacity={isLight ? 0.34 : 0.42}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>

        <lineSegments ref={ringTickRef} geometry={dialTickGeo} position={[0, 0.12, -0.38]} renderOrder={2}>
          <lineBasicMaterial
            color={palette.primary}
            transparent
            opacity={isLight ? 0.22 : 0.18}
          />
        </lineSegments>

        {/* Main 3D curved relief portrait shell with exact sRGB color decoding */}
        <mesh material={avatarMaterial} position={[0, 0.04, 0]} renderOrder={5}>
          <planeGeometry args={[2.32, 2.32, 48, 48]} />
        </mesh>
      </group>

      {/* Subtle floating pedestal base cleanly BELOW the faded shoulders */}
      <group position={[0, -1.24, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.78, 0.805, 96]} />
          <meshBasicMaterial
            color={palette.accent}
            transparent
            opacity={isLight ? 0.38 : 0.48}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
          <ringGeometry args={[1.05, 1.062, 96]} />
          <meshBasicMaterial
            color={palette.primary}
            transparent
            opacity={isLight ? 0.16 : 0.2}
            side={THREE.DoubleSide}
            depthWrite={false}
          />
        </mesh>
      </group>
    </group>
  );
};
