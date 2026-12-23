export type SceneMood = 'obsidian' | 'slate' | 'alabaster';

export type SkillCategoryId = 'ai' | 'web' | 'backend' | 'tools';

export interface ProjectMetric {
  label: string;
  value: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  year: string;
  role: string;
  category: string;
  summary: string;
  challenge: string;
  architecture: string;
  stack: string[];
  metrics: ProjectMetric[];
  liveUrl: string;
  repoUrl: string;
  accentHex: string;
  secondaryHex: string;
  /** Visual seed for procedural 3D portal texture */
  pattern: 'waves' | 'grid' | 'orbit' | 'prism';
}

export interface SkillCategory {
  id: SkillCategoryId;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  items: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  summary: string;
  highlights: string[];
}

export interface EducationItem {
  period: string;
  degree: string;
  institution: string;
  location: string;
  score: string;
}

export interface TelemetryData {
  fps: number;
  drawCalls: number;
  triangles: number;
  camera: [number, number, number];
  geometries: number;
}

export interface PortfolioConfig {
  name: string;
  firstName: string;
  lastName: string;
  monogram: string;
  role: string;
  tagline: string;
  location: string;
  timezone: string;
  availability: string;
  phone: string;
  email: string;
  github: string;
  linkedin: string;
  heroSummary: string;
  aboutHeadline: string;
  aboutParagraphs: string[];
  stats: { value: string; label: string; detail: string }[];
  principles: { index: string; title: string; body: string }[];
  projectsNote: string;
  projects: ProjectItem[];
  skills: SkillCategory[];
  experience: ExperienceItem[];
  education: EducationItem[];
  achievements: string[];
}
