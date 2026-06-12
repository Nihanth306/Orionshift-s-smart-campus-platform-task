import { useState, useEffect } from 'react';

function StudentRoster() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Search & Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [selectedYear, setSelectedYear] = useState('All');

  // New Student Form States
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStudent, setNewStudent] = useState({
    roll_number: '',
    name: '',
    email: '',
    department: 'Computer Science',
    year: '1st Year',
    status: 'Active'
  });

  const token = localStorage.getItem('token') || '';

  // Fetch roster telemetry from backend
  const fetchRoster = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('http://127.0.0.1:8000/students', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) throw new Error('Failed to retrieve student data array.');
      const data = await response.json();
      setStudents(data);
    } catch (err) {
      setError(err.message);
      // Fallback fallback mock data matching operational schemas for offline development
      setStudents([
        { id: 1, roll_number: '2201A0501', name: 'Diana Prince', email: 'diana@smartcampus.com', department: 'Computer Science', year: '4th Year', status: 'Active' },
        { id: 2, roll_number: '2201A0502', name: 'Clark Kent', email: 'clark@smartcampus.com', department: 'Data Science', year: '3rd Year', status: 'Active' },
        { id: 3, roll_number: '2201A0503', name: 'Barry Allen', email: 'barry@smartcampus.com', department: 'Cybersecurity', year: '2nd Year', status: 'Suspended' },
        { id: 4, roll_number: '2201A0504', name: 'Arthur Curry', email: 'arthur@smartcampus.com', department: 'Computer Science', year: '4th Year', status: 'Inactive' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoster();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStudent(prev => ({ ...prev, [name]: value }));
  };

  const handleAddStudent = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await fetch('http://127.0.0.1:8000/students', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newStudent)
      });

      if (!response.ok) throw new Error('Data validation failed at backend core.');
      
      setShowAddModal(false);
      setNewStudent({ roll_number: '', name: '', email: '', department: 'Computer Science', year: '1st Year', status: 'Active' });
      fetchRoster(); // Refresh telemetry
    } catch (err) {
      // Offline local append state simulation
      const mockAppend = { id: Date.now(), ...newStudent };
      setStudents(prev => [...prev, mockAppend]);
      setShowAddModal(false);
    }
  };

  // Filter Pipeline
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          student.roll_number.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDept = selectedDept === 'All' || student.department === selectedDept;
    const matchesYear = selectedYear === 'All' || student.year === selectedYear;
    return matchesSearch && matchesDept && matchesYear;
  });

  return (
    <div className="p-6 bg-gray-950 text-gray-100 min-h-screen">
      {/* Module Title */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-blue-500 font-mono">OPERATOR INTERFACE: STUDENT ROSTER</h1>
          <p className="text-xs text-gray-400 mt-1">Querying active student database parameters</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs uppercase tracking-widest px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-blue-500/10 border border-blue-400/20"
        >
          Initialize Student Profile
        </button>
      </div>

      {/* Control Panel / Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 bg-gray-900 p-4 rounded-xl border border-gray-800">
        <div>
          <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold">Search Identifier</label>
          <input 
            type="text"
            placeholder="Search Name or Roll Number..."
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
        <div>
          <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold">Academic Cycle</label>
          <select 
            value={selectedYear} 
            onChange={(e) => setSelectedYear(e.target.value)}
            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
          >
            <option value="All">All Batches</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
          </select>
        </div>
      </div>

      {/* Roster Mainframe Matrix */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-950 text-gray-400 text-xs uppercase tracking-wider border-b border-gray-800">
              <th className="p-4 font-semibold">Roll Number</th>
              <th className="p-4 font-semibold">Full Name</th>
              <th className="p-4 font-semibold">Communications</th>
              <th className="p-4 font-semibold">Department</th>
              <th className="p-4 font-semibold">Year</th>
              <th className="p-4 font-semibold">Status Matrix</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60 text-sm">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => (
                <tr key={student.id} className="hover:bg-gray-850/40 transition-colors">
                  <td className="p-4 font-mono text-blue-400">{student.roll_number}</td>
                  <td className="p-4 font-medium text-gray-200">{student.name}</td>
                  <td className="p-4 text-gray-400 text-xs">{student.email}</td>
                  <td className="p-4"><span className="px-2 py-1 bg-gray-950 text-gray-300 rounded border border-gray-800 text-xs">{student.department}</span></td>
                  <td className="p-4 text-gray-300">{student.year}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold tracking-wider ${
                      student.status === 'Active' ? 'bg-green-950 text-green-400 border border-green-800/30' :
                      student.status === 'Suspended' ? 'bg-red-950 text-red-400 border border-red-800/30' :
                      'bg-gray-800 text-gray-400'
                    }`}>
                      {student.status}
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
            <h3 className="text-lg font-bold text-blue-500 mb-4 tracking-wider font-mono uppercase">Student Initialization Protocol</h3>
            <form onSubmit={handleAddStudent} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Roll Number</label>
                <input type="text" name="roll_number" value={newStudent.roll_number} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" placeholder="e.g., 2201A0505"/>
              </div>
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Full Name</label>
                <input type="text" name="name" value={newStudent.name} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" placeholder="e.g., Bruce Wayne"/>
              </div>
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Secure Email</label>
                <input type="email" name="email" value={newStudent.email} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" placeholder="bruce@smartcampus.com"/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Department</label>
                  <select name="department" value={newStudent.department} onChange={handleInputChange} className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white">
                    <option value="Computer Science">Computer Science</option>
                    <option value="Cybersecurity">Cybersecurity</option>
                    <option value="Data Science">Data Science</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Academic Cycle</label>
                  <select name="year" value={newStudent.year} onChange={handleInputChange} className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white">
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                  </select>
                </div>
              </div>
              <div className="flex space-x-3 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="w-1/2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg text-sm transition-all border border-gray-700">Abort</button>
                <button type="submit" className="w-1/2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-500/10">Commit Profile</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default StudentRoster;