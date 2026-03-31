import { useEffect, useRef, useState } from 'react';
import { createChart } from 'lightweight-charts';
import { Activity, Clock, Zap, Target } from 'lucide-react';
import './index.css';

function App() {
  const chartContainerRef = useRef(null);
  const [timeframe, setTimeframe] = useState('M1');
  const [livePrice, setLivePrice] = useState(0);
  const [priceColor, setPriceColor] = useState('price-up');
  const chartInstance = useRef(null);
  const candleSeriesRef = useRef(null);

  // Simulated Signals
  const [signals, setSignals] = useState([
    { id: 1, type: 'BUY', time: '10:45:02', price: '2150.40', strategy: 'Bullish Engulfing' },
    { id: 2, type: 'SELL', time: '10:30:15', price: '2155.10', strategy: 'RSI Divergence' },
  ]);

  useEffect(() => {
    // Initialize Lightweight Chart
    const handleResize = () => {
      if (chartInstance.current && chartContainerRef.current) {
        chartInstance.current.applyOptions({
          width: chartContainerRef.current.clientWidth,
          height: chartContainerRef.current.clientHeight,
        });
      }
    };

    const chartOptions = {
      layout: {
        background: { type: 'solid', color: '#161925' },
        textColor: '#8892b0',
      },
      grid: {
        vertLines: { color: '#2a2e40' },
        horzLines: { color: '#2a2e40' },
      },
      crosshair: {
        mode: 1, // CrosshairMode.Normal
      },
      rightPriceScale: {
        borderColor: '#2a2e40',
      },
      timeScale: {
        borderColor: '#2a2e40',
        timeVisible: true,
        secondsVisible: false,
      },
    };

    chartInstance.current = createChart(chartContainerRef.current, chartOptions);
    candleSeriesRef.current = chartInstance.current.addCandlestickSeries({
      upColor: '#00ff88',
      downColor: '#ff3366',
      borderDownColor: '#ff3366',
      borderUpColor: '#00ff88',
      wickDownColor: '#ff3366',
      wickUpColor: '#00ff88',
    });

    // Mock initial data
    const initialData = [];
    let time = Math.floor(Date.now() / 1000) - 100 * 60; // 100 minutes ago
    let lastClose = 2150.0;
    
    for(let i=0; i<100; i++) {
      const open = lastClose + (Math.random() - 0.5) * 2;
      const close = open + (Math.random() - 0.5) * 4;
      const high = Math.max(open, close) + Math.random();
      const low = Math.min(open, close) - Math.random();
      
      initialData.push({
        time: time,
        open, high, low, close
      });
      time += 60;
      lastClose = close;
    }
    
    candleSeriesRef.current.setData(initialData);
    setLivePrice(lastClose);

    window.addEventListener('resize', handleResize);

    // Setup WebSocket connection to Backend
    const ws = new WebSocket('ws://localhost:8000/ws/market-data');
    
    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      const newPrice = data.price;
      
      setLivePrice((prev) => {
        if(newPrice > prev) setPriceColor('price-up');
        else if (newPrice < prev) setPriceColor('price-down');
        return newPrice;
      });

      // Just update current candle close for demo
      // In a real app we'd aggregate ticks to M1/M5/M15
      const currentBar = initialData[initialData.length - 1];
      const updatedBar = { ...currentBar, close: newPrice };
      if (newPrice > updatedBar.high) updatedBar.high = newPrice;
      if (newPrice < updatedBar.low) updatedBar.low = newPrice;
      
      candleSeriesRef.current.update(updatedBar);
    };

    return () => {
      window.removeEventListener('resize', handleResize);
      chartInstance.current.remove();
      ws.close();
    };
  }, []);

  return (
    <div className="app-container">
      <header className="header">
        <div className="logo">
          <Activity color="#ffd700" size={28} />
          <span>LabilTrade Scalper</span>
        </div>
        
        <div className="controls">
          {['M1', 'M5', 'M15'].map(tf => (
            <button 
              key={tf}
              className={`btn-timeframe ${timeframe === tf ? 'active' : ''}`}
              onClick={() => setTimeframe(tf)}
            >
              {tf}
            </button>
          ))}
        </div>
      </header>

      <main className="main-content">
        <section className="chart-section">
          <div className="chart-header">
            <div className="symbol-info">
              <span className="live-indicator"></span>
              <span className="symbol-name">XAUUSD</span>
            </div>
            <div className={`live-price ${priceColor}`}>
              {livePrice.toFixed(2)}
            </div>
          </div>
          <div ref={chartContainerRef} className="chart-container" />
        </section>

        <aside className="side-panel">
          <div className="card">
            <h3><Zap size={18} /> Live Signals Engine</h3>
            <div className="signals-list">
              {signals.map(s => (
                <div key={s.id} className={`signal-item ${s.type.toLowerCase()}`}>
                  <div>
                    <div className="signal-type">{s.type} @ {s.price}</div>
                    <div className="signal-time">{s.time} - {s.strategy}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          <div className="card">
            <h3><Target size={18} /> Market Stats</h3>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>24h Volatility</span>
                <span style={{ color: 'var(--text-main)' }}>1.2%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                <span>Order Flow</span>
                <span style={{ color: 'var(--positive)' }}>+145.2M</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Trend</span>
                <span style={{ color: 'var(--positive)' }}>Bullish</span>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}

export default App;
