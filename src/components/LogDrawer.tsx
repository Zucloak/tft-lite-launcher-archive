import { useEffect, useRef } from 'react';
import { HugeIcon } from './HugeIcon';
import { type LogEntry } from '../lib/launcherEngine';

interface LogDrawerProps {
  open: boolean;
  logs: LogEntry[];
  onClose: () => void;
  onOpenFullLogs: () => void;
}

export function LogDrawer({ open, logs, onClose, onOpenFullLogs }: LogDrawerProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [open, logs]);

  if (!open) {
    return null;
  }

  return (
    <section
      aria-label="Live runtime log drawer"
      className="h-44 border-t border-white/[0.06] bg-[#080B10] flex flex-col shrink-0"
    >
      <div className="flex items-center justify-between px-5 py-2 border-b border-white/[0.06]">
        <div className="flex items-center gap-2">
          <HugeIcon name="terminal" solid size={13} className="text-[#0AC8B9]" />
          <span className="text-[12px] font-medium text-[#ECF1F7]">Live Output</span>
          <span className="text-[11.5px] font-mono tabular-nums text-[#5A6577]">
            · {logs.length} lines
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenFullLogs}
            className="text-[12px] text-[#8E9BAE] hover:text-[#ECF1F7] transition-colors cursor-pointer"
          >
            Open Full View
          </button>
          <button
            type="button"
            onClick={onClose}
            className="text-[12px] text-[#8E9BAE] hover:text-[#ECF1F7] transition-colors cursor-pointer"
          >
            Collapse
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-2.5 font-mono text-[11.5px] leading-5 space-y-1"
      >
        {logs.length === 0 ? (
          <p className="text-[#5A6577]">No runtime events recorded yet.</p>
        ) : (
          logs.slice(-60).map((entry) => {
            const sourceColor =
              entry.level === 'error'
                ? 'text-[#E05252]'
                : entry.level === 'warn'
                  ? 'text-[#C8AA6E]'
                  : 'text-[#0AC8B9]';

            return (
              <div key={entry.id} className="flex items-start gap-2.5">
                <span className="text-[#5A6577] tabular-nums shrink-0">{entry.timestamp}</span>
                <span className={`${sourceColor} shrink-0 w-24`}>[{entry.source}]</span>
                <span className="text-[#ECF1F7] break-words min-w-0 flex-1">{entry.message}</span>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
