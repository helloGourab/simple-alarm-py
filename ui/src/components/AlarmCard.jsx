import { Clock, Trash2, RotateCcw } from "lucide-react";

const AlarmCard = ({ alarm, onDelete}) => {
  const formatTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(":");
    const hour24 = parseInt(hours);
    const hour12 = hour24 === 0 ? 12 : hour24 > 12 ? hour24 - 12 : hour24;
    const ampm = hour24 >= 12 ? "PM" : "AM";
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-3 rounded-xl">
            <Clock className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-gray-800">
              {formatTime(alarm.time)}
            </h3>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <span
                className={`px-2 py-1 rounded-full ${
                  alarm.repeat
                    ? "bg-green-100 text-green-700"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                {alarm.repeat ? "Repeating" : "One-time"}
              </span>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-full">
                {alarm.tone.replace(".wav", "").replace("_", " ")}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => onDelete(alarm.id)}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AlarmCard;
