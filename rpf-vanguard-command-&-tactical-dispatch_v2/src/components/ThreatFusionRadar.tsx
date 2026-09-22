import React from 'react';
import { ThreatData } from '../types/tactical';
import { Radar, Eye, Flame, Wind, FileCheck, AlertTriangle } from 'lucide-react';

interface Props {
  threat: ThreatData;
  masterIndex: number; // 0..1
  isCritical: boolean;
  onSignPacket: () => void;
  onOpenComparativeModal: () => void;
}

export const ThreatFusionRadar: React.FC<Props> = ({
  threat,
  masterIndex,
  isCritical,
  onSignPacket,
  onOpenComparativeModal,
}) => {
  const indexScore = Math.min(100, Math.max(0, masterIndex * 100));
  const isExplosive = threat.category === 'EXPLOSIVE_DEVICE';
  const isNarcotic = threat.category === 'NARCOTICS_CONTRABAND';

  // Circular gauge calculations
  const radius = 54;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  // Arc angle: 270 degrees sweep
  const sweepFraction = 0.75;
  const strokeDashoffset = circumference * (1 - (masterIndex * sweepFraction));

  // Determine theme color for gauge
  const accentColor = isExplosive ? '#FF1744' : isNarcotic ? '#A855F7' : '#00E5FF';

  return (
    <div className={`bg-[#161F30] border rounded-lg p-3 text-slate-100 flex flex-col justify-between h-full select-none transition-colors ${
      isExplosive ? 'border-[#FF1744] hazard-glow' : isNarcotic ? 'border-purple-500 ring-1 ring-purple-500/40' : 'border-[#22324D]'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center space-x-2">
          <Radar className={`w-4 h-4 ${isExplosive ? 'text-[#FF1744] animate-spin' : isNarcotic ? 'text-purple-400' : 'text-[#00E5FF]'}`} />
          <span className="font-mono-tactical text-xs font-bold tracking-wider text-white">
            NEUROSYMBOLIC THREAT FUSION
          </span>
        </div>

        <div className="flex items-center space-x-1.5">
          <button
            onClick={onOpenComparativeModal}
            className="px-2 py-1 rounded bg-[#0A0E17] border border-cyan-700/80 text-[10px] font-mono-tactical text-cyan-300 hover:text-white hover:border-cyan-400 transition-colors"
            title="Open side-by-side comparative inspection card"
          >
            TAXONOMY
          </button>

          <button
            onClick={onSignPacket}
            className={`px-2.5 py-1 rounded font-mono-tactical text-[10px] font-bold flex items-center space-x-1 transition-all ${
              isExplosive
                ? 'bg-[#FF1744] text-white hover:bg-red-600 shadow-md animate-bounce'
                : isNarcotic
                ? 'bg-purple-600 text-white hover:bg-purple-500 shadow-md'
                : 'bg-[#00E5FF] text-black hover:bg-cyan-400'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            <span>SIGN PACKET</span>
          </button>
        </div>
      </div>

      {/* Classification Pill Bar */}
      <div className="mb-1 flex items-center justify-between">
        <div className="text-[10px] font-mono-tactical text-slate-400">
          CLASSIFICATION:
        </div>
        <div>
          {isExplosive ? (
            <span className="bg-red-500/20 text-[#FF1744] border border-red-500/40 px-2 py-0.5 rounded text-[10px] font-bold flex items-center space-x-1 animate-pulse">
              <span>⚠️</span>
              <span>EXPLOSIVE CLASS 1.1</span>
            </span>
          ) : isNarcotic ? (
            <span className="bg-purple-500/20 text-purple-300 border border-purple-500/40 px-2 py-0.5 rounded text-[10px] font-bold flex items-center space-x-1">
              <span>🌿</span>
              <span>NARCOTICS SCHEDULE I</span>
            </span>
          ) : (
            <span className="bg-cyan-500/20 text-[#00E5FF] px-2 py-0.5 rounded text-[10px] font-bold">
              NOMINAL CLEAR
            </span>
          )}
        </div>
      </div>

      {/* Radial Master Threat Index Meter */}
      <div className="flex items-center justify-center my-1 relative">
        <svg width="130" height="130" className="rotate-[135deg]">
          {/* Background Track Arc */}
          <circle
            cx="65"
            cy="65"
            r={radius}
            stroke="#1e293b"
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - sweepFraction)}
            strokeLinecap="round"
          />
          {/* Active Threat Score Arc */}
          <circle
            cx="65"
            cy="65"
            r={radius}
            stroke={accentColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500 ease-out"
          />
        </svg>

        {/* Center Readout */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className={`font-mono-tactical text-2xl font-black ${
            isExplosive ? 'text-[#FF1744]' : isNarcotic ? 'text-purple-400' : 'text-[#00E5FF]'
          }`}>
            {indexScore.toFixed(1)}
          </span>
          <span className="text-[9px] font-mono-tactical text-slate-400 tracking-wider">
            FUSION INDEX
          </span>
          {isCritical && (
            <span className={`text-[8px] font-mono-tactical font-bold flex items-center mt-0.5 ${
              isExplosive ? 'text-[#FF1744]' : 'text-purple-300'
            }`}>
              <AlertTriangle className="w-2.5 h-2.5 mr-0.5" />
              {isExplosive ? 'CODE RED' : 'CODE AMBER'}
            </span>
          )}
        </div>
      </div>

      {/* Sensor Breakdown Gauges (Weighted Components) */}
      <div className="space-y-1.5 mt-1">
        {/* 1. Optical Visual Detection (45% Weight) */}
        <div className="bg-[#0A0E17] border border-slate-800 rounded p-1.5 text-[10px] font-mono-tactical">
          <div className="flex justify-between items-center text-slate-400 mb-0.5">
            <div className="flex items-center space-x-1">
              <Eye className="w-3 h-3 text-[#00E5FF]" />
              <span className="font-bold text-[9px]">OPTICAL CONTOUR (45%)</span>
            </div>
            <span className="text-[#00E5FF] font-bold">
              {(threat.visualConfidence * 100).toFixed(1)}%
            </span>
          </div>
          <div className="text-white text-[10px] font-semibold truncate">
            {threat.visualTargetClassification}
          </div>
          <div className="text-slate-400 text-[9px] truncate">
            {threat.visualContourDescription}
          </div>
          <div className="w-full bg-slate-800 h-1 rounded overflow-hidden mt-1">
            <div 
              className="bg-[#00E5FF] h-full transition-all duration-300"
              style={{ width: `${threat.visualConfidence * 100}%` }}
            />
          </div>
        </div>

        {/* 2. Radiometric Thermal Core (35% Weight) */}
        <div className="bg-[#0A0E17] border border-slate-800 rounded p-1.5 text-[10px] font-mono-tactical">
          <div className="flex justify-between items-center text-slate-400 mb-0.5">
            <div className="flex items-center space-x-1">
              <Flame className="w-3 h-3 text-[#FF3D00]" />
              <span className="font-bold text-[9px]">RADIOMETRIC THERMAL (35%)</span>
            </div>
            <span className={`font-bold ${isExplosive ? 'text-[#FF3D00]' : 'text-cyan-300'}`}>
              +{threat.thermalDeltaC.toFixed(1)}°C ΔT
            </span>
          </div>
          <div className="text-white text-[10px] font-semibold truncate">
            {threat.thermalGradientCheck}
          </div>
          <div className="text-slate-400 text-[9px] truncate">
            Spot: {threat.peakSpotTempC.toFixed(1)}°C (Axle: {threat.baselineTempC.toFixed(1)}°C)
          </div>
          <div className="w-full bg-slate-800 h-1 rounded overflow-hidden mt-1">
            <div 
              className={`h-full transition-all duration-300 ${isExplosive ? 'bg-[#FF3D00]' : 'bg-cyan-400'}`}
              style={{ width: `${Math.min(100, (threat.thermalDeltaC / 50) * 100)}%` }}
            />
          </div>
        </div>

        {/* 3. Vapor Sniffer (20% Weight) */}
        <div className="bg-[#0A0E17] border border-slate-800 rounded p-1.5 text-[10px] font-mono-tactical">
          <div className="flex justify-between items-center text-slate-400 mb-0.5">
            <div className="flex items-center space-x-1">
              <Wind className="w-3 h-3 text-[#FFB300]" />
              <span className="font-bold text-[9px]">CHEMICAL PRECURSOR (20%)</span>
            </div>
            <span className="text-amber-400 font-bold">
              {threat.gasConcentrationPpm.toFixed(1)} PPM
            </span>
          </div>
          <div className="text-white text-[10px] font-semibold truncate">
            {threat.chemicalFingerprintType}
          </div>
          <div className="text-slate-400 text-[9px] truncate">
            {threat.chemicalFingerprintDetails}
          </div>
          <div className="w-full bg-slate-800 h-1 rounded overflow-hidden mt-1">
            <div 
              className="bg-[#FFB300] h-full transition-all duration-300"
              style={{ width: `${Math.min(100, (threat.gasConcentrationPpm / 60) * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
