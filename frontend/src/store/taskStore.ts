import { create } from "zustand";

interface TaskStoreState {
  /** The task currently being updated (optimistic UI feedback) */
  updatingTaskIds: Set<string>;
  markUpdating: (taskId: string) => void;
  markDone: (taskId: string) => void;
}

export const useTaskStore = create<TaskStoreState>((set) => ({
  updatingTaskIds: new Set(),
  markUpdating: (taskId) =>
    set((state) => ({
      updatingTaskIds: new Set([...state.updatingTaskIds, taskId]),
    })),
  markDone: (taskId) =>
    set((state) => {
      const next = new Set(state.updatingTaskIds);
      next.delete(taskId);
      return { updatingTaskIds: next };
    }),
}));
