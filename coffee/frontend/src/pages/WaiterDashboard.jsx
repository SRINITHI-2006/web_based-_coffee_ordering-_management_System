import { useEffect, useState } from "react";
import { getWaiterOrders, updateWaiterOrderStatus } from "../services/orderService";
import { toast } from "react-toastify";
import { FaCheckCircle, FaUtensils } from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { subscribeToWaiterOrders } from "../services/websocketService";

export default function WaiterDashboard() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await getWaiterOrders();
      setOrders(data);
    } catch (e) {
      toast.error("Failed to load ready orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
    const unsubscribe = subscribeToWaiterOrders(() => {
      toast.info("New order is ready to be served!");
      loadOrders();
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const markAsServed = async (orderId) => {
    try {
      await updateWaiterOrderStatus(orderId, 'SERVED');
      toast.success(`Order ${orderId} marked as served!`);
      await loadOrders();
    } catch (e) {
      toast.error(e?.response?.data || "Failed to mark order as served.");
    }
  };

  return (
    <div className="waiter-dashboard staff-dashboard">
      <div className="card">
        <h2 className="section-title">Waiter Panel</h2>
        <p className="muted">Serve ready orders to customers.</p>
      </div>

      <div className="card" style={{ marginTop: '20px' }}>
        <h3 className="section-title"><FaUtensils /> Orders Ready to Serve</h3>
        {loading ? <p className="muted text-center">Loading orders...</p> : (
          <div className="order-history-list">
            {orders.length === 0 ? <p className="muted text-center">No orders are ready to be served.</p> :
              orders.map(order => (
                <div key={order.id} className="order-long-card">
                  <div className="header">
                    <h3>Order ORD_{order.id}</h3>
                    <span className="badge success">READY</span>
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
                    {order.estimatedReadyTime && (
                      <div className="detail-item">
                        <span>Ready At</span>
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
                    <button className="btn success" onClick={() => markAsServed(order.id)}>
                      <FaCheckCircle /> Mark as Served
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}