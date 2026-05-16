import { useEffect, useState } from "react";
import { FaClipboardList, FaFire, FaBell, FaCheckCircle } from "react-icons/fa";

const statusSteps = [
  "PENDING",
  "IN_PREPARATION",
  "READY",
  "SERVED"
];

export default function OrderProgress({ orderStatus }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const currentStepIndex = statusSteps.findIndex(step => step === orderStatus);
    const newProgress = ((currentStepIndex + 1) / statusSteps.length) * 100;
    setProgress(newProgress);
  }, [orderStatus]);

  return (
    <div className="order-progress-wrapper">
      <div className="order-progress-container">
        <div 
          className="order-progress-bar" 
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <div className="order-progress-labels" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
        <div className="order-progress-step" style={{ flex: 1, textAlign: 'center' }}>
          <div className="icon-container" style={{ color: progress >= 25 ? 'var(--success)' : 'var(--muted)' }}><FaClipboardList /></div>
          <span className="step-label">Order Placed</span>
        </div>
        <div className="order-progress-step" style={{ flex: 1, textAlign: 'center' }}>
          <div className="icon-container" style={{ color: progress >= 50 ? 'var(--success)' : 'var(--muted)' }}><FaFire /></div>
          <span className="step-label">Preparing</span>
        </div>
        <div className="order-progress-step" style={{ flex: 1, textAlign: 'center' }}>
          <div className="icon-container" style={{ color: progress >= 75 ? 'var(--success)' : 'var(--muted)' }}><FaBell /></div>
          <span className="step-label">Waiter Notified</span>
        </div>
        <div className="order-progress-step" style={{ flex: 1, textAlign: 'center' }}>
          <div className="icon-container" style={{ color: progress === 100 ? 'var(--success)' : 'var(--muted)' }}><FaCheckCircle /></div>
          <span className="step-label">Served</span>
        </div>
      </div>
      <p className={`order-progress-text ${progress > 0 ? 'visible' : ''}`} style={{ textAlign: 'right', marginTop: '10px', fontSize: '0.9rem', color: 'var(--success)', fontWeight: '600' }}>
        {Math.round(progress)}% Complete
      </p>
    </div>
  );
}