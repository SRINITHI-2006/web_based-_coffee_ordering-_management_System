
import { Link } from "react-router-dom";
import coffeeImage from '../assets/stock-of-mix-a-cup-coffee-latte-more-motive-top-view-foodgraphy-generative-ai-photo-removebg-preview.png';
import adminImage from '../assets/adminImage.webp';
import customerImage from '../assets/customerImage.webp';
import chefImage from '../assets/chef-face-3d-rendering-icon-illustration-free-png.webp';
import waiterImage from '../assets/waiter-avatar-3d-icon-png-download-12341389.webp';


export default function WelcomePage() {
    return (
        <div className="welcome-container">
            {/* Hero Section */}
            <div className="hero">
                <div className="hero-content">
                    <h1 className="hero-title">Welcome to JavasBite Restaurant</h1>
                    <p className="hero-tagline">
                        <span className="">Where Exceptional Cuisine Meets Elegant Dining</span>
                        <br />
                        Embark on a culinary journey where every dish tells a story, every sip is an experience.
                        Indulge in an unforgettable experience in sophisticated dining excellence.
                    </p>
                </div>
                <div className="hero-image">
                    <img src={coffeeImage} alt="Cup of coffee" />
                </div>
            </div>
          
            <h2 className="section-title text-center" style={{marginBlock: 40}}>Explore Our Portals</h2>

            {/* Role-based Cards Section */}
            <div className="roles-grid">
                <div className="role-card">
                   <img src={adminImage} alt="Admin" className="role-image" />
                    <h3>Admin Dashboard</h3>
                    <p className="muted">Manage tables, menu, and generate access tokens for staff.</p>
                    <Link className="btn secondary full-width" to="/dashboard/admin">Open Admin Dashboard</Link>
                </div>
                <div className="role-card">
                    <img src={customerImage} alt="Customer" className="role-image" />
                    <h3>Customer Portal</h3>
                    <p className="muted">Book tables, manage reservations, and view your orders.</p>
                    <Link className="btn secondary full-width" to="/dashboard/customer">Open Customer Dashboard</Link>
                </div>
                <div className="role-card">
                    <img src={chefImage} alt="Chef" className="role-image" />
                    <h3>Chef Interface</h3>
                    <p className="muted">View and manage new orders and their preparation status.</p>
                    <Link className="btn secondary full-width" to="/dashboard/chef">Open Chef Dashboard</Link>
                </div>
                <div className="role-card">
                     <img src={waiterImage} alt="Waiter" className="role-image" />
                    <h3>Waiter Interface</h3>
                    <p className="muted">Manage table assignments and serve ready orders to customers.</p>
                    <Link className="btn secondary full-width" to="/dashboard/waiter">Open Waiter Dashboard</Link>
                </div>
            </div>
        </div>
    );
}
