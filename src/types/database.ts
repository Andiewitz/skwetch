export interface Workspace {
  id: string;
  name: string;
  icon: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateWorkspace {
  name: string;
  icon?: string | null;
}

export interface Project {
  id: string;
  workspace_id: string;
  name: string;
  thumbnail: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateProject {
  workspace_id: string;
  name: string;
}

export interface Design {
  id: string;
  project_id: string;
  name: string;
  width: number;
  height: number;
  background_color: string;
  zoom: number;
  created_at: string;
  updated_at: string;
  last_edited_by: string | null;
}

export interface CreateDesign {
  project_id: string;
  name: string;
  width?: number;
  height?: number;
  background_color?: string;
}

export interface Layer {
  id: string;
  design_id: string;
  name: string;
  layer_type: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  fill_color: string | null;
  stroke_color: string | null;
  stroke_width: number;
  visible: boolean;
  locked: boolean;
  z_index: number;
  properties: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateLayer {
  design_id: string;
  name: string;
  layer_type: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  fill_color?: string;
  stroke_color?: string;
  properties?: string;
}

export interface UpdateLayer {
  name?: string;
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  rotation?: number;
  opacity?: number;
  fill_color?: string;
  stroke_color?: string;
  stroke_width?: number;
  visible?: boolean;
  locked?: boolean;
  z_index?: number;
  properties?: string;
}
