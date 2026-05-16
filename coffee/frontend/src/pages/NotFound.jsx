import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="card" style={{maxWidth: 640, margin:"0 auto"}}>
      <h2 className="section-title">Page Not Found</h2>
      <p className="muted">The page you are looking for does not exist.</p>
      <div className="actions" style={{marginTop:10}}>
        <Link className="btn" to="/">Go Home</Link>
      </div>
    </div>
  );
}