export type TileCode = "." | "W" | "G" | "S" | "B" | "I" | "D" | "P";
export type EntityType = "project" | "skill" | "boss";
export type SkillRarity = "common" | "rare" | "epic" | "legendary";

export interface Position {
  x: number;
  y: number;
}

export interface MapEntity {
  id: string;
  type: EntityType;
  x: number;
  y: number;
  contentId: string;
}

export interface GateConfig {
  requiredSkills: number;
  lockedMessage: string;
  unlockedMessage: string;
}

export interface RoomZone {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  roofRevealRows?: number;
}

export interface MapContent {
  title: string;
  subtitle: string;
  tiles: TileCode[][];
  start: Position;
  gate: GateConfig;
  rooms?: RoomZone[];
  entities: MapEntity[];
}

export interface ProjectContent {
  id: string;
  title: string;
  tagline: string;
  stack: string[];
  bullets: string[];
  demoUrl: string;
  githubUrl: string;
}

export interface SkillContent {
  id: string;
  name: string;
  rarity: SkillRarity;
  description: string;
}

export interface BossContent {
  id: string;
  name: string;
  prompt: string;
  strongAnswer: string;
  gotchas: string[];
  xpReward: number;
}

export interface GameContent {
  map: MapContent;
  projects: ProjectContent[];
  skills: SkillContent[];
  bosses: BossContent[];
}
