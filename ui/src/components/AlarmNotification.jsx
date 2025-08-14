import { Volume2 } from "lucide-react";

const AlarmNotification = ({ alarm, onSnooze, onStop }) => {
  if (!alarm) return null;

  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(":");
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <div className="fixed inset-0 bg-red-500 bg-opacity-90 flex items-center justify-center z-50 animate-pulse">
      <div className="bg-white rounded-2xl p-8 max-w-md mx-4 shadow-2xl text-center">
        <div className="mb-6">
          <div className="bg-red-100 p-4 rounded-full w-20 h-20 mx-auto mb-4 flex items-center justify-center">
            <Volume2 className="text-red-600" size={40} />
          </div>
          <h2 className="text-3xl font-bold text-gray-800 mb-2">Alarm!</h2>
          <p className="text-xl text-gray-600">{formatTime(alarm.time)}</p>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={() => onSnooze(alarm.id)}
            className="flex-1 py-3 px-4 bg-yellow-500 text-white rounded-xl hover:bg-yellow-600 transition-colors font-semibold"
          >
            Snooze ({alarm.snooze_interval}min)
          </button>
          <button
            onClick={() => onStop(alarm.id)}
            className="flex-1 py-3 px-4 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors font-semibold"
          >
            Stop
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlarmNotification;
