import { Task } from "../models/Database.ts";


export async function createTask(description: string, missionId: number): Promise<Task> {
  return Task.create({
    description,
    FkMissionId: missionId,
  });
}

export async function getAllTasksByMissionId(missionId: number): Promise<Task[]> {
  return Task.findAll({ where: { FkMissionId: missionId } });
}

export async function getSingleTaskById(taskId: number): Promise<Task | null> {
  return Task.findByPk(taskId);
}

export async function updateTask(taskId: number,updatedData: { description?: string }): Promise<Task | null> {
  const task = await Task.findByPk(taskId);
  if (!task) {
    return null;
  }
  await task.update(updatedData);
  return task;
}

export async function deleteTask(taskId: number): Promise<boolean> {
  const deletedCount = await Task.destroy({ where: { id: taskId } });
  return deletedCount > 0;
}

