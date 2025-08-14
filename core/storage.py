import json
from pathlib import Path

DATA_FILE = Path(__file__).parent.parent / "data" / "alarms.json"

def load_alarms():
    """Load alarms from the JSON file."""
    if not DATA_FILE.exists():
        return []
    try:
        with open(DATA_FILE, "r") as f:
            content = f.read().strip()
            if not content:  # empty file
                return []
            return json.loads(content)
    except (json.JSONDecodeError, OSError):
        # If file is corrupt or unreadable, reset to empty list
        return []

def save_alarms(alarms):
    """Save alarms to the JSON file."""
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    with open(DATA_FILE, "w") as f:
        json.dump(alarms, f, indent=2)
