import { useCallback, useRef } from 'react';
import { useWebSocket } from './hooks/useWebSocket';
import type { Message } from './types/websocket';
import { Table, type TableHandle } from './components/Table';
import { ConnectionBanner } from './components/ConnectionBanner';

function App() {
  const tableRef = useRef<TableHandle | null>(null);

  const onBatch = useCallback((messages: Message[]) => {
    tableRef.current?.pushBatch(messages);
  }, []);

  const { connected } = useWebSocket(onBatch);

  return (
    <div className="mx-auto flex h-full max-w-4xl flex-col gap-4 bg-gray-50 p-8">
      <div className="flex items-baseline justify-between">
        <h1 className="text-2xl font-medium text-gray-900">
          Real-Time Dashboard
        </h1>
        <span className={connected ? 'text-green-600' : 'text-red-600'}>
          {connected ? 'connected' : 'disconnected'}
        </span>
      </div>
      <ConnectionBanner connected={connected} />
      <div className="min-h-0 flex-1">
        <Table handleRef={tableRef} />
      </div>
    </div>
  );
}
export default App;
