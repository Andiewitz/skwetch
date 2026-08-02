"use client";

import { useEffect } from "react";

export function DisableContextMenu({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      // Don't block context menu inside the editor canvas
      const target = e.target as HTMLElement;
      if (target.closest("[data-editor-canvas]")) return;
      e.preventDefault();
    };
    document.addEventListener("contextmenu", handler);
    return () => document.removeEventListener("contextmenu", handler);
  }, []);

  return <>{children}</>;
}
