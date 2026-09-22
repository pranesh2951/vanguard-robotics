import React from 'react';
import { 
  Shield, 
  Wifi, 
  WifiOff, 
  UserCheck, 
  Clock, 
  Volume2, 
  VolumeX, 
  FileCode,
  Tablet,
  Smartphone
} from 'lucide-react';
import { TelemetryData, UserRole } from '../types/tactical';
import { tacticalAudio } from '../utils/sound';

interface Props {
  telemetry: TelemetryData;
  isHazard: boolean;
  onToggleTunnelMode: () => void;
  onToggleRole: () => void;
  onOpenFlutterModal: () => void;
  onOpenStreamlitModal: () => void;
  deviceMode: 'tablet' | 'mobile';
  onToggleDeviceMode: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const TopTacticalBar: React.FC<Props> = ({
  telemetry,
  isHazard,
  onToggleTunnelMode,
  onToggleRole,
  onOpenFlutterModal,
  onOpenStreamlitModal,
  deviceMode,
  onToggleDeviceMode,
  isMuted,
  onToggleMute,
}) => {
  const logicPct = Math.round(telemetry.batteryLogic * 100);
  const motorPct = Math.round(telemetry.batteryMotor * 100);

  return (
    <header className="bg-[#111827] border-b-2 border-[#161F30] px-3 py-2 text-slate-100 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Unit Identity & Status */}
        <div className="flex items-center space-x-3">
          <div 
            className={`p-2 rounded border flex items-center justify-center transition-colors ${
              telemetry.isEmergencyStopped
                ? 'bg-red-500/20 border-[#FF1744] text-[#FF1744]'
                : isHazard
                ? 'bg-amber-500/20 border-[#FFB300] text-[#FFB300]'
                : 'bg-cyan-500/10 border-[#00E5FF] text-[#00E5FF]'
            }`}
          >
            <Shield className="w-5 h-5" />
          </div>

          <div>
            <div className="flex items-center space-x-2">
              <span className="font-display-tactical text-sm tracking-wider font-bold text-white uppercase">
                RPF-VANGUARD
              </span>
              <span className="font-mono-tactical text-[10px] bg-slate-800 text-[#00E5FF] px-1.5 py-0.5 rounded border border-cyan-900">
                {telemetry.deviceId}
              </span>
              <span className="text-[10px] text-slate-400 font-mono-tactical hidden sm:inline">
                OFFICER: {telemetry.officerBadgeId}
              </span>
            </div>

            <div className="flex items-center space-x-2 mt-0.5">
              <span className="relative flex h-2 w-2">
                <span 
                  className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                    telemetry.isEmergencyStopped 
                      ? 'bg-[#FF1744]' 
                      : isHazard 
                      ? 'bg-[#FF1744]' 
                      : 'bg-[#00E676]'
                  }`} 
                />
                <span 
                  className={`relative inline-flex rounded-full h-2 w-2 ${
                    telemetry.isEmergencyStopped 
                      ? 'bg-[#FF1744]' 
                      : isHazard 
                      ? 'bg-[#FF1744]' 
                      : 'bg-[#00E676]'
                  }`} 
                />
              </span>

              <span 
                className={`font-mono-tactical text-[11px] font-bold tracking-wider ${
                  telemetry.isEmergencyStopped 
                    ? 'text-[#FF1744]' 
                    : isHazard 
                    ? 'text-[#FFB300]' 
                    : 'text-[#00E676]'
                }`}
              >
                [{telemetry.robotStatus}]
              </span>
            </div>
          </div>
        </div>

        {/* Tactical Controls & Status Badges */}
        <div className="flex items-center space-x-2">
          {/* Audio Mute Toggle */}
          <button
            onClick={onToggleMute}
            className={`p-1.5 rounded border text-xs font-mono-tactical flex items-center transition-colors ${
              isMuted
                ? 'bg-slate-800 border-slate-700 text-slate-400'
                : 'bg-cyan-950/40 border-cyan-800 text-[#00E5FF]'
            }`}
            title={isMuted ? 'Unmute Tactical Siren/Radar Audio' : 'Mute Tactical Audio'}
          >
            {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>

          {/* Device Viewport Simulation Mode (Tablet Split vs Handheld) */}
          <button
            onClick={onToggleDeviceMode}
            className="px-2 py-1 rounded bg-[#161F30] border border-[#22324D] text-[11px] font-mono-tactical text-slate-300 hover:text-white flex items-center space-x-1.5 transition-colors"
            title="Toggle between Rugged Android Tablet Split View and Mobile Patrol layout"
          >
            {deviceMode === 'tablet' ? (
              <>
                <Tablet className="w-3.5 h-3.5 text-[#00E5FF]" />
                <span className="hidden sm:inline">TABLET VIEW</span>
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5 text-amber-400" />
                <span className="hidden sm:inline">MOBILE VIEW</span>
              </>
            )}
          </button>

          {/* Tunnel Network State Switcher */}
          <button
            onClick={onToggleTunnelMode}
            className={`px-2 py-1 rounded border text-[10px] font-mono-tactical font-bold flex items-center space-x-1.5 transition-all ${
              telemetry.isTunnelOfflineMode
                ? 'bg-amber-500/20 border-[#FFB300] text-[#FFB300]'
                : 'bg-cyan-500/20 border-[#00E5FF] text-[#00E5FF]'
            }`}
            title="Simulate entering train tunnel / dead zone with local encrypted cache"
          >
            {telemetry.isTunnelOfflineMode ? (
              <>
                <WifiOff className="w-3 h-3" />
                <span>TUNNEL CACHE (OFFLINE)</span>
              </>
            ) : (
              <>
                <Wifi className="w-3 h-3" />
                <span>5G MESH CONNECTED</span>
              </>
            )}
          </button>

          {/* RBAC Operator Role Switcher */}
          <button
            onClick={onToggleRole}
            className="px-2 py-1 rounded bg-[#161F30] border border-cyan-900/80 text-[10px] font-mono-tactical text-slate-200 hover:border-cyan-400 flex items-center space-x-1 transition-colors"
            title="Toggle Role-Based Access Control: Field Patrol vs Commander"
          >
            <UserCheck className="w-3 h-3 text-[#00E5FF]" />
            <span className="uppercase font-bold">
              {telemetry.role === 'commander' ? 'COMMANDER' : 'FIELD PATROL'}
            </span>
          </button>

          {/* Streamlit Python Code Modal Launcher */}
          <button
            onClick={onOpenStreamlitModal}
            className="px-2.5 py-1 rounded bg-gradient-to-r from-red-600 to-amber-600 text-white font-bold font-mono-tactical text-[10px] flex items-center space-x-1.5 hover:brightness-110 shadow-sm"
            title="Inspect & Copy the Production-Ready Streamlit app.py (.py version)"
          >
            <span className="text-xs">🐍</span>
            <span>STREAMLIT (.PY)</span>
          </button>

          {/* Flutter Code Modal Launcher */}
          <button
            onClick={onOpenFlutterModal}
            className="px-2.5 py-1 rounded bg-gradient-to-r from-cyan-600 to-blue-600 text-black font-bold font-mono-tactical text-[10px] flex items-center space-x-1.5 hover:brightness-110 shadow-sm"
            title="Inspect & Copy the Production-Ready Flutter main.dart"
          >
            <FileCode className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">FLUTTER DART</span>
          </button>
        </div>
      </div>

      {/* Dual-Rail Battery Gauges & Mission Time */}
      <div className="grid grid-cols-3 gap-2 mt-2 pt-2 border-t border-slate-800 text-[11px] font-mono-tactical">
        {/* Logic Bus */}
        <div className="bg-[#0A0E17] border border-slate-800 rounded px-2 py-1">
          <div className="flex justify-between items-center mb-1">
            <span className="text-slate-400 text-[9px] font-bold">LOGIC BUS</span>
            <span className="text-[#00E5FF] font-bold text-[10px]">{logicPct}%</span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded overflow-hidden">
            <div 
              className="bg-[#00E5FF] h-full transition-all duration-300"
              style={{ width: `${logicPct}%` }}
            />
          </div>
        </div>

        {/* Motor Power Bus */}
        <div className="bg-[#0A0E17] border border-slate-800 rounded px-2 py-1">
          <div className="flex justify-between items-center mb-1">
            <span className="text-slate-400 text-[9px] font-bold">MOTOR 48V BUS</span>
            <span className={`${motorPct < 25 ? 'text-[#FF1744]' : 'text-amber-400'} font-bold text-[10px]`}>
              {motorPct}%
            </span>
          </div>
          <div className="w-full bg-slate-800 h-1.5 rounded overflow-hidden">
            <div 
              className={`h-full transition-all duration-300 ${
                motorPct < 25 ? 'bg-[#FF1744]' : 'bg-amber-400'
              }`}
              style={{ width: `${motorPct}%` }}
            />
          </div>
        </div>

        {/* Runtime Remaining */}
        <div className="bg-[#0A0E17] border border-slate-800 rounded px-2 py-1 flex items-center justify-between">
          <div className="flex items-center space-x-1 text-slate-400 text-[9px] font-bold">
            <Clock className="w-3 h-3 text-slate-500" />
            <span>RUNTIME:</span>
          </div>
          <span className="text-white font-bold text-[10px]">
            {telemetry.runtimeRemaining}
          </span>
        </div>
      </div>
    </header>
  );
};
