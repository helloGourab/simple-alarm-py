import React, { useState, useEffect } from "react";
import { Clock, Plus, VolumeX, AlarmClockOff } from "lucide-react";
import axios from "axios";
import AlarmCard from "./AlarmCard.jsx";
import AlarmModal from "./AlarmModal.jsx";
import AlarmNotification from "./AlarmNotification.jsx";

const AlarmClock = () => {
  const [alarms, setAlarms] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ringingAlarm, setRingingAlarm] = useState(null);
  const [ws, setWs] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  // Base axios instance for convenience
  const api = axios.create({
    baseURL: "http://localhost:8000", // backend URL
  });

  useEffect(() => {
    const connectWebSocket = () => {
      try {
        const websocket = new WebSocket("ws://localhost:8000/ws");

        websocket.onopen = () => {
          // console.log("WebSocket connected");
          setIsConnected(true);
        };

        websocket.onmessage = (event) => {
          const data = JSON.parse(event.data);
          if (data.type === "alarm_triggered") {
            setRingingAlarm(data.alarm);
          }
        };

        websocket.onclose = () => {
          console.log("WebSocket disconnected");
          setIsConnected(false);
          setTimeout(connectWebSocket, 3000);
        };

        websocket.onerror = (error) => {
          console.error("WebSocket error:", error);
          setIsConnected(false);
        };

        setWs(websocket);
      } catch (error) {
        console.error("Failed to connect WebSocket:", error);
        setIsConnected(false);
        setTimeout(connectWebSocket, 3000);
      }
    };

    connectWebSocket();

    return () => {
      if (ws) {
        ws.close();
      }
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchAlarms();
  }, []);

  // Fetch alarms
  const fetchAlarms = async () => {
    try {
      const response = await api.get("/alarms");
      setAlarms(response.data);
    } catch (error) {
      console.error("Failed to fetch alarms:", error);
    }
  };

  // Add alarm
  const handleAddAlarm = async (alarmData) => {
    try {
      const response = await api.post("/alarms", alarmData);
      setAlarms((prev) => [...prev, response.data]);
    } catch (error) {
      console.error("Failed to add alarm:", error);
    }
  };

  // Delete alarm
  const handleDeleteAlarm = async (alarmId) => {
    try {
      await api.delete(`/alarms/${alarmId}`);
      setAlarms((prev) => prev.filter((alarm) => alarm.id !== alarmId));
    } catch (error) {
      console.error("Failed to delete alarm:", error);
    }
  };

  // Snooze alarm
  const handleSnoozeAlarm = async (alarmId) => {
    try {
      await api.post(`/alarms/${alarmId}/snooze`);
      setRingingAlarm(null);
      fetchAlarms();
    } catch (error) {
      console.error("Failed to snooze alarm:", error);
    }
  };

  // Stop alarm
  const handleStopAlarm = async (alarmId) => {
    try {
      await api.post(`/alarms/${alarmId}/stop`);
      setRingingAlarm(null);
      fetchAlarms();
    } catch (error) {
      console.error("Failed to stop alarm:", error);
    }
  };

  const formatCurrentTime = () => {
    return currentTime.toLocaleTimeString("en-US", {
      hour12: true,
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const formatCurrentDate = () => {
    return currentTime.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-xl">
                <Clock className="text-white" size={24} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Alarm Clock
                </h1>
                {/* ui indicator of websocker connection */}
                {/* <div className="flex items-center space-x-2 text-sm">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      isConnected ? "bg-green-500" : "bg-red-500"
                    }`}
                  ></span>
                  <span className="text-gray-600">
                    {isConnected ? "Connected" : "Disconnected"}
                  </span>
                </div> */}
              </div>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-4 py-2 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200 shadow-lg"
            >
              <Plus size={20} />
              <span>Add Alarm</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-gray-100">
            <h2 className="text-6xl font-light text-gray-800 mb-2">
              {formatCurrentTime()}
            </h2>
            <p className="text-xl text-gray-600">{formatCurrentDate()}</p>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">
            Your Alarms ({alarms.length})
          </h3>
          {alarms.length === 0 ? (
            <div className="text-center py-12">
              <div className="bg-gray-100 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <AlarmClockOff className="text-gray-500" size={32} />
              </div>
              <p className="text-gray-600 text-lg mb-4">No alarms set</p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
              >
                Add your first alarm
              </button>
            </div>
          ) : (
            alarms.map((alarm) => (
              <AlarmCard
                key={alarm.id}
                alarm={alarm}
                onDelete={handleDeleteAlarm}
              />
            ))
          )}
        </div>
      </main>

      <AlarmModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddAlarm}
      />

      <AlarmNotification
        alarm={ringingAlarm}
        onSnooze={handleSnoozeAlarm}
        onStop={handleStopAlarm}
      />
    </div>
  );
};

export default AlarmClock;
