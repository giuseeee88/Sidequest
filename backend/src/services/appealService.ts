import { Appeal } from '../models/Database.ts';

export async function getAllAppeals(): Promise<Appeal[]> {
  return Appeal.findAll();
}