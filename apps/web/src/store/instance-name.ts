import { create } from "zustand";

type InstanceNameStore = {
  instanceName: string;
  setInstanceName: (instanceName: string) => void;
};

export const DEFAULT_INSTANCE_NAME = "Planner Solverkey";

/** The instance name from config, for page titles. */
export const useInstanceNameStore = create<InstanceNameStore>((set) => ({
  instanceName: DEFAULT_INSTANCE_NAME,
  setInstanceName: (instanceName) => set({ instanceName }),
}));
