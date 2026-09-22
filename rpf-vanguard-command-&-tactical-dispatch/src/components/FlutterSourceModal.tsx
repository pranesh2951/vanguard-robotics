import React, { useState, useEffect } from 'react';
import { X, Copy, Check, Download, FileCode, Terminal, CheckCircle2 } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export const FlutterSourceModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [sourceCode, setSourceCode] = useState<string>('Loading Flutter source code...');

  useEffect(() => {
    if (isOpen) {
      fetch('/main.dart')
        .then((res) => res.text())
        .then((code) => setSourceCode(code))
        .catch((err) => {
          console.error('Failed to load /main.dart', err);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(sourceCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([sourceCode], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'main.dart';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-[#0A0E17] border-2 border-[#00E5FF] rounded-lg max-w-5xl w-full h-[88vh] flex flex-col shadow-2xl overflow-hidden font-mono-tactical">
        {/* Header */}
        <div className="bg-[#111827] border-b border-slate-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileCode className="w-5 h-5 text-[#00E5FF]" />
            <div>
              <h2 className="text-sm font-bold text-white tracking-wider flex items-center space-x-2">
                <span>FLUTTER DART IMPLEMENTATION: main.dart</span>
                <span className="text-[10px] bg-cyan-950 text-[#00E5FF] border border-cyan-800 px-1.5 py-0.2 rounded">
                  SINGLE-FILE PRODUCTION READY
                </span>
              </h2>
              <p className="text-[10px] text-slate-400">
                Target: Android / iOS / Rugged Android Field Tablets (Flutter 3.x+ / Dart 3.x+)
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded bg-[#161F30] border border-cyan-700 text-[#00E5FF] hover:bg-cyan-950/60 font-bold text-xs flex items-center space-x-1.5 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[#00E676]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'COPIED TO CLIPBOARD' : 'COPY ALL CODE'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-3 py-1.5 rounded bg-[#00E5FF] hover:bg-cyan-400 text-black font-bold text-xs flex items-center space-x-1.5 transition-colors shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>DOWNLOAD main.dart</span>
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
        <div className="bg-[#161F30]/70 border-b border-slate-800 px-4 py-2 flex flex-wrap items-center gap-4 text-[10px] text-slate-300">
          <div className="flex items-center space-x-1 text-[#00E676]">
            <CheckCircle2 className="w-3 h-3" />
            <span>Zero Broken Dependencies (Pure Material &amp; Math)</span>
          </div>
          <div className="flex items-center space-x-1 text-[#00E676]">
            <CheckCircle2 className="w-3 h-3" />
            <span>Built-in Pure Dart SHA-256 Crypto Engine</span>
          </div>
          <div className="flex items-center space-x-1 text-[#00E676]">
            <CheckCircle2 className="w-3 h-3" />
            <span>2D Matrix QR Code Custom Painter</span>
          </div>
          <div className="flex items-center space-x-1 text-[#00E676]">
            <CheckCircle2 className="w-3 h-3" />
            <span>Flight-Stick &amp; AR LiDAR Canvas Painters</span>
          </div>
        </div>

        {/* Code Content Viewport */}
        <div className="flex-1 overflow-y-auto p-4 bg-[#05070A] text-slate-300 text-xs font-mono leading-relaxed select-text">
          <pre className="whitespace-pre">
            <code>{sourceCode}</code>
          </pre>
        </div>

        {/* CLI Quick Start Footer */}
        <div className="bg-[#111827] border-t border-slate-800 px-4 py-2.5 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>
              Quick test in Flutter: <code className="text-cyan-300">flutter create rpf_vanguard && cp main.dart rpf_vanguard/lib/main.dart && flutter run</code>
            </span>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
