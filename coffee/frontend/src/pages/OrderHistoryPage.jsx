
import { useEffect, useState } from "react";
import { getCustomerOrders, cancelOrder } from "../services/orderService";
import { toast } from "react-toastify";
import { FaTimesCircle } from "react-icons/fa";
import OrderProgress from "../components/OrderProgress";
import { useAuth } from "../context/AuthContext";
import { subscribeToUserNotifications } from "../services/websocketService";
import { markNotificationAsRead } from "../services/notificationService";

export default function OrderHistoryPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const data = await getCustomerOrders();
      setOrders(data);
    } catch (e) {
      toast.error("Failed to load order history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
     const unsubscribe = subscribeToUserNotifications(user.username, (notification) => {
      loadOrders();


      if (!notification.isRead) {
        markNotificationAsRead(notification.id).then(() => {
          console.log(`Notification ${notification.id} marked as read.`);
        }).catch(err => {
          console.error(`Failed to mark notification ${notification.id} as read:`, err);
        });
      }
    });

    return () => {
      unsubscribe();
    };
  }, [user]);

  const handleCancelOrder = async (orderId) => {
    if (window.confirm("Are you sure you want to cancel this order?")) {
      try {
        await cancelOrder(orderId);
        toast.success("Order cancelled successfully!");
        await loadOrders();
      } catch (e) {
        toast.error(e?.response?.data || "Failed to cancel order.");
      }
    }
  };

  return (
    <div className="order-history-page">
      <h1 className="section-title text-center">My Order History 📜</h1>
      {loading ? <p className="muted text-center">Loading orders...</p> : (
        <div className="order-history-list">
          {orders.length === 0 ? <p className="muted text-center">You have not placed any orders yet.</p> :
            orders.map(order => (
              <div key={order.id} className="order-long-card">
                <div className="header">
                  <h3>Order ORD_{order.id}</h3>
                  <span className={`badge ${order.orderStatus === 'CANCELLED' ? 'danger' : order.orderStatus === 'SERVED' ? 'success' : 'warning'}`}>
                    {order.orderStatus.replace('_', ' ')}
                  </span>
                </div>
                
                <OrderProgress orderStatus={order.orderStatus} />

                <div className="details">
                  <div className="detail-item">
                    <span>Date</span>
                    <strong>{new Date(order.orderDatetime).toLocaleString()}</strong>
                  </div>
                  <div className="detail-item">
                    <span>Total Amount</span>
                    <strong>₹{order.totalAmount.toFixed(2)}</strong>
                  </div>
                  <div className="detail-item">
                    <span>Order Type</span>
                    <strong>{order.orderType}</strong>
                  </div>
                  {order.tableNumber && (
                    <div className="detail-item">
                      <span>Table No.</span>
                      <strong>{order.tableNumber}</strong>
                    </div>
                  )}
                </div>
              
                <div className="actions">
                  {order.orderStatus === 'PENDING' && (
                    <button className="btn danger mt-2" onClick={() => handleCancelOrder(order.id)}>
                      <FaTimesCircle /> Cancel Order
                    </button>
                  )}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
