/**
 * App Component
 * Main component của ứng dụng với React Router
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import CommunityFeed from './components/CommunityFeed';
import FeedbackForm from './components/FeedbackForm';
import AdminDashboard from './components/AdminDashboard';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        {/* Navigation Bar */}
        <Navbar />

        {/* Routes */}
        <main className="app-content">
          <Routes>
            <Route path="/" element={<CommunityFeed />} />
            <Route path="/create" element={<FeedbackForm />} />
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
