import { useState, useEffect, useMemo } from 'react';
import './App.css';

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function useCountdown(targetDate) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!targetDate) return;

    const calculateTimeLeft = () => {
      // Calculate remaining milliseconds between target midnight and current time
      const targetTime = new Date(`${targetDate}T00:00:00`).getTime();
      const difference = targetTime - Date.now();
      return Math.max(0, difference);
    };

    setTimeLeft(calculateTimeLeft());

    const timer = setInterval(() => {
      const remaining = calculateTimeLeft();
      setTimeLeft(remaining);
      
      if (remaining === 0) {
        clearInterval(timer);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDate]);

  const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeLeft / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((timeLeft / 1000 / 60) % 60);
  const seconds = Math.floor((timeLeft / 1000) % 60);
  const isLaunched = timeLeft === 0;

  return { days, hours, minutes, seconds, isLaunched, timeLeft };
}

export default function App() {
  const [targetDate, setTargetDate] = useState(() => {
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 10);
    return futureDate.toISOString().split('T')[0];
  });

  const { days, hours, minutes, seconds, isLaunched, timeLeft } = useCountdown(targetDate);
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Calculates the elapsed percentage of a dynamic 30-day window leading to launch
  const progressPercent = useMemo(() => {
    if (isLaunched) return 100;
    if (timeLeft >= THIRTY_DAYS_MS) return 0;
    
    const elapsed = THIRTY_DAYS_MS - timeLeft;
    return (elapsed / THIRTY_DAYS_MS) * 100;
  }, [timeLeft, isLaunched]);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email) return;

    console.log(`Newsletter subscription registered: ${email}`);
    setEmail('');
    setIsSubscribed(true);
    setTimeout(() => setIsSubscribed(false), 3000);
  };

  return (
    <div className="container">
      <div className="card">
        <header className="card-header">
          <span className="badge">Next-Gen Platform</span>
          <h1>System Launch Countdown</h1>
        </header>

        <main className="card-body">
          {!isLaunched ? (
            <div className="countdown-grid">
              <div className="time-block">
                <span className="time-number">{String(days).padStart(2, '0')}</span>
                <span className="time-label">Days</span>
              </div>
              <div className="time-block">
                <span className="time-number">{String(hours).padStart(2, '0')}</span>
                <span className="time-label">Hours</span>
              </div>
              <div className="time-block">
                <span className="time-number">{String(minutes).padStart(2, '0')}</span>
                <span className="time-label">Mins</span>
              </div>
              <div className="time-block">
                <span className="time-number">{String(seconds).padStart(2, '0')}</span>
                <span className="time-label">Secs</span>
              </div>
            </div>
          ) : (
            <div className="launched-banner animate-pulse">
              🚀 LAUNCHED!
            </div>
          )}

          <div className="progress-section">
            <div className="progress-meta">
              <span>Launch Readiness</span>
              <span>{Math.round(progressPercent)}%</span>
            </div>
            <div className="progress-bar-track">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${progressPercent}%` }} 
              />
            </div>
            <p className="progress-note">Based on a 30-day readiness preparation window.</p>
          </div>

          <div className="controls">
            <label htmlFor="target-date">Select Launch Date</label>
            <input
              id="target-date"
              type="date"
              value={targetDate}
              onChange={(e) => setTargetDate(e.target.value)}
              className="date-picker"
            />
          </div>
        </main>

        <footer className="card-footer">
          <h3>Get notified on launch</h3>
          <form onSubmit={handleSubscribe} className="subscribe-form">
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="subscribe-input"
              aria-label="Email address for subscription notifications"
            />
            <button type="submit" className="btn-subscribe">
              Notify Me
            </button>
          </form>
          {isSubscribed && (
            <p className="subscribe-success" role="status">
              Subscribed successfully!
            </p>
          )}
        </footer>
      </div>
    </div>
  );
}
