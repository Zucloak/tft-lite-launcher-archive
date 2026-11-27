import { useState } from 'react';
import { HugeIcon } from './HugeIcon';
import {
  type LogEntry,
  type LogSource,
  filterLogs,
} from '../lib/launcherEngine';

interface LogsViewProps {
  logs: LogEntry[];
  onClearLogs: () => void;
}

const SOURCE_FILTERS: ('All' | LogSource)[] = [
  'All',
  'SDK',
  'Emulator',
  'ADB',
  'Keymapper',
  'Config',
  'System',
];

export function LogsView({ logs, onClearLogs }: LogsViewProps) {
  const [sourceFilter, setSourceFilter] = useState<'All' | LogSource>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const visibleLogs = filterLogs(logs, sourceFilter, searchQuery);

  const handleCopy = async () => {
    const text = visibleLogs
      .map((entry) => `${entry.timestamp} [${entry.source}] ${entry.message}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="max-w-5xl h-full flex flex-col">
      <header className="pb-5 border-b border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-[13px] font-medium tracking-wide text-[#8E9BAE]">Logs</h1>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="px-3 py-1.5 rounded-[7px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[12px] font-medium text-[#ECF1F7] transition-colors whitespace-nowrap cursor-pointer"
          >
            {copied ? 'Copied' : 'Copy Visible'}
          </button>
          <button
            type="button"
            onClick={onClearLogs}
            className="px-3 py-1.5 rounded-[7px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[12px] font-medium text-[#8E9BAE] hover:text-[#ECF1F7] transition-colors whitespace-nowrap cursor-pointer"
          >
            Clear Logs
          </button>
        </div>
      </header>

      {/* Filter Bar */}
      <div className="py-3.5 border-b border-white/[0.06] flex flex-col md:flex-row md:items-center justify-between gap-2.5">
        <div
          data-testid="logs-filter-bar"
          className="flex items-center flex-nowrap gap-0.5 overflow-x-auto min-w-0"
        >
          {SOURCE_FILTERS.map((source) => {
            const active = sourceFilter === source;
            return (
              <button
                key={source}
                type="button"
                onClick={() => setSourceFilter(source)}
                className={`px-2 py-1 rounded-full text-[11.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#C8AA6E]/[0.14] text-[#ECF1F7]'
                    : 'text-[#8E9BAE] hover:text-[#ECF1F7] hover:bg-white/[0.04]'
                }`}
              >
                {source}
              </button>
            );
          })}
        </div>

        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter log lines..."
          aria-label="Filter log lines"
          className="w-full md:w-[220px] md:max-w-[220px] shrink-0 bg-white/[0.03] border border-white/[0.08] rounded-full px-3 py-1 text-[12px] font-mono text-[#ECF1F7] placeholder:text-[#5A6577] focus:outline-none focus:border-[#C8AA6E]/70"
        />
      </div>

      {/* Monospace Log Stream */}
      <section className="flex-1 min-h-[340px] pt-4 overflow-y-auto font-mono text-[12px] leading-6">
        {visibleLogs.length === 0 ? (
          <div className="flex items-center gap-2 text-[#5A6577] py-12 justify-center">
            <HugeIcon name="terminal" solid={false} size={15} />
            <span>No log entries match the current filter.</span>
          </div>
        ) : (
          <div className="space-y-1">
            {visibleLogs.map((entry) => {
              const sourceColor =
                entry.level === 'error'
                  ? 'text-[#E05252]'
                  : entry.level === 'warn'
                    ? 'text-[#C8AA6E]'
                    : 'text-[#0AC8B9]';

              return (
                <div key={entry.id} className="flex items-start gap-2.5 break-words">
                  <span className="text-[#5A6577] tabular-nums shrink-0">{entry.timestamp}</span>
                  <span className={`${sourceColor} shrink-0 w-24`}>[{entry.source}]</span>
                  <span className="text-[#ECF1F7] flex-1 min-w-0">{entry.message}</span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
