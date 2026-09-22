import React, { useState } from 'react';
import { EvidenceRecord } from '../types/tactical';
import { Lock, QrCode, Cloud, CloudOff, CheckCircle2, ShieldAlert, X, Copy, Check } from 'lucide-react';

interface Props {
  incidentQueue: EvidenceRecord[];
  activeModalRecord: EvidenceRecord | null;
  onCloseModal: () => void;
  onSelectRecord: (record: EvidenceRecord) => void;
  isTunnelOffline: boolean;
}

export const CryptographicVault: React.FC<Props> = ({
  incidentQueue,
  activeModalRecord,
  onCloseModal,
  onSelectRecord,
  isTunnelOffline,
}) => {
  const [copiedHash, setCopiedHash] = useState(false);
  const unSyncedCount = incidentQueue.filter(i => !i.isSynced).length;

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(true);
    setTimeout(() => setCopiedHash(false), 2000);
  };

  return (
    <div className="bg-[#161F30] border border-[#22324D] rounded-lg p-3 text-slate-100 flex flex-col h-full select-none">
      {/* Vault Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center space-x-2">
          <Lock className="w-4 h-4 text-[#00E5FF]" />
          <span className="font-mono-tactical text-xs font-bold tracking-wider text-white">
            CRYPTOGRAPHIC AUDIT VAULT
          </span>
        </div>

        <div className="flex items-center space-x-1.5 text-[10px] font-mono-tactical">
          {isTunnelOffline ? (
            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-[#FFB300] border border-amber-500/30 flex items-center space-x-1">
              <CloudOff className="w-3 h-3" />
              <span>{unSyncedCount} QUEUED</span>
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-[#00E676] border border-emerald-500/30 flex items-center space-x-1">
              <Cloud className="w-3 h-3" />
              <span>ALL SYNCED</span>
            </span>
          )}
        </div>
      </div>

      {/* Incident Queue List */}
      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1">
        {incidentQueue.length === 0 ? (
          <div className="text-center py-6 text-slate-500 text-xs font-mono-tactical">
            NO FORENSIC INCIDENTS LOGGED IN CURRENT SHIFT
          </div>
        ) : (
          incidentQueue.map((item) => {
            const isExp = item.threatCategory === 'EXPLOSIVE_DEVICE';
            const isNarc = item.threatCategory === 'NARCOTICS_CONTRABAND';

            return (
              <div
                key={item.incidentId}
                onClick={() => onSelectRecord(item)}
                className="bg-[#0A0E17] border border-slate-800 hover:border-cyan-500/50 rounded p-2 text-[10px] font-mono-tactical flex items-center justify-between cursor-pointer transition-colors group"
              >
                <div className="flex items-center space-x-2">
                  {isExp ? (
                    <ShieldAlert className="w-4 h-4 text-[#FF1744] flex-shrink-0 animate-pulse" />
                  ) : isNarc ? (
                    <span className="text-sm flex-shrink-0">🌿</span>
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-[#00E5FF] flex-shrink-0" />
                  )}
                  <div>
                    <div className="text-white font-bold flex items-center space-x-2">
                      <span>{item.incidentId}</span>
                      <span className={`text-[9px] px-1.5 py-0.5 rounded font-black ${
                        isExp 
                          ? 'bg-red-500/20 text-[#FF1744] border border-red-500/30' 
                          : isNarc 
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' 
                          : 'bg-cyan-500/20 text-[#00E5FF]'
                      }`}>
                        {isExp ? 'EXPLOSIVE [BDDS]' : isNarc ? 'NARCOTICS [NCB]' : 'NOMINAL'}
                      </span>
                      <span className="text-[9px] text-slate-400">
                        {(item.threatScore * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div className="text-slate-400 text-[9px] truncate max-w-[170px] sm:max-w-none">
                      {item.bogieId} | SHA: {item.sha256Signature.substring(0, 10)}...
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`text-[9px] font-bold ${
                    item.isSynced ? 'text-[#00E676]' : 'text-[#FFB300]'
                  }`}>
                    {item.isSynced ? 'SYNCED' : 'CACHED'}
                  </span>
                  <button
                    className="p-1 rounded bg-[#161F30] border border-slate-700 text-slate-300 group-hover:text-[#00E5FF] transition-colors"
                    title="View 2D QR Code & Forensic Evidence Handover"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Evidentiary Handover Modal Dialog (When active) */}
      {activeModalRecord && (
        <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 animate-fade-in">
          <div className="bg-[#161F30] border-2 border-[#00E5FF] rounded-lg max-w-xl w-full max-h-[92vh] overflow-y-auto p-4 text-slate-100 shadow-2xl relative font-mono-tactical">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-700 pb-2 mb-3">
              <div className="flex items-center space-x-2">
                <Lock className="w-5 h-5 text-[#00E5FF]" />
                <div>
                  <h3 className="text-sm font-bold text-white tracking-wider">
                    EVIDENTIARY HANDOVER VAULT (RPF PROTOCOL)
                  </h3>
                  <p className="text-[10px] text-slate-400">
                    COURT-ADMISSIBLE FORENSIC AUDIT RECORD &amp; CRYPTO CHAIN OF CUSTODY
                  </p>
                </div>
              </div>
              <button
                onClick={onCloseModal}
                className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Classification Target Banner */}
            <div className={`p-2.5 rounded border mb-3 flex items-center justify-between text-xs ${
              activeModalRecord.threatCategory === 'EXPLOSIVE_DEVICE'
                ? 'bg-red-950/40 border-red-700 text-red-100'
                : activeModalRecord.threatCategory === 'NARCOTICS_CONTRABAND'
                ? 'bg-purple-950/40 border-purple-700 text-purple-100'
                : 'bg-cyan-950/40 border-cyan-700 text-cyan-100'
            }`}>
              <div className="flex items-center space-x-2">
                <span className="text-base">
                  {activeModalRecord.threatCategory === 'EXPLOSIVE_DEVICE' ? '⚠️' : '🌿'}
                </span>
                <div>
                  <div className="font-bold text-[11px]">
                    {activeModalRecord.classification}
                  </div>
                  <div className="text-[9px] text-slate-300">
                    CATEGORY: <span className="font-bold text-white">{activeModalRecord.threatCategory}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[9px] text-slate-400 block">DISPATCH ROUTE:</span>
                <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                  activeModalRecord.threatCategory === 'EXPLOSIVE_DEVICE'
                    ? 'bg-[#FF1744] text-white'
                    : 'bg-purple-600 text-white'
                }`}>
                  {activeModalRecord.dispatchTarget}
                </span>
              </div>
            </div>

            {/* Forensic Metadata Readout */}
            <div className="space-y-1.5 bg-[#0A0E17] border border-slate-800 rounded p-3 text-[11px] mb-3">
              <div className="flex justify-between">
                <span className="text-slate-400">INCIDENT ID:</span>
                <span className="text-white font-bold">{activeModalRecord.incidentId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">DEVICE / BOT ID:</span>
                <span className="text-[#00E5FF] font-bold">{activeModalRecord.deviceId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">SIGNING OFFICER:</span>
                <span className="text-white font-bold">{activeModalRecord.officerBadgeId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">UTC TIMESTAMP:</span>
                <span className="text-white">{activeModalRecord.timestamp}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">TARGET BOGIE:</span>
                <span className="text-amber-400 font-bold">{activeModalRecord.bogieId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">FUSED THREAT SCORE:</span>
                <span className="text-[#FF1744] font-bold">
                  {(activeModalRecord.threatScore * 100).toFixed(1)} / 100
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">THERMAL SIGNATURE:</span>
                <span className={`font-bold ${
                  activeModalRecord.threatCategory === 'EXPLOSIVE_DEVICE' ? 'text-[#FF3D00]' : 'text-cyan-300'
                }`}>
                  +{activeModalRecord.thermalDelta.toFixed(1)}°C ΔT (
                  {activeModalRecord.threatCategory === 'EXPLOSIVE_DEVICE' ? 'Active Circuit Hotspot' : 'Ambient Passive Density'}
                  )
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">CHEMICAL SIGNATURE:</span>
                <span className="text-amber-400 font-bold">
                  {activeModalRecord.gasPpm.toFixed(1)} PPM ({activeModalRecord.chemicalSignature})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">VISUAL CONTOUR:</span>
                <span className="text-slate-200 font-semibold truncate max-w-[280px]">
                  {activeModalRecord.visualContour}
                </span>
              </div>
            </div>

            {/* SHA-256 Signature Box */}
            <div className="bg-black/60 border border-cyan-800/80 rounded p-2 mb-3">
              <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1">
                <span className="font-bold text-[#00E5FF]">SHA-256 DIGITAL SIGNATURE HASH:</span>
                <button
                  onClick={() => handleCopy(activeModalRecord.sha256Signature)}
                  className="text-slate-400 hover:text-white flex items-center space-x-1"
                >
                  {copiedHash ? <Check className="w-3 h-3 text-[#00E676]" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedHash ? 'COPIED' : 'COPY'}</span>
                </button>
              </div>
              <div className="text-[10px] text-cyan-300 break-all select-all font-mono">
                {activeModalRecord.sha256Signature}
              </div>
            </div>

            {/* Cryptographic JSON Payload Preview */}
            <div className="bg-[#0A0E17] border border-slate-800 rounded p-2 mb-3">
              <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1">
                <span className="font-bold text-amber-300">CRYPTOGRAPHIC AUDIT PAYLOAD (JSON):</span>
                <button
                  onClick={() => handleCopy(JSON.stringify({
                    incident_id: activeModalRecord.incidentId,
                    device_id: activeModalRecord.deviceId,
                    officer_badge_id: activeModalRecord.officerBadgeId,
                    utc_timestamp: activeModalRecord.timestamp,
                    bogie_id: activeModalRecord.bogieId,
                    threat_category: activeModalRecord.threatCategory,
                    dispatch_target: activeModalRecord.dispatchTarget,
                    classification_code: activeModalRecord.classification,
                    fused_threat_score: Number(activeModalRecord.threatScore.toFixed(3)),
                    thermal_delta_celsius: activeModalRecord.thermalDelta,
                    chemical_precursor_ppm: activeModalRecord.gasPpm,
                    chemical_signature: activeModalRecord.chemicalSignature,
                    visual_contour: activeModalRecord.visualContour,
                    sha256_digital_signature: activeModalRecord.sha256Signature
                  }, null, 2))}
                  className="text-slate-400 hover:text-white flex items-center space-x-1 text-[9px]"
                >
                  <Copy className="w-2.5 h-2.5" />
                  <span>COPY JSON</span>
                </button>
              </div>
              <pre className="text-[9px] text-slate-300 bg-black/70 p-2 rounded max-h-32 overflow-y-auto overflow-x-auto font-mono">
{JSON.stringify({
  threat_category: activeModalRecord.threatCategory,
  dispatch_target: activeModalRecord.dispatchTarget,
  classification: activeModalRecord.classification,
  bogie_id: activeModalRecord.bogieId,
  thermal_delta_celsius: activeModalRecord.thermalDelta,
  chemical_signature: activeModalRecord.chemicalSignature,
  sha256_signature: activeModalRecord.sha256Signature
}, null, 2)}
              </pre>
            </div>

            {/* Simulated 2D Matrix QR Code for BDDS / Forensics */}
            <div className="flex flex-col items-center justify-center p-3 bg-white rounded-lg mb-3">
              <div className="w-32 h-32 bg-white flex flex-col items-center justify-center">
                <QrMatrixSvg hash={activeModalRecord.sha256Signature} size={128} />
              </div>
              <span className="text-slate-800 font-bold text-[9px] mt-1 text-center">
                SCAN FOR COURT-ADMISSIBLE CHAIN OF CUSTODY ({activeModalRecord.dispatchTarget})
              </span>
            </div>

            {/* Modal Actions */}
            <button
              onClick={onCloseModal}
              className="w-full py-2 bg-[#00E5FF] hover:bg-cyan-400 text-black font-bold text-xs rounded transition-colors"
            >
              CONFIRM EVIDENTIARY RECEIPT &amp; CLOSE
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// 2D Matrix QR Generator
const QrMatrixSvg: React.FC<{ hash: string; size: number }> = ({ hash, size }) => {
  const gridSize = 21;
  const cellSize = size / gridSize;
  const rects: React.ReactNode[] = [];

  // Helper for 7x7 corner finder patterns
  const addFinder = (startX: number, startY: number) => {
    for (let x = 0; x < 7; x++) {
      for (let y = 0; y < 7; y++) {
        const isDark = (x === 0 || x === 6 || y === 0 || y === 6) ||
                       (x >= 2 && x <= 4 && y >= 2 && y <= 4);
        if (isDark) {
          rects.push(
            <rect
              key={`finder-${startX}-${startY}-${x}-${y}`}
              x={(startX + x) * cellSize}
              y={(startY + y) * cellSize}
              width={cellSize}
              height={cellSize}
              fill="#000000"
            />
          );
        }
      }
    }
  };

  addFinder(0, 0);
  addFinder(gridSize - 7, 0);
  addFinder(0, gridSize - 7);

  // Timing lines
  for (let i = 7; i < gridSize - 7; i++) {
    if (i % 2 === 0) {
      rects.push(
        <rect key={`th-${i}`} x={i * cellSize} y={6 * cellSize} width={cellSize} height={cellSize} fill="#000" />,
        <rect key={`tv-${i}`} x={6 * cellSize} y={i * cellSize} width={cellSize} height={cellSize} fill="#000" />
      );
    }
  }

  // Data modules derived from hash string bytes
  let byteIdx = 0;
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if ((x < 8 && y < 8) || (x >= gridSize - 8 && y < 8) || (x < 8 && y >= gridSize - 8)) continue;
      if (x === 6 || y === 6) continue;

      const charCode = hash.charCodeAt(byteIdx % hash.length);
      const isDark = ((charCode >> ((x + y) % 8)) & 1) === 1;
      if (isDark) {
        rects.push(
          <rect
            key={`mod-${x}-${y}`}
            x={x * cellSize}
            y={y * cellSize}
            width={cellSize}
            height={cellSize}
            fill="#000000"
          />
        );
      }
      byteIdx++;
    }
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <rect width={size} height={size} fill="#ffffff" />
      {rects}
    </svg>
  );
};
