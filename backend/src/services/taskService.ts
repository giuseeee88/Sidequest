import { Task } from "../models/Task.ts";
async function createTask(taskData: Task): Promise<Task> {
  try {
    const task = await Task.create(taskData);
    return task;
  } catch (error) {
    console.error("Errore durante la creazione del task:", error);
    throw new Error("Errore durante la creazione del task.");
  }
}

async function getTasksByMissionId(missionId: number): Promise<Task[]> {
  try {
    const tasks = await Task.findAll({ where: { FkMissionId: missionId } });
    return tasks;
  } catch (error) {
    console.error("Errore durante il recupero dei task:", error);
    throw new Error("Errore durante il recupero dei task.");
  }
}

async function getTaskById(taskId: number): Promise<Task | null> {
  try {
    const task = await Task.findByPk(taskId);
    return task;
  } catch (error) {
    console.error("Errore durante il recupero del task:", error);
    throw new Error("Errore durante il recupero del task.");
  }
}

async function updateTask(taskId: number, updatedData: Partial<Task>): Promise<Task | null> {
  try {
    const task = await Task.findByPk(taskId);
    if (!task) {
      return null;
    }
    await task.update(updatedData);
    return task;
  } catch (error) {
    console.error("Errore durante l'aggiornamento del task:", error);
    throw new Error("Errore durante l'aggiornamento del task.");
  }
}

async function deleteTask(taskId: number): Promise<boolean> {
  try {
    const deletedCount = await Task.destroy({ where: { id: taskId } });
    return deletedCount > 0;
  } catch (error) {
    console.error("Errore durante l'eliminazione del task:", error);
    throw new Error("Errore durante l'eliminazione del task.");
  }
}

