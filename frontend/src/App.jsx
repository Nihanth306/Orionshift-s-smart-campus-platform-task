import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import StudentRoster from './components/StudentRoster';
import AIMainboard from './components/AIMainboard';
import AttendanceTracker from './components/AttendanceTracker';
import LeaveManagement from './components/LeaveManagement';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import FacultyRoster from './components/FacultyRoster';
import EventManagement from './components/EventManagement';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [role, setRole] = useState(localStorage.getItem('role') || ''); // --- RBAC STATE ---
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    try {
      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData,
      });

      if (!response.ok) throw new Error('Access Denied. Invalid credentials.');

      const data = await response.json();
      
      // --- RBAC GATEKEEPER ---
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', data.role); 
      localStorage.setItem('username', data.username);
      
      setToken(data.access_token);
      setRole(data.role);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('username');
    setToken('');
    setRole('');
  };

  // --- ROUTING ARCHITECTURE ---
  return (
    <BrowserRouter>
      {!token ? (
        // VIEW 1: ACCESS PORTAL (LOGIN)
        <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
          <div className="bg-gray-900 p-8 rounded-xl shadow-2xl w-full max-w-md border border-gray-800">
            <h2 className="text-3xl font-bold text-blue-500 mb-6 text-center tracking-wider font-mono">ORIONSHIFT</h2>
            {error && (
              <div className="bg-red-950/60 border border-red-500 text-red-200 px-4 py-2 rounded-lg mb-6 text-sm text-center">
                {error}
              </div>
            )}
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Operator ID</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg p-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  placeholder="nihanth@smartcampus.com"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Passcode</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-950 border border-gray-700 text-white rounded-lg p-3 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors"
                  placeholder="••••••••"
                  required
                />
              </div>
              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg transition-all transform hover:scale-[1.01] uppercase tracking-widest mt-4 shadow-lg shadow-blue-500/20">
                Authorize Access
              </button>
            </form>
          </div>
        </div>
      ) : (
        // VIEW 2: AUTHENTICATED COMMAND DASHBOARD
        <Routes>
          {/* Passing the userRole down into the layout! */}
          <Route element={<DashboardLayout onLogout={handleLogout} userRole={role} />}>
            <Route path="/" element={<AIMainboard />} />
            <Route path="/students" element={<StudentRoster />} />
            <Route path="/faculty" element={<FacultyRoster />} />
            <Route path="/attendance" element={<AttendanceTracker />} />
            <Route path="/leave" element={<LeaveManagement />} />
            <Route path="/analytics" element={<AnalyticsDashboard />} />
            <Route path="/events" element={<EventManagement />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      )}
    </BrowserRouter>
  );
}

export default App;