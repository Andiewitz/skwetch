import { invoke } from "@tauri-apps/api/core";
import type { Workspace, CreateWorkspace } from "@/types/database";

export const workspaceService = {
  async create(input: CreateWorkspace): Promise<Workspace> {
    return invoke<Workspace>("create_workspace", { input });
  },

  async list(): Promise<Workspace[]> {
    return invoke<Workspace[]>("list_workspaces");
  },

  async get(id: string): Promise<Workspace> {
    return invoke<Workspace>("get_workspace", { id });
  },

  async delete(id: string): Promise<void> {
    return invoke<void>("delete_workspace", { id });
  },
};
