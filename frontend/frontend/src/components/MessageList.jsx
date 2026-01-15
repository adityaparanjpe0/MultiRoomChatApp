import './styling/MessageList.css';

const MessageList = ({ messages }) => {
  return (
    <div className="message-list">
      {messages.length === 0 ? (
        <div className="empty-messages">
          <p className="empty-message-text">No messages yet. Start the conversation!</p>
        </div>
      ) : (
        messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`message-container ${msg.isSystem ? 'system-message' : 'user-message'}`}
          >
            {msg.isSystem ? (
              <div className="system-message-bubble">
                <span className="system-timestamp">[{msg.timestamp}]</span> {msg.text}
              </div>
            ) : (
              <div className="user-message-bubble">
                <div className="message-header">
                  <span className="message-username">{msg.username}</span>
                  <span className="message-timestamp">{msg.timestamp}</span>
                </div>
                <div className="message-text">{msg.text}</div>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
};

export default MessageList;