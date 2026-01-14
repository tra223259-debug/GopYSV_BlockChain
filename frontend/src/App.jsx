/**
 * App Component
 * Main component của ứng dụng
 */

import { useState } from 'react';
import WalletConnect from './components/WalletConnect';
import FeedbackForm from './components/FeedbackForm';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('form'); // 'wallet', 'form', hoặc 'admin'

  return (
    <div className="App">
      {/* Navigation */}
      <nav className="app-nav">
        <div className="nav-container">
          <h1 className="app-title">🎓 Hệ thống Góp Ý Sinh Viên</h1>
          <div className="nav-buttons">
            <button
              className={`nav-btn ${currentView === 'wallet' ? 'active' : ''}`}
              onClick={() => setCurrentView('wallet')}
            >
              🦊 Kết nối ví
            </button>
            <button
              className={`nav-btn ${currentView === 'form' ? 'active' : ''}`}
              onClick={() => setCurrentView('form')}
            >
              📝 Gửi góp ý
            </button>
            <button
              className={`nav-btn ${currentView === 'admin' ? 'active' : ''}`}
              onClick={() => setCurrentView('admin')}
            >
              👔 Quản lý (Admin)
            </button>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="app-content">
        {currentView === 'wallet' && <WalletConnect />}
        {currentView === 'form' && <FeedbackForm />}
        {currentView === 'admin' && <AdminDashboard />}
      </main>
    </div>
  );
}

export default App;
