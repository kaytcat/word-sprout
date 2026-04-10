interface SetupWebSocketReturn {
  socket: WebSocket;
}

const validateWebSocketUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'wss:' || parsed.protocol === 'ws:';
  } catch {
    return false;
  }
};

export const setupWebSocket = async (): Promise<SetupWebSocketReturn> => {
  try {
    const response = await fetch('/api/ws-ticket');

    if (!response.ok) {
      throw new Error(
        `Failed to fetch ticket: ${response.status} ${response.statusText}`,
      );
    }
    const { ticket } = await response.json();

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL;

    if (!wsUrl || !validateWebSocketUrl(wsUrl)) {
      throw new Error('Invalid or missing NEXT_PUBLIC_WS_URL');
    }

    const socket = new WebSocket(
      `${wsUrl}?ticket=${encodeURIComponent(ticket)}`,
    );

    // important for sending raw PCM
    socket.binaryType = 'arraybuffer';

    // Handle errors
    socket.onerror = (err) => {
      console.error('WebSocket error:', err);
    };
    socket.onclose = (err) => {
      console.log('WS closed.', err);
    };

    return { socket };
  } catch (error) {
    console.error('WebSocket setup failed:', error);
    throw error;
  }
};
