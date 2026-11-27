import { useState } from 'react';
import { HugeIcon } from './HugeIcon';
import {
  HUGEICON_PAIRS,
  RUST_REPO_FILES,
  type RepoFileEntry,
} from '../data/rustRepoFiles';
import { buildZipArchive } from '../lib/zipBuilder';

type ExplorerMode = 'files' | 'icons';

export function RustSourceView() {
  const [mode, setMode] = useState<ExplorerMode>('files');
  const [selectedPath, setSelectedPath] = useState<string>('Cargo.toml');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);
  const [exportNote, setExportNote] = useState<string | null>(null);

  const selectedFile: RepoFileEntry =
    RUST_REPO_FILES.find((f) => f.path === selectedPath) ?? RUST_REPO_FILES[0];

  const primaryFiles = RUST_REPO_FILES.filter((f) => f.category !== 'Hugeicons SVG');
  const svgFiles = RUST_REPO_FILES.filter((f) => f.category === 'Hugeicons SVG');

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopiedPath(selectedFile.path);
      window.setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      setCopiedPath(null);
    }
  };

  const handleDownloadZip = () => {
    const zipBytes = buildZipArchive(
      RUST_REPO_FILES.map((file) => ({
        path: `tft-lite-launcher/${file.path}`,
        content: file.content,
      })),
    );

    const blob = new Blob([zipBytes], { type: 'application/zip' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'tft-lite-launcher-rust.zip';
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    setExportNote(`Exported ${RUST_REPO_FILES.length} files to tft-lite-launcher-rust.zip`);
    window.setTimeout(() => setExportNote(null), 3500);
  };

  const lines = selectedFile.content.split('\n');

  return (
    <div className="max-w-6xl space-y-5">
      <header className="pb-5 border-b border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-[13px] font-medium tracking-wide text-[#8E9BAE]">
            Rust Source Repository
          </h1>
          <span className="text-[12px] font-mono text-[#5A6577]">
            {primaryFiles.length} files · {svgFiles.length} SVGs
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center bg-white/[0.03] border border-white/[0.07] rounded-full p-0.5">
            <button
              type="button"
              onClick={() => setMode('files')}
              className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'files'
                  ? 'bg-[#C8AA6E]/[0.14] text-[#ECF1F7]'
                  : 'text-[#8E9BAE] hover:text-[#ECF1F7]'
              }`}
            >
              Source Files
            </button>
            <button
              type="button"
              onClick={() => setMode('icons')}
              className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'icons'
                  ? 'bg-[#C8AA6E]/[0.14] text-[#ECF1F7]'
                  : 'text-[#8E9BAE] hover:text-[#ECF1F7]'
              }`}
            >
              Hugeicons Manifest ({svgFiles.length})
            </button>
          </div>

          <button
            type="button"
            onClick={handleDownloadZip}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-[7px] bg-[#C8AA6E] hover:bg-[#D6BC85] text-[#0A0D12] font-semibold text-[12px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HugeIcon name="folder" solid size={13} />
            <span>Download Project (.zip)</span>
          </button>
        </div>
      </header>

      {exportNote && (
        <div role="status" className="flex items-center gap-2 text-[12px] text-[#0AC8B9]">
          <HugeIcon name="check-circle" solid size={14} />
          <span>{exportNote}</span>
        </div>
      )}

      {mode === 'icons' ? (
        <section className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 divide-y md:divide-y-0 border-t border-white/[0.06]">
            {HUGEICON_PAIRS.map((pair) => (
              <div
                key={pair.name}
                className="py-4 border-b border-white/[0.06] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-[13px] font-semibold font-mono text-[#ECF1F7]">
                      {pair.name}
                    </h3>
                    <p className="text-[12px] text-[#8E9BAE] mt-0.5">{pair.usage}</p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-[6px] bg-white/[0.03] border border-white/[0.07] flex items-center justify-center text-[#8E9BAE]">
                        <HugeIcon name={pair.name} solid={false} size={18} />
                      </div>
                      <span className="text-[10px] font-mono text-[#5A6577]">stroke</span>
                    </div>
                    <div className="flex flex-col items-center gap-1">
                      <div className="w-8 h-8 rounded-[6px] bg-[#C8AA6E]/[0.08] border border-[#C8AA6E]/30 flex items-center justify-center text-[#C8AA6E]">
                        <HugeIcon name={pair.name} solid size={18} />
                      </div>
                      <span className="text-[10px] font-mono text-[#C8AA6E]">solid</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] font-mono">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPath(pair.strokeFile);
                      setMode('files');
                    }}
                    className="text-left text-[#5A6577] hover:text-[#0AC8B9] transition-colors cursor-pointer"
                  >
                    {pair.strokeFile}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPath(pair.solidFile);
                      setMode('files');
                    }}
                    className="text-left text-[#5A6577] hover:text-[#C8AA6E] transition-colors cursor-pointer"
                  >
                    {pair.solidFile}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-[248px_minmax(0,1fr)] gap-6 items-start">
          {/* File Tree */}
          <nav aria-label="Rust repository files" className="space-y-4">
            <div>
              <h2 className="px-2 pb-1.5 text-[10px] font-medium tracking-[0.12em] uppercase text-[#5A6577]">
                Crate Files
              </h2>
              <div className="space-y-0.5">
                {primaryFiles.map((file) => {
                  const active = file.path === selectedFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-[6px] text-[12px] font-mono transition-colors truncate cursor-pointer ${
                        active
                          ? 'bg-[#C8AA6E]/[0.10] text-[#C8AA6E] font-medium'
                          : 'text-[#8E9BAE] hover:text-[#ECF1F7] hover:bg-white/[0.03]'
                      }`}
                    >
                      {file.path}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-3 border-t border-white/[0.06]">
              <h2 className="px-2 pb-1.5 text-[10px] font-medium tracking-[0.12em] uppercase text-[#5A6577]">
                assets/icons ({svgFiles.length})
              </h2>
              <div className="max-h-56 overflow-y-auto space-y-0.5">
                {svgFiles.map((file) => {
                  const active = file.path === selectedFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`w-full text-left px-2.5 py-1 rounded-[6px] text-[11px] font-mono transition-colors truncate cursor-pointer ${
                        active
                          ? 'bg-[#0AC8B9]/[0.12] text-[#0AC8B9] font-medium'
                          : 'text-[#8E9BAE] hover:text-[#ECF1F7] hover:bg-white/[0.03]'
                      }`}
                    >
                      {file.path.replace('assets/icons/', '')}
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>

          {/* Code Viewer */}
          <section className="border-l border-white/[0.06] lg:pl-6 min-w-0">
            <div className="pb-3 border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-mono text-[12.5px] font-semibold text-[#ECF1F7] truncate">
                  tft-lite-launcher/{selectedFile.path}
                </div>
                <p className="text-[12px] text-[#5A6577] mt-0.5">{selectedFile.description}</p>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="text-[11.5px] font-mono tabular-nums text-[#5A6577]">
                  {lines.length} lines
                </span>
                <button
                  type="button"
                  onClick={handleCopyFile}
                  className="px-3 py-1.5 rounded-[7px] bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-[12px] font-medium text-[#ECF1F7] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedPath === selectedFile.path ? 'Copied' : 'Copy File'}
                </button>
              </div>
            </div>

            <div className="pt-3 overflow-x-auto max-h-[560px] overflow-y-auto font-mono text-[12px] leading-5">
              <table className="w-full border-collapse">
                <tbody>
                  {lines.map((line, index) => (
                    <tr key={index} className="hover:bg-white/[0.02]">
                      <td className="select-none pr-4 text-right text-[#5A6577] tabular-nums w-10 align-top">
                        {index + 1}
                      </td>
                      <td className="text-[#ECF1F7] whitespace-pre">{line}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
