
import { Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import WelcomePage from "./pages/WelcomePage";
import CustomerDashboard from "./pages/CustomerDashboard";
import ChefDashboard from "./pages/ChefDashboard";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import UserProfile from "./components/AuthForms/UserProfile";
import WaiterDashboard from "./pages/WaiterDashboard";
import MenuPage from "./pages/MenuPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderHistoryPage from "./pages/OrderHistoryPage";
import PaymentHistoryPage from "./pages/PaymentHistoryPage";
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// New component for the admin layout with sidebar
import AdminLayout from './components/AdminLayout';

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div style={{textAlign: "center", padding: "20px"}}>Loading...</div>;
  }

  if (!user?.token) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    switch (user.role) {
      case "CUSTOMER": return <Navigate to="/dashboard/customer" replace />;
      case "ADMIN": return <Navigate to="/dashboard/admin/tokens" replace />;
      case "CHEF": return <Navigate to="/dashboard/chef" replace />;
      case "WAITER": return <Navigate to="/dashboard/waiter" replace />;
      default: return <Navigate to="/" replace />;
    }
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <div className="app-shell">
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/cart" element={<CartPage />} />

            <Route path="/checkout" element={
              <ProtectedRoute roles={["CUSTOMER"]}>
                <CheckoutPage />
              </ProtectedRoute>
            } />
            <Route path="/history/orders" element={
              <ProtectedRoute roles={["CUSTOMER"]}>
                <OrderHistoryPage />
              </ProtectedRoute>
            } />
            <Route path="/history/payments" element={
              <ProtectedRoute roles={["CUSTOMER"]}>
                <PaymentHistoryPage />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute roles={["CUSTOMER", "CHEF", "WAITER"]}>
                <UserProfile />
              </ProtectedRoute>
            } />
            
            {/* Admin Layout with nested routes */}
            <Route path="/dashboard/admin/*" element={
              <ProtectedRoute roles={["ADMIN"]}>
                <AdminLayout />
              </ProtectedRoute>
            } />
            
            <Route path="/dashboard/customer" element={
              <ProtectedRoute roles={["CUSTOMER"]}>
                <CustomerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/chef" element={
              <ProtectedRoute roles={["CHEF"]}>
                <ChefDashboard />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/waiter" element={
              <ProtectedRoute roles={["WAITER"]}>
                <WaiterDashboard />
              </ProtectedRoute>
            } />
            
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} newestOnTop={false} closeOnClick rtl={false} pauseOnFocusLoss draggable pauseOnHover />
      </div>
    </AuthProvider>
  );
}
