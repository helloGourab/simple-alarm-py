from datetime import datetime, timedelta
from typing import List, Optional
from . import storage
from . import audio_player  # so we can stop playback
from schema.alarm_schema import Alarm

# -------------------------
# Storage-backed alarm list
# -------------------------
alarms: List[Alarm] = [Alarm(**a) for a in storage.load_alarms()]

# Track currently ringing alarm (for stop)
current_ringing_id: Optional[str] = None


# -------------------------
# Alarm Management Functions
# -------------------------
def get_all_alarms() -> List[Alarm]:
    return alarms


def add_alarm(
    time_str: str,
    tone: str = "default.wav",
    repeat: bool = False,
    snooze_interval: int = 5,
) -> Alarm:
    """Add a new alarm if no duplicate time exists."""
    for alarm in alarms:
        if alarm.time == time_str:
            raise ValueError("An alarm already exists at this time.")

    new_alarm = Alarm(
        time=time_str, tone=tone, repeat=repeat, snooze_interval=snooze_interval
    )
    alarms.append(new_alarm)
    _save()
    return new_alarm


def remove_alarm(alarm_id: str) -> None:
    """Remove an alarm by ID."""
    global alarms
    alarms = [a for a in alarms if a.id != alarm_id]
    _save()


def snooze_alarm(alarm_id: str) -> Alarm:
    """Snooze alarm by delaying its time and stopping sound."""
    stop_alarm(alarm_id)  # stop sound but don't delete
    for alarm in alarms:
        if alarm.id == alarm_id:
            current_time = datetime.now()
            new_time = (
                current_time + timedelta(minutes=alarm.snooze_interval)
            ).strftime("%H:%M")
            alarm.time = new_time
            _save()
            return alarm
    raise ValueError("Alarm not found.")


def stop_alarm(alarm_id: str) -> None:
    """Stop a currently ringing alarm without altering alarm list."""
    global current_ringing_id
    if current_ringing_id == alarm_id:
        audio_player.stop_tone()
        current_ringing_id = None
    else:
        raise ValueError("This alarm is not currently ringing.")


def remove_if_not_repeating(alarm_id: str) -> None:
    """Remove alarm if it is not set to repeat."""
    for alarm in alarms:
        if alarm.id == alarm_id and not alarm.repeat:
            remove_alarm(alarm_id)
            break


def check_due_alarms() -> List[Alarm]:
    """Return alarms that match the current time."""
    now_str = datetime.now().strftime("%H:%M")
    return [a for a in alarms if a.time == now_str]


def mark_ringing(alarm_id: str):
    """Mark which alarm is currently ringing."""
    global current_ringing_id
    current_ringing_id = alarm_id


# -------------------------
# Internal Save Helper
# -------------------------
def _save():
    """Save all alarms to JSON."""
    storage.save_alarms([a.dict() for a in alarms])
