import { useState, useRef, useEffect } from 'react';
import './styling/MessageInput.css';

const MessageInput = ({ socket, connected }) => {
  const [messageInput, setMessageInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef(null);

  const handleInputChange = (e) => {
    setMessageInput(e.target.value);
    
    if (!connected || !socket) return;
    
    if (!isTyping && e.target.value.trim()) {
      setIsTyping(true);
      socket.emit('typing start');
    }
    
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    typingTimeoutRef.current = setTimeout(() => {
      if (isTyping) {
        setIsTyping(false);
        socket.emit('typing stop');
      }
    }, 1000);
  };

  const sendMessage = (e) => {
    e.preventDefault();
    if (messageInput.trim() && socket && connected) {
      console.log('Sending message:', messageInput);
      
      if (isTyping) {
        setIsTyping(false);
        socket.emit('typing stop');
      }
      
      socket.emit('chat message', messageInput);
      setMessageInput('');
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(e);
    }
  };

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return (
    <form onSubmit={sendMessage} className="message-input-form">
      <input
        type="text"
        value={messageInput}
        onChange={handleInputChange}
        onKeyPress={handleKeyPress}
        placeholder={connected ? "Type your message... (Press Enter to send)" : "Connecting..."}
        disabled={!connected}
        maxLength={1000}
        className={`message-input ${connected ? 'connected' : 'disconnected'}`}
      />
      <button 
        type="submit" 
        disabled={!connected || !messageInput.trim()}
        className={`message-send-button ${connected && messageInput.trim() ? 'active' : 'disabled'}`}
      >
        Send
      </button>
    </form>
  );
};

export default MessageInput;