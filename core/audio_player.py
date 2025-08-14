import pygame
from pathlib import Path

pygame.mixer.init()

_current_channel = None

def play_tone(file_name):
    global _current_channel
    file_path = Path(__file__).parent.parent / "assets" / "tones" / file_name
    if not file_path.exists():
        raise FileNotFoundError(f"Tone not found: {file_name}")

    sound = pygame.mixer.Sound(str(file_path))
    _current_channel = sound.play(-1)  # loop until stopped

def stop_tone():
    global _current_channel
    if _current_channel:
        _current_channel.stop()
        _current_channel = None

if __name__ == "__main__":
    import time

    try:
        print("Playing tone...")
        play_tone("default.wav")
        time.sleep(5)  # Play for 5 seconds
    finally:
        print("Stopping tone...")
        stop_tone()
