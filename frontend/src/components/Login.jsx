import { useState } from 'react';
import { ShieldAlert, KeyRound, User } from 'lucide-react';

function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const formData = new URLSearchParams();
      formData.append('username', username);
      formData.append('password', password);

      const response = await fetch('http://127.0.0.1:8000/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formData,
      });

      if (!response.ok) throw new Error('Security clearance denied. Invalid credentials.');

      const data = await response.json();
      
      // --- THE RBAC GATEKEEPER PAYLOAD ---
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', data.role); // Capturing the operator's clearance level!
      localStorage.setItem('username', data.username);

      onLogin(data.role); // Boot the main dashboard with the operator's role
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
        {/* Decorative Grid Background */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
        
        <div className="relative z-10 flex flex-col items-center mb-8">
          <div className="h-16 w-16 bg-blue-900/20 border border-blue-500/30 rounded-full flex items-center justify-center mb-4 shadow-[0_0_20px_rgba(59,130,246,0.2)]">
            <ShieldAlert size={32} className="text-blue-500" />
          </div>
          <h1 className="text-2xl font-bold tracking-widest text-blue-500 font-mono uppercase">OrionShift</h1>
          <p className="text-xs text-gray-500 mt-2 tracking-widest uppercase font-semibold">Central Authentication Vault</p>
        </div>

        <form onSubmit={handleAuth} className="relative z-10 space-y-6">
          {error && (
            <div className="bg-red-950/50 border border-red-500/50 text-red-400 text-xs p-3 rounded-lg text-center font-mono uppercase tracking-wider">
              {error}
            </div>
          )}
          
          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider mb-2 font-semibold">Operator ID</label>
            <div className="relative">
              <User size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 pl-10 pr-4 text-sm text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="nihanth@smartcampus.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-gray-400 text-xs uppercase tracking-wider mb-2 font-semibold">Passcode</label>
            <div className="relative">
              <KeyRound size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-gray-950 border border-gray-800 rounded-lg py-3 pl-10 pr-4 text-sm text-gray-200 focus:outline-none focus:border-blue-500 transition-colors"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold text-sm uppercase tracking-widest py-3.5 rounded-lg transition-all shadow-lg shadow-blue-600/20 mt-4"
          >
            {loading ? 'Verifying...' : 'Establish Secure Connection'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;