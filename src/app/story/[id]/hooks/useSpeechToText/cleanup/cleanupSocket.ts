export const cleanupSocket = (socketRef: React.RefObject<WebSocket | null>) => {
  // Tell server audio is finished
  if (socketRef.current?.readyState === WebSocket.OPEN) {
    socketRef.current.send(JSON.stringify({ type: 'endOfStream' }));
  }
  socketRef.current?.close();
};
