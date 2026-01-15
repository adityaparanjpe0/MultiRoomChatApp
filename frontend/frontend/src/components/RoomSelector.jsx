import { useState } from 'react';
import './styling/RoomSelector.css';

const RoomSelector = ({ 
  rooms, 
  currentRoom, 
  roomUserCounts, 
  onRoomChange, 
  onCreateRoom 
}) => {
  const [isCreating, setIsCreating] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [showRooms, setShowRooms] = useState(false);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (newRoomName.trim()) {
      onCreateRoom(newRoomName.trim());
      setNewRoomName('');
      setIsCreating(false);
    }
  };

  const handleRoomSelect = (room) => {
    onRoomChange(room);
    setShowRooms(false);
  };

  return (
    <div className="room-selector">
      <div className="current-room" onClick={() => setShowRooms(!showRooms)}>
        <div className="room-info">
          <span className="room-name">#{currentRoom}</span>
          <span className="user-count">
            {roomUserCounts[currentRoom] || 0} users
          </span>
        </div>
        <svg 
          className={`dropdown-arrow ${showRooms ? 'open' : ''}`} 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </div>

      {showRooms && (
        <div className="room-dropdown">
          <div className="room-list">
            {rooms.map(room => (
              <div
                key={room}
                className={`room-item ${room === currentRoom ? 'active' : ''}`}
                onClick={() => handleRoomSelect(room)}
              >
                <span className="room-item-name">#{room}</span>
                <span className="room-item-count">
                  {roomUserCounts[room] || 0}
                </span>
              </div>
            ))}
          </div>
          
          <div className="room-actions">
            {!isCreating ? (
              <button 
                className="create-room-btn"
                onClick={() => setIsCreating(true)}
              >
                <svg className="plus-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Create Room
              </button>
            ) : (
              <form onSubmit={handleCreateRoom} className="create-room-form">
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="Room name..."
                  maxLength={30}
                  autoFocus
                  className="room-name-input"
                />
                <div className="form-buttons">
                  <button type="submit" className="create-btn">Create</button>
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => {
                      setIsCreating(false);
                      setNewRoomName('');
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default RoomSelector;