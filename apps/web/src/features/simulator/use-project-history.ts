import { useEffect, useReducer } from "react";
import { cloneProject, DEFAULT_PROJECT, parseProject, type SimulatorProject } from "./model";

const STORAGE_KEY = "ui-mock-studio:project";
const HISTORY_LIMIT = 60;

interface HistoryState {
  past: SimulatorProject[];
  present: SimulatorProject;
  future: SimulatorProject[];
}

type HistoryAction =
  | { type: "change"; project: SimulatorProject }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "replace"; project: SimulatorProject }
  | { type: "reset" };

export function historyReducer(state: HistoryState, action: HistoryAction): HistoryState {
  if (action.type === "undo") {
    const previous = state.past.at(-1);
    if (!previous) return state;
    return {
      past: state.past.slice(0, -1),
      present: previous,
      future: [state.present, ...state.future],
    };
  }

  if (action.type === "redo") {
    const next = state.future[0];
    if (!next) return state;
    return {
      past: [...state.past, state.present].slice(-HISTORY_LIMIT),
      present: next,
      future: state.future.slice(1),
    };
  }

  if (action.type === "reset") {
    return {
      past: [...state.past, state.present].slice(-HISTORY_LIMIT),
      present: cloneProject(DEFAULT_PROJECT),
      future: [],
    };
  }

  if (action.type === "replace") {
    return { past: [], present: cloneProject(action.project), future: [] };
  }

  if (JSON.stringify(action.project) === JSON.stringify(state.present)) return state;
  return {
    past: [...state.past, state.present].slice(-HISTORY_LIMIT),
    present: cloneProject(action.project),
    future: [],
  };
}

function loadInitialState(): HistoryState {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) return { past: [], present: parseProject(JSON.parse(stored)), future: [] };
  } catch {
    localStorage.removeItem(STORAGE_KEY);
  }
  return { past: [], present: cloneProject(DEFAULT_PROJECT), future: [] };
}

export function useProjectHistory() {
  const [state, dispatch] = useReducer(historyReducer, undefined, loadInitialState);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.present));
  }, [state.present]);

  return {
    project: state.present,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    change: (project: SimulatorProject) => dispatch({ type: "change", project }),
    replace: (project: SimulatorProject) => dispatch({ type: "replace", project }),
    reset: () => dispatch({ type: "reset" }),
    undo: () => dispatch({ type: "undo" }),
    redo: () => dispatch({ type: "redo" }),
  };
}

export type { HistoryState };

