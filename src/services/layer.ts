import { invoke } from "@tauri-apps/api/core";
import type { Layer, CreateLayer, UpdateLayer } from "@/types/database";

export const layerService = {
  async create(input: CreateLayer): Promise<Layer> {
    return invoke<Layer>("create_layer", { input });
  },

  async list(designId: string): Promise<Layer[]> {
    return invoke<Layer[]>("list_layers", { designId });
  },

  async get(id: string): Promise<Layer> {
    return invoke<Layer>("get_layer", { id });
  },

  async update(id: string, input: UpdateLayer): Promise<Layer> {
    return invoke<Layer>("update_layer", { id, input });
  },

  async delete(id: string): Promise<void> {
    return invoke<void>("delete_layer", { id });
  },
};
