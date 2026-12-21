"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toLocalDate } from "@/lib/dates";
import {
  getServerTaskStoreSnapshot,
  getTaskStoreSnapshot,
  subscribeTaskStore,
  updateTaskStore,
} from "@/lib/task-store";
import {
  completionFor,
  createId,
  isOverdue as taskIsOverdue,
  todayTasks,
  withUpdatedSchedule,
  type AreaName,
  type Recurrence,
  type Task,
  type TaskStore,
} from "@/lib/tasks";

type TaskInput = {
  title: string;
  area: AreaName;
  recurrence: Recurrence;
  tags: string[];
};

type TaskContextValue = {
  today: string;
  store: TaskStore;
  tasks: Task[];
  addOpen: boolean;
  editingTask: Task | null;
  setAddOpen: (open: boolean) => void;
  startEdit: (taskId: string) => void;
  stopEdit: () => void;
  addTask: (input: TaskInput) => void;
  updateTask: (taskId: string, input: TaskInput) => void;
  pauseTask: (taskId: string) => void;
  resumeTask: (taskId: string) => void;
  archiveTask: (taskId: string) => void;
  restoreTask: (taskId: string) => void;
  completeTask: (taskId: string, date?: string) => void;
  undoTask: (taskId: string, date?: string) => void;
  isCompleteToday: (taskId: string) => boolean;
  isOverdue: (task: Task) => boolean;
};

const TaskContext = createContext<TaskContextValue | null>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
  const store = useSyncExternalStore(
    subscribeTaskStore,
    getTaskStoreSnapshot,
    getServerTaskStoreSnapshot,
  );
  const [addOpen, setAddOpenState] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const today = toLocalDate();
  const editingTask = store.tasks.find((task) => task.id === editingTaskId) ?? null;

  const setAddOpen = useCallback((open: boolean) => {
    setAddOpenState(open);
    if (open) {
      setEditingTaskId(null);
    }
  }, []);

  const startEdit = useCallback((taskId: string) => {
    setAddOpenState(false);
    setEditingTaskId(taskId);
  }, []);

  const stopEdit = useCallback(() => {
    setEditingTaskId(null);
  }, []);

  const addTask = useCallback(
    (input: TaskInput) => {
      const title = input.title.trim();
      if (!title) {
        return;
      }

      const task: Task = {
        id: createId(),
        title,
        area: input.area,
        recurrence: input.recurrence,
        startDate: today,
        createdAt: new Date().toISOString(),
        status: "active",
        tags: input.tags,
      };

      updateTaskStore((current) => ({ ...current, tasks: [task, ...current.tasks] }));
      setAddOpenState(false);
    },
    [today],
  );

  const updateTask = useCallback(
    (taskId: string, input: TaskInput) => {
      const title = input.title.trim();
      if (!title) {
        return;
      }

      updateTaskStore((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === taskId
            ? {
                ...task,
                title,
                area: input.area,
                tags: input.tags,
                ...withUpdatedSchedule(task, input.recurrence, today),
              }
            : task,
        ),
      }));
      setEditingTaskId(null);
    },
    [today],
  );

  const pauseTask = useCallback(
    (taskId: string) => {
      updateTaskStore((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === taskId
            ? { ...task, status: "paused", pausedOn: today, archivedOn: undefined }
            : task,
        ),
      }));
      setEditingTaskId(null);
    },
    [today],
  );

  const resumeTask = useCallback((taskId: string) => {
    updateTaskStore((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === taskId
          ? { ...task, status: "active", pausedOn: undefined, archivedOn: undefined }
          : task,
      ),
    }));
  }, []);

  const archiveTask = useCallback(
    (taskId: string) => {
      updateTaskStore((current) => ({
        ...current,
        tasks: current.tasks.map((task) =>
          task.id === taskId
            ? { ...task, status: "archived", archivedOn: today }
            : task,
        ),
      }));
      setEditingTaskId(null);
    },
    [today],
  );

  const restoreTask = useCallback((taskId: string) => {
    updateTaskStore((current) => ({
      ...current,
      tasks: current.tasks.map((task) =>
        task.id === taskId
          ? { ...task, status: "active", pausedOn: undefined, archivedOn: undefined }
          : task,
      ),
    }));
  }, []);

  const completeTask = useCallback(
    (taskId: string, date = today) => {
      if (date > today) {
        return;
      }

      updateTaskStore((current) => {
        if (completionFor(current.completions, taskId, date)) {
          return current;
        }

        return {
          ...current,
          completions: [
            {
              id: createId(),
              taskId,
              completedAt: new Date().toISOString(),
              completedOn: date,
            },
            ...current.completions,
          ],
        };
      });
    },
    [today],
  );

  const undoTask = useCallback(
    (taskId: string, date = today) => {
      if (date > today) {
        return;
      }

      updateTaskStore((current) => ({
        ...current,
        completions: current.completions.filter(
          (completion) => !(completion.taskId === taskId && completion.completedOn === date),
        ),
      }));
    },
    [today],
  );

  const value = useMemo<TaskContextValue>(
    () => ({
      today,
      store,
      tasks: todayTasks(store, today),
      addOpen,
      editingTask,
      setAddOpen,
      startEdit,
      stopEdit,
      addTask,
      updateTask,
      pauseTask,
      resumeTask,
      archiveTask,
      restoreTask,
      completeTask,
      undoTask,
      isCompleteToday: (taskId: string) =>
        Boolean(completionFor(store.completions, taskId, today)),
      isOverdue: (task: Task) => taskIsOverdue(task, store.completions, today),
    }),
    [
      addOpen,
      addTask,
      archiveTask,
      completeTask,
      editingTask,
      pauseTask,
      restoreTask,
      resumeTask,
      setAddOpen,
      startEdit,
      stopEdit,
      store,
      today,
      undoTask,
      updateTask,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error("useTasks must be used within TaskProvider");
  }
  return context;
}
