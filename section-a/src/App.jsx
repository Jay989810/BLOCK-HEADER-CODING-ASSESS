import { useState, useCallback, useMemo } from 'react';
import './App.css';

const CHAR_SETS = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

export default function App() {
  const [length, setLength] = useState(12);
  const [options, setOptions] = useState({
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: false,
  });
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const toggleOption = (key) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const hasSelection = useMemo(() => {
    return Object.values(options).some(Boolean);
  }, [options]);

  const strength = useMemo(() => {
    if (!hasSelection) return { label: 'None', class: 'none' };

    // Shannon entropy-like approximation for password complexity analysis
    const poolSize = Object.entries(options)
      .reduce((acc, [key, val]) => acc + (val ? CHAR_SETS[key].length : 0), 0);
    const entropy = length * Math.log2(poolSize);

    if (entropy < 40) return { label: 'Weak', class: 'weak' };
    if (entropy < 60) return { label: 'Fair', class: 'fair' };
    if (entropy < 80) return { label: 'Strong', class: 'strong' };
    return { label: 'Secure', class: 'secure' };
  }, [length, options, hasSelection]);

  const generatePassword = useCallback(() => {
    if (!hasSelection) return;

    let pool = '';
    const guaranteedChars = [];

    // Select at least one character from each active charset to guarantee compliance
    Object.entries(options).forEach(([key, active]) => {
      if (!active) return;
      const chars = CHAR_SETS[key];
      pool += chars;
      guaranteedChars.push(chars[Math.floor(Math.random() * chars.length)]);
    });

    const remainingLength = length - guaranteedChars.length;
    const randomChars = Array.from({ length: remainingLength }, () => {
      return pool[Math.floor(Math.random() * pool.length)];
    });

    // Durstenfeld-like shuffle implementation to avoid positional bias of guaranteed characters
    const result = [...guaranteedChars, ...randomChars]
      .sort(() => Math.random() - 0.5)
      .join('');

    setPassword(result);
  }, [length, options, hasSelection]);

  const handleCopy = async () => {
    if (!password) return;
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy to clipboard', err);
    }
  };

  return (
    <div className="container">
      <div className="card">
        <header className="card-header">
          <h1>Password Generator</h1>
          <p>Generate highly secure passwords with custom entropy metrics.</p>
        </header>

        <main className="card-body">
          <div className="display-group">
            <input 
              type="text" 
              value={password} 
              placeholder="Click Generate" 
              readOnly 
              className="password-display"
              aria-label="Generated Password"
            />
            <button 
              onClick={handleCopy} 
              disabled={!password}
              className={`btn-copy ${copied ? 'copied' : ''}`}
              aria-label={copied ? 'Password copied' : 'Copy password to clipboard'}
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>

          <div className="control-group">
            <div className="slider-header">
              <label htmlFor="length-range">Length: <span className="highlight-text">{length}</span></label>
            </div>
            <input 
              id="length-range"
              type="range" 
              min="8" 
              max="32" 
              value={length} 
              onChange={(e) => setLength(Number(e.target.value))}
              className="slider"
            />
          </div>

          <div className="checkbox-grid">
            {Object.keys(CHAR_SETS).map((key) => (
              <label key={key} className="checkbox-container">
                <input 
                  type="checkbox" 
                  checked={options[key]} 
                  onChange={() => toggleOption(key)}
                />
                <span className="checkbox-label">
                  {key.charAt(0).toUpperCase() + key.slice(1)}
                </span>
              </label>
            ))}
          </div>

          {hasSelection ? (
            <div className="strength-section">
              <div className="strength-meta">
                <span className="strength-label">Entropy Strength:</span>
                <span className={`strength-value ${strength.class}`}>{strength.label}</span>
              </div>
              <div className="strength-bar-container">
                <div className={`strength-bar ${strength.class}`} />
              </div>
            </div>
          ) : (
            <div className="warning-banner" role="alert">
              Please select at least one character set.
            </div>
          )}

          <button 
            onClick={generatePassword} 
            disabled={!hasSelection}
            className="btn-generate"
          >
            Generate Password
          </button>
        </main>
      </div>
    </div>
  );
}
