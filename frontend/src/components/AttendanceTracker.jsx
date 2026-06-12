import { useState, useEffect } from 'react';

function AttendanceTracker() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Operational Parameters
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedCourse, setSelectedCourse] = useState('CS-101: Intro to Computer Science');

  const token = localStorage.getItem('token') || '';

  // Fetch roster to generate attendance sheet
  const fetchAttendanceSheet = async () => {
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

      if (!response.ok) throw new Error('Failed to retrieve student matrix.');
      const data = await response.json();
      
      // Initialize all students as 'Present' by default for rapid entry
      const initialAttendance = data.map(student => ({
        ...student,
        attendance_status: 'Present'
      }));
      setStudents(initialAttendance);
    } catch (err) {
      setError(err.message);
      // Fallback mock data for offline development
      setStudents([
        { id: 1, roll_number: '2201A0501', name: 'Diana Prince', attendance_status: 'Present' },
        { id: 2, roll_number: '2201A0502', name: 'Clark Kent', attendance_status: 'Present' },
        { id: 3, roll_number: '2201A0503', name: 'Barry Allen', attendance_status: 'Present' },
        { id: 4, roll_number: '2201A0504', name: 'Arthur Curry', attendance_status: 'Present' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendanceSheet();
  }, [selectedCourse]);

  const handleStatusToggle = (id, newStatus) => {
    setStudents(prev => 
      prev.map(student => 
        student.id === id ? { ...student, attendance_status: newStatus } : student
      )
    );
  };

  // --- UPDATED COMMIT FUNCTION ---
  const handleCommitAttendance = async () => {
    setIsSubmitting(true);
    setError('');
    
    try {
      // Map over all students and create an array of concurrent fetch requests
      const promises = students.map(student => {
        const payload = {
          roll_number: student.roll_number,
          date: selectedDate,
          status: student.attendance_status
        };

        return fetch('http://127.0.0.1:8000/attendance', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });
      });

      // Execute all requests simultaneously using Promise.all
      const responses = await Promise.all(promises);

      // Verify all network requests returned a 200 OK status
      const failed = responses.filter(res => !res.ok);
      if (failed.length > 0) {
        throw new Error('Database rejected one or more records.');
      }
      
      alert('Attendance telemetry successfully committed to database.');
    } catch (err) {
      console.error("Backend transmission error:", err.message);
      alert(`[OFFLINE MODE] Network failure. Check backend connection.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-gray-950 text-gray-100 min-h-screen">
      {/* Module Title */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-blue-500 font-mono">ATTENDANCE ENGINE</h1>
          <p className="text-xs text-gray-400 mt-1">Daily operator tracking and metric logging</p>
        </div>
        <button 
          onClick={handleCommitAttendance}
          disabled={isSubmitting || loading}
          className="bg-green-700 hover:bg-green-600 disabled:opacity-50 text-white font-medium text-xs uppercase tracking-widest px-6 py-2.5 rounded-lg transition-all shadow-lg shadow-green-900/20 border border-green-500/30"
        >
          {isSubmitting ? 'Committing...' : 'Commit Daily Log'}
        </button>
      </div>

      {/* Control Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 bg-gray-900 p-4 rounded-xl border border-gray-800">
        <div>
          <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold">Target Date</label>
          <input 
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
          />
        </div>
        <div>
          <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1 font-semibold">Course / Module</label>
          <select 
            value={selectedCourse} 
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
          >
            <option value="CS-101: Intro to Computer Science">CS-101: Intro to Computer Science</option>
            <option value="CYB-200: Network Security">CYB-200: Network Security</option>
            <option value="DS-301: Machine Learning Models">DS-301: Machine Learning Models</option>
          </select>
        </div>
      </div>

      {/* Attendance Matrix */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-2xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-950 text-gray-400 text-xs uppercase tracking-wider border-b border-gray-800">
              <th className="p-4 font-semibold w-1/4">Roll Number</th>
              <th className="p-4 font-semibold w-1/3">Operator Name</th>
              <th className="p-4 font-semibold text-center w-5/12">Status Toggle</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800/60 text-sm">
            {loading ? (
              <tr><td colSpan="3" className="p-8 text-center text-blue-500 animate-pulse font-mono text-xs">Querying database...</td></tr>
            ) : students.length > 0 ? (
              students.map((student) => (
                <tr key={student.id} className="hover:bg-gray-850/40 transition-colors">
                  <td className="p-4 font-mono text-blue-400">{student.roll_number}</td>
                  <td className="p-4 font-medium text-gray-200">{student.name}</td>
                  <td className="p-4 flex justify-center space-x-2">
                    <button 
                      onClick={() => handleStatusToggle(student.id, 'Present')}
                      className={`px-4 py-1.5 rounded text-xs font-semibold tracking-wider transition-all border ${
                        student.attendance_status === 'Present' 
                          ? 'bg-green-900/60 text-green-400 border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.1)]' 
                          : 'bg-gray-950 text-gray-500 border-gray-800 hover:border-gray-600'
                      }`}
                    >
                      PRESENT
                    </button>
                    <button 
                      onClick={() => handleStatusToggle(student.id, 'Absent')}
                      className={`px-4 py-1.5 rounded text-xs font-semibold tracking-wider transition-all border ${
                        student.attendance_status === 'Absent' 
                          ? 'bg-red-900/60 text-red-400 border-red-500/50 shadow-[0_0_10px_rgba(239,68,68,0.1)]' 
                          : 'bg-gray-950 text-gray-500 border-gray-800 hover:border-gray-600'
                      }`}
                    >
                      ABSENT
                    </button>
                    <button 
                      onClick={() => handleStatusToggle(student.id, 'Excused')}
                      className={`px-4 py-1.5 rounded text-xs font-semibold tracking-wider transition-all border ${
                        student.attendance_status === 'Excused' 
                          ? 'bg-yellow-900/60 text-yellow-400 border-yellow-500/50 shadow-[0_0_10px_rgba(234,179,8,0.1)]' 
                          : 'bg-gray-950 text-gray-500 border-gray-800 hover:border-gray-600'
                      }`}
                    >
                      EXCUSED
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" className="p-8 text-center text-gray-500 font-mono text-xs">
                  Zero personnel assigned to selected course.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AttendanceTracker;