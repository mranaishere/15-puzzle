import React from 'react';

const StatusBanner = ({ type = 'info', message, details, actionLabel, onAction }) => {
  if (!message) {
    return null;
  }

  return (
    <div className={`status-banner status-banner--${type}`}>
      <div>
        <p className="status-message">{message}</p>
        {details && <p className="subtle-text">{details}</p>}
      </div>
      {onAction && (
        <button type="button" className="btn btn-secondary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default StatusBanner;
