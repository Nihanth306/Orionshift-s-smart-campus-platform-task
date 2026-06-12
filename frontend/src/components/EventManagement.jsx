import { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, User, AlertCircle } from 'lucide-react';

function EventManagement() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '', date: '', time: '', location: '', description: '', organizer: 'Administration', status: 'Upcoming'
  });

  const token = localStorage.getItem('token') || '';

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response = await fetch('http://127.0.0.1:8000/events', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) throw new Error('Failed to retrieve event telemetry.');
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError(err.message);
      setEvents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewEvent(prev => ({ ...prev, [name]: value }));
  };

  const handleAddEvent = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://127.0.0.1:8000/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newEvent)
      });

      if (!response.ok) throw new Error('Failed to schedule event.');
      
      setShowAddModal(false);
      setNewEvent({ title: '', date: '', time: '', location: '', description: '', organizer: 'Administration', status: 'Upcoming' });
      fetchEvents();
    } catch (err) {
      console.error(err);
      alert("Scheduling failed. Check backend connection.");
    }
  };

  return (
    <div className="p-6 bg-gray-950 text-gray-100 min-h-screen">
      {/* Module Title */}
      <div className="flex justify-between items-center mb-6 border-b border-gray-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-wider text-blue-500 font-mono">EVENT MANAGEMENT</h1>
          <p className="text-xs text-gray-400 mt-1">Campus schedule, seminars, and operational events</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs uppercase tracking-widest px-4 py-2.5 rounded-lg transition-all shadow-lg shadow-blue-500/20"
        >
          Schedule Event
        </button>
      </div>

      {/* Event Matrix (Grid Layout) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <p className="text-blue-500 font-mono animate-pulse text-sm col-span-full">Syncing calendar telemetry...</p>
        ) : events.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center p-12 bg-gray-900/50 border border-gray-800 border-dashed rounded-xl">
            <AlertCircle size={32} className="text-gray-600 mb-3" />
            <p className="text-gray-500 font-mono text-xs uppercase tracking-widest">No scheduled events in the current sector.</p>
          </div>
        ) : (
          events.map(event => (
            <div key={event.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5 shadow-xl hover:border-gray-700 transition-all flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-gray-200">{event.title}</h3>
                <span className="px-2 py-1 bg-blue-900/30 text-blue-400 border border-blue-800 rounded text-[10px] font-bold uppercase tracking-wider">
                  {event.status}
                </span>
              </div>
              
              <div className="space-y-3 mb-4 text-sm flex-1">
                <div className="flex items-center text-gray-400">
                  <Calendar size={14} className="mr-3 text-purple-500" /> 
                  <span className="font-mono text-xs">{event.date}</span>
                </div>
                <div className="flex items-center text-gray-400">
                  <Clock size={14} className="mr-3 text-yellow-500" /> 
                  <span className="font-mono text-xs">{event.time}</span>
                </div>
                <div className="flex items-center text-gray-400">
                  <MapPin size={14} className="mr-3 text-green-500" /> 
                  <span className="font-mono text-xs truncate">{event.location}</span>
                </div>
                <div className="flex items-center text-gray-400">
                  <User size={14} className="mr-3 text-gray-500" /> 
                  <span className="font-mono text-xs truncate">Org: {event.organizer}</span>
                </div>
              </div>
              
              <div className="bg-gray-950 p-3 rounded-lg border border-gray-800">
                <p className="text-xs text-gray-500 leading-relaxed italic line-clamp-3">"{event.description}"</p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Scheduling Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 max-w-md w-full shadow-2xl">
            <h3 className="text-lg font-bold text-blue-500 mb-4 tracking-wider font-mono uppercase">Initialize Event Protocol</h3>
            <form onSubmit={handleAddEvent} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Operation Title</label>
                <input type="text" name="title" value={newEvent.title} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Date</label>
                  <input type="date" name="date" value={newEvent.date} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Time</label>
                  <input type="time" name="time" value={newEvent.time} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" />
                </div>
              </div>
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Location Coordinates</label>
                <input type="text" name="location" value={newEvent.location} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" placeholder="e.g., Main Auditorium" />
              </div>
              <div>
                <label className="block text-gray-400 text-xs uppercase tracking-wider mb-1">Mission Briefing (Description)</label>
                <textarea name="description" value={newEvent.description} onChange={handleInputChange} required className="w-full bg-gray-950 border border-gray-700 rounded-lg p-2.5 text-sm text-white focus:border-blue-500" rows="3"></textarea>
              </div>
              <div className="flex space-x-3 mt-6">
                <button type="button" onClick={() => setShowAddModal(false)} className="w-1/2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-2.5 rounded-lg text-sm transition-all border border-gray-700">Abort</button>
                <button type="submit" className="w-1/2 bg-blue-600 hover:bg-blue-500 text-white py-2.5 rounded-lg text-sm font-medium transition-all shadow-lg shadow-blue-500/20">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default EventManagement;