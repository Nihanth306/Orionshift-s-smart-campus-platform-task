import { useState } from 'react';

function AIMainboard() {
  const [message, setMessage] = useState('');
  const [chatHistory, setChatHistory] = useState([
    { role: 'assistant', text: 'System initialized. AI Assistant online. How can I assist you today, Operator?' }
  ]);
  const [isSending, setIsSending] = useState(false);

  const token = localStorage.getItem('token') || '';

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!message.trim() || isSending) return;

    const userPrompt = message;
    setChatHistory((prev) => [...prev, { role: 'user', text: userPrompt }]);
    setMessage('');
    setIsSending(true);

    try {
      const response = await fetch('http://127.0.0.1:8000/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: userPrompt }),
      });

      if (!response.ok) throw new Error('Failed to communicate with AI core.');

      const data = await response.json();
      const aiReply = data.response || data;

      setChatHistory((prev) => [...prev, { role: 'assistant', text: aiReply }]);
    } catch (err) {
      setChatHistory((prev) => [...prev, { role: 'assistant', text: `ERROR: ${err.message}` }]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="p-6 h-full flex flex-col max-w-4xl mx-auto w-full">
      {/* Module Title */}
      <div className="mb-4">
        <h1 className="text-2xl font-bold tracking-wider text-blue-500 font-mono">INTELLIGENCE CORE</h1>
        <p className="text-xs text-gray-400 mt-1">Direct uplink to local Gemini engine</p>
      </div>

      {/* Output Display */}
      <div className="flex-1 bg-gray-900/60 border border-gray-800 rounded-xl p-6 overflow-y-auto mb-4 space-y-4 custom-scrollbar shadow-inner">
        {chatHistory.map((chat, index) => (
          <div 
            key={index} 
            className={`flex ${chat.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm shadow-md border ${
              chat.role === 'user' 
                ? 'bg-blue-600 text-white border-blue-500 rounded-br-none' 
                : 'bg-gray-800 text-gray-200 border-gray-700 rounded-bl-none'
            }`}>
              <p className="whitespace-pre-wrap leading-relaxed">{chat.text}</p>
            </div>
          </div>
        ))}
        {isSending && (
          <div className="flex justify-start">
            <div className="bg-gray-800 text-blue-400 border border-gray-700 rounded-xl rounded-bl-none px-4 py-3 text-sm animate-pulse">
              Decrypting AI telemetry...
            </div>
          </div>
        )}
      </div>

      {/* Input Panel */}
      <form onSubmit={handleSendMessage} className="flex space-x-3 bg-gray-900 p-2 rounded-xl border border-gray-800 shadow-xl">
        <input 
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={isSending}
          placeholder="Query the system console..."
          className="flex-1 bg-gray-950 text-white border border-gray-700 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors disabled:opacity-50"
        />
        <button 
          type="submit"
          disabled={isSending || !message.trim()}
          className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-lg font-medium text-sm transition-all tracking-wider uppercase disabled:opacity-40 shadow-lg shadow-blue-500/10"
        >
          Transmit
        </button>
      </form>
    </div>
  );
}

export default AIMainboard;