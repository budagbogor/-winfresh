import React, { useState } from 'react';
import { OPTIMIZER_SCRIPT } from './constants';
import { TerminalIcon, CopyIcon, DownloadIcon, CheckIcon, ShieldIcon, BoltIcon } from './components/Icons';
import { StepCard } from './components/StepCard';

const App: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(OPTIMIZER_SCRIPT);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy", err);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([OPTIMIZER_SCRIPT], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'WinFresh_Optimizer.ps1';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-cyan-500/10 rounded-lg">
              <TerminalIcon className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">WinFresh Optimizer</h1>
              <p className="text-xs text-cyan-400/80 font-mono">PowerShell Generator</p>
            </div>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
            <span className="hidden sm:flex items-center gap-1.5">
              <ShieldIcon className="w-4 h-4 text-green-400" />
              Safe Mode
            </span>
            <span className="hidden sm:flex items-center gap-1.5">
              <BoltIcon className="w-4 h-4 text-yellow-400" />
              Fast RAM
            </span>
          </div>
        </div>
      </header>

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        <div className="grid lg:grid-cols-2 gap-8 h-full">
          
          {/* Left Column: Script Preview */}
          <div className="flex flex-col gap-4 min-h-[500px] lg:h-[calc(100vh-10rem)]">
            <div className="flex items-center justify-between">
              <h2 className="text-slate-200 font-semibold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                Generated Script
              </h2>
              <div className="flex gap-2">
                <button 
                  onClick={handleCopy}
                  className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-cyan-500/50 rounded-md text-sm font-medium transition-all text-slate-300"
                >
                  {copied ? <CheckIcon className="w-4 h-4 text-green-400" /> : <CopyIcon className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy Code"}
                </button>
                <button 
                  onClick={handleDownload}
                  className="flex items-center gap-2 px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-md text-sm font-medium transition-all shadow-lg shadow-cyan-500/20"
                >
                  <DownloadIcon className="w-4 h-4" />
                  Download .ps1
                </button>
              </div>
            </div>

            <div className="relative flex-grow bg-[#012456] rounded-xl border border-slate-700 overflow-hidden shadow-2xl">
              <div className="absolute top-0 left-0 right-0 h-8 bg-[#011B40] flex items-center px-4 gap-2 border-b border-white/10">
                <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                <div className="ml-4 text-[10px] font-mono text-slate-400">Administrator: Windows PowerShell</div>
              </div>
              <div className="absolute top-8 bottom-0 left-0 right-0 overflow-auto p-4 custom-scrollbar">
                <pre className="text-sm font-mono leading-relaxed">
                  <code>
                    {OPTIMIZER_SCRIPT.split('\n').map((line, i) => (
                      <div key={i} className="table-row">
                        <span className="table-cell select-none text-slate-600 text-right pr-4 w-8">{i + 1}</span>
                        <span className="table-cell whitespace-pre-wrap">
                          {line.startsWith('#') ? (
                            <span className="text-green-400/60 italic">{line}</span>
                          ) : line.includes('function') ? (
                            <span className="text-yellow-300">{line}</span>
                          ) : line.includes('Write-Host') ? (
                            <span>
                              <span className="text-cyan-300">Write-Host</span>
                              <span className="text-orange-300">{line.replace('Write-Host', '')}</span>
                            </span>
                          ) : (
                            <span className="text-slate-200">{line}</span>
                          )}
                        </span>
                      </div>
                    ))}
                  </code>
                </pre>
              </div>
            </div>
          </div>

          {/* Right Column: Instructions */}
          <div className="flex flex-col gap-6 lg:pl-8 lg:border-l lg:border-slate-800">
            <div>
              <h2 className="text-2xl font-bold text-white mb-2">Cara Menggunakan Script</h2>
              <p className="text-slate-400">Ikuti langkah mudah ini untuk membuat PC Anda lebih cepat tanpa instalasi software tambahan.</p>
            </div>

            <div className="flex flex-col gap-3">
              <StepCard number={1} title="Download atau Copy">
                Klik tombol <span className="text-cyan-400 font-mono">Download .ps1</span> atau Copy kode di samping.
              </StepCard>

              <StepCard number={2} title="Simpan Script">
                Jika copy manual: Buka Notepad, paste kode, lalu simpan dengan nama <span className="text-yellow-400 font-mono">WinFresh.ps1</span> (Pilih 'All Files').
              </StepCard>

              <StepCard number={3} title="Jalankan Script">
                Klik kanan file tersebut dan pilih <span className="text-green-400 font-semibold">"Run with PowerShell"</span>.
                <br/><br/>
                <span className="text-xs bg-slate-700/50 p-2 block rounded border border-slate-600">
                  <strong className="text-cyan-400">Penting:</strong> Jika muncul jendela <strong>User Account Control (Yes/No)</strong>, klik <strong className="text-green-400">Yes</strong> agar script bisa berjalan sebagai Administrator. Jendela lama mungkin tertutup dan jendela baru akan terbuka.
                </span>
              </StepCard>

              <StepCard number={4} title="Nikmati Hasilnya">
                Ketik angka <span className="font-bold text-white">5</span> untuk menjalankan semua optimasi.
              </StepCard>
            </div>

            <div className="mt-auto p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
              <h4 className="flex items-center gap-2 text-yellow-400 font-semibold mb-2">
                <ShieldIcon className="w-4 h-4" />
                Info Perbaikan
              </h4>
              <p className="text-sm text-yellow-200/70">
                Script ini telah diperbarui dengan fitur <strong>Auto-Elevation</strong>. Jika Anda lupa menjalankannya sebagai Admin, script akan otomatis meminta izin ulang (jendela pop-up Yes/No) alih-alih langsung tertutup.
              </p>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};

export default App;