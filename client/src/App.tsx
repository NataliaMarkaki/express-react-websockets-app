import { useCallback, useState } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import type { Message } from './types/websocket';

function App() {
  const [latest, setLatest] = useState<Message | null>(null);

  const onBatch = useCallback((Messages: Message[]) => {
    setLatest(Messages[Messages.length - 1]);
  }, []);

  const { connected } = useWebSocket(onBatch);

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-gray-50 text-gray-700">
      <h1 className="text-2xl font-medium text-gray-900">
        Real-Time Dashboard
      </h1>
      <span className={connected ? 'text-green-600' : 'text-red-600'}>
        {connected ? 'connected' : 'disconnected'}
      </span>
      <p className="font-mono text-sm">
        {latest
          ? `#${latest.id}  ${latest.value.toFixed(6)}  ${new Date(
              latest.timestamp,
            ).toLocaleTimeString()}`
          : 'waiting for data…'}
      </p>
    </div>
  );
}
export default App;
