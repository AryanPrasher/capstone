export default function TermsModal({ isOpen, onClose, onAccept }) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close modal">
          ×
        </button>
        <div className="modal-header">
          <div className="modal-badge">✦</div>
          <h3>Terms &amp; Conditions</h3>
          <p className="modal-subtitle">Academia-Industry Collaboration Guidelines</p>
        </div>
        <div className="modal-body">
          <h4>1. Privacy &amp; Data Security</h4>
          <p>
            Your student or institutional credentials and personal details are encrypted and never
            shared with unauthorized third parties.
          </p>
          <h4>2. Verified Academic Credentials</h4>
          <p>
            All submitted academic scores, CGPA metrics, and degree details must accurately represent
            official university records for legitimate placement mapping.
          </p>
          <h4>3. Account &amp; Recruitment Integrity</h4>
          <p>
            You are responsible for safeguarding your login credentials. Misrepresentation of skills,
            spamming, or fraudulent job listings will result in immediate suspension.
          </p>
          <h4>4. Industry Compliance</h4>
          <p>
            Corporate recruiters and academic TPOs agree to maintain transparent communication
            and adhere to standardized campus hiring guidelines.
          </p>
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="pill-btn primary"
            onClick={() => {
              onAccept();
              onClose();
            }}
          >
            I Agree &amp; Accept
          </button>
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
