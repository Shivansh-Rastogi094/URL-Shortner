import { useState, useEffect } from 'react';
import './App.css'; // This now just imports Tailwind directives

function App() {
  const [url, setUrl] = useState('');
  const [shortenedResult, setShortenedResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  
  // Use VITE_API_URL from .env
  const apiBaseUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';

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

  const getMaxClicksValue = (statsMap) => {
    if (!statsMap || Object.keys(statsMap).length === 0) return 1;
    return Math.max(...Object.values(statsMap));
  };

  return (
    <>
      {/* TopNavBar */}
      <nav className="fixed top-4 left-1/2 -translate-x-1/2 w-fit rounded-full px-6 py-2 border border-outline-variant/30 backdrop-blur-md bg-surface-container-lowest/70 shadow-[0_4px_30px_rgba(0,0,0,0.1)] z-50">
        <div className="flex items-center gap-6">
          <div className="font-label-md text-on-surface flex items-center gap-1">
            <span>ZipLink</span>
          </div>
        </div>
      </nav>

      <main className="max-w-[1200px] mx-auto px-margin-mobile md:px-margin-desktop pt-[160px] pb-32">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center gap-8 mb-32">
          <h1 className="font-headline-xl text-primary max-w-[800px]">
              Make Your Links Shorter.
          </h1>
          
          <div className="w-full max-w-[600px] flex flex-col gap-4">
            <form onSubmit={handleShorten} className="relative w-full flex items-center shadow-[0_8px_30px_rgba(0,0,0,0.12)] rounded-lg">
              <input 
                className="w-full bg-surface-container border border-outline-variant rounded-lg px-4 py-3 font-body-lg text-on-surface placeholder:text-on-surface-variant focus:border-primary-container focus:ring-1 focus:ring-primary-container outline-none transition-all pr-[140px]" 
                placeholder="Paste your long link here..." 
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={loading}
              />
              <button 
                type="submit"
                disabled={loading}
                className="absolute right-[4px] bg-primary-container text-on-primary-fixed font-label-md px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-primary-fixed transition-colors disabled:opacity-70"
              >
                  {loading ? 'Shortening...' : 'Shorten URL'} 
                  {!loading && <span className="material-symbols-outlined text-[16px]">arrow_forward</span>}
              </button>
            </form>
            {error && <div className="text-error text-sm text-left">{error}</div>}
          </div>

          {/* Success State Card */}
          {shortenedResult && (
            <div className="w-full max-w-[600px] bg-surface-container-low border border-outline-variant/50 rounded-[16px] shadow-lg p-4 flex items-center justify-between mt-4">
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="w-8 h-8 rounded-full bg-surface-container-high flex shrink-0 items-center justify-center">
                  <span className="material-symbols-outlined text-[16px] text-primary-container">check</span>
                </div>
                <div className="flex flex-col items-start overflow-hidden w-full">
                  <span className="font-body-md text-on-surface-variant line-through text-sm truncate w-full text-left" title={shortenedResult.mainUrl}>{shortenedResult.mainUrl}</span>
                  <a href={shortenedResult.shortUrl} target="_blank" rel="noopener noreferrer" className="font-body-lg text-primary-container font-bold hover:underline">
                    {shortenedResult.shortUrl}
                  </a>
                </div>
              </div>
              <button 
                onClick={() => handleCopy(shortenedResult.shortUrl)}
                className="bg-surface-container border border-outline-variant/50 text-on-surface font-label-md px-3 py-1.5 rounded-lg hover:bg-surface-container-high transition-colors flex shrink-0 items-center gap-2"
              >
                <span className="material-symbols-outlined text-[14px]">
                  {copied ? 'check' : 'content_copy'}
                </span> 
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          )}

          {/* Global Stats Ticker (Static design placeholder as per HTML) */}
          <div className="flex items-center gap-6 mt-4 font-mono-sm text-primary-container uppercase tracking-widest bg-surface-container border border-outline-variant/30 rounded-full px-6 py-2 shadow-lg backdrop-blur-sm flex-wrap justify-center">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></div>
                  1,248,392 links shortened today
              </div>
            <div className="w-1 h-1 rounded-full bg-outline-variant hidden sm:block"></div>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[12px]">bolt</span>
                  89ms average latency
              </div>
          </div>
        </section>

        {/* Bento Grid Layout for Features */}
        {(history.length > 0 || selectedAnalytics) && (
          <section className="grid grid-cols-1 md:grid-cols-12 gap-6 mb-32">
            
            {/* Recent Links */}
            <div className={`col-span-1 ${selectedAnalytics || loadingAnalytics ? 'md:col-span-8' : 'md:col-span-12'} bg-surface-container-lowest border border-outline-variant/30 rounded-[16px] shadow-lg p-6`}>
              <div className="flex justify-between items-center mb-6">
                <h2 className="font-headline-md text-on-surface">Recent Links</h2>
                {history.length > 0 && (
                  <button onClick={() => setHistory([])} className="text-on-surface-variant text-sm hover:text-on-surface">Clear All</button>
                )}
              </div>
              <div className="flex flex-col gap-4">
                {history.map((item) => (
                  <div key={item.shortcode} className="flex items-center justify-between pb-4 border-b border-outline-variant/20 last:border-0 last:pb-0">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center shrink-0">
                        <span className="material-symbols-outlined text-[16px] text-primary-container">link</span>
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="font-body-md text-on-surface-variant text-sm truncate max-w-[200px] md:max-w-[300px]" title={item.mainUrl}>
                          {item.mainUrl}
                        </span>
                        <a href={item.shortUrl} target="_blank" rel="noopener noreferrer" className="font-body-md text-on-surface font-medium hover:text-primary-container">
                          {item.shortUrl}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <button 
                        onClick={() => handleCopy(item.shortUrl)}
                        className="text-on-surface-variant hover:text-on-surface transition-colors" title="Copy">
                        <span className="material-symbols-outlined text-[18px]">content_copy</span>
                      </button>
                      <button 
                        onClick={() => fetchAnalytics(item.shortcode)}
                        className="text-on-surface-variant hover:text-primary-container transition-colors" title="View Analytics">
                        <span className="material-symbols-outlined text-[18px]">bar_chart</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Analytics Preview */}
            {(selectedAnalytics || loadingAnalytics || analyticsError) && (
              <div className="col-span-1 md:col-span-4 flex flex-col gap-6">
                <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-[16px] shadow-lg p-6 h-full flex flex-col relative">
                  
                  <button onClick={() => { setSelectedAnalytics(null); setAnalyticsError(''); }} className="absolute top-4 right-4 text-on-surface-variant hover:text-on-surface">
                    <span className="material-symbols-outlined text-[18px]">close</span>
                  </button>

                  <div className="flex items-center justify-between mb-4 pr-6">
                    <h3 className="font-body-md text-on-surface-variant text-sm">Link Performance</h3>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => selectedAnalytics && fetchAnalytics(selectedAnalytics.shortcode)}
                        disabled={loadingAnalytics}
                        className={`text-on-surface-variant hover:text-primary-container transition-colors flex items-center justify-center ${loadingAnalytics ? 'animate-spin opacity-50' : ''}`}
                        title="Refresh Analytics"
                      >
                        <span className="material-symbols-outlined text-[16px]">refresh</span>
                      </button>
                      <span className="px-2 py-1 bg-primary-container/20 text-primary-container border border-primary-container/30 rounded text-[10px] font-bold tracking-wide uppercase">Active</span>
                    </div>
                  </div>

                  {loadingAnalytics && (
                    <div className="flex-grow flex items-center justify-center text-on-surface-variant">Loading...</div>
                  )}

                  {analyticsError && (
                    <div className="flex-grow flex items-center justify-center text-error text-sm">{analyticsError}</div>
                  )}

                  {selectedAnalytics && (
                    <>
                      <div className="flex-grow flex flex-col justify-center">
                        <div className="font-label-md text-on-surface-variant font-normal mb-1">Total Clicks</div>
                        <div className="font-headline-lg text-primary mb-4">{selectedAnalytics.data.totalClicks}</div>
                        
                        {Object.entries(selectedAnalytics.data.clicksByReferrer || {}).slice(0, 3).map(([key, val]) => {
                          const maxVal = getMaxClicksValue(selectedAnalytics.data.clicksByReferrer);
                          const percent = Math.round((val / maxVal) * 100);
                          return (
                            <div key={key} className="mb-3">
                              <div className="flex justify-between font-mono-sm text-on-surface-variant text-[11px] mb-1">
                                <span>{key}</span>
                                <span>{val}</span>
                              </div>
                              <div className="w-full h-1 bg-surface-container rounded-full overflow-hidden">
                                <div className="h-full bg-primary-container shadow-[0_0_10px_rgba(0,255,194,0.5)]" style={{ width: `${percent}%` }}></div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      
                      <div className="mt-4 pt-4 border-t border-outline-variant/20">
                        <div className="font-body-md text-on-surface font-medium truncate">{apiBaseUrl}/api/{selectedAnalytics.shortcode}</div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Technical Feature Grid */}
        <section className="mb-32">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-[16px] shadow-lg p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col gap-4 group">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-container group-hover:bg-primary-container/10 transition-colors">
                <span className="material-symbols-outlined text-[24px]">speed</span>
              </div>
              <h3 className="font-headline-md text-on-surface text-xl">Redis-Backed Velocity</h3>
              <p className="font-body-md text-on-surface-variant text-sm leading-relaxed">Lightning fast redirection in under 10ms. Distributed across edge nodes globally to ensure minimal latency for your users.</p>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-[16px] shadow-lg p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col gap-4 group">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-container group-hover:bg-primary-container/10 transition-colors">
                <span className="material-symbols-outlined text-[24px]">stream</span>
              </div>
              <h3 className="font-headline-md text-on-surface text-xl">Real-Time Pulse</h3>
              <p className="font-body-md text-on-surface-variant text-sm leading-relaxed">Instant click tracking powered by Spring Boot streams. Monitor your link performance and audience engagement as it happens.</p>
            </div>
            <div className="bg-surface-container-lowest border border-outline-variant/30 rounded-[16px] shadow-lg p-8 hover:-translate-y-1 transition-transform duration-300 flex flex-col gap-4 group">
              <div className="w-12 h-12 rounded-xl bg-surface-container flex items-center justify-center text-primary-container group-hover:bg-primary-container/10 transition-colors">
                <span className="material-symbols-outlined text-[24px]">dns</span>
              </div>
              <h3 className="font-headline-md text-on-surface text-xl">Enterprise Core</h3>
              <p className="font-body-md text-on-surface-variant text-sm leading-relaxed">Robust MySQL persistence with high-availability clustering. Designed to scale infinitely and ensure zero downtime data integrity.</p>
            </div>
          </div>
        </section>

        {/* Developer-First API Block */}
        <section className="mb-32 flex flex-col items-center">
          <div className="text-center mb-8">
            <h2 className="font-headline-lg text-primary tracking-tight mb-4">Developer-First Architecture</h2>
            <p className="font-body-lg text-on-surface-variant max-w-[600px]">Integrate link shortening directly into your workflows with our robust, low-latency REST API.</p>
          </div>
          <div className="w-full max-w-[800px] bg-surface-container-lowest border border-outline-variant/40 rounded-[16px] shadow-2xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 bg-surface-container/50 border-b border-outline-variant/20">
              <div className="w-3 h-3 rounded-full bg-[#ff5f56]"></div>
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]"></div>
              <div className="w-3 h-3 rounded-full bg-[#27c93f]"></div>
              <span className="ml-2 font-mono-sm text-on-surface-variant/70 tracking-widest uppercase">bash</span>
            </div>
            <div className="p-6 overflow-x-auto text-sm leading-relaxed">
              <pre className="font-mono-sm text-on-surface"><code><span className="text-primary-container">curl</span> <span className="text-secondary">-X</span> POST {apiBaseUrl}/api/shorten \
  <span className="text-secondary">-H</span> <span className="text-[#a7f3d0]">"Authorization: Bearer zplk_live_xxxxxxxx"</span> \
  <span className="text-secondary">-H</span> <span className="text-[#a7f3d0]">"Content-Type: application/json"</span> \
  <span className="text-secondary">-d</span> <span className="text-[#a7f3d0]">'{`{
    "url": "https://verylongurl.com/example/path/to/resource"
  }`}'</span></code></pre>
            </div>
          </div>
        </section>

      </main>

      {/* Footer */}
      <footer className="w-full border-t border-outline-variant/20 bg-transparent py-12">
        <div className="max-w-[1200px] mx-auto flex justify-between items-center px-margin-mobile md:px-margin-desktop">
          <div className="font-label-md text-on-surface-variant font-normal">
              © 2026 ZipLink. All rights reserved.
          </div>
          <div className="flex gap-6 font-label-md">
            <a className="text-on-surface-variant hover:text-primary-container underline opacity-80 hover:opacity-100 transition-all" href="https://github.com/Shivansh-Rastogi094/URL-Shortner">Source Code</a>
            <p>Made by Shivansh Rastogi</p>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
