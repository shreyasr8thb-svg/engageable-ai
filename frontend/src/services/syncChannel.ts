/**
 * Dual-transport synchronization for Optional Live Therapist Observer:
 * 1) BroadcastChannel for zero-latency same-browser multi-tab demonstration.
 * 2) WebSocket (/ws/sessions/:id) for separate-device local network operation.
 */

export type SyncCallback = (payload: any) => void;

export function createSessionObserverChannel(sessionId: string, onMessage: SyncCallback) {
  let bc: BroadcastChannel | null = null;
  let ws: WebSocket | null = null;

  if (typeof BroadcastChannel !== 'undefined') {
    bc = new BroadcastChannel(`engageable_session_${sessionId}`);
    bc.onmessage = (ev) => {
      if (ev.data) onMessage(ev.data);
    };
  }

  try {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws/sessions/${sessionId}`;
    ws = new WebSocket(wsUrl);
    ws.onmessage = (ev) => {
      try {
        const parsed = JSON.parse(ev.data);
        onMessage(parsed);
      } catch {
        // ignore invalid frames
      }
    };
  } catch {
    // WebSocket optional fallback; BroadcastChannel + polling remain active
  }

  return {
    publish(data: any) {
      try {
        bc?.postMessage(data);
      } catch {
        // ignore
      }
      try {
        if (ws && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify(data));
        }
      } catch {
        // ignore
      }
    },
    close() {
      bc?.close();
      if (ws && ws.readyState < 2) ws.close();
    },
  };
}
