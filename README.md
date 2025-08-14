# Python Alarm Clock MVP — Final Design

---

## 1. **Time Management**

- **Library:** `datetime` (standard library)
- **Why:** No external time zones for now; system clock is good enough for offline alarms.
- **Format:** Store and compare as `"HH:MM"` strings.
- **Precision:** 1-minute checks.

---

## 2. **Alarm Storage**

- **Data Structure:** In-memory Python list of dicts
- **Persistence:** JSON file (`alarms.json`) read at startup, written at each change

**Why:**

- Keeps alarms after restart
- Still offline-friendly
- Looks like a Mongo-style doc store

**Example alarm entry:**

```json
{
  "time": "07:30",
  "tone": "default.wav",
  "repeat": false,
  "snooze_interval": 5
}
```

---

## 3. **Scheduling**

- **Library:** `while True` loop with `time.sleep(60)` — simple, predictable, and no extra dependencies

**Why:**

- Alarm checks are cheap (only string comparison)
- Full control over when to check
- Easier debugging than async schedulers for a toy app

**Logic:**

1. Get current `"HH:MM"`
2. Check against alarms list
3. If match:
   - Play tone
   - Wait for user action (stop or snooze)

---

## 4. **Audio Playback**

- **Library:** `pygame.mixer` (non-blocking playback)

**Why:**

- Plays WAV or MP3
- Non-blocking lets loop keep running if needed
- Can stop sound programmatically (needed for snooze/stop)

**Tone choice:** Default WAV file stored locally in `assets/tones/default.wav`

---

## 5. **Snooze & Stop**

- **Stop:** Remove alarm from memory (and JSON if persistent)
- **Snooze:**
  - Get current time
  - Add `snooze_interval` minutes
  - Create temporary alarm entry
  - Stop current tone

---

## 6. **Constraints**

- No two alarms can have the same `"HH:MM"` time in the active list
- Enforced when adding alarms

---

## 7. **System Flow**

**Startup:**

- Load alarms from `alarms.json`

**Main Loop:**

- Every 60s:
  - Get current time (`HH:MM`)
  - If time in alarms:
    - Play tone
    - Wait for snooze/stop
    - If snooze → add new alarm (current + interval)
    - If stop → remove alarm

**Shutdown:**

- Save alarms to `alarms.json`

---

# Architecture

- **Python backend:** FastAPI (running locally)
- **Frontend:** Can be React or anything else

**Communication:**

- REST endpoints for adding/removing/snoozing alarms
- WebSocket endpoint for pushing events (`alarm_triggered`)
- Both run on the same machine — no cloud dependency

_Eventually, you can package them together as one “installable” app._

---

# File Structure

```bash
alarm_backend/
│
├── main.py                   # FastAPI entry point, routes, WebSocket
├── core/
│   ├── alarm_manager.py       # Core alarm logic
│   ├── scheduler.py           # Background loop & task scheduling
│   ├── audio_player.py        # Audio playback logic
│   └── storage.py             # Persistent storage (JSON)
│
├── services/
│   └── websocket_manager.py   # Manages connected WebSocket clients & pushes events
│
├── assets/
│   └── tones/
│       └── default.wav        # Default alarm tone
│
├── data/
│   └── alarms.json            # Persistent alarm data
│
└── __init__.py                # Makes package importable
```

---

# Dependency List

- `fastapi[standard]`
- `pygame`

---

# Expected Routes

### REST API

- `POST /alarms` → Add a new alarm
- `GET /alarms` → Get all alarms
- `DELETE /alarms/{alarm_id}` → Delete an alarm
- `POST /alarms/{alarm_id}/snooze` → Snooze an alarm
- `POST /alarms/{alarm_id}/stop` → Stop a ringing alarm

### WebSocket

- `/ws` → Pushes real-time events like:
  - `alarm_triggered`
  - `alarm_stopped`
  - `alarm_snoozed`
