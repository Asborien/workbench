"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Coffee,
  BellOff,
  Timer,
  Music,
  Pause,
  SkipForward,
} from "lucide-react";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
} from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

function formatTime(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const BREAK_INTERVAL = 25 * 60; // 25 minutes in seconds

export function WellbeingBar() {
  const [caffeinate, setCaffeinate] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [sessionActive, setSessionActive] = useState(false);
  const [lastBreakAt, setLastBreakAt] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Session timer
  useEffect(() => {
    if (!sessionActive) return;
    const id = setInterval(() => {
      setSessionSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [sessionActive]);

  // Break reminder
  useEffect(() => {
    if (!sessionActive) return;
    const timeSinceBreak = sessionSeconds - lastBreakAt;
    if (timeSinceBreak >= BREAK_INTERVAL && timeSinceBreak < BREAK_INTERVAL + 2) {
      toast.info("Time for a break! You've been working for 25 minutes.", {
        duration: 10000,
        action: {
          label: "Dismiss",
          onClick: () => setLastBreakAt(sessionSeconds),
        },
      });
    }
  }, [sessionSeconds, lastBreakAt, sessionActive]);

  const toggleSession = useCallback(() => {
    if (sessionActive) {
      setSessionActive(false);
    } else {
      setSessionActive(true);
      if (sessionSeconds === 0) {
        setLastBreakAt(0);
      }
    }
  }, [sessionActive, sessionSeconds]);

  return (
    <SidebarGroup>
      <SidebarGroupLabel>Wellbeing</SidebarGroupLabel>
      <SidebarMenu>
        {/* Session timer */}
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={toggleSession}
            tooltip={sessionActive ? "Pause timer" : "Start timer"}
          >
            <Timer className={sessionActive ? "text-green-400" : ""} />
            <span className="font-mono text-xs">
              {formatTime(sessionSeconds)}
            </span>
            {sessionActive && (
              <Badge
                variant="outline"
                className="ml-auto text-[10px] text-green-400 border-green-500/50"
              >
                live
              </Badge>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>

        {/* Caffeinate */}
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={() => {
              setCaffeinate(!caffeinate);
              toast(caffeinate ? "Sleep enabled" : "Caffeinate: preventing sleep");
            }}
            tooltip={caffeinate ? "Allow sleep" : "Prevent sleep"}
          >
            <Coffee className={caffeinate ? "text-amber-400" : ""} />
            <span>Caffeinate</span>
            {caffeinate && (
              <Badge
                variant="outline"
                className="ml-auto text-[10px] text-amber-400 border-amber-500/50"
              >
                on
              </Badge>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>

        {/* Focus mode */}
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={() => {
              setFocusMode(!focusMode);
              toast(focusMode ? "Focus mode off" : "Focus mode: comms muted");
            }}
            tooltip={focusMode ? "Unmute comms" : "Mute comms"}
          >
            <BellOff className={focusMode ? "text-purple-400" : ""} />
            <span>Focus</span>
            {focusMode && (
              <Badge
                variant="outline"
                className="ml-auto text-[10px] text-purple-400 border-purple-500/50"
              >
                on
              </Badge>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>

        {/* Music */}
        <SidebarMenuItem>
          <SidebarMenuButton
            onClick={() => {
              setMusicPlaying(!musicPlaying);
              toast(musicPlaying ? "Music paused" : "Music playing");
            }}
            tooltip="Apple Music"
          >
            <Music className={musicPlaying ? "text-pink-400" : ""} />
            <span className="flex-1 truncate">
              {musicPlaying ? "Now Playing" : "Music"}
            </span>
            {musicPlaying && (
              <div className="flex items-center gap-0.5 ml-auto">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMusicPlaying(false);
                  }}
                  className="p-0.5 hover:text-foreground text-muted-foreground"
                >
                  <Pause className="size-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toast("Skipped track");
                  }}
                  className="p-0.5 hover:text-foreground text-muted-foreground"
                >
                  <SkipForward className="size-3" />
                </button>
              </div>
            )}
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarGroup>
  );
}
