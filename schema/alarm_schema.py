# schema/alarm_schema.py
import uuid
from pydantic import BaseModel, Field


class AlarmBase(BaseModel):
    time: str
    tone: str = "default.wav"
    repeat: bool = False
    snooze_interval: int = 5


class AlarmCreate(AlarmBase):
    pass


class Alarm(AlarmBase):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
