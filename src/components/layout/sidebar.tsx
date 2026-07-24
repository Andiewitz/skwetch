"use client";

import { cn } from "@/lib/utils";
import {
  Search,
  Clock,
  Users,
  FileText,
  FolderKanban,
  BookOpen,
  Trash2,
  Star,
  ChevronDown,
  ChevronRight,
  Crown,
  Bell,
  Plus,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { workspaceService } from "@/services/workspace";
import type { Workspace } from "@/types/database";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const teamItems = [
  { icon: FileText, label: "Drafts" },
  { icon: FolderKanban, label: "All projects" },
  { icon: BookOpen, label: "Resources" },
  { icon: Trash2, label: "Trash" },
];

interface SidebarProps {
  selectedWorkspaceId: string | null;
  onSelectWorkspace: (id: string) => void;
}

export function Sidebar({ selectedWorkspaceId, onSelectWorkspace }: SidebarProps) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [teamOpen, setTeamOpen] = useState(true);
  const [starredOpen, setStarredOpen] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(true);

  const loadWorkspaces = useCallback(async () => {
    try {
      const list = await workspaceService.list();
      setWorkspaces(list);
      if (list.length > 0 && !selectedWorkspaceId) {
        onSelectWorkspace(list[0].id);
      }
    } catch (e) {
      console.error("Failed to load workspaces:", e);
    } finally {
      setLoading(false);
    }
  }, [selectedWorkspaceId, onSelectWorkspace]);

  useEffect(() => {
    loadWorkspaces();
  }, [loadWorkspaces]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try {
      const ws = await workspaceService.create({ name: newName.trim() });
      setWorkspaces((prev) => [ws, ...prev]);
      onSelectWorkspace(ws.id);
      setNewName("");
      setCreateOpen(false);
    } catch (e) {
      console.error("Failed to create workspace:", e);
    }
  };

  const selected = workspaces.find((w) => w.id === selectedWorkspaceId);

  return (
    <>
      <aside className="flex h-screen w-[240px] shrink-0 flex-col border-r border-border bg-sidebar">
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="flex h-6 w-6 items-center justify-center rounded bg-[#6c63ff] text-[10px] font-bold text-white">
            S
          </div>
          <span className="font-[family-name:var(--font-jakarta)] text-sm font-semibold text-foreground truncate">
            Skwetch
          </span>
          <button className="ml-auto text-muted-foreground hover:text-foreground">
            <Bell className="h-4 w-4" />
          </button>
        </div>

        <div className="px-3 pb-2">
          <div className="flex items-center gap-2 rounded-md border border-border bg-background px-2.5 py-1.5">
            <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="Search"
              className="bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground w-full"
            />
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-1">
          <div className="space-y-0.5">
            <button className="flex w-full items-center gap-2.5 rounded-md bg-[#3a3a3a] px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors">
              <Clock className="h-4 w-4 shrink-0" />
              <span>Recents</span>
            </button>
            <button className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-[#2c2c2c] hover:text-foreground">
              <Users className="h-4 w-4 shrink-0" />
              <span>Community</span>
            </button>
          </div>

          <div className="mt-4">
            <button
              onClick={() => setTeamOpen(!teamOpen)}
              className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ChevronRight
                className={cn(
                  "h-3 w-3 shrink-0 transition-transform",
                  teamOpen && "rotate-90"
                )}
              />
              <span className="truncate">
                {selected?.name || "No workspace"}
              </span>
              <span className="ml-auto shrink-0 rounded bg-[#6c63ff]/20 px-1.5 py-0.5 text-[10px] font-medium text-[#6c63ff]">
                Free
              </span>
            </button>

            {teamOpen && (
              <div className="ml-3 space-y-0.5 border-l border-border pl-3">
                {teamItems.map((item) => (
                  <button
                    key={item.label}
                    className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-[#2c2c2c] hover:text-foreground"
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {workspaces.length > 0 && (
            <div className="mt-4">
              <p className="mb-1 px-2.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Workspaces
              </p>
              <div className="space-y-0.5">
                {workspaces.map((ws) => (
                  <button
                    key={ws.id}
                    onClick={() => onSelectWorkspace(ws.id)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs transition-colors",
                      ws.id === selectedWorkspaceId
                        ? "bg-[#3a3a3a] font-medium text-foreground"
                        : "text-muted-foreground hover:bg-[#2c2c2c] hover:text-foreground"
                    )}
                  >
                    <FolderKanban className="h-4 w-4 shrink-0" />
                    <span className="truncate">{ws.name}</span>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCreateOpen(true)}
                className="mt-1 flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-[#2c2c2c] hover:text-foreground"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>New workspace</span>
              </button>
            </div>
          )}

          <div className="mt-4">
            <button
              onClick={() => setStarredOpen(!starredOpen)}
              className="flex w-full items-center gap-2 px-2.5 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              <ChevronRight
                className={cn(
                  "h-3 w-3 shrink-0 transition-transform",
                  starredOpen && "rotate-90"
                )}
              />
              <Star className="h-3 w-3 shrink-0" />
              <span>Starred</span>
            </button>

            {starredOpen && (
              <div className="ml-6 space-y-0.5 border-l border-border pl-3">
                <button className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-[#2c2c2c] hover:text-foreground">
                  <FolderKanban className="h-4 w-4 shrink-0" />
                  <span>Team project</span>
                </button>
              </div>
            )}
          </div>
        </nav>

        <div className="mx-3 mb-3 rounded-lg border border-border bg-background p-3">
          <div className="mb-2 flex items-center gap-2">
            <Crown className="h-4 w-4 text-muted-foreground" />
            <span className="text-[11px] font-medium text-foreground">Ready to go beyond this free plan?</span>
          </div>
          <p className="mb-2 text-[10px] text-muted-foreground">Upgrade for premium features.</p>
          <button className="w-full rounded-md bg-[#6c63ff] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#5a54e6]">
            View plans
          </button>
        </div>
      </aside>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="border-border bg-card sm:max-w-[380px]">
          <DialogHeader>
            <DialogTitle className="font-[family-name:var(--font-jakarta)] text-foreground">
              New workspace
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <label className="mb-1.5 block text-xs font-medium text-muted-foreground">
              Workspace name
            </label>
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              placeholder="My workspace"
              autoFocus
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#6c63ff]"
            />
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setCreateOpen(false)} className="text-muted-foreground">
              Cancel
            </Button>
            <Button
              onClick={handleCreate}
              disabled={!newName.trim()}
              className="bg-[#6c63ff] text-white hover:bg-[#5a54e6] disabled:opacity-50"
            >
              Create
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
