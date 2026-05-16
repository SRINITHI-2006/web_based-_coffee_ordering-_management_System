export default function Footer() {
  return (
    <footer className="footer">
      <div className="container" style={{paddingBottom: 0}}>
        <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
          <div>© {new Date().getFullYear()} JavasBite Coffee Hub</div>
          <div className="muted">Made with ☕ + React</div>
        </div>
      </div>
    </footer>
  );
}