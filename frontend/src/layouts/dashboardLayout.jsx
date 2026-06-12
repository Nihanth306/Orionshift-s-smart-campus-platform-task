import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, UserCog, CalendarCheck, FileOutput, ShieldAlert, LogOut, Terminal, CalendarDays } from 'lucide-react';


function DashboardLayout({ onLogout, userRole }) {
  const navigate = useNavigate();

  const handleDisconnect = () => {
    onLogout();
    navigate('/');
  };

  const allNavItems = [
    { name: 'AI Mainboard', path: '/', icon: <Terminal size={18} />, allowed: ['System Architect', 'Faculty', 'Student'] },
    { name: 'Student Roster', path: '/students', icon: <Users size={18} />, allowed: ['System Architect', 'Faculty'] },
    { name: 'Faculty Roster', path: '/faculty', icon: <UserCog size={18} />, allowed: ['System Architect'] },
    { name: 'Attendance', path: '/attendance', icon: <CalendarCheck size={18} />, allowed: ['System Architect', 'Faculty'] },
    { name: 'Leave Mgmt', path: '/leave', icon: <FileOutput size={18} />, allowed: ['System Architect', 'Faculty', 'Student'] },
    { name: 'Analytics', path: '/analytics', icon: <LayoutDashboard size={18} />, allowed: ['System Architect'] },
    { name: 'Events', path: '/events', icon: <CalendarDays size={18} />, allowed: ['System Architect', 'Faculty', 'Student'] },
  ];

  // This removes any items the user isn't allowed to see based on their role
  const navItems = allNavItems.filter(item => item.allowed.includes(userRole || 'System Architect'));
  // Extracting current operator details from the vault
  const currentRole = userRole || localStorage.getItem('role') || 'System Architect';
  const rawUsername = localStorage.getItem('username') || 'Unknown';
  
  // Maintain your specific callsign if it's your master account, otherwise use their email prefix
  const displayName = rawUsername === 'nihanth@smartcampus.com' ? 'Nihanth' : rawUsername.split('@')[0];


  return (
    <div className="flex h-screen bg-gray-950 text-gray-100 overflow-hidden">
      
      {/* 1. Tactical Sidebar */}
      <aside className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col justify-between hidden md:flex z-10 shadow-2xl">
        <div>
          {/* Logo Area */}
          <div className="h-16 flex items-center px-6 border-b border-gray-800 bg-gray-950/50">
            <ShieldAlert size={24} className="text-blue-500 mr-3" />
            <h2 className="text-lg font-bold tracking-widest text-blue-500 font-mono">ORIONSHIFT</h2>
          </div>
          
          {/* Navigation Links */}
         {/* Replace the navItems.map(...) block with this */}
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <NavLink key={item.name} to={item.path} className={({ isActive }) => 
              `flex items-center px-4 py-3 rounded-lg text-sm transition-all duration-200 uppercase tracking-wider font-medium ${isActive ? 'bg-blue-600/10 text-blue-400 border border-blue-500/30' : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200 border border-transparent'}`}>
              <span className="mr-3">{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
          
        </nav>
        </div>

        {/* Operator Profile Area */}
        <div className="p-4 border-t border-gray-800 bg-gray-900">
          <div className="flex items-center px-4 py-3 bg-gray-950 rounded-lg border border-gray-800 mb-2">
            <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse mr-3"></div>
            <div className="flex flex-col">
            <span className="text-sm font-bold text-gray-200 capitalize">{displayName}</span>
            <span className="text-xs text-gray-500 uppercase tracking-wider">{currentRole}</span>
          </div>
          </div>
        </div>
      </aside>

      {/* 2. Main Operating Area */}
      <div className="flex-1 flex flex-col h-screen relative">
        
        {/* Global Header */}
        <header className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 z-10 shadow-md">
          <div className="flex items-center space-x-3">
             {/* Mobile Menu Toggle could go here later */}
             <div className="h-3 w-3 rounded-full bg-blue-500/20 flex items-center justify-center">
                <div className="h-1.5 w-1.5 rounded-full bg-blue-500"></div>
             </div>
             <span className="text-xs text-gray-400 font-mono uppercase tracking-widest">Secure Connection Established // Port 8000</span>
          </div>
          <button 
            onClick={handleDisconnect}
            className="flex items-center bg-gray-800 hover:bg-red-900/30 text-gray-400 hover:text-red-400 px-4 py-2 rounded-lg border border-gray-700 hover:border-red-500/30 text-xs uppercase tracking-wider transition-all"
          >
            <LogOut size={14} className="mr-2" />
            Disconnect
          </button>
        </header>

        {/* Dynamic Content Outlet */}
        <main className="flex-1 overflow-y-auto bg-gray-950 custom-scrollbar relative">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;