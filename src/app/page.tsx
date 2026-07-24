"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DashboardContent } from "@/components/layout/dashboard-content";
import {
  SidebarSkeleton,
  HeaderSkeleton,
  DashboardContentSkeleton,
} from "@/components/skeleton";
import { Component as Onboarding } from "@/components/demo";
import { useEffect, useState, useCallback } from "react";
import { workspaceService } from "@/services/workspace";

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleSelectWorkspace = useCallback((id: string) => {
    setSelectedWorkspaceId(id);
  }, []);

  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <SidebarSkeleton />
        <div className="flex flex-1 flex-col overflow-hidden">
          <HeaderSkeleton />
          <DashboardContentSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar
        selectedWorkspaceId={selectedWorkspaceId}
        onSelectWorkspace={handleSelectWorkspace}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header activeTab="Recents" />
        <DashboardContent workspaceId={selectedWorkspaceId} />
      </div>
      {showOnboarding && <Onboarding onComplete={() => setShowOnboarding(false)} />}
    </div>
  );
}
