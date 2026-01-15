import './styling/ConnectionStatus.css';

const ConnectionStatus = ({ connected }) => {
  return (
    <div className="connection-status">
      <div className={`connection-indicator ${connected ? 'connected' : 'disconnected'}`}></div>
      <span className={`connection-text ${connected ? 'connected' : 'disconnected'}`}>
        {connected ? 'Connected' : 'Disconnected'}
      </span>
    </div>
  );
};

export default ConnectionStatus;