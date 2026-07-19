import { useEffect, useRef, useState } from 'react';

export interface StatsBarHandle {
  record: (count: number) => void;
}

interface StatsBarProps {
  handleRef: React.RefObject<StatsBarHandle | null>;
}

interface StatProps {
  label: string;
  value: string;
}

function Stat({ label, value }: StatProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs tracking-wide text-gray-500 uppercase">
        {label}
      </span>
      <span className="font-mono text-lg text-gray-900 tabular-nums">
        {value}
      </span>
    </div>
  );
}

export function StatsBar({ handleRef }: StatsBarProps) {
  const sinceLastRef = useRef(0);
  const totalRef = useRef(0);

  const [rate, setRate] = useState(0);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    handleRef.current = {
      record: (count: number) => {
        totalRef.current += count;
        sinceLastRef.current += count;
      },
    };
    return () => {
      handleRef.current = null;
    };
  }, [handleRef]);

  useEffect(() => {
    const id = setInterval(() => {
      setTotal(totalRef.current);
      setRate(sinceLastRef.current);
      sinceLastRef.current = 0;
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="flex items-center gap-8 rounded border border-gray-200 bg-white px-5 py-3">
      <Stat label="Messages" value={total.toLocaleString()} />
      <Stat label="Rate" value={`${rate}/s`} />
    </div>
  );
}
