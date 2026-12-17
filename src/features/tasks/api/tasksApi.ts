import { api } from '../../../lib/axios'
import type { Task, TaskRequest, TaskStatusRequest } from '../types/task'

// All the couple's tasks in backend order; filtering and counts happen on the client
export async function getTasks(signal?: AbortSignal) {
  const { data } = await api.get<Task[]>('/couple/tasks', { signal })
  return data
}

export async function getTask(id: number, signal?: AbortSignal) {
  const { data } = await api.get<Task>(`/couple/tasks/${id}`, { signal })
  return data
}

export async function createTask(body: TaskRequest) {
  const { data } = await api.post<Task>('/couple/tasks', body)
  return data
}

// Replaces every field in the body; status, package and outside vendor never change here
export async function updateTask(id: number, body: TaskRequest) {
  const { data } = await api.put<Task>(`/couple/tasks/${id}`, body)
  return data
}

export async function changeTaskStatus(id: number, body: TaskStatusRequest) {
  const { data } = await api.patch<Task>(`/couple/tasks/${id}/status`, body)
  return data
}

export async function deleteTask(id: number) {
  await api.delete(`/couple/tasks/${id}`)
}
