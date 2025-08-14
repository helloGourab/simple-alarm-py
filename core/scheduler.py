# core/scheduler.py
import asyncio
from . import alarm_manager, audio_player
from services.websocket_manager import broadcast_event


async def alarm_loop():
    """Background loop that checks for due alarms every 60 seconds."""
    while True:
        due_alarms = alarm_manager.check_due_alarms()
        if due_alarms:
            for alarm in due_alarms:
                alarm_manager.mark_ringing(alarm.id)
                audio_player.play_tone(alarm.tone)
                await broadcast_event(
                    {
                        "type": "alarm_triggered",
                        "alarm": alarm.dict(),  # send JSON-friendly format
                    }
                )
                # Don't auto-remove here — let stop_alarm handle it
        await asyncio.sleep(60)
