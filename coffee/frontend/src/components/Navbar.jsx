
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaShoppingCart, FaUserCircle } from "react-icons/fa";
import { useState } from "react";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { cartItems } = useCart();
  const loc = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const NavLink = ({ to, children }) => (
    <Link className={`link ${loc.pathname === to ? "active" : ""}`} to={to}>
      {children}
    </Link>
  );

  const totalCartItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="navbar">
      <div className="navwrap">
        <div className="brand">
          <span style={{ fontSize: 22 }}>☕</span> JavasBite Coffee Hub
        </div>
        <nav className="navlinks">
          <NavLink to="/">Home</NavLink>
          <NavLink to="/menu">Menu</NavLink>

          {!user && (
            <>
              <NavLink to="/login">Login</NavLink>
              <NavLink to="/register">Register</NavLink>
            </>
          )}

          {user?.role === "CUSTOMER" && (
            <Link to="/cart" className="cart-link">
              <FaShoppingCart size={22} />
              {totalCartItems > 0 && <span className="cart-badge">{totalCartItems}</span>}
            </Link>
          )}

          {user && (
            <div className="relative">
              <button onClick={() => setDropdownOpen(!dropdownOpen)} className="btn secondary" style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <FaUserCircle size={18} /> {user.username}
              </button>
              {dropdownOpen && (
                <div className="dropdown-menu">
                  <Link to={`/dashboard/${user.role.toLowerCase()}`} className="dropdown-item">Dashboard</Link>
                  <Link to="/profile" className="dropdown-item">Profile</Link>
                  {user?.role === "CUSTOMER" && <Link to="/history/orders" className="dropdown-item">Order History</Link>}
                  <button onClick={logout} className="dropdown-item">Logout</button>
                </div>
              )}
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
