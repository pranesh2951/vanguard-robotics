import React from 'react';
import { ThreatData } from '../types/tactical';
import { 
  X, 
  ShieldAlert, 
  Flame, 
  Wind, 
  Boxes, 
  CheckCircle2, 
  AlertTriangle,
  Radio,
  FileSpreadsheet,
  Zap
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  currentThreat: ThreatData;
}

export const ForensicComparativeModal: React.FC<Props> = ({
  isOpen,
  onClose,
  currentThreat,
}) => {
  if (!isOpen) return null;

  const isExplosive = currentThreat.category === 'EXPLOSIVE_DEVICE';
  const isNarcotic = currentThreat.category === 'NARCOTICS_CONTRABAND';

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-3 sm:p-6 animate-fade-in font-mono-tactical">
      <div className="bg-[#0A0E17] border-2 border-[#00E5FF] rounded-lg max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="bg-[#111827] border-b border-slate-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-1.5 rounded bg-cyan-950/80 border border-cyan-700 text-[#00E5FF]">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white tracking-wider flex items-center space-x-2">
                <span>VANGUARD THREAT TAXONOMY: COMPARATIVE FORENSIC MATRIX</span>
                <span className="text-[10px] bg-cyan-950 text-[#00E5FF] border border-cyan-800 px-1.5 py-0.5 rounded">
                  NEUROSYMBOLIC EDGE AI
                </span>
              </h2>
              <p className="text-[10px] text-slate-400">
                Spectroscopic, Radiometric &amp; Morphological Differentiation (RPF Protocol 2026.4B)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Active Scan Banner */}
        <div className={`px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs ${
          isExplosive 
            ? 'bg-red-950/40 border-red-800 text-red-200' 
            : isNarcotic 
            ? 'bg-purple-950/40 border-purple-800 text-purple-200' 
            : 'bg-cyan-950/40 border-cyan-800 text-cyan-200'
        }`}>
          <div className="flex items-center space-x-2 font-bold">
            <Zap className={`w-4 h-4 ${isExplosive ? 'text-[#FF1744] animate-pulse' : isNarcotic ? 'text-purple-400' : 'text-[#00E5FF]'}`} />
            <span>ACTIVE LIVE SENSOR MATCH:</span>
            <span className={`px-2 py-0.5 rounded font-black text-[11px] ${
              isExplosive
                ? 'bg-[#FF1744] text-white animate-pulse'
                : isNarcotic
                ? 'bg-purple-600 text-white'
                : 'bg-cyan-500 text-black'
            }`}>
              {currentThreat.codeClass}
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-300">
            DISPATCH ROUTE: <span className="font-bold text-white underline">{currentThreat.dispatchTarget}</span>
          </div>
        </div>

        {/* Comparative Side-by-Side Table Matrix */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Column A: Explosive Threat Profile */}
            <div className={`rounded-lg border p-3 flex flex-col transition-all ${
              isExplosive 
                ? 'bg-red-950/20 border-[#FF1744] ring-1 ring-[#FF1744]/50 shadow-lg shadow-red-900/20' 
                : 'bg-[#111827] border-slate-800 opacity-80'
            }`}>
              {/* Profile Header */}
              <div className="flex items-center justify-between border-b border-red-900/50 pb-2 mb-3">
                <div className="flex items-center space-x-2">
                  <ShieldAlert className="w-5 h-5 text-[#FF1744]" />
                  <div>
                    <span className="text-xs font-black tracking-wider text-[#FF1744] block">
                      EXPLOSIVE THREAT PROFILE
                    </span>
                    <span className="text-[10px] text-slate-400">CLASS 1.1 ORDNANCE / IED</span>
                  </div>
                </div>
                {isExplosive && (
                  <span className="text-[9px] bg-red-600 text-white font-bold px-1.5 py-0.5 rounded">
                    ACTIVE MATCH
                  </span>
                )}
              </div>

              {/* Criterion 1: Visual & Morphological Contour */}
              <div className="space-y-3 text-[11px]">
                <div className="bg-[#0A0E17] border border-red-900/30 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                    <Boxes className="w-3.5 h-3.5 text-[#FF1744]" />
                    <span className="font-bold text-[10px] text-white">1. VISUAL OBJECT CONTOUR:</span>
                  </div>
                  <p className="text-slate-300 leading-snug">
                    Taped or sealed rectangular packages, visible multi-strand wire harness, electronic timer board, exposed detonator pins, independent lithium/9V battery power cell.
                  </p>
                  <div className="mt-1.5 text-[10px] text-red-400 font-semibold bg-red-950/30 px-1.5 py-0.5 rounded border border-red-900/40">
                    Contour Metric: Rigid mechanical/electronic assembly
                  </div>
                </div>

                {/* Criterion 2: Radiometric Thermal Gradient */}
                <div className="bg-[#0A0E17] border border-red-900/30 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                    <Flame className="w-3.5 h-3.5 text-[#FF3D00]" />
                    <span className="font-bold text-[10px] text-white">2. THERMAL GRADIENT CHECK:</span>
                  </div>
                  <p className="text-slate-300 leading-snug">
                    Elevated localized thermal hotspot: <span className="text-[#FF3D00] font-bold">ΔT &gt; +15.0°C to +45.0°C</span> above train axle baseline.
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Physics: Dissipating active microcontrollers, battery internal resistance, or exothermic chemical reaction decomposition.
                  </p>
                </div>

                {/* Criterion 3: Chemical Precursor Fingerprint */}
                <div className="bg-[#0A0E17] border border-red-900/30 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                    <Wind className="w-3.5 h-3.5 text-amber-400" />
                    <span className="font-bold text-[10px] text-white">3. CHEMICAL TRACE PRECURSOR:</span>
                  </div>
                  <p className="text-slate-300 leading-snug">
                    Nitrated oxidizers, ammonium nitrate, TATP/TNT vapor traces, and sharp volatile organic nitrogen dioxide (NO2) spikes.
                  </p>
                  <div className="mt-1.5 text-[10px] text-amber-300 font-semibold bg-amber-950/30 px-1.5 py-0.5 rounded border border-amber-900/40">
                    Spectroscopy: Nitro-Oxidizer Precursor (High VOC Spike)
                  </div>
                </div>

                {/* Criterion 4: Threat Escalation Response */}
                <div className="bg-red-950/40 border border-red-800 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-red-300 mb-1">
                    <Radio className="w-3.5 h-3.5 text-[#FF1744]" />
                    <span className="font-bold text-[10px]">4. ESCALATION PROTOCOL:</span>
                  </div>
                  <div className="text-white font-bold text-xs mb-1">
                    CODE RED: IMMINENT DETONATION HAZARD
                  </div>
                  <ul className="text-[10px] text-red-200 list-disc list-inside space-y-0.5">
                    <li>Automated 50m standoff corridor lockdown</li>
                    <li>Loud acoustic tactical siren trigger</li>
                    <li>Immediate quadruped actuator freeze / halt</li>
                    <li>Direct alert dispatch to BDDS Squad &amp; RPF Command</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Column B: Narcotics Contraband Profile */}
            <div className={`rounded-lg border p-3 flex flex-col transition-all ${
              isNarcotic 
                ? 'bg-purple-950/20 border-purple-500 ring-1 ring-purple-500/50 shadow-lg shadow-purple-900/20' 
                : 'bg-[#111827] border-slate-800 opacity-80'
            }`}>
              {/* Profile Header */}
              <div className="flex items-center justify-between border-b border-purple-900/50 pb-2 mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-lg">🌿</span>
                  <div>
                    <span className="text-xs font-black tracking-wider text-purple-400 block">
                      NARCOTICS CONTRABAND PROFILE
                    </span>
                    <span className="text-[10px] text-slate-400">SCHEDULE I / NDPS CONCEALMENT</span>
                  </div>
                </div>
                {isNarcotic && (
                  <span className="text-[9px] bg-purple-600 text-white font-bold px-1.5 py-0.5 rounded">
                    ACTIVE MATCH
                  </span>
                )}
              </div>

              {/* Criterion 1: Visual & Morphological Contour */}
              <div className="space-y-3 text-[11px]">
                <div className="bg-[#0A0E17] border border-purple-900/30 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                    <Boxes className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-bold text-[10px] text-white">1. VISUAL OBJECT CONTOUR:</span>
                  </div>
                  <p className="text-slate-300 leading-snug">
                    Concealed non-metallic compression bricks, organic wrap masking (carbon paper, plastic tape, multi-layer polyethylene seal), tucked behind hollow axle beams.
                  </p>
                  <div className="mt-1.5 text-[10px] text-purple-300 font-semibold bg-purple-950/30 px-1.5 py-0.5 rounded border border-purple-900/40">
                    Contour Metric: Compressed non-conductive contraband slab
                  </div>
                </div>

                {/* Criterion 2: Radiometric Thermal Gradient */}
                <div className="bg-[#0A0E17] border border-purple-900/30 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                    <Flame className="w-3.5 h-3.5 text-cyan-400" />
                    <span className="font-bold text-[10px] text-white">2. THERMAL GRADIENT CHECK:</span>
                  </div>
                  <p className="text-slate-300 leading-snug">
                    Neutral / ambient thermal gradient: <span className="text-cyan-300 font-bold">ΔT ≈ 0.0°C to +2.0°C</span> (no internal thermal radiation).
                  </p>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Physics: Passive organic mass without active electronics, timing circuits, or exothermic reaction decay.
                  </p>
                </div>

                {/* Criterion 3: Chemical Precursor Fingerprint */}
                <div className="bg-[#0A0E17] border border-purple-900/30 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
                    <Wind className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-bold text-[10px] text-white">3. CHEMICAL TRACE PRECURSOR:</span>
                  </div>
                  <p className="text-slate-300 leading-snug">
                    High-affinity alkaloid vapor detection: opioid/cannabinoid/alkaloid trace markers and acetic anhydride refining precursors.
                  </p>
                  <div className="mt-1.5 text-[10px] text-purple-300 font-semibold bg-purple-950/30 px-1.5 py-0.5 rounded border border-purple-900/40">
                    Spectroscopy: High-Affinity Alkaloid / Plant Extract Vapor
                  </div>
                </div>

                {/* Criterion 4: Threat Escalation Response */}
                <div className="bg-purple-950/40 border border-purple-800 rounded p-2.5">
                  <div className="flex items-center space-x-1.5 text-purple-300 mb-1">
                    <Radio className="w-3.5 h-3.5 text-purple-400" />
                    <span className="font-bold text-[10px]">4. ESCALATION PROTOCOL:</span>
                  </div>
                  <div className="text-white font-bold text-xs mb-1">
                    CODE AMBER: CONTRABAND CONCEALMENT
                  </div>
                  <ul className="text-[10px] text-purple-200 list-disc list-inside space-y-0.5">
                    <li>Covert tactical logging &amp; photo capture</li>
                    <li>GPS coordinates pinned silently to train bogie index</li>
                    <li><strong className="text-amber-300">NO SIREN TRIGGER</strong> (prevents tipping off smuggling syndicates)</li>
                    <li>Discreet alert dispatch to NCB Investigation &amp; RPF CID</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-[#111827] border-t border-slate-800 px-4 py-2.5 flex items-center justify-between text-xs">
          <div className="flex items-center space-x-2 text-slate-400 text-[11px]">
            <CheckCircle2 className="w-4 h-4 text-[#00E676]" />
            <span>Multi-modal edge verification compliant with Bureau of Police Research and RPF Standards.</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-[#00E5FF] hover:bg-cyan-400 text-black font-bold text-xs rounded transition-colors"
          >
            RETURN TO COMMAND TERMINAL
          </button>
        </div>
      </div>
    </div>
  );
};
