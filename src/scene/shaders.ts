/**
 * Custom GLSL shaders for the centerpiece kinetic sculpture.
 * Procedural organic displacement + Fresnel rim lighting + subtle band shimmer.
 * Zero external textures required.
 */

export const coreVertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uPointer;
  uniform float uExplode;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  // Compact smooth harmonic noise (fast on mobile GPUs)
  float harmonicNoise(vec3 p, float t) {
    float n = sin(p.x * 2.4 + t * 0.9) * cos(p.y * 2.2 - t * 0.7);
    n += 0.55 * sin(p.z * 3.1 + t * 1.1) * sin(p.x * 2.0 - p.y * 1.8);
    n += 0.3 * cos((p.x + p.y + p.z) * 3.8 - t * 0.6);
    return n;
  }

  void main() {
    vec3 pos = position;
    vLocalPos = position;

    float pointerPull = (uPointer.x * normal.x + uPointer.y * normal.y) * 0.14;
    float wave = harmonicNoise(normal * (1.2 + uScroll * 0.9), uTime);
    float disp = wave * (0.14 + uExplode * 0.08) + pointerPull * 0.65;

    vDisplacement = disp;
    pos += normal * disp;

    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPosition.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

export const coreFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform vec3 uHighlightColor;
  uniform vec3 uRimColor;
  uniform float uIsLight;

  varying vec3 vNormal;
  varying vec3 vWorldPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPos);

    // Smooth Fresnel edge illumination
    float ndotv = clamp(dot(normal, viewDir), 0.0, 1.0);
    float fresnel = pow(1.0 - ndotv, 2.75);

    // Studio key & fill directional terms
    vec3 keyDir = normalize(vec3(3.0, 4.0, 5.0));
    vec3 rimDir = normalize(vec3(-4.0, 1.0, -3.0));
    float keyLight = max(dot(normal, keyDir), 0.0);
    float rimLight = max(dot(normal, rimDir), 0.0);

    // Specular highlight
    vec3 halfVec = normalize(keyDir + viewDir);
    float spec = pow(max(dot(normal, halfVec), 0.0), 42.0);

    // Fine topographic contour lines across the displaced surface
    float contour = smoothstep(0.92, 0.985, abs(sin(vLocalPos.y * 18.0 + vDisplacement * 10.0 - uTime * 0.35)));

    // Blend base matte body with displacement energy & Fresnel rim
    float energy = clamp(vDisplacement * 2.4 + 0.45, 0.0, 1.0);
    vec3 color = mix(uBaseColor, uBaseColor * (1.35 - uIsLight * 0.25), keyLight);
    color = mix(color, uHighlightColor, energy * (0.28 - uIsLight * 0.06) * fresnel * 1.8);
    color += uRimColor * fresnel * (0.78 - uIsLight * 0.35);
    color += uHighlightColor * rimLight * fresnel * 0.6;
    color += mix(uHighlightColor, vec3(1.0), 0.45) * spec * 0.72;
    color += uHighlightColor * contour * 0.18 * (0.4 + fresnel);

    // Subtle filmic tone clamp
    color = color / (color + vec3(0.85)) * 1.32;

    gl_FragColor = vec4(color, 1.0);
  }
`;

export const haloVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

export const haloFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 centered = vUv - 0.5;
    float dist = length(centered) * 2.0;

    float ring1 = smoothstep(0.03, 0.0, abs(dist - (0.38 + sin(uTime * 0.8) * 0.02)));
    float ring2 = smoothstep(0.02, 0.0, abs(dist - (0.68 + cos(uTime * 0.5) * 0.025))) * 0.65;
    float glow = smoothstep(1.0, 0.0, dist) * 0.16;

    // Sweeping radar arc
    float angle = atan(centered.y, centered.x);
    float sweep = smoothstep(0.6, 1.0, sin(angle - uTime * 1.1)) * smoothstep(0.95, 0.25, dist) * 0.25;

    float alpha = (ring1 + ring2 + glow + sweep) * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;
