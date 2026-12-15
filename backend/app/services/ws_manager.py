"""WebSocket connection manager for optional real-time live session observer."""

from typing import Any, Dict, List
from fastapi import WebSocket


class LiveObserverManager:
    def __init__(self) -> None:
        self._rooms: Dict[str, List[WebSocket]] = {}

    async def connect(self, session_id: str, websocket: WebSocket) -> None:
        await websocket.accept()
        self._rooms.setdefault(session_id, []).append(websocket)

    def disconnect(self, session_id: str, websocket: WebSocket) -> None:
        conns = self._rooms.get(session_id, [])
        if websocket in conns:
            conns.remove(websocket)
        if not conns and session_id in self._rooms:
            del self._rooms[session_id]

    async def broadcast(self, session_id: str, message: Dict[str, Any]) -> None:
        conns = list(self._rooms.get(session_id, []))
        dead: List[WebSocket] = []
        for ws in conns:
            try:
                await ws.send_json(message)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(session_id, ws)


observer_manager = LiveObserverManager()
