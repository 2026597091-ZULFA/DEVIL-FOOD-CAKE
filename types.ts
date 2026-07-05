export interface Ingredient {
  name: string;
  type: 'correct' | 'incorrect';
  emoji: string;
  color: string;
  fact: string;
}

export interface FallingItem {
  id: number;
  name: string;
  type: 'correct' | 'incorrect';
  emoji: string;
  color: string;
  x: number;
  y: number;
  speed: number;
  width: number;
  height: number;
  angle: number;
  spinSpeed: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  emoji?: string;
}

export interface ScoreNotification {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
}

export type GameScreen = 'welcome' | 'playing' | 'summary' | 'recipe-book';
