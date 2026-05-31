import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ActionCenterData, TaskStatus } from "../types";

const API_BASE = "/students";
const TASKS_BASE = "/tasks";

async function fetchActionCenter(studentId: string): Promise<ActionCenterData> {
  const res = await fetch(`${API_BASE}/${studentId}/action-center`);
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(body.error?.message ?? `HTTP ${res.status}`);
  }
  return res.json() as Promise<ActionCenterData>;
}

async function patchTaskStatus(
  taskId: string,
  status: TaskStatus
): Promise<void> {
  const res = await fetch(`${TASKS_BASE}/${taskId}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as {
      error?: { message?: string };
    };
    throw new Error(body.error?.message ?? `HTTP ${res.status}`);
  }
}

export function useActionCenter(studentId: string) {
  return useQuery<ActionCenterData, Error>({
    queryKey: ["actionCenter", studentId],
    queryFn: () => fetchActionCenter(studentId),
    retry: false,
  });
}

export function useUpdateTaskStatus(studentId: string) {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { taskId: string; status: TaskStatus }>({
    mutationFn: ({ taskId, status }) => patchTaskStatus(taskId, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["actionCenter", studentId],
      });
    },
  });
}
