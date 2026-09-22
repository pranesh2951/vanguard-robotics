import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Download, Terminal, CheckCircle2, FileText } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const StreamlitSourceModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState(false);
  const [sourceCode, setSourceCode] = useState<string>('Loading Streamlit app.py source code...');

  useEffect(() => {
    if (isOpen) {
      fetch('/app.py')
        .then((res) => res.text())
        .then((code) => setSourceCode(code))
        .catch((err) => {
          console.error('Failed to load /app.py', err);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(sourceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleCopyCmd = () => {
    navigator.clipboard.writeText('pip install streamlit && streamlit run app.py');
    setCopiedCmd(true);
    setTimeout(() => setCopiedCmd(false), 2500);
  };

  const handleDownloadAppPy = () => {
    const blob = new Blob([sourceCode], { type: 'text/x-python;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'app.py';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadRequirements = () => {
    const content = '# RPF-VANGUARD Command & Tactical Dispatch\n# Install via: pip install -r requirements.txt\n# Run via: streamlit run app.py\n\nstreamlit>=1.30.0\n';
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'requirements.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-[#0A0E17] border-2 border-[#FF4B4B] rounded-lg max-w-5xl w-full h-[88vh] flex flex-col shadow-2xl overflow-hidden font-mono-tactical">
        {/* Header */}
        <div className="bg-[#111827] border-b border-slate-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-xl">🐍</span>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wider flex items-center space-x-2">
                <span>STREAMLIT COMPATIBLE VERSION: app.py &amp; main.py</span>
                <span className="text-[10px] bg-red-950 text-[#FF4B4B] border border-red-800 px-1.5 py-0.5 rounded font-bold">
                  PYTHON STREAMLIT
                </span>
              </h2>
              <p className="text-[10px] text-slate-400">
                Pure Python Streamlit Tactical Dispatch Terminal with Hashlib SHA-256 and SVG FLIR Viewport
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded bg-[#161F30] border border-red-700 text-[#FF4B4B] hover:bg-red-950/60 font-bold text-xs flex items-center space-x-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#00E676]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'COPIED TO CLIPBOARD' : 'COPY ALL CODE'}</span>
            </button>

            <button
              onClick={handleDownloadAppPy}
              className="px-3 py-1.5 rounded bg-[#FF4B4B] hover:bg-red-500 text-white font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>DOWNLOAD app.py</span>
            </button>

            <button
              onClick={handleDownloadRequirements}
              className="px-2.5 py-1.5 rounded bg-[#161F30] border border-slate-700 text-slate-300 hover:text-white font-bold text-xs flex items-center space-x-1 transition-colors"
              title="Download requirements.txt"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>requirements.txt</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Verification Summary Banner */}
        <div className="bg-[#161F30]/70 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center justify-between text-[10px] text-slate-300">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-1 text-[#00E676]">
              <CheckCircle2 className="w-3 h-3" />
              <span>Streamlit 1.30+ Compatible</span>
            </div>
            <div className="flex items-center space-x-1 text-[#00E676]">
              <CheckCircle2 className="w-3 h-3" />
              <span>Pure Python hashlib.sha256() Chain of Custody</span>
            </div>
            <div className="flex items-center space-x-1 text-[#00E676]">
              <CheckCircle2 className="w-3 h-3" />
              <span>Explosives vs. Narcotics Taxonomy Engine</span>
            </div>
            <div className="flex items-center space-x-1 text-[#00E676]">
              <CheckCircle2 className="w-3 h-3" />
              <span>2D Matrix QR Code &amp; CSV/JSON Ledger Export</span>
            </div>
          </div>

          <button
            onClick={handleCopyCmd}
            className="flex items-center space-x-1.5 px-2 py-0.5 rounded bg-black/60 border border-slate-700 hover:border-red-500 text-slate-300 font-mono text-[9px]"
          >
            <Terminal className="w-3 h-3 text-[#FF4B4B]" />
            <span>streamlit run app.py</span>
            {copiedCmd ? <Check className="w-2.5 h-2.5 text-[#00E676]" /> : <Copy className="w-2.5 h-2.5 text-slate-400" />}
          </button>
        </div>

        {/* Code Content Viewer */}
        <div className="flex-1 overflow-auto bg-[#070A10] p-4 text-[11px] leading-relaxed text-slate-200 select-text font-mono">
          <pre className="overflow-x-auto whitespace-pre">
            <code>{sourceCode}</code>
          </pre>
        </div>

        {/* Footer */}
        <div className="bg-[#111827] border-t border-slate-800 px-4 py-2.5 flex items-center justify-between text-[10px] text-slate-400">
          <div>
            Run anywhere locally with:{' '}
            <span className="text-[#00E5FF] font-bold">streamlit run app.py</span> (or{' '}
            <span className="text-[#00E5FF] font-bold">streamlit run main.py</span>)
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-white font-bold"
          >
            CLOSE VIEWER
          </button>
        </div>
      </div>
    </div>
  );
};
