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
  const task = await Task.findByPk(taskId);
  if(!task) {
    return null;
  }

  return Task.findByPk(taskId);
}

export async function updateTask(taskId: number, updatedData: { description?: string }): Promise<Task | null> {
  const task = await Task.findByPk(taskId);
  if (!task) {
    return null;
  }
  await task.update(updatedData);
  return task;
}

export async function deleteTask(taskId: number): Promise<boolean> {
  const task = await getSingleTaskById(taskId);

  if (!task) {
    return false;
  }

  const taskCount = await countTasksByMissionId(task.FkMissionId);

  if (taskCount <= 1) {
    return false;
  }

  await task.destroy();
  
  return true;
}

export async function countTasksByMissionId(missionId: number): Promise<number> {
  return Task.count({ where: { FkMissionId: missionId } });
}
