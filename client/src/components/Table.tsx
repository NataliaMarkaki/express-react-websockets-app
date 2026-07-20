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
const ROW_HEIGHT = 30;
const HEADER_HEIGHT = 36;
const VISIBLE_ROWS = 20;
const GRID_HEIGHT = HEADER_HEIGHT + VISIBLE_ROWS * ROW_HEIGHT;

const numericCell = {
  textAlign: 'center' as const,
  fontVariantNumeric: 'tabular-nums',
};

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
        headerName: 'Slot',
        field: 'slot',
        minWidth: 85,
        maxWidth: 120,
        sortable: true,
        sort: 'asc',
        cellStyle: { ...numericCell, color: '#4b5563' },
      },
      {
        headerName: 'ID',
        minWidth: 40,
        flex: 1,
        valueGetter: (p) => p.data?.message?.id ?? null,
        cellStyle: numericCell,
      },
      {
        headerName: 'Value',
        flex: 1,
        valueGetter: (p) => p.data?.message?.value ?? null,
        valueFormatter: (p: ValueFormatterParams<Row, number>) =>
          p.value == null ? '' : p.value.toFixed(6),
        cellStyle: numericCell,
      },
      {
        headerName: 'Timestamp',
        flex: 1,
        valueGetter: (p) => p.data?.message?.timestamp ?? null,
        valueFormatter: (p: ValueFormatterParams<Row, number>) =>
          p.value == null ? '' : new Date(p.value).toLocaleTimeString(),
        cellStyle: { ...numericCell, color: '#6b7280' },
      },
    ],
    [],
  );

  const defaultColDef = useMemo<ColDef>(
    () => ({
      sortable: false,
      resizable: true,
      headerClass: 'header-centered',
    }),
    [],
  );

  const rowData = useMemo(() => seedRows(), []);

  const theme = useMemo(
    () =>
      themeQuartz.withParams({
        fontFamily: 'ui-sans-serif, system-ui, sans-serif',
        cellFontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        fontSize: 13,
        rowHeight: ROW_HEIGHT,
        headerHeight: HEADER_HEIGHT,
        headerFontWeight: 600,
        borderColor: '#e5e7eb',
        oddRowBackgroundColor: '#fafafa',
        wrapperBorder: false,
      }),
    [],
  );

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

  // Used Claude for quickly learning the API of ag-grid-react.
  // Mostly copied from their docs and examples, but I had to figure out how to use the `applyTransactionAsync` method to update the rows with new messages.
  return (
    <div className="w-full" style={{ height: GRID_HEIGHT }}>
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
