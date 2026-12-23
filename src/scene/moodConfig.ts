import { SceneMood } from '../types';

export interface MoodPalette {
  id: SceneMood;
  label: string;
  bg: string;
  fog: string;
  primary: string;
  secondary: string;
  accent: string;
  coreBase: string;
  coreHighlight: string;
  coreRim: string;
  wireframe: string;
  metal: string;
  ambientIntensity: number;
  keyIntensity: number;
  rimIntensity: number;
  particleColor: string;
  particleOpacity: number;
}

export const MOOD_PALETTES: Record<SceneMood, MoodPalette> = {
  obsidian: {
    id: 'obsidian',
    label: 'Obsidian',
    bg: '#070709',
    fog: '#070709',
    primary: '#f2efe9',
    secondary: '#6c8fb8',
    accent: '#e8a84b',
    coreBase: '#121217',
    coreHighlight: '#e8a84b',
    coreRim: '#7da5d6',
    wireframe: '#e8a84b',
    metal: '#2c2c34',
    ambientIntensity: 0.45,
    keyIntensity: 2.2,
    rimIntensity: 1.4,
    particleColor: '#e8d8bd',
    particleOpacity: 0.55,
  },
  slate: {
    id: 'slate',
    label: 'Blueprint',
    bg: '#070c14',
    fog: '#070c14',
    primary: '#edf2f7',
    secondary: '#457b9d',
    accent: '#68b5ff',
    coreBase: '#0b192c',
    coreHighlight: '#68b5ff',
    coreRim: '#a8dadc',
    wireframe: '#68b5ff',
    metal: '#1e324a',
    ambientIntensity: 0.5,
    keyIntensity: 2.1,
    rimIntensity: 1.7,
    particleColor: '#a8d2ff',
    particleOpacity: 0.58,
  },
  alabaster: {
    id: 'alabaster',
    label: 'Daylight',
    bg: '#eceae4',
    fog: '#eceae4',
    primary: '#1b1b1f',
    secondary: '#5c6773',
    accent: '#b8532a',
    coreBase: '#dad6ce',
    coreHighlight: '#b8532a',
    coreRim: '#2e3338',
    wireframe: '#b8532a',
    metal: '#c8c4bc',
    ambientIntensity: 0.85,
    keyIntensity: 2.0,
    rimIntensity: 1.1,
    particleColor: '#4e4b45',
    particleOpacity: 0.32,
  },
};

export const MOOD_ORDER: SceneMood[] = ['obsidian', 'slate', 'alabaster'];
