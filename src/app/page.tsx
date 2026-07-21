"use client";

import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { DashboardContent } from "@/components/layout/dashboard-content";
import { Component as Onboarding } from "@/components/demo";

export default function Home() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header />
        <DashboardContent />
      </div>
      <Onboarding />
    </div>
  );
}