import { useEffect, useState } from "react";
import TableBookingForm from "../components/TableBookingForm";
import BookingHistory from "../components/BookingHistory";
import { useAuth } from "../context/AuthContext";
import { FaCalendarPlus, FaTable } from "react-icons/fa";
import { getAllPublicTables } from "../services/tableService";
import { Link } from "react-router-dom";

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  const loadTables = async () => {
    setLoading(true);
    setErr("");
    try {
      const data = await getAllPublicTables();
      setTables(data);
    } catch (e) {
      setErr("Failed to load tables. Please try again.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTables();
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '1400px', margin: '0 auto', padding: '24px 16px' }}>
      <div className="card text-center">
        <h1 className="section-title">Welcome to your Customer Dashboard, {user.username}!</h1>
        <p className="muted">Book your table, view your history, or start a new order.</p>
        <Link to="/menu" className="btn" style={{marginTop: '10px'}}>Browse Menu</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="card">
          <h2 className="section-title"><FaCalendarPlus /> Book a Table</h2>
          <TableBookingForm />
        </div>
        <div className="card">
          <h2 className="section-title"><FaTable /> Available Tables</h2>
          {loading ? (
            <p className="muted">Loading tables...</p>
          ) : err ? (
            <p className="badge danger">{err}</p>
          ) : (
            <div style={{overflowX: "auto"}}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Table Number</th>
                    <th>Seats</th>
                    <th>Zone</th>
                    <th>Type</th>
                  </tr>
                </thead>
                <tbody>
                  {tables.length === 0 && <tr><td colSpan={4} className="muted">No tables available.</td></tr>}
                  {tables.map(table => (
                    <tr key={table.id}>
                      <td>{table.tableNumber}</td>
                      <td>{table.seatingCapacity}</td>
                      <td>{table.locationZone}</td>
                      <td>{table.tableType}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      
      <div className="card">
        <BookingHistory />
      </div>
    </div>
  );
}