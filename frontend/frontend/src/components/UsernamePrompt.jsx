import { useState } from 'react';
import './styling/UsernamePrompt.css';

const UsernamePrompt = ({ onUsernameSubmit, rooms = ['General'] }) => {
  const [username, setUsername] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('General');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username.trim()) {
      onUsernameSubmit({ username: username.trim(), room: selectedRoom });
    }
  };

  return (
    <div className="username-overlay">
      <div className="username-modal">
        <div className="username-header">
          <div className="username-icon">
            <svg className="chat-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <h2 className="username-title">Join the Chat</h2>
          <p className="username-subtitle">Enter your username to start chatting with others</p>
        </div>
        
        <form onSubmit={handleSubmit} className="username-form">
          <div className="username-input-group">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username..."
              maxLength={20}
              autoFocus
              className="username-input"
            />
            <p className="username-counter">{username.length}/20 characters</p>
          </div>
          
          <div className="room-select-group">
            <label className="room-select-label">Choose a room:</label>
            <select 
              value={selectedRoom} 
              onChange={(e) => setSelectedRoom(e.target.value)}
              className="room-select"
            >
              {rooms.map(room => (
                <option key={room} value={room}>#{room}</option>
              ))}
            </select>
          </div>
          
          <button 
            type="submit" 
            disabled={!username.trim()}
            className={`username-submit ${username.trim() ? 'active' : 'disabled'}`}
          >
            Join Chat Room
          </button>
        </form>
      </div>
    </div>
  );
};

export default UsernamePrompt;