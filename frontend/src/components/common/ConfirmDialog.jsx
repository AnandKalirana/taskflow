const ConfirmDialog = ({ message, onConfirm, onCancel }) => (
  <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onCancel()}>
    <div className="modal" style={{ maxWidth: 360 }}>
      <div className="modal-header">
        <span className="modal-title">Confirm</span>
        <button className="modal-close" onClick={onCancel}>✕</button>
      </div>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-2)' }}>{message}</p>
      <div className="modal-footer">
        <button className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        <button className="btn btn-danger" onClick={onConfirm}>Delete</button>
      </div>
    </div>
  </div>
);

export default ConfirmDialog;