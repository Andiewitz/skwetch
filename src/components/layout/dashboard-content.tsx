"use client";

import { cn } from "@/lib/utils";
import {
  Grid3X3,
  List,
  ChevronDown,
  Plus,
  FileText,
  Play,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { projectService } from "@/services/project";
import { designService } from "@/services/design";
import type { Project, Design } from "@/types/database";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const tabs = ["Recently viewed", "Shared files", "Shared projects"];

interface DashboardContentProps {
  workspaceId: string | null;
}

export function DashboardContent({ workspaceId }: DashboardContentProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [activeTab, setActiveTab] = useState("Recently viewed");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [createProjectOpen, setCreateProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [loading, setLoading] = useState(false);

  const loadProjects = useCallback(async () => {
    if (!workspaceId) {
      setProjects([]);
      setDesigns([]);
      return;
    }
    setLoading(true);
    try {
      const list = await projectService.list(workspaceId);
      setProjects(list);

      // Load designs for all projects
      const allDesigns: Design[] = [];
      for (const proj of list) {
        const d = await designService.list(proj.id);
        allDesigns.push(...d);
      }
      setDesigns(allDesigns);
    } catch (e) {
      console.error("Failed to load projects:", e);
    } finally {
      setLoading(false);
    }
  }, [workspaceId]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleCreateProject = async () => {
    if (!newProjectName.trim() || !workspaceId) return;
    try {
      const proj = await projectService.create({
        workspace_id: workspaceId,
        name: newProjectName.trim(),
      });
      setProjects((prev) => [proj, ...prev]);
      setNewProjectName("");
      setCreateProjectOpen(false);
    } catch (e) {
      console.error("Failed to create project:", e);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="flex items-center justify-between border-b border-border bg-background px-6 py-2">
        <div className="flex items-center gap-1">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-3 py-1.5 text-xs font-medium transition-colors rounded-md",
                activeTab === tab
                  ? "bg-[#3a3a3a] text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs text-muted-foreground hover:text-foreground">
            All files
            <ChevronDown className="h-3 w-3" />
          </button>
          <div className="flex items-center rounded-md border border-border">
            <button
              onClick={() => setViewMode("grid")}
              className={cn(
                "flex h-7 w-7 items-center justify-center transition-colors",
                viewMode === "grid"
                  ? "bg-[#3a3a3a] text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={cn(
                "flex h-7 w-7 items-center justify-center transition-colors",
                viewMode === "list"
                  ? "bg-[#3a3a3a] text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="p-6">
        {!workspaceId ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2c2c2c]">
              <FolderIcon className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="mb-1 text-sm font-medium text-foreground">No workspace selected</p>
            <p className="text-xs text-muted-foreground">Create a workspace from the sidebar to get started.</p>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-lg border border-border bg-card">
                <div className="animate-shimmer h-[140px] w-full rounded-t-lg" />
                <div className="p-3">
                  <div className="animate-shimmer mb-1 h-3 w-24 rounded" />
                  <div className="animate-shimmer h-2.5 w-16 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#2c2c2c]">
              <Plus className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="mb-1 text-sm font-medium text-foreground">No projects yet</p>
            <p className="mb-4 text-xs text-muted-foreground">Create your first project to start designing.</p>
            <Button
              onClick={() => setCreateProjectOpen(true)}
              className="bg-[#6c63ff] text-white hover:bg-[#5a54e6]"
            >
              <Plus className="mr-1.5 h-3.5 w-3.5" />
              New project
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-xs font-medium text-muted-foreground">
                {projects.length} project{projects.length !== 1 ? "s" : ""}
              </h3>
              <Button
                onClick={() => setCreateProjectOpen(true)}
                size="sm"
                variant="ghost"
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                <Plus className="mr-1 h-3 w-3" />
                New project
              </Button>
            </div>
            <div
              className={cn(
                "grid gap-4",
                viewMode === "grid"
                  ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
                  : "grid-cols-1"
              )}
            >
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="group cursor-pointer rounded-lg border border-border bg-card transition-colors hover:bg-card-hover"
                >
                  <div className="flex h-[140px] w-full items-center justify-center rounded-t-lg bg-[#2c2c2c]">
                    <FileText className="h-10 w-10 text-muted-foreground/40" />
                  </div>
                  <div className="p-3">
                    <p className="truncate text-xs font-medium text-foreground">
                      {project.name}
                    </p>
                    <p className="truncate text-[10px] text-muted-foreground">
                      {new Date(project.updated_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Dialog open={createProjectOpen} onOpenChange={setCreateProjectOpen}>
        <DialogContent className="border-border bg-card sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-jakarta)] text-foreground">
              New project
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Project name
            </label>
            <input
              type="text"
              value={newProjectName}
              onChange={(e) => setNewProjectName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreateProject()}
              placeholder="My project"
              autoFocus
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#6c63ff]"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateProjectOpen(false)} className="text-muted-foreground">
              Cancel
            </Button>
            <Button
              onClick={handleCreateProject}
              disabled={!newProjectName.trim()}
              className="bg-[#6c63ff] text-white hover:bg-[#5a54e6] disabled:opacity-50"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FolderIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" />
    </svg>
  );
}
