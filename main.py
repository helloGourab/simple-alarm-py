from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from core import alarm_manager
from services import websocket_manager
from core.scheduler import alarm_loop
from schema.alarm_schema import Alarm, AlarmCreate

import asyncio

app = FastAPI(title="Alarm Clock Backend")

# Allow CORS for frontend dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ----------------
# REST ROUTES
# ----------------


@app.post("/alarms", response_model=Alarm)
def create_alarm(alarm_data: AlarmCreate):
    return alarm_manager.add_alarm(
        alarm_data.time, alarm_data.tone, alarm_data.repeat, alarm_data.snooze_interval
    )


@app.get("/alarms", response_model=list[Alarm])
def list_alarms():
    return alarm_manager.get_all_alarms()


@app.delete("/alarms/{alarm_id}")
def delete_alarm(alarm_id: str):
    alarm_manager.remove_alarm(alarm_id)
    return {"status": "deleted"}


@app.post("/alarms/{alarm_id}/snooze", response_model=Alarm)
def snooze(alarm_id: str):
    return alarm_manager.snooze_alarm(alarm_id)


@app.post("/alarms/{alarm_id}/stop")
def stop(alarm_id: str):
    alarm_manager.stop_alarm(alarm_id)  # stop sound
    alarm_manager.remove_if_not_repeating(alarm_id)  # remove if needed
    return {"status": "stopped"}


# ----------------
# WEBSOCKET ROUTE
# ----------------


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await websocket_manager.connect(websocket)
    try:
        while True:
            await (
                websocket.receive_text()
            )  # Keep alive; could handle messages if needed
    except WebSocketDisconnect:
        websocket_manager.disconnect(websocket)


@app.on_event("startup")
async def startup_event():
    asyncio.create_task(alarm_loop())
