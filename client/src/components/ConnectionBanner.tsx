interface ConnectionBannerProps {
  connected: boolean;
}

export function ConnectionBanner({ connected }: ConnectionBannerProps) {
  return (
    <div className="-order-1 h-9 shrink-0">
      {!connected && (
        <div
          role="status"
          className="flex h-full items-center gap-2 rounded border border-red-200 bg-red-50 px-4 text-sm text-red-800"
        >
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 rounded-full bg-red-500"
          />
          <span>Connection lost — attempting to reconnect…</span>
        </div>
      )}
    </div>
  );
}
