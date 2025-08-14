from typing import List
from fastapi import WebSocket

active_connections: List[WebSocket] = []

async def connect(websocket: WebSocket):
    await websocket.accept()
    active_connections.append(websocket)

def disconnect(websocket: WebSocket):
    if websocket in active_connections:
        active_connections.remove(websocket)

async def broadcast_event(message: dict):
    """Send a JSON event to all connected clients."""
    disconnected_clients = []
    for connection in active_connections:
        try:
            await connection.send_json(message)
        except Exception:
            disconnected_clients.append(connection)
    for dc in disconnected_clients:
        disconnect(dc)
