import { useState, useEffect } from 'react';

function LeaveManagement() {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('Pending');
  const [showApplyModal, setShowApplyModal] = useState(false);

  // Form State
  const [leaveType, setLeaveType] = useState('Sick Leave');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');

  // Extract operator clearance
  const userRole = localStorage.getItem('role') || 'Student';
  const username = localStorage.getItem('username') || 'Unknown';
  const token = localStorage.getItem('token') || '';

  // 1. Fetch Telemetry
  const fetchLeaves = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/leaves', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLeaves(data);
      }
    } catch (err) {
      console.warn("Backend offline. Simulating local data.");
      // Fallback data so you can test the UI immediately
      setLeaves([
        { id: 1, applicant: 'student@smartcampus.com', type: 'Sick Leave', start: '2026-06-15', end: '2026-06-16', reason: 'Fever', status: 'Pending' }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // 2. Submit New Leave Request (Students)
  const handleApplyLeave = async (e) => {
    e.preventDefault();
    const payload = {
      applicant: username,
      type: leaveType,
      start_date: startDate,
      end_date: endDate,
      reason: reason,
      status: 'Pending'
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (response.ok) {
        alert("Leave request transmitted to Faculty.");
        setShowApplyModal(false);
        fetchLeaves(); // Refresh the matrix
      }
    } catch (err) {
      alert("[OFFLINE MODE] Simulating request submission.");
      setLeaves([...leaves, { id: Date.now(), ...payload }]);
      setShowApplyModal(false);
    }
  };

  // 3. Process Leave Request (Faculty / Architect)
  const handleAction = async (id, newStatus) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/leaves/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        fetchLeaves(); // Refresh to show new status
      } else {
        throw new Error("Update failed");
      }
    } catch (err) {
      alert(`[OFFLINE MODE] Simulating ${newStatus.toUpperCase()} action.`);
      setLeaves(leaves.map(l => l.id === id ? { ...l, status: newStatus } : l));
    }
  };

  const filteredLeaves = filter === 'All' ? leaves : leaves.filter(l => l.status === filter);

  return (
    <div className="p-6 bg-gray-950 text-gray-100 min-h-screen">
      {/* Header Panel */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-blue-500 font-mono uppercase">Leave Authorization</h1>
          <p className="text-xs text-gray-400 mt-1 uppercase">Manage personnel clearance and absence workflows</p>
        </div>
        
        {/* Render "Apply" button ONLY for Students (or anyone applying) */}
        {(userRole === 'Student' || userRole === 'System Architect') && (
          <button 
            onClick={() => setShowApplyModal(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-lg transition-all shadow-lg shadow-blue-900/20"
          >
            Request Clearance
          </button>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="flex space-x-2 mb-6">
        {['Pending', 'Approved', 'Denied', 'All'].map(tab => (
          <button 
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-6 py-2 rounded-lg text-xs font-semibold tracking-wider transition-all border ${
              filter === tab ? 'bg-blue-900/40 text-blue-400 border-blue-500/50' : 'bg-gray-900 text-gray-500 border-gray-800 hover:border-gray-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Leave Requests Matrix */}
      <div className="space-y-4">
        {filteredLeaves.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-10 text-center text-gray-500 text-sm font-mono uppercase tracking-widest">
            Zero {filter.toLowerCase()} requests found in the current sector.
          </div>
        ) : (
          filteredLeaves.map(leave => (
            <div key={leave.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 flex justify-between items-center shadow-lg">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <span className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider ${
                    leave.status === 'Pending' ? 'bg-yellow-900/40 text-yellow-500 border border-yellow-500/30' :
                    leave.status === 'Approved' ? 'bg-green-900/40 text-green-500 border border-green-500/30' :
                    'bg-red-900/40 text-red-500 border border-red-500/30'
                  }`}>
                    {leave.status}
                  </span>
                  <span className="font-mono text-sm text-gray-300">{leave.type}</span>
                </div>
                <h3 className="font-bold text-gray-100">{leave.applicant}</h3>
                <p className="text-xs text-gray-500 mt-1">Duration: {leave.start} to {leave.end}</p>
                <p className="text-sm text-gray-400 mt-2 italic">"{leave.reason}"</p>
              </div>

              {/* ACTION BUTTONS: Render ONLY for Faculty or Architect IF status is Pending */}
              {(userRole === 'Faculty' || userRole === 'System Architect') && leave.status === 'Pending' && (
                <div className="flex space-x-3">
                  <button onClick={() => handleAction(leave.id, 'Approved')} className="bg-green-900/60 hover:bg-green-800 text-green-400 border border-green-500/50 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors">
                    Approve
                  </button>
                  <button onClick={() => handleAction(leave.id, 'Denied')} className="bg-red-900/60 hover:bg-red-800 text-red-400 border border-red-500/50 px-4 py-2 rounded text-xs font-bold uppercase tracking-wider transition-colors">
                    Deny
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* MODAL: Apply for Leave */}
      {showApplyModal && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <h2 className="text-xl font-bold text-blue-500 mb-4 font-mono uppercase tracking-wider border-b border-gray-800 pb-2">Transmit Leave Request</h2>
            <form onSubmit={handleApplyLeave} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-xs uppercase font-semibold mb-1">Leave Category</label>
                <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="w-full bg-gray-950 border border-gray-700 text-white rounded p-2 text-sm focus:border-blue-500 outline-none">
                  <option>Sick Leave</option>
                  <option>Casual Leave</option>
                  <option>Emergency Clearance</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs uppercase font-semibold mb-1">Start Date</label>
                  <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="w-full bg-gray-950 border border-gray-700 text-white rounded p-2 text-sm focus:border-blue-500 outline-none" />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase font-semibold mb-1">End Date</label>
                  <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required className="w-full bg-gray-950 border border-gray-700 text-white rounded p-2 text-sm focus:border-blue-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-xs uppercase font-semibold mb-1">Justification</label>
                <textarea value={reason} onChange={(e) => setReason(e.target.value)} required rows="3" className="w-full bg-gray-950 border border-gray-700 text-white rounded p-2 text-sm focus:border-blue-500 outline-none placeholder-gray-600" placeholder="Briefly explain the reason for clearance..."></textarea>
              </div>
              <div className="flex space-x-3 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 rounded text-xs uppercase tracking-widest transition-colors">Submit Request</button>
                <button type="button" onClick={() => setShowApplyModal(false)} className="bg-gray-800 hover:bg-gray-700 text-gray-300 font-bold py-2 px-4 rounded text-xs uppercase tracking-widest transition-colors">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LeaveManagement;