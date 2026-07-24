import { invoke } from "@tauri-apps/api/core";
import type { Project, CreateProject } from "@/types/database";

export const projectService = {
  async create(input: CreateProject): Promise<Project> {
    return invoke<Project>("create_project", { input });
  },

  async list(workspaceId: string): Promise<Project[]> {
    return invoke<Project[]>("list_projects", { workspaceId });
  },

  async get(id: string): Promise<Project> {
    return invoke<Project>("get_project", { id });
  },

  async update(id: string, name?: string): Promise<Project> {
    return invoke<Project>("update_project", { id, name });
  },

  async delete(id: string): Promise<void> {
    return invoke<void>("delete_project", { id });
  },
};
