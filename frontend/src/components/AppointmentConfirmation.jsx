export default function AppointmentConfirmation({ data }) {
  return (
    <div className="m-4 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border-2 border-green-300 shadow-lg">
      <div className="text-center">
        <div className="text-6xl mb-3">Appointment Confirmed</div>
        <div className="text-2xl font-bold text-green-700">
          {data.details?.type || "Appointment"}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mt-6">
        <div className="bg-white p-4 rounded-lg">
          <p className="text-sm text-gray-500">Date & Time</p>
          <p className="font-bold text-lg">{data.details?.date} at {data.details?.time}</p>
        </div>
        <div className="bg-white p-4 rounded-lg">
          <p className="text-sm text-gray-500">Confirmation</p>
          <p className="font-bold text-xl text-green-600">{data.confirmation_code}</p>
        </div>
      </div>

      <p className="text-center mt-4 text-gray-600">
        Confirmation sent to <strong>{data.details?.email}</strong>
      </p>
    </div>
  )
}