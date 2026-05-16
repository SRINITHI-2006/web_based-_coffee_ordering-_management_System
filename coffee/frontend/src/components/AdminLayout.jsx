import { Link, useLocation, Routes, Route, Navigate } from 'react-router-dom';
import { FaTable, FaUserCog, FaUtensils, FaMoneyBillWave } from "react-icons/fa";
import AdminDashboard from '../pages/AdminDashboard';
import { useAuth } from '../context/AuthContext';

// This component provides the admin dashboard layout with a sidebar
export default function AdminLayout() {
const { user } = useAuth();
const location = useLocation();

return (
<div className="admin-layout" style={{ 
display: 'flex', 
minHeight: 'calc(100vh - 100px)', 
gap: '24px',
maxWidth: '1400px',
margin: '0 auto',
padding: '0 16px'
}}>
<div className="sidebar-container" style={{ width: '250px', flexShrink: 0 }}>
<aside className="sidebar" style={{
background: 'var(--card)',
border: '1px solid var(--border)',
borderRadius: '16px',
padding: '24px',
height: 'fit-content',
position: 'sticky',
top: '20px'
}}>
<nav className="sidebar-nav" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
<Link
to="/dashboard/admin/tokens"
className={`sidebar-link ${location.pathname.includes('/tokens') ? 'active' : ''}`}
style={{
display: 'flex',
alignItems: 'center',
gap: '12px',
padding: '14px 18px',
borderRadius: '12px',
color: location.pathname.includes('/tokens') ? 'white' : 'var(--muted)',
background: location.pathname.includes('/tokens') ? 'var(--brand)' : 'transparent',
textDecoration: 'none',
transition: 'all 0.2s ease',
fontWeight: location.pathname.includes('/tokens') ? '600' : '500',
fontSize: '0.95rem'
}}
onMouseEnter={(e) => {
if (!location.pathname.includes('/tokens')) {
e.target.style.background = 'var(--ui-bg)';
e.target.style.color = 'var(--text)';
}
}}
onMouseLeave={(e) => {
if (!location.pathname.includes('/tokens')) {
e.target.style.background = 'transparent';
e.target.style.color = 'var(--muted)';
}
}}
>
<FaUserCog size={18} />
<span>Staff Tokens</span>
</Link>
<Link
to="/dashboard/admin/tables"
className={`sidebar-link ${location.pathname.includes('/tables') ? 'active' : ''}`}
style={{
display: 'flex',
alignItems: 'center',
gap: '12px',
padding: '14px 18px',
borderRadius: '12px',
color: location.pathname.includes('/tables') ? 'white' : 'var(--muted)',
background: location.pathname.includes('/tables') ? 'var(--brand)' : 'transparent',
textDecoration: 'none',
transition: 'all 0.2s ease',
fontWeight: location.pathname.includes('/tables') ? '600' : '500',
fontSize: '0.95rem'
}}
onMouseEnter={(e) => {
if (!location.pathname.includes('/tables')) {
e.target.style.background = 'var(--ui-bg)';
e.target.style.color = 'var(--text)';
}
}}
onMouseLeave={(e) => {
if (!location.pathname.includes('/tables')) {
e.target.style.background = 'transparent';
e.target.style.color = 'var(--muted)';
}
}}
>
<FaTable size={18} />
<span>Tables</span>
</Link>
<Link
to="/dashboard/admin/menu"
className={`sidebar-link ${location.pathname.includes('/menu') ? 'active' : ''}`}
style={{
display: 'flex',
alignItems: 'center',
gap: '12px',
padding: '14px 18px',
borderRadius: '12px',
color: location.pathname.includes('/menu') ? 'white' : 'var(--muted)',
background: location.pathname.includes('/menu') ? 'var(--brand)' : 'transparent',
textDecoration: 'none',
transition: 'all 0.2s ease',
fontWeight: location.pathname.includes('/menu') ? '600' : '500',
fontSize: '0.95rem'
}}
onMouseEnter={(e) => {
if (!location.pathname.includes('/menu')) {
e.target.style.background = 'var(--ui-bg)';
e.target.style.color = 'var(--text)';
}
}}
onMouseLeave={(e) => {
if (!location.pathname.includes('/menu')) {
e.target.style.background = 'transparent';
e.target.style.color = 'var(--muted)';
}
}}
>
<FaUtensils size={18} />
<span>Menu</span>
</Link>
<Link
to="/dashboard/admin/refunds"
className={`sidebar-link ${location.pathname.includes('/refunds') ? 'active' : ''}`}
style={{
display: 'flex',
alignItems: 'center',
gap: '12px',
padding: '14px 18px',
borderRadius: '12px',
color: location.pathname.includes('/refunds') ? 'white' : 'var(--muted)',
background: location.pathname.includes('/refunds') ? 'var(--brand)' : 'transparent',
textDecoration: 'none',
transition: 'all 0.2s ease',
fontWeight: location.pathname.includes('/refunds') ? '600' : '500',
fontSize: '0.95rem'
}}
onMouseEnter={(e) => {
if (!location.pathname.includes('/refunds')) {
e.target.style.background = 'var(--ui-bg)';
e.target.style.color = 'var(--text)';
}
}}
onMouseLeave={(e) => {
if (!location.pathname.includes('/refunds')) {
e.target.style.background = 'transparent';
e.target.style.color = 'var(--muted)';
}
}}
>
<FaMoneyBillWave size={18} />
<span>Refunds</span>
</Link>
</nav>
</aside>
</div>

<main className="admin-content-container" style={{
flexGrow: 1,
minWidth: 0,
overflowY: 'auto',
maxHeight: 'calc(100vh - 120px)',
padding: '0 8px'
}}>
<Routes>
<Route path="tokens" element={<AdminDashboard tab="tokens" />} />
<Route path="tables" element={<AdminDashboard tab="tables" />} />
<Route path="menu" element={<AdminDashboard tab="menu" />} />
<Route path="refunds" element={<AdminDashboard tab="refunds" />} />
<Route path="*" element={<Navigate to="tokens" />} />
</Routes>
</main>
</div>
);
}