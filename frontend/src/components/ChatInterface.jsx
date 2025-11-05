import { format } from 'date-fns'

export default function ChatInterface({ message, onSlotSelect }) {
  const isUser = message.sender === 'user'

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className="max-w-xs md:max-w-md">
        <div className={`px-5 py-3 rounded-2xl shadow-md ${
          isUser ? 'bg-indigo-600 text-white' : 'bg-white text-gray-800 border border-gray-200'
        }`}>
          <p className="text-sm whitespace-pre-wrap">{message.text}</p>
          <p className={`text-xs mt-1 ${isUser ? 'text-indigo-200' : 'text-gray-400'}`}>
            {format(new Date(), 'h:mm a')}
          </p>
        </div>

        {message.slots && (
          <div className="mt-3 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <p className="font-semibold text-blue-900 mb-3">
              Available times:
            </p>
            <div className="grid grid-cols-2 gap-3">
              {message.slots.available_slots
                .filter(s => s.available)
                .map((slot, i) => (
                  <button
                    key={i}
                    onClick={() => onSlotSelect(slot)}
                    className="p-3 bg-white hover:bg-indigo-100 border-2 border-indigo-300 rounded-lg text-center font-medium text-indigo-700 hover:scale-105 transition"
                  >
                    {slot.start_time}
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}