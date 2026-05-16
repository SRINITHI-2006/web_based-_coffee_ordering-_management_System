import { useCart } from "../context/CartContext";
import { FaTrash, FaPlus, FaMinus } from "react-icons/fa";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";

export default function CartPage() {
  const { cartItems, updateQuantity, removeFromCart } = useCart();
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleProceedToCheckout = () => {
    if (cartItems.length === 0) {
      toast.error("Your cart is empty. Add some items first!");
    }
  };

  return (
    <div className="cart-page">
      <h1 className="section-title text-center">Your Shopping Cart 🛒</h1>
      {cartItems.length === 0 ? (
        <p className="muted text-center">Your cart is empty. <Link to="/menu">Browse our menu</Link> to start an order!</p>
      ) : (
        <div className="cart-grid">
          <div className="cart-items">
            {cartItems.map(item => (
              <div key={item.id} className="cart-item">
                <img src={item.imageUrl} alt={item.itemName} className="cart-item-img" />
                <div className="cart-item-details">
                  <h3>{item.itemName}</h3>
                  <p className="muted">Category: {item.category.categoryName}</p>
                  <p>Price: ₹{item.price}</p>
                </div>
                <div className="cart-item-controls">
                  <button onClick={() => updateQuantity(item.id, item.quantity - 1)}><FaMinus /></button>
                  <span>{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, item.quantity + 1)}><FaPlus /></button>
                </div>
                <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                  <FaTrash />
                </button>
              </div>
            ))}
          </div>
          <div className="order-summary card">
            <h3>Order Summary</h3>
            <p>Subtotal: ₹{subtotal.toFixed(2)}</p>
            <p>Tax: ₹{(subtotal * 0.1).toFixed(2)}</p>
            <hr />
            <h4>Total: ₹{(subtotal * 1.1).toFixed(2)}</h4>
            <Link to="/checkout" className="btn full-width" onClick={handleProceedToCheckout}>
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}