"use client";

import { useSyncExternalStore, useCallback } from "react";
import { Moon, Sun } from "lucide-react";
import {
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

function getSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  const stored = localStorage.getItem("workbench-theme");
  return stored ? stored === "dark" : true;
}

function getServerSnapshot(): boolean {
  return true;
}

const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback(() => {
    const next = !dark;
    localStorage.setItem("workbench-theme", next ? "dark" : "light");
    document.documentElement.classList.toggle("dark", next);
    listeners.forEach((cb) => cb());
  }, [dark]);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton onClick={toggle} tooltip={dark ? "Light mode" : "Dark mode"}>
        {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
        <span>{dark ? "Light Mode" : "Dark Mode"}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
