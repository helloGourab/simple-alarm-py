import React, { useState } from "react";
import { X } from "lucide-react";

const AlarmModal = ({ isOpen, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    time: "",
    tone: "default.wav",
    repeat: false,
    snooze_interval: 5,
  });

  const toneOptions = [
    "default.wav",
    "beep.wav",
    "chime.wav",
    "gentle.wav",
    "loud.wav",
  ];

  const handleSubmit = () => {
    if (formData.time) {
      onSubmit(formData);
      setFormData({
        time: "",
        tone: "default.wav",
        repeat: false,
        snooze_interval: 5,
      });
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Add New Alarm</h2>
          <button
            onClick={onClose}
            className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Time
            </label>
            <input
              type="time"
              value={formData.time}
              onChange={(e) =>
                setFormData({ ...formData, time: e.target.value })
              }
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tone
            </label>
            <select
              value={formData.tone}
              onChange={(e) =>
                setFormData({ ...formData, tone: e.target.value })
              }
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            >
              {toneOptions.map((tone) => (
                <option key={tone} value={tone}>
                  {tone.replace(".wav", "").replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Snooze Interval (minutes)
            </label>
            <input
              type="number"
              value={formData.snooze_interval}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  snooze_interval: parseInt(e.target.value),
                })
              }
              className="w-full p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              min="1"
              max="30"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="repeat"
              checked={formData.repeat}
              onChange={(e) =>
                setFormData({ ...formData, repeat: e.target.checked })
              }
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <label
              htmlFor="repeat"
              className="ml-2 text-sm font-medium text-gray-700"
            >
              Repeat daily
            </label>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              onClick={handleSubmit}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
            >
              Add Alarm
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AlarmModal;
