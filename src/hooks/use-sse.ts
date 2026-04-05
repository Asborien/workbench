"use client";

import { useEffect, useRef, useState, useCallback } from "react";

export interface SSEMessage {
  event: string;
  data: string;
}

interface UseSSEOptions {
  /** URL to connect to */
  url: string;
  /** Whether the connection should be active */
  enabled?: boolean;
  /** Called for each message */
  onMessage?: (msg: SSEMessage) => void;
}

export function useSSE({ url, enabled = true, onMessage }: UseSSEOptions) {
  const [connected, setConnected] = useState(false);
  const onMessageRef = useRef(onMessage);

  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const disconnect = useCallback(() => {
    setConnected(false);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const source = new EventSource(url);

    source.onopen = () => setConnected(true);

    for (const eventType of ["output", "status", "exit", "error"]) {
      source.addEventListener(eventType, (e: MessageEvent) => {
        try {
          const data = JSON.parse(e.data) as string;
          onMessageRef.current?.({ event: eventType, data });
        } catch {
          onMessageRef.current?.({ event: eventType, data: e.data });
        }
      });
    }

    source.onerror = () => {
      setConnected(false);
      source.close();
    };

    return () => {
      source.close();
      setConnected(false);
    };
  }, [url, enabled]);

  return { connected, disconnect };
}
