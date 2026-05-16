import { useEffect, useState } from "react";
import { getChefOrders, updateOrderStatus, updateOrderEstimatedReadyTime } from "../services/orderService";
import { toast } from "react-toastify";
import { FaFire, FaClock, FaCheckCircle, FaClipboardList } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { subscribeToOrders } from "../services/websocketService";

export default function ChefDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await getChefOrders();
      setOrders(data);
    } catch (e) {
      toast.error("Failed to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const unsubscribe = subscribeToOrders(() => {
      toast.info("New order received!");
      loadOrders();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const updateStatus = async (orderId, newStatus) => {
    try {
      await updateOrderStatus(orderId, newStatus);
      toast.success(`Order ${orderId} status updated to ${newStatus}.`);
      await loadOrders();
    } catch (e) {
      toast.error(e?.response?.data || "Failed to update order status.");
    }
  };

  const updateReadyTime = async (orderId) => {
    const now = new Date().toISOString().slice(0, 16);
    const time = prompt("Enter estimated ready time (YYYY-MM-DDTHH:mm):", now);
    if (time) {
      try {
        await updateOrderEstimatedReadyTime(orderId, time);
        toast.success("Estimated ready time updated.");
        await loadOrders();
      } catch (e) {
        toast.error(e?.response?.data || "Failed to update ready time.");
      }
    }
  };

  const pendingOrders = orders.filter(o => o.orderStatus === 'PENDING').length;
  const inPreparationOrders = orders.filter(o => o.orderStatus === 'IN_PREPARATION').length;
  const completedToday = orders.filter(o => o.orderStatus === 'SERVED' && new Date(o.orderDatetime).toDateString() === new Date().toDateString()).length;

  return (
    <div className="chef-dashboard staff-dashboard">
      <div className="card">
        <h2 className="section-title">Chef Panel</h2>
        <p className="muted">Manage your assigned orders.</p>
      </div>

      <div className="dashboard-stats-grid" style={{ marginTop: '20px' }}>
        <div className="dashboard-stat-card">
          <h4><FaClipboardList color="var(--warning)" /> Pending Orders</h4>
          <p className="value" style={{ color: 'var(--warning)' }}>{pendingOrders}</p>
        </div>
        <div className="dashboard-stat-card">
          <h4><FaFire color="var(--brand)" /> In Preparation</h4>
          <p className="value" style={{ color: 'var(--brand)' }}>{inPreparationOrders}</p>
        </div>
        <div className="dashboard-stat-card">
          <h4><FaCheckCircle color="var(--success)" /> Completed Today</h4>
          <p className="value" style={{ color: 'var(--success)' }}>{completedToday}</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: '30px' }}>
        <h3 className="section-title"><FaFire /> Order Queue</h3>
        {loading ? <p className="muted text-center">Loading orders...</p> : (
          <div className="order-history-list">
            {orders.length === 0 ? <p className="muted text-center">No new or in-preparation orders.</p> :
              orders.map(order => (
                <div key={order.id} className="order-long-card">
                  <div className="header">
                    <h3>Order ORD_{order.id}</h3>
                    <span className={`badge ${order.orderStatus === 'PENDING' ? 'warning' : 'success'}`}>{order.orderStatus}</span>
                  </div>
                  <div className="details">
                    <div className="detail-item">
                      <span>Table</span>
                      <strong>{order.tableNumber || 'N/A'}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Customer</span>
                      <strong>{order.customerFirstName} {order.customerLastName}</strong>
                    </div>
                    <div className="detail-item">
                      <span>Placed At</span>
                      <strong>{new Date(order.orderDatetime).toLocaleString()}</strong>
                    </div>
                    {order.estimatedReadyTime && (
                      <div className="detail-item">
                        <span>Ready By</span>
                        <strong>{new Date(order.estimatedReadyTime).toLocaleTimeString()}</strong>
                      </div>
                    )}
                  </div>
                  <div className="order-items">
                    <h4>Items:</h4>
                    <ul className="item-list">
                      {order.items.map(item => (
                        <li key={item.id}>
                          <span>{item.quantity}x</span>
                          <strong>{item.menuItemName}</strong>
                          {item.customizations && <span className="muted" style={{ fontSize: '0.8rem' }}>({item.customizations})</span>}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="actions">
                    {order.orderStatus === 'PENDING' && (
                      <button className="btn" onClick={() => updateStatus(order.id, 'IN_PREPARATION')}>
                        <FaFire /> Start Preparation
                      </button>
                    )}
                    {order.orderStatus === 'IN_PREPARATION' && (
                      <div className="flex-wrap" style={{ gap: '10px' }}>
                        <button className="btn success" onClick={() => updateStatus(order.id, 'READY')}>
                          <FaCheckCircle /> Mark Ready
                        </button>
                        <button className="btn secondary" onClick={() => updateReadyTime(order.id)}>
                          <FaClock /> Set Est. Time
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}