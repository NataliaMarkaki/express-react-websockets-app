import { useEffect, useRef, useState } from 'react';

import type { Message } from '../types/websocket';

const RECONNECT_DELAY_MS = 1000;

interface UseWebSocketResult {
  connected: boolean;
}

function getSocketUrl(): string {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${protocol}//${location.host}/socket`;
}

export function useWebSocket(
  onBatch: (messages: Message[]) => void,
): UseWebSocketResult {
  const [connected, setConnected] = useState(false);

  const onBatchRef = useRef(onBatch);
  onBatchRef.current = onBatch;

  const bufferRef = useRef<Message[]>([]);

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    let frame = 0;
    let closedByUs = false;

    const flush = () => {
      if (bufferRef.current.length > 0) {
        const batch = bufferRef.current;
        bufferRef.current = [];
        onBatchRef.current(batch);
      }
      frame = requestAnimationFrame(flush);
    };

    const connect = () => {
      ws = new WebSocket(getSocketUrl());

      ws.onopen = () => {
        setConnected(true);
      };

      ws.onmessage = (event) => {
        bufferRef.current.push(JSON.parse(event.data) as Message);
      };

      ws.onclose = () => {
        setConnected(false);
        if (!closedByUs) {
          reconnectTimer = setTimeout(connect, RECONNECT_DELAY_MS);
        }
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    connect();
    frame = requestAnimationFrame(flush);

    return () => {
      closedByUs = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      cancelAnimationFrame(frame);
      if (ws) {
        ws.onopen = null;
        ws.onmessage = null;
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
      }
      bufferRef.current = [];
    };
  }, []);

  return { connected };
}
