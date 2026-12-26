
import { useState } from "react";
import useDocumentCollaboration from "../hooks/useDocumentCollaboration";
import "./CollaborationTest.css";

const CollaborationTest = () => {
  const documentId = "6b2e8d156e8c7f2d38f39797";
  const userId = "test-user";

  const [text, setText] = useState("");

  const {
    connected,
    lastChange,
    error,
    sendDocumentChange,
  } = useDocumentCollaboration(documentId, userId);

  const handleSend = () => {
    if (!text.trim()) return;

    sendDocumentChange({
      type: "text-update",
      text,
    });
  };

  return (
    <div className="syncdoc-app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">S</div>
          <span>SyncDoc</span>
        </div>

        <div className="document-name">
          Collaboration Test Document
        </div>

        <div className={`connection ${connected ? "online" : "offline"}`}>
          <span className="status-dot"></span>
          {connected ? "Connected" : "Connecting..."}
        </div>
      </header>

      <main className="workspace">
        <section className="welcome">
          <span className="eyebrow">WORKSPACE / COLLABORATION</span>
          <h1>Work together, <span>in real time.</span></h1>
          <p>
            Experience live document communication with SyncDoc.
            Changes sent from one user appear instantly for others.
          </p>
        </section>

        {error && <div className="error-message">{error}</div>}

        <div className="editor-layout">
          <section className="editor-card">
            <div className="card-header">
              <div>
                <span className="small-label">DOCUMENT EDITOR</span>
                <h2>My Document</h2>
              </div>
              <span className="editor-tag">Editor 1</span>
            </div>

            <textarea
              className="document-input"
              placeholder="Start writing your document here..."
              value={text}
              onChange={(e) => setText(e.target.value)}
            />

            <div className="editor-footer">
              <span>{text.length} characters</span>
              <button
                className="send-button"
                onClick={handleSend}
                disabled={!connected || !text.trim()}
              >
                Send Changes <span>→</span>
              </button>
            </div>
          </section>

          <section className="activity-card">
            <div className="card-header">
              <div>
                <span className="small-label">LIVE ACTIVITY</span>
                <h2>Collaboration Feed</h2>
              </div>
              <div className="live-tag">
                <span></span> LIVE
              </div>
            </div>

            {lastChange ? (
              <div className="activity-item">
                <div className="activity-icon">↗</div>
                <div>
                  <strong>Document updated</strong>
                  <p>{lastChange.operation?.text}</p>
                  <small>
                    User: {lastChange.userId || "Collaborator"}
                  </small>
                </div>
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">↗</div>
                <h3>No activity yet</h3>
                <p>
                  Changes received from other collaborators
                  will appear here.
                </p>
              </div>
            )}
          </section>
        </div>

        <footer className="workspace-footer">
          <span>SyncDoc Collaboration Engine</span>
          <span>Real-time communication powered by Socket.IO</span>
        </footer>
      </main>
    </div>
  );
};

export default CollaborationTest;
