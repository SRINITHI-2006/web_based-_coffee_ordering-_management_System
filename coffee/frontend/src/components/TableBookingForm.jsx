import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { createBooking } from "../services/bookingService";
import { FaCalendarPlus } from "react-icons/fa";

export default function TableBookingForm() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    tableNumber: "",
    bookingDatetime: "",
    durationHours: 2,
    partySize: 2,
  });
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const book = async (e) => {
    e.preventDefault();
    setMsg(""); setErr(""); setLoading(true);
    try {
      const payload = {
        ...form,
        tableNumber: parseInt(form.tableNumber)
      };
      await createBooking(user.token, payload);
      setMsg("Booked successfully!");
      setForm({
        tableNumber: "",
        bookingDatetime: "",
        durationHours: 2,
        partySize: 2,
      });
    } catch (e) {
      setErr(e?.response?.data || "Booking failed (maybe table already booked)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <h3 className="section-title"><FaCalendarPlus /> Book a Table</h3>
      <form onSubmit={book}>
        <label>Table Number</label>
        <input className="input" type="number" value={form.tableNumber}
          onChange={e=>setForm({...form, tableNumber: e.target.value})} required />

        <div className="form-row">
          <div>
            <label>Date & Time</label>
            <input className="input" type="datetime-local"
              value={form.bookingDatetime}
              onChange={e=>setForm({...form, bookingDatetime: e.target.value})}
              required />
          </div>
          <div>
            <label>Duration (hours)</label>
            <input className="input" type="number" min="1" max="6" value={form.durationHours}
              onChange={e=>setForm({...form, durationHours: parseInt(e.target.value || "1")})} />
          </div>
        </div>

        <label>Party Size</label>
        <input className="input" type="number" min="1" value={form.partySize}
          onChange={e=>setForm({...form, partySize: parseInt(e.target.value || "1")})} />

        {msg && <p className="badge success" style={{marginTop:10}}>{msg}</p>}
        {err && <p className="badge danger">{err}</p>}

        <div className="actions" style={{marginTop:14}}>
          <button className="btn" disabled={loading}>{loading ? "Booking..." : "Book"}</button>
        </div>
      </form>
    </div>
  );
}