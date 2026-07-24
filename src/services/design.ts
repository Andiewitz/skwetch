import { invoke } from "@tauri-apps/api/core";
import type { Design, CreateDesign } from "@/types/database";

export const designService = {
  async create(input: CreateDesign): Promise<Design> {
    return invoke<Design>("create_design", { input });
  },

  async list(projectId: string): Promise<Design[]> {
    return invoke<Design[]>("list_designs", { projectId });
  },

  async get(id: string): Promise<Design> {
    return invoke<Design>("get_design", { id });
  },

  async update(
    id: string,
    fields: {
      name?: string;
      width?: number;
      height?: number;
      background_color?: string;
      zoom?: number;
    }
  ): Promise<Design> {
    return invoke<Design>("update_design", { id, ...fields });
  },

  async delete(id: string): Promise<void> {
    return invoke<void>("delete_design", { id });
  },
};
