require('dotenv').config();

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const connectDB = require('./config/db');
const Message = require('./models/Message');

const app = express();
const server = http.createServer(app);

connectDB();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));

const io = socketIo(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

app.get('/', (req, res) => {
  res.send('Server running.');
});

const users = new Map();
const roomUsers = new Map();
const typingUsers = new Map();
const rooms = new Set(['General', 'Tech Talk', 'Random']);

io.on('connection', async (socket) => {
  console.log('A user connected:', socket.id);
  
  socket.emit('room list', Array.from(rooms));
  
  socket.on('user join', async (data) => {
    const { username, room = 'General' } = typeof data === 'string' ? { username: data, room: 'General' } : data;
    
    users.set(socket.id, { username, room });
    
    if (!roomUsers.has(room)) {
      roomUsers.set(room, new Set());
    }
    roomUsers.get(room).add(socket.id);
    
    socket.join(room);
    console.log(`${username} joined room "${room}" with socket ID: ${socket.id}`);
    
    try {
      const recentMessages = await Message.find({ room })
        .sort({ timestamp: -1 })
        .limit(50)
        .lean();
      
      const messagesForClient = recentMessages.reverse().map(msg => ({
        id: msg._id.toString(),
        text: msg.text,
        username: msg.username,
        timestamp: new Date(msg.timestamp).toLocaleTimeString(),
        socketId: msg.socketId,
        room: msg.room
      }));
      
      socket.emit('message history', messagesForClient);
      
      socket.to(room).emit('user joined', {
        username,
        room,
        timestamp: new Date().toLocaleTimeString()
      });
      
      io.emit('room users update', getRoomUserCounts());
      
    } catch (error) {
      console.error('Error loading message history:', error);
      socket.emit('message history', []);
    }
  });
  
  socket.on('create room', (roomName) => {
    if (roomName && roomName.trim() && !rooms.has(roomName.trim())) {
      rooms.add(roomName.trim());
      io.emit('room list', Array.from(rooms));
      socket.emit('room created', roomName.trim());
      console.log(`Room "${roomName.trim()}" created`);
    } else {
      socket.emit('room creation failed', 'Room already exists or invalid name');
    }
  });
  
  socket.on('join room', async (roomName) => {
    const userData = users.get(socket.id);
    if (!userData) return;
    
    const { username } = userData;
    const oldRoom = userData.room;
    
    if (oldRoom) {
      socket.leave(oldRoom);
      if (roomUsers.has(oldRoom)) {
        roomUsers.get(oldRoom).delete(socket.id);
      }
      socket.to(oldRoom).emit('user left', {
        username,
        room: oldRoom,
        timestamp: new Date().toLocaleTimeString()
      });
    }
    
    userData.room = roomName;
    users.set(socket.id, userData);
    
    if (!roomUsers.has(roomName)) {
      roomUsers.set(roomName, new Set());
    }
    roomUsers.get(roomName).add(socket.id);
    
    socket.join(roomName);
    
    try {
      const recentMessages = await Message.find({ room: roomName })
        .sort({ timestamp: -1 })
        .limit(50)
        .lean();
      
      const messagesForClient = recentMessages.reverse().map(msg => ({
        id: msg._id.toString(),
        text: msg.text,
        username: msg.username,
        timestamp: new Date(msg.timestamp).toLocaleTimeString(),
        socketId: msg.socketId,
        room: msg.room
      }));
      
      socket.emit('message history', messagesForClient);
      socket.emit('room joined', roomName);
      
      socket.to(roomName).emit('user joined', {
        username,
        room: roomName,
        timestamp: new Date().toLocaleTimeString()
      });
      
      io.emit('room users update', getRoomUserCounts());
      
    } catch (error) {
      console.error('Error loading room message history:', error);
      socket.emit('message history', []);
    }
  });
  
  socket.on('typing start', () => {
    const userData = users.get(socket.id);
    if (userData) {
      const { username, room } = userData;
      if (!typingUsers.has(room)) {
        typingUsers.set(room, new Set());
      }
      typingUsers.get(room).add(socket.id);
      socket.to(room).emit('user typing', {
        username,
        socketId: socket.id
      });
    }
  });

  socket.on('typing stop', () => {
    const userData = users.get(socket.id);
    if (userData) {
      const { username, room } = userData;
      if (typingUsers.has(room)) {
        typingUsers.get(room).delete(socket.id);
      }
      socket.to(room).emit('user stopped typing', {
        username,
        socketId: socket.id
      });
    }
  });
  
  socket.on('chat message', async (msg) => {
    const userData = users.get(socket.id);
    if (!userData) return;
    
    const { username, room } = userData;
    console.log(`Message from ${username} in room "${room}":`, msg);
    
    if (typingUsers.has(room)) {
      typingUsers.get(room).delete(socket.id);
    }
    socket.to(room).emit('user stopped typing', {
      username,
      socketId: socket.id
    });
    
    try {
      const newMessage = new Message({
        username: username,
        text: msg,
        room: room,
        socketId: socket.id.substring(0, 6)
      });
      
      const savedMessage = await newMessage.save();
      
      const messageData = {
        id: savedMessage._id.toString(),
        text: savedMessage.text,
        username: savedMessage.username,
        timestamp: new Date(savedMessage.timestamp).toLocaleTimeString(),
        socketId: savedMessage.socketId,
        room: savedMessage.room
      };
      
      io.to(room).emit('chat message', messageData);
      
    } catch (error) {
      console.error('Error saving message:', error);
      io.to(room).emit('chat message', {
        id: Date.now().toString(),
        text: msg,
        username: username,
        timestamp: new Date().toLocaleTimeString(),
        socketId: socket.id.substring(0, 6),
        room: room
      });
    }
  });
  
  socket.on('disconnect', () => {
    const userData = users.get(socket.id);
    if (userData) {
      const { username, room } = userData;
      console.log(`${username} disconnected from room "${room}":`, socket.id);
      
      if (roomUsers.has(room)) {
        roomUsers.get(room).delete(socket.id);
      }
      
      if (typingUsers.has(room)) {
        typingUsers.get(room).delete(socket.id);
      }
      
      socket.to(room).emit('user left', {
        username,
        room,
        timestamp: new Date().toLocaleTimeString()
      });
      
      io.emit('room users update', getRoomUserCounts());
    }
    
    users.delete(socket.id);
  });
});

function getRoomUserCounts() {
  const roomCounts = {};
  for (const [room, userSet] of roomUsers) {
    roomCounts[room] = userSet.size;
  }
  return roomCounts;
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});