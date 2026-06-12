import { useState, useEffect } from 'react';
import { 
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell 
} from 'recharts';
import { Users, UserCog, CalendarCheck, Activity } from 'lucide-react';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 border border-gray-700 p-3 rounded-lg shadow-xl text-xs font-mono">
        <p className="text-gray-300 mb-1">{label}</p>
        {payload.map((entry, index) => (
          <p key={index} style={{ color: entry.color }}>
            {entry.name.toUpperCase()}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

function AnalyticsDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Telemetry States
  const [kpiData, setKpiData] = useState(null);
  const [attendanceTrends, setAttendanceTrends] = useState([]);
  const [departmentStats, setDepartmentStats] = useState([]);

  const token = localStorage.getItem('token') || '';

  const fetchTelemetry = async () => {
    setLoading(true);
    try {
      // In a production environment, this queries a complex SQL aggregation endpoint
      const response = await fetch('http://127.0.0.1:8000/analytics/summary', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) throw new Error('Failed to retrieve core telemetry.');
      const data = await response.json();
      
      setKpiData(data.kpi);
      setAttendanceTrends(data.attendance);
      setDepartmentStats(data.departments);
    } catch (err) {
      console.warn("Backend aggregation offline. Simulating local telemetry overlay.");
      // Fallback matrix for frontend offline development
      setKpiData({ totalStudents: 1240, activeFaculty: 85, pendingLeaves: 4, systemHealth: 99.8 });
      setAttendanceTrends([
        { day: 'Mon', present: 1150, absent: 90 },
        { day: 'Tue', present: 1180, absent: 60 },
        { day: 'Wed', present: 1175, absent: 65 },
        { day: 'Thu', present: 1190, absent: 50 },
        { day: 'Fri', present: 1120, absent: 120 },
      ]);
      setDepartmentStats([
        { name: 'Computer Science', value: 450, color: '#3b82f6' }, // Blue
        { name: 'Data Science', value: 320, color: '#8b5cf6' },     // Purple
        { name: 'Cybersecurity', value: 280, color: '#10b981' },    // Green
        { name: 'Networking', value: 190, color: '#f59e0b' },       // Yellow
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTelemetry();
  }, []);


  if (loading || !kpiData) {
    return (
      <div className="p-6 h-full flex flex-col items-center justify-center text-blue-500 font-mono text-sm">
        <Activity size={32} className="animate-pulse mb-4" />
        <p className="tracking-widest uppercase">Aggregating Global Telemetry...</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-950 text-gray-100 min-h-screen">
      {/* Module Title */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-blue-500 font-mono">ANALYTICS CORE</h1>
          <p className="text-xs text-gray-400 mt-1">Global campus telemetry and operational metrics</p>
        </div>
        <button 
          onClick={fetchTelemetry}
          className="bg-gray-800 hover:bg-gray-700 text-blue-400 border border-blue-900/50 hover:border-blue-500/50 font-medium text-xs uppercase tracking-widest px-4 py-2 rounded-lg transition-all shadow-lg"
        >
          Refresh Feed
        </button>
      </div>

      {/* KPI Top Row Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">Total Personnel</p>
            <h2 className="text-2xl font-bold text-gray-100 font-mono">{kpiData.totalStudents}</h2>
          </div>
          <div className="bg-blue-900/30 p-3 rounded-lg border border-blue-800/50"><Users className="text-blue-500" size={24} /></div>
        </div>
        
        <div className="bg-gray-900 border border-gray-800 p-5 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">Active Faculty</p>
            <h2 className="text-2xl font-bold text-gray-100 font-mono">{kpiData.activeFaculty}</h2>
          </div>
          <div className="bg-purple-900/30 p-3 rounded-lg border border-purple-800/50"><UserCog className="text-purple-500" size={24} /></div>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-5 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">Pending Leaves</p>
            <h2 className="text-2xl font-bold text-yellow-500 font-mono">{kpiData.pendingLeaves}</h2>
          </div>
          <div className="bg-yellow-900/30 p-3 rounded-lg border border-yellow-800/50"><CalendarCheck className="text-yellow-500" size={24} /></div>
        </div>

        <div className="bg-gray-900 border border-gray-800 p-5 rounded-xl shadow-lg flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold mb-1">System Health</p>
            <h2 className="text-2xl font-bold text-green-400 font-mono">{kpiData.systemHealth}%</h2>
          </div>
          <div className="bg-green-900/30 p-3 rounded-lg border border-green-800/50"><Activity className="text-green-500" size={24} /></div>
        </div>
      </div>

      {/* Charting Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Weekly Attendance Trends (Line Chart) */}
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-lg">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest mb-6 font-mono border-b border-gray-800 pb-2">Weekly Attendance Telemetry</h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attendanceTrends} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" vertical={false} />
                <XAxis dataKey="day" stroke="#6b7280" tick={{fill: '#6b7280', fontSize: 12}} tickLine={false} axisLine={false} />
                <YAxis stroke="#6b7280" tick={{fill: '#6b7280', fontSize: 12}} tickLine={false} axisLine={false} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="present" name="Present" stroke="#10b981" strokeWidth={3} dot={{ r: 4, fill: '#10b981', strokeWidth: 0 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="absent" name="Absent" stroke="#ef4444" strokeWidth={2} dot={{ r: 3, fill: '#ef4444', strokeWidth: 0 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Department Distribution (Pie/Donut Chart) */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-lg flex flex-col">
          <h3 className="text-sm font-bold text-gray-300 uppercase tracking-widest mb-2 font-mono border-b border-gray-800 pb-2">Sector Distribution</h3>
          <div className="flex-1 min-h-[250px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={departmentStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {departmentStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            {/* Center Label Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="text-gray-500 text-[10px] uppercase tracking-widest font-mono font-bold">Cohorts</span>
            </div>
          </div>
          {/* Custom Legend */}
          <div className="mt-2 grid grid-cols-2 gap-2">
            {departmentStats.map((dept, index) => (
              <div key={index} className="flex items-center text-[10px] text-gray-400">
                <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: dept.color }}></div>
                <span className="truncate">{dept.name}</span>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}

export default AnalyticsDashboard;