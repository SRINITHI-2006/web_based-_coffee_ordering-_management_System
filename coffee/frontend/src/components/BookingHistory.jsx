import { useEffect, useState } from "react";
import { cancelBooking, getMyBookings, updateBooking } from "../services/bookingService";
import { useAuth } from "../context/AuthContext";
import { FaEdit, FaTimesCircle } from "react-icons/fa";

export default function BookingHistory() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setErr("");
    setLoading(true);
    try {
      const data = await getMyBookings(user.token);
      setRows(data || []);
    } catch (e) {
      setErr(e?.response?.data || "Failed to load bookings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [user]);

  const doCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await cancelBooking(user.token, id);
      await load();
    } catch (e) {
      alert(e?.response?.data || "Cancel failed");
    }
  };

  const doUpdate = async (id, currentTableId) => {
    const when = prompt("New datetime (YYYY-MM-DDTHH:mm):");
    if (!when) return;
    const dur = parseInt(prompt("New duration (hours):") || "2");
    const size = parseInt(prompt("New party size:") || "2");
    if (isNaN(dur) || isNaN(size)) {
      alert("Invalid duration or party size.");
      return;
    }

    try {
      await updateBooking(user.token, id, {
        bookingDatetime: when,
        durationHours: dur,
        partySize: size,
        tableId: currentTableId // Include tableId to prevent breaking
      });
      await load();
    } catch (e) {
      alert(e?.response?.data || "Update failed");
    }
  };

  return (
    <div className="card">
      <h3 className="section-title">Your Bookings</h3>
      {err && <p className="badge danger">{err}</p>}
      {loading ? (
        <p className="muted">Loading bookings...</p>
      ) : (
        <div style={{overflowX:"auto"}}>
          <table className="table">
            <thead>
              <tr>
                <th>Booking ID</th>
                <th>Table Number</th>
                <th>DateTime</th>
                <th>Duration</th>
                <th>Party</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={7} className="muted">No bookings yet.</td></tr>
              )}
              {rows.map(r => (
                <tr key={r.id}>
                  <td>{r.id}</td>
                  <td>{r.table?.tableNumber}</td>
                  <td>{new Date(r.bookingDatetime).toLocaleString()}</td>
                  <td>{r.durationHours} h</td>
                  <td>{r.partySize}</td>
                  <td>
                    <span className={`badge ${r.status === "CONFIRMED" ? "success" : r.status === "CANCELLED" ? "danger" : "warning"}`}>{r.status}</span>
                  </td>
                  <td className="actions">
                    {r.status === "CONFIRMED" && (
                      <>
                        <button className="btn secondary" onClick={() => doUpdate(r.id, r.table.id)}>
                          <FaEdit /> Update
                        </button>
                        <button className="btn danger" onClick={() => doCancel(r.id)}>
                          <FaTimesCircle /> Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}