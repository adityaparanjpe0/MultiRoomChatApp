import { useState, useEffect, useRef } from 'react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import TypingIndicator from './TypingIndicator';
import './styling/ChatContainer.css';

const ChatContainer = ({ socket, connected, currentRoom, onRoomChange }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleMessage = (messageData) => {
      console.log('New message received:', messageData);
      setMessages(prevMessages => [...prevMessages, messageData]);
    };

    const handleMessageHistory = (historyMessages) => {
      console.log('Loaded message history:', historyMessages.length, 'messages');
      setMessages(historyMessages);
      setLoading(false);
    };

    const handleUserTyping = (data) => {
      setTypingUsers(prev => {
        if (!prev.includes(data.username)) {
          return [...prev, data.username];
        }
        return prev;
      });
    };

    const handleUserStoppedTyping = (data) => {
      setTypingUsers(prev => prev.filter(user => user !== data.username));
    };

    const handleUserJoined = (data) => {
      const systemMessage = {
        id: `join-${Date.now()}`,
        text: `${data.username} joined the chat`,
        username: 'System',
        timestamp: data.timestamp,
        socketId: 'system',
        isSystem: true
      };
      setMessages(prevMessages => [...prevMessages, systemMessage]);
    };

    const handleUserLeft = (data) => {
      const systemMessage = {
        id: `leave-${Date.now()}`,
        text: `${data.username} left the chat`,
        username: 'System',
        timestamp: data.timestamp,
        socketId: 'system',
        isSystem: true
      };
      setMessages(prevMessages => [...prevMessages, systemMessage]);
      
      setTypingUsers(prev => prev.filter(user => user !== data.username));
    };

    socket.on('chat message', handleMessage);
    socket.on('message history', handleMessageHistory);
    socket.on('user joined', handleUserJoined);
    socket.on('user left', handleUserLeft);
    socket.on('user typing', handleUserTyping);
    socket.on('user stopped typing', handleUserStoppedTyping);

    return () => {
      socket.off('chat message', handleMessage);
      socket.off('message history', handleMessageHistory);
      socket.off('user joined', handleUserJoined);
      socket.off('user left', handleUserLeft);
      socket.off('user typing', handleUserTyping);
      socket.off('user stopped typing', handleUserStoppedTyping);
    };
  }, [socket]);

  if (loading) {
    return (
      <div className="chat-loading-container">
        <div className="chat-loading-content">
          <div className="chat-loading-spinner"></div>
          <p className="chat-loading-text">Loading chat history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="chat-container">
      <div className="chat-wrapper">
        <div className="chat-header">
          <h2 className="chat-title">#{currentRoom}</h2>
        </div>
        
        <div className="chat-messages-container">
          <MessageList messages={messages} />
          <TypingIndicator typingUsers={typingUsers} />
          <div ref={messagesEndRef} />
        </div>
        
        <div className="chat-input-container">
          <MessageInput socket={socket} connected={connected} />
        </div>
      </div>
    </div>
  );
};

export default ChatContainer;