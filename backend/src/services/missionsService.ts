import { Mission } from '../models/Database.ts';
export async function createMission(name: string, description: string): Promise<Mission> {
  return Mission.create({ name, description });
}
export async function getAllMissions(): Promise<Mission[]> {
  return Mission.findAll();
}