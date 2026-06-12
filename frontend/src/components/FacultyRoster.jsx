import { useState, useEffect } from 'react';

function FacultyRoster() {
  const [faculty, setFaculty] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');

  // New Faculty Form States
  const [showAddModal, setShowAddModal] = useState(false);
  const [newFaculty, setNewFaculty] = useState({
    emp_id: '',
    name: '',
    email: '',
    department: 'Computer Science',
    role: 'Associate Professor',
    status: 'Active'
  });

  const token = localStorage.getItem('token') || '';

  const fetchRoster = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://127.0.0.1:8000/faculty', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to retrieve faculty data array.');
      const data = await response.json();
      setFaculty(data);
    } catch (err) {
      setError(err.message);
      // Fallback cache
      setFaculty([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoster();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewFaculty(prev => ({ ...prev, [name]: value }));
  };

  const handleAddFaculty = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('http://127.0.0.1:8000/faculty', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newFaculty)
      });

      if (!response.ok) throw new Error('Data validation failed at backend core.');
      
      setShowAddModal(false);
      setNewFaculty({ emp_id: '', name: '', email: '', department: 'Computer Science', role: 'Associate Professor', status: 'Active' });
      fetchRoster(); // Refresh telemetry
    } catch (err) {
      console.error(err);
      alert("Failed to commit profile. Check server connection.");
    }
  };

  const filteredFaculty = faculty.filter(member => {
    const matchesSearch = member.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          member.emp_id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'All' || member.department === selectedDept;
    return matchesSearch && matchesDept;
  });

  return (
    <div className="p-6 bg-gray-950 text-gray-100 min-h-screen">
      {/* Module Title */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-blue-500 font-mono">FACULTY ROSTER</h1>
          <p className="text-xs text-gray-400 mt-1">Querying active personnel and department heads</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-purple-600 hover:bg-purple-500 text-white font-medium text-xs uppercase tracking-widest px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-purple-500/10 border border-purple-400/20"
        >
          Add Personnel
        </button>
      </div>

      {/* Control Panel / Filters */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-gray-900 p-4 rounded-xl border border-gray-800">
        <div>
          <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold">Search Identifier</label>
          <input 
            type="text"
            placeholder="Search Name or Employee ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold">Department Core</label>
          <select 
            value={selectedDept} 
            onChange={(e) => setSelectedDept(e.target.value)}
            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Departments</option>
            <option value="Computer Science">Computer Science</option>
            <option value="Cybersecurity">Cybersecurity</option>
            <option value="Data Science">Data Science</option>
          </select>
        </div>
      </div>

      {/* Roster Mainframe Matrix */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-950 text-gray-400 text-xs uppercase tracking-wider border-b border-gray-800">
              <th className="p-4 font-semibold">Employee ID</th>
              <th className="p-4 font-semibold">Full Name</th>
              <th className="p-4 font-semibold">Communications</th>
              <th className="p-4 font-semibold">Department</th>
              <th className="p-4 font-semibold">Designation</th>
              <th className="p-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60 text-sm">
            {filteredFaculty.length > 0 ? (
              filteredFaculty.map((member) => (
                <tr key={member.id} className="hover:bg-gray-850/40 transition-colors">
                  <td className="p-4 font-mono text-purple-400">{member.emp_id}</td>
                  <td className="p-4 font-medium text-gray-200">{member.name}</td>
                  <td className="p-4 text-gray-400 text-xs">{member.email}</td>
                  <td className="p-4"><span className="px-2 py-1 bg-gray-950 text-gray-300 rounded border border-gray-800 text-xs">{member.department}</span></td>
                  <td className="p-4 text-gray-300">{member.role}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold tracking-wider ${
                      member.status === 'Active' ? 'bg-green-950 text-green-400 border border-green-800/30' :
                      member.status === 'On Leave' ? 'bg-yellow-950 text-yellow-400 border border-yellow-800/30' :
                      member.status === 'Suspended' ? 'bg-red-950 text-red-400 border border-red-800/30' :
                      'bg-gray-800 text-gray-400'
                    }`}>
                      {member.status}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="p-8 text-center text-gray-500 font-mono text-xs">
                  Zero entries found matching target query matrix.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Tactical Profile Initialization Modal Overlay */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-purple-500 mb-4 tracking-wider font-mono uppercase">Faculty Initialization Protocol</h3>
            <form onSubmit={handleAddFaculty} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Employee ID</label>
                <input type="text" name="emp_id" value={newFaculty.emp_id} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-purple-500" placeholder="e.g., FAC-001"/>
              </div>
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Full Name</label>
                <input type="text" name="name" value={newFaculty.name} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-purple-500" placeholder="e.g., Lucius Fox"/>
              </div>
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Secure Email</label>
                <input type="email" name="email" value={newFaculty.email} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-purple-500" placeholder="lfox@smartcampus.com"/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Department</label>
                  <select name="department" value={newFaculty.department} onChange={handleInputChange} className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white">
                    <option value="Computer Science">Computer Science</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Role</label>
                  <select name="role" value={newFaculty.role} onChange={handleInputChange} className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white">
                    <option value="Head of Department">Head of Department</option>
                    <option value="Senior Professor">Senior Professor</option>
                    <option value="Associate Professor">Associate Professor</option>
                    <option value="Adjunct Lecturer">Adjunct Lecturer</option>
                  </select>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="w-1/2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg text-sm transition-all border border-gray-700">Abort</button>
                <button type="submit" className="w-1/2 bg-purple-600 hover:bg-purple-500 text-white py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-purple-500/10">Commit Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default FacultyRoster;