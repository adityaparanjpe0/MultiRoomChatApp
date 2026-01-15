import { useState, useEffect } from 'react';
import { useSocket } from './hooks/useSocket';
import ConnectionStatus from './components/ConnectionStatus';
import ChatContainer from './components/ChatContainer';
import UsernamePrompt from './components/UsernamePrompt';
import RoomSelector from './components/RoomSelector';
import './App.css';

function App() {
  const { socket, connected } = useSocket('http://localhost:3001');
  const [username, setUsername] = useState('');
  const [currentRoom, setCurrentRoom] = useState('General');
  const [hasJoined, setHasJoined] = useState(false);
  const [rooms, setRooms] = useState(['General']);
  const [roomUserCounts, setRoomUserCounts] = useState({});

  useEffect(() => {
    if (!socket) return;

    const handleRoomList = (roomList) => {
      setRooms(roomList);
    };

    const handleRoomJoined = (room) => {
      setCurrentRoom(room);
    };

    const handleRoomCreated = (roomName) => {
      setRooms(prev => [...prev, roomName]);
    };

    const handleRoomUsersUpdate = (counts) => {
      setRoomUserCounts(counts);
    };

    socket.on('room list', handleRoomList);
    socket.on('room joined', handleRoomJoined);
    socket.on('room created', handleRoomCreated);
    socket.on('room users update', handleRoomUsersUpdate);

    return () => {
      socket.off('room list', handleRoomList);
      socket.off('room joined', handleRoomJoined);
      socket.off('room created', handleRoomCreated);
      socket.off('room users update', handleRoomUsersUpdate);
    };
  }, [socket]);

  const handleUsernameSubmit = (data) => {
    const { username: enteredUsername, room } = data;
    setUsername(enteredUsername);
    setCurrentRoom(room);
    setHasJoined(true);
    
    if (socket) {
      socket.emit('user join', { username: enteredUsername, room });
    }
  };

  const handleRoomChange = (room) => {
    if (socket && room !== currentRoom) {
      socket.emit('join room', room);
    }
  };

  const handleCreateRoom = (roomName) => {
    if (socket) {
      socket.emit('create room', roomName);
    }
  };

  if (!hasJoined) {
    return (
      <div className="app-background">
        <UsernamePrompt onUsernameSubmit={handleUsernameSubmit} rooms={rooms} />
      </div>
    );
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header-content">
          <h1 className="app-title">React Chat App</h1>
          <span className="app-user-info">
            Logged in as: <span className="app-username">{username}</span>
          </span>
        </div>
        <div className="app-header-right">
          <RoomSelector
            rooms={rooms}
            currentRoom={currentRoom}
            roomUserCounts={roomUserCounts}
            onRoomChange={handleRoomChange}
            onCreateRoom={handleCreateRoom}
          />
          <ConnectionStatus connected={connected} />
        </div>
      </header>
      
      <main className="app-main">
        <ChatContainer 
          socket={socket} 
          connected={connected} 
          currentRoom={currentRoom}
          onRoomChange={handleRoomChange}
        />
      </main>
    </div>
  );
}

export default App;