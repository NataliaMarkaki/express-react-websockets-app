import { useCallback, useRef } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import type { Message } from './types/websocket';
import { Table, type TableHandle } from './components/Table';
import { ConnectionBanner } from './components/ConnectionBanner';
import { StatsBar, type StatsBarHandle } from './components/StatsBar';

function App() {
  const tableRef = useRef<TableHandle | null>(null);
  const statsRef = useRef<StatsBarHandle | null>(null);

  const onBatch = useCallback((messages: Message[]) => {
    tableRef.current?.pushBatch(messages);
    statsRef.current?.record(messages.length);
  }, []);

  const { connected } = useWebSocket(onBatch);

  return (
    <div className="mx-auto flex h-full max-w-5xl flex-col gap-5 p-4 sm:p-8">
      <header className="flex items-baseline justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">
            Real-Time Dashboard
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Live message stream over WebSocket
          </p>
        </div>
        <span className="flex items-center gap-2 text-sm text-gray-500">
          <span
            aria-hidden="true"
            className={`h-2 w-2 rounded-full ${
              connected ? 'bg-green-500' : 'bg-red-500'
            }`}
          />
          {connected ? 'Live' : 'Offline'}
        </span>
      </header>

      <ConnectionBanner connected={connected} />
      <StatsBar handleRef={statsRef} />
      <div className="overflow-hidden rounded border border-gray-200 bg-white">
        <Table handleRef={tableRef} />
      </div>
    </div>
  );
}
export default App;
