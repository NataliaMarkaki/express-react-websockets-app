import { useCallback, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import {
  AllCommunityModule,
  ModuleRegistry,
  themeQuartz,
  type ColDef,
  type GetRowIdParams,
  type GridReadyEvent,
  type GridApi,
  type ValueFormatterParams,
} from 'ag-grid-community';
import type { Message } from '../types/websocket';

ModuleRegistry.registerModules([AllCommunityModule]);

const ROW_COUNT = 60;

interface Row {
  slot: number;
  message: Message | null;
}

export interface TableHandle {
  pushBatch: (messages: Message[]) => void;
}

interface TableProps {
  handleRef: React.RefObject<TableHandle | null>;
}

function seedRows(): Row[] {
  return Array.from({ length: ROW_COUNT }, (_, slot) => ({
    slot,
    message: null,
  }));
}

export function Table({ handleRef }: TableProps) {
  const apiRef = useRef<GridApi<Row> | null>(null);

  const getRowId = useCallback((params: GetRowIdParams<Row>) => {
    return String(params.data.slot);
  }, []);

  const columnDefs = useMemo<ColDef<Row>[]>(
    () => [
      {
        headerName: 'ID',
        width: 120,
        valueGetter: (p) => p.data?.message?.id ?? null,
      },
      {
        headerName: 'Value',
        width: 160,
        valueGetter: (p) => p.data?.message?.value ?? null,
        valueFormatter: (p: ValueFormatterParams<Row, number>) =>
          p.value == null ? '' : p.value.toFixed(6),
      },
      {
        headerName: 'Timestamp',
        flex: 1,
        valueGetter: (p) => p.data?.message?.timestamp ?? null,
        valueFormatter: (p: ValueFormatterParams<Row, number>) =>
          p.value == null ? '' : new Date(p.value).toLocaleTimeString(),
      },
    ],
    [],
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({ sortable: true, resizable: true }),
    [],
  );

  const rowData = useMemo(() => seedRows(), []);

  const theme = useMemo(() => themeQuartz, []);

  const onGridReady = useCallback(
    (event: GridReadyEvent<Row>) => {
      apiRef.current = event.api;

      handleRef.current = {
        pushBatch: (messages: Message[]) => {
          const api = apiRef.current;
          if (!api || messages.length === 0) {
            return;
          }

          const bySlot = new Map<number, Row>();
          for (const message of messages) {
            const slot = message.id % ROW_COUNT;
            bySlot.set(slot, { slot, message });
          }

          api.applyTransactionAsync({ update: Array.from(bySlot.values()) });
        },
      };
    },
    [handleRef],
  );

  return (
    <div className="h-full w-full">
      <AgGridReact<Row>
        theme={theme}
        rowData={rowData}
        columnDefs={columnDefs}
        defaultColDef={defaultColDef}
        getRowId={getRowId}
        onGridReady={onGridReady}
      />
    </div>
  );
}
