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
  clearBadgeToast,
  getBadgeToastSnapshot,
  getServerBadgeToastSnapshot,
  getServerTaskStoreSnapshot,
  getTaskStoreSnapshot,
  subscribeBadgeToast,
  subscribeTaskStore,
  updateTaskStore,
} from "@/lib/task-store";
import {
  applyGoalDelta,
  applyGoalProgressFromHabit,
  createHabitEntry,
  habitEntryFor,
  isActiveHabit,
} from "@/lib/habits";
import {
  nextDueAfterCompletion,
  type CareItem,
  type CareKind,
  type FamilyDate,
  type PetProfile,
} from "@/lib/care";
import {
  completionFor,
  createId,
  isOverdue as taskIsOverdue,
  todayTasks,
  withUpdatedSchedule,
  type AreaName,
  type Goal,
  type Habit,
  type HabitKind,
  type Recurrence,
  type Task,
  type TaskStore,
} from "@/lib/tasks";

type TaskInput = {
  title: string;
  area: AreaName;
  recurrence: Recurrence;
  tags: string[];
  goalId?: string;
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
  habits: Habit[];
  goals: Goal[];
  addHabit: (input: {
    title: string;
    area: AreaName;
    kind: HabitKind;
    unit: string;
    target: number;
    goalId?: string;
  }) => void;
  pauseHabit: (habitId: string) => void;
  resumeHabit: (habitId: string) => void;
  archiveHabit: (habitId: string) => void;
  restoreHabit: (habitId: string) => void;
  checkInHabit: (habitId: string, value: number, date?: string) => void;
  undoHabit: (habitId: string, date?: string) => void;
  addGoal: (input: { title: string; area: AreaName; target: number; unit: string }) => void;
  updateGoalProgress: (goalId: string, current: number) => void;
  pauseGoal: (goalId: string) => void;
  resumeGoal: (goalId: string) => void;
  archiveGoal: (goalId: string) => void;
  restoreGoal: (goalId: string) => void;
  addPet: (input: { name: string; notes: string }) => void;
  archivePet: (petId: string) => void;
  addCareItem: (input: {
    title: string;
    kind: CareKind;
    petIds: string[];
    intervalDays: number | null;
    nextDueOn: string;
    notes: string;
  }) => void;
  completeCareItem: (careItemId: string, chosenNextDue?: string) => void;
  undoCareItem: (careItemId: string) => void;
  archiveCareItem: (careItemId: string) => void;
  addFamilyDate: (input: {
    title: string;
    date: string;
    repeatYearly: boolean;
    notes: string;
  }) => void;
  removeFamilyDate: (familyDateId: string) => void;
  newBadgeId: string | null;
  clearNewBadge: () => void;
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
  const newBadgeId = useSyncExternalStore(
    subscribeBadgeToast,
    getBadgeToastSnapshot,
    getServerBadgeToastSnapshot,
  );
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
        goalId: input.goalId,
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
                goalId: input.goalId,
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

        const task = current.tasks.find((item) => item.id === taskId);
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
          goals: applyGoalDelta(current.goals, task?.goalId, 1),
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

      updateTaskStore((current) => {
        if (!completionFor(current.completions, taskId, date)) {
          return current;
        }

        const task = current.tasks.find((item) => item.id === taskId);
        return {
          ...current,
          completions: current.completions.filter(
            (completion) => !(completion.taskId === taskId && completion.completedOn === date),
          ),
          goals: applyGoalDelta(current.goals, task?.goalId, -1),
        };
      });
    },
    [today],
  );

  const addHabit = useCallback(
    (input: {
      title: string;
      area: AreaName;
      kind: HabitKind;
      unit: string;
      target: number;
      goalId?: string;
    }) => {
      const title = input.title.trim();
      if (!title) {
        return;
      }

      const habit: Habit = {
        id: createId(),
        title,
        area: input.area,
        kind: input.kind,
        unit: input.unit.trim(),
        target: input.kind === "binary" ? 1 : Math.max(1, input.target),
        startDate: today,
        createdAt: new Date().toISOString(),
        status: "active",
        goalId: input.goalId,
      };

      updateTaskStore((current) => ({ ...current, habits: [habit, ...current.habits] }));
      setAddOpenState(false);
    },
    [today],
  );

  const setHabitStatus = useCallback((habitId: string, status: Habit["status"]) => {
    updateTaskStore((current) => ({
      ...current,
      habits: current.habits.map((habit) =>
        habit.id === habitId ? { ...habit, status } : habit,
      ),
    }));
  }, []);

  const pauseHabit = useCallback((habitId: string) => setHabitStatus(habitId, "paused"), [setHabitStatus]);
  const resumeHabit = useCallback((habitId: string) => setHabitStatus(habitId, "active"), [setHabitStatus]);
  const archiveHabit = useCallback((habitId: string) => setHabitStatus(habitId, "archived"), [setHabitStatus]);
  const restoreHabit = useCallback((habitId: string) => setHabitStatus(habitId, "active"), [setHabitStatus]);

  const checkInHabit = useCallback(
    (habitId: string, value: number, date = today) => {
      if (date > today) {
        return;
      }

      updateTaskStore((current) => {
        const habit = current.habits.find((item) => item.id === habitId);
        if (!habit) {
          return current;
        }

        const existing = habitEntryFor(current.habitEntries, habitId, date);
        const previousValue = existing?.value ?? 0;
        const nextValue = Math.max(0, value);
        const habitEntries =
          nextValue === 0
            ? current.habitEntries.filter(
                (entry) => !(entry.habitId === habitId && entry.date === date),
              )
            : existing
              ? current.habitEntries.map((entry) =>
                  entry.id === existing.id
                    ? { ...entry, value: nextValue, recordedAt: new Date().toISOString() }
                    : entry,
                )
              : [createHabitEntry(habitId, date, nextValue), ...current.habitEntries];

        return {
          ...current,
          habitEntries,
          goals: applyGoalProgressFromHabit(current.goals, habit, previousValue, nextValue),
        };
      });
    },
    [today],
  );

  const undoHabit = useCallback(
    (habitId: string, date = today) => {
      checkInHabit(habitId, 0, date);
    },
    [checkInHabit, today],
  );

  const addGoal = useCallback(
    (input: { title: string; area: AreaName; target: number; unit: string }) => {
      const title = input.title.trim();
      if (!title || input.target <= 0) {
        return;
      }

      const goal: Goal = {
        id: createId(),
        title,
        area: input.area,
        target: input.target,
        unit: input.unit.trim() || "times",
        current: 0,
        createdAt: new Date().toISOString(),
        status: "active",
      };

      updateTaskStore((current) => ({ ...current, goals: [goal, ...current.goals] }));
      setAddOpenState(false);
    },
    [],
  );

  const updateGoalProgress = useCallback((goalId: string, currentValue: number) => {
    updateTaskStore((current) => ({
      ...current,
      goals: current.goals.map((goal) => {
        if (goal.id !== goalId) {
          return goal;
        }

        const next = Math.max(0, currentValue);
        let status = goal.status;
        if (next >= goal.target && goal.status === "active") {
          status = "completed";
        } else if (next < goal.target && goal.status === "completed") {
          status = "active";
        }

        return { ...goal, current: next, status };
      }),
    }));
  }, []);

  const setGoalStatus = useCallback((goalId: string, status: Goal["status"]) => {
    updateTaskStore((current) => ({
      ...current,
      goals: current.goals.map((goal) =>
        goal.id === goalId ? { ...goal, status } : goal,
      ),
    }));
  }, []);

  const pauseGoal = useCallback((goalId: string) => setGoalStatus(goalId, "paused"), [setGoalStatus]);
  const resumeGoal = useCallback(
    (goalId: string) => {
      updateTaskStore((current) => ({
        ...current,
        goals: current.goals.map((goal) => {
          if (goal.id !== goalId) {
            return goal;
          }
          return {
            ...goal,
            status: goal.current >= goal.target && goal.target > 0 ? "completed" : "active",
          };
        }),
      }));
    },
    [],
  );
  const archiveGoal = useCallback((goalId: string) => setGoalStatus(goalId, "archived"), [setGoalStatus]);
  const restoreGoal = resumeGoal;

  const addPet = useCallback((input: { name: string; notes: string }) => {
    const name = input.name.trim();
    if (!name) {
      return;
    }

    const pet: PetProfile = {
      id: createId(),
      name,
      notes: input.notes.trim(),
      createdAt: new Date().toISOString(),
      status: "active",
    };

    updateTaskStore((current) => ({ ...current, pets: [pet, ...current.pets] }));
  }, []);

  const archivePet = useCallback((petId: string) => {
    updateTaskStore((current) => ({
      ...current,
      pets: current.pets.map((pet) =>
        pet.id === petId ? { ...pet, status: "archived" } : pet,
      ),
    }));
  }, []);

  const addCareItem = useCallback(
    (input: {
      title: string;
      kind: CareKind;
      petIds: string[];
      intervalDays: number | null;
      nextDueOn: string;
      notes: string;
    }) => {
      const title = input.title.trim();
      if (!title || !input.nextDueOn) {
        return;
      }

      const item: CareItem = {
        id: createId(),
        title,
        kind: input.kind,
        petIds: input.petIds,
        intervalDays:
          input.intervalDays && input.intervalDays > 0 ? Math.round(input.intervalDays) : null,
        nextDueOn: input.nextDueOn,
        notes: input.notes.trim(),
        createdAt: new Date().toISOString(),
        status: "active",
      };

      updateTaskStore((current) => ({
        ...current,
        careItems: [item, ...current.careItems],
      }));
    },
    [],
  );

  const completeCareItem = useCallback(
    (careItemId: string, chosenNextDue?: string) => {
      updateTaskStore((current) => {
        const item = current.careItems.find((care) => care.id === careItemId);
        if (!item || item.status !== "active") {
          return current;
        }

        if (!item.intervalDays && !chosenNextDue) {
          return current;
        }

        return {
          ...current,
          careLogs: [
            {
              id: createId(),
              careItemId,
              completedOn: today,
              completedAt: new Date().toISOString(),
              previousNextDueOn: item.nextDueOn,
            },
            ...current.careLogs,
          ],
          careItems: current.careItems.map((care) =>
            care.id === careItemId
              ? { ...care, nextDueOn: nextDueAfterCompletion(care, today, chosenNextDue) }
              : care,
          ),
        };
      });
    },
    [today],
  );

  const undoCareItem = useCallback((careItemId: string) => {
    updateTaskStore((current) => {
      const latest = current.careLogs.find((log) => log.careItemId === careItemId);
      if (!latest) {
        return current;
      }

      return {
        ...current,
        careLogs: current.careLogs.filter((log) => log.id !== latest.id),
        careItems: current.careItems.map((care) =>
          care.id === careItemId
            ? { ...care, nextDueOn: latest.previousNextDueOn ?? latest.completedOn }
            : care,
        ),
      };
    });
  }, []);

  const archiveCareItem = useCallback((careItemId: string) => {
    updateTaskStore((current) => ({
      ...current,
      careItems: current.careItems.map((item) =>
        item.id === careItemId ? { ...item, status: "archived" } : item,
      ),
    }));
  }, []);

  const addFamilyDate = useCallback(
    (input: { title: string; date: string; repeatYearly: boolean; notes: string }) => {
      const title = input.title.trim();
      if (!title || !input.date) {
        return;
      }

      const item: FamilyDate = {
        id: createId(),
        title,
        date: input.date,
        repeatYearly: input.repeatYearly,
        notes: input.notes.trim(),
        createdAt: new Date().toISOString(),
      };

      updateTaskStore((current) => ({
        ...current,
        familyDates: [item, ...current.familyDates],
      }));
    },
    [],
  );

  const removeFamilyDate = useCallback((familyDateId: string) => {
    updateTaskStore((current) => ({
      ...current,
      familyDates: current.familyDates.filter((item) => item.id !== familyDateId),
    }));
  }, []);

  const clearNewBadge = useCallback(() => clearBadgeToast(), []);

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
      habits: store.habits.filter(isActiveHabit),
      goals: store.goals.filter((goal) => goal.status === "active" || goal.status === "completed"),
      addHabit,
      pauseHabit,
      resumeHabit,
      archiveHabit,
      restoreHabit,
      checkInHabit,
      undoHabit,
      addGoal,
      updateGoalProgress,
      pauseGoal,
      resumeGoal,
      archiveGoal,
      restoreGoal,
      addPet,
      archivePet,
      addCareItem,
      completeCareItem,
      undoCareItem,
      archiveCareItem,
      addFamilyDate,
      removeFamilyDate,
      newBadgeId,
      clearNewBadge,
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
      addHabit,
      pauseHabit,
      resumeHabit,
      archiveHabit,
      restoreHabit,
      checkInHabit,
      undoHabit,
      addGoal,
      updateGoalProgress,
      pauseGoal,
      resumeGoal,
      archiveGoal,
      restoreGoal,
      addPet,
      archivePet,
      addCareItem,
      completeCareItem,
      undoCareItem,
      archiveCareItem,
      addFamilyDate,
      removeFamilyDate,
      newBadgeId,
      clearNewBadge,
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
