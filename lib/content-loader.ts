import { promises as fs } from "fs";
import path from "path";
import type {
  BossContent,
  GameContent,
  MapContent,
  ProjectContent,
  SkillContent
} from "@/types/game";

const CONTENT_DIR = path.join(process.cwd(), "content");

async function readJsonFile<T>(fileName: string): Promise<T> {
  const fullPath = path.join(CONTENT_DIR, fileName);
  const fileContent = await fs.readFile(fullPath, "utf-8");
  return JSON.parse(fileContent) as T;
}

export async function loadGameContent(): Promise<GameContent> {
  const [map, projects, skills, bosses] = await Promise.all([
    readJsonFile<MapContent>("map.json"),
    readJsonFile<ProjectContent[]>("projects.json"),
    readJsonFile<SkillContent[]>("skills.json"),
    readJsonFile<BossContent[]>("bosses.json")
  ]);

  return { map, projects, skills, bosses };
}
