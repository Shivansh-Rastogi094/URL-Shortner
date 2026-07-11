import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [url, setUrl] = useState('');
  const [shortenedResult, setShortenedResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Use VITE_API_URL from .env, fallback to localhost
  const apiBaseUrl = import.meta.env.VITE_API_URL;

  // History list from localStorage
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('ziplink_history');
    return saved ? JSON.parse(saved) : [];
  });

  // Analytics view state
  const [selectedAnalytics, setSelectedAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('ziplink_history', JSON.stringify(history));
  }, [history]);

  const handleShorten = async (e) => {
    e.preventDefault();
    setError('');
    setShortenedResult(null);

    if (!url.trim()) {
      setError('Please enter a URL to shorten');
      return;
    }

    // Basic URL validation pattern
    try {
      new URL(url);
    } catch (_) {
      setError('Please enter a valid absolute URL (e.g. https://google.com)');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiBaseUrl}/api/shorten`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url: url.trim() }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || 'Failed to shorten URL');
      }

      const data = await response.json();
      const shortUrl = `${apiBaseUrl}/api/${data.shortcode}`;
      const resultObj = {
        shortcode: data.shortcode,
        mainUrl: url.trim(),
        shortUrl: shortUrl,
        createdAt: new Date().toLocaleDateString(),
      };

      setShortenedResult(resultObj);
      setHistory((prev) => [resultObj, ...prev.filter(item => item.shortcode !== resultObj.shortcode)].slice(0, 10));
      setUrl('');
    } catch (err) {
      setError(err.message || 'Could not connect to shortening server.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fetchAnalytics = async (shortcode) => {
    setLoadingAnalytics(true);
    setAnalyticsError('');
    setSelectedAnalytics(null);

    try {
      const response = await fetch(`${apiBaseUrl}/api/analytics/${shortcode}`);
      if (!response.ok) {
        throw new Error('Analytics not found or backend server error');
      }
      const data = await response.json();
      setSelectedAnalytics({
        shortcode,
        data,
      });
    } catch (err) {
      setAnalyticsError(err.message || 'Failed to load analytics');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Clear all local shortening history?')) {
      setHistory([]);
    }
  };

  return (
    <div className="app-container">
      {/* Floating Pill Navigation */}
      <nav className="nav-pill">
        <div className="brand">
          <div className="brand-icon"></div>
          ZipLink
        </div>
        <div className="nav-links">
          <a href="#" className="ghost-link">Updates</a>
          <a href="#" className="ghost-link">Pricing</a>
          <button className="cta-button">
            Sign up <span>→</span>
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="hero-section">
        <h1 className="hero-title">Make Your Links Shorter.</h1>
      </header>

      {/* Main Shortener Form */}
      <div className="content-card">
        <form onSubmit={handleShorten}>
          <div className="input-group">
            <input
              type="text"
              placeholder="Paste your long link here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="text-input"
              disabled={loading}
            />
          </div>
          {error && <div className="error-message" style={{marginBottom: '12px'}}>{error}</div>}
          <button type="submit" className="cta-button" style={{width: '100%', justifyContent: 'center', padding: '8px 16px'}} disabled={loading}>
            {loading ? 'Shortening...' : 'Shorten URL'}
          </button>
        </form>

        {/* Shorten Success Result */}
        {shortenedResult && (
          <div style={{ marginTop: '24px', paddingTop: '24px', borderTop: '1px solid var(--color-hairline)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <p style={{ fontSize: '12px', color: 'var(--color-graphite)' }}>Your short link:</p>
                <a href={shortenedResult.shortUrl} target="_blank" rel="noopener noreferrer" style={{ fontSize: '16px', color: 'var(--color-ink)', fontWeight: 600 }}>
                  {shortenedResult.shortUrl}
                </a>
              </div>
              <button onClick={() => handleCopy(shortenedResult.shortUrl)} className="cta-button">
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="divider"></div>

      {/* History & Analytics Container */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '48px', alignItems: 'center' }}>
        
        {/* History List */}
        {history.length > 0 && (
          <div className="content-card" style={{ width: '100%' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Recent Links</h2>
              <button onClick={handleClearHistory} style={{ background: 'none', border: 'none', color: 'var(--color-graphite)', cursor: 'pointer', fontSize: '12px' }}>
                Clear All
              </button>
            </div>
            
            <div className="history-list">
              {history.map((item) => (
                <div className="history-item" key={item.shortcode}>
                  <div className="history-links">
                    <span className="original-link" title={item.mainUrl}>{item.mainUrl}</span>
                    <a href={item.shortUrl} target="_blank" rel="noopener noreferrer" className="short-link">
                      {item.shortUrl}
                    </a>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button onClick={() => handleCopy(item.shortUrl)} className="icon-btn" title="Copy">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                      </svg>
                    </button>
                    <button onClick={() => fetchAnalytics(item.shortcode)} className="icon-btn" title="Analytics">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="20" x2="18" y2="10"></line>
                        <line x1="12" y1="20" x2="12" y2="4"></line>
                        <line x1="6" y1="20" x2="6" y2="14"></line>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Analytics Detailed Panel - Elevated */}
        {loadingAnalytics && (
          <div className="elevated-card" style={{ textAlign: 'center' }}>
            <p>Loading analytics...</p>
          </div>
        )}

        {analyticsError && (
          <div className="elevated-card">
            <p className="error-message">{analyticsError}</p>
          </div>
        )}

        {selectedAnalytics && (
          <div className="elevated-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <div>
                <h2 style={{ fontSize: '16px', fontWeight: 600 }}>Analytics Dashboard</h2>
                <p style={{ fontSize: '12px', color: 'var(--color-graphite)' }}>For shortcode: {selectedAnalytics.shortcode}</p>
              </div>
              <button onClick={() => setSelectedAnalytics(null)} className="icon-btn" style={{ border: 'none' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>

            <div className="analytics-grid">
              <div className="metric-block">
                <span className="metric-label">Total Clicks</span>
                <span className="metric-value">{selectedAnalytics.data.totalClicks}</span>
              </div>
              <div className="metric-block">
                <span className="metric-label">Active Days</span>
                <span className="metric-value">{Object.keys(selectedAnalytics.data.clicksByDate).length}</span>
              </div>
              <div className="metric-block">
                <span className="metric-label">Referrers</span>
                <span className="metric-value">{Object.keys(selectedAnalytics.data.clicksByReferrer).length}</span>
              </div>
            </div>
            
            {/* Minimal visual data rep */}
            <div style={{ marginTop: '32px' }}>
              <h3 style={{ fontSize: '14px', fontWeight: 500, marginBottom: '16px', borderBottom: '1px solid var(--color-hairline)', paddingBottom: '8px' }}>Referrer Breakdown</h3>
              {Object.keys(selectedAnalytics.data.clicksByReferrer).length === 0 ? (
                <p style={{ fontSize: '12px', color: 'var(--color-ash)' }}>No referrer data available.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {Object.entries(selectedAnalytics.data.clicksByReferrer).map(([key, val]) => (
                    <div key={key} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                      <span style={{ color: 'var(--color-ink)' }}>{key}</span>
                      <span style={{ color: 'var(--color-graphite)' }}>{val}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
}

export default App;
