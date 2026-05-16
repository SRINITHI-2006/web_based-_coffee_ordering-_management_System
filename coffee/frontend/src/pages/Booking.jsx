import { useState } from "react";

export default function Booking() {
  const [form, setForm] = useState({
    tableId: "",
    bookingDatetime: "",
    durationHours: "",
    partySize: "",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Booking submitted:", form);
    // API call: POST http://localhost:8081/bookings
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-96">
        <h2 className="text-2xl font-bold mb-6 text-center">Book a Table</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="number"
            name="tableId"
            placeholder="Table ID"
            value={form.tableId}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
          />
          <input
            type="datetime-local"
            name="bookingDatetime"
            value={form.bookingDatetime}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
          />
          <input
            type="number"
            name="durationHours"
            placeholder="Duration (hours)"
            value={form.durationHours}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
          />
          <input
            type="number"
            name="partySize"
            placeholder="Party Size"
            value={form.partySize}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
          />
          <button className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700">
            Confirm Booking
          </button>
        </form>
      </div>
    </div>
  );
}