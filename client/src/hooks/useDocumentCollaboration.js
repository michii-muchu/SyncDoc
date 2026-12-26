
import { useEffect, useState, useCallback } from "react";
import socket from "../socket";

const useDocumentCollaboration = (documentId, userId) => {
  const [connected, setConnected] = useState(false);
  const [lastChange, setLastChange] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!documentId) return;

    const handleConnect = () => {
      setConnected(true);

      socket.emit("join-document", { documentId });
    };

    const handleDisconnect = () => {
      setConnected(false);
    };

    const handleDocumentUpdated = (data) => {
      setLastChange(data);
    };

    const handleError = (data) => {
      setError(data.message || "Collaboration error");
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("document-updated", handleDocumentUpdated);
    socket.on("collaboration-error", handleError);

    socket.connect();

    return () => {
      if (socket.connected) {
        socket.emit("leave-document", { documentId });
      }

      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("document-updated", handleDocumentUpdated);
      socket.off("collaboration-error", handleError);

      socket.disconnect();
    };
  }, [documentId]);

  const sendDocumentChange = useCallback(
    (operation) => {
      if (!socket.connected || !documentId) return;

      socket.emit("document-change", {
        documentId,
        operation,
        userId,
      });
    },
    [documentId, userId]
  );

  return {
    connected,
    lastChange,
    error,
    sendDocumentChange,
  };
};

export default useDocumentCollaboration;
