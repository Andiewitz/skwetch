import { MoreHorizontal, TrendingUp, Users, FolderKanban, Clock } from "lucide-react";

const stats = [
  { label: "Total Projects", value: "12", change: "+2 this month", icon: FolderKanban },
  { label: "Team Members", value: "8", change: "+1 new", icon: Users },
  { label: "Hours Tracked", value: "264", change: "+18% this week", icon: Clock },
  { label: "Completion Rate", value: "94%", change: "+3% from last", icon: TrendingUp },
];

const recentProjects = [
  { name: "Brand Redesign", status: "In Progress", progress: 68, color: "bg-zinc-400" },
  { name: "Mobile App v2", status: "In Review", progress: 90, color: "bg-zinc-600" },
  { name: "Landing Page", status: "Completed", progress: 100, color: "bg-foreground" },
  { name: "Design System", status: "In Progress", progress: 45, color: "bg-zinc-400" },
];

export function DashboardContent() {
  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="mb-8">
        <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-medium text-muted-foreground">
          Welcome back, John
        </h2>
      </div>

      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-white p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-medium text-muted-foreground">{stat.label}</span>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="font-[family-name:var(--font-jakarta)] text-2xl font-bold text-foreground">
              {stat.value}
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{stat.change}</div>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h3 className="font-[family-name:var(--font-jakarta)] text-sm font-semibold text-foreground">
            Recent Projects
          </h3>
          <button className="text-muted-foreground hover:text-foreground">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>
        <div className="divide-y divide-border">
          {recentProjects.map((project) => (
            <div key={project.name} className="flex items-center justify-between px-5 py-4">
              <div className="flex items-center gap-4">
                <div className={`h-2 w-2 rounded-full ${project.color}`} />
                <div>
                  <div className="text-sm font-medium text-foreground">{project.name}</div>
                  <div className="text-xs text-muted-foreground">{project.status}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="h-1.5 w-24 overflow-hidden rounded-full bg-secondary">
                  <div
                    className="h-full rounded-full bg-foreground"
                    style={{ width: `${project.progress}%` }}
                  />
                </div>
                <span className="w-8 text-right text-xs text-muted-foreground">
                  {project.progress}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}