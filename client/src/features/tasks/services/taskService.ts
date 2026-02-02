import api from "@/services/api";
import { Task, CreateTaskPayload, UpdateTaskPayload } from "../task.types";

// Task service functions for API calls
export const taskService = {
  // Get all tasks
  getTasks: async (): Promise<Task[]> => {
    const response = await api.get<Task[]>("/tasks");
    return response.data;
  },

  // Create a new task
  createTask: async (data: CreateTaskPayload): Promise<Task> => {
    const response = await api.post<Task>("/tasks", data);
    return response.data;
  },

  // Update an existing task
  updateTask: async ({ id, ...data }: UpdateTaskPayload): Promise<Task> => {
    const response = await api.put<Task>(`/tasks/${id}`, data);
    return response.data;
  },

  // Delete a task
  deleteTask: async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}`);
  },
};

export default taskService;
