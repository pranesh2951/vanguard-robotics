import React, { useRef, useState, useEffect } from 'react';
import { GaitMode, UserRole } from '../types/tactical';
import { Gamepad2, AlertOctagon, RefreshCw, Footprints, ShieldAlert } from 'lucide-react';
import { tacticalAudio } from '../utils/sound';

interface Props {
  role: UserRole;
  gait: GaitMode;
  onSetGait: (gait: GaitMode) => void;
  chassisClearance: number;
  onSetClearance: (val: number) => void;
  isEmergencyStopped: boolean;
  onTriggerEstop: () => void;
  onResetEstop: () => void;
  onJoystickChange: (surge: number, sway: number, yaw: number) => void;
}

export const TeleoperationPanel: React.FC<Props> = ({
  role,
  gait,
  onSetGait,
  chassisClearance,
  onSetClearance,
  isEmergencyStopped,
  onTriggerEstop,
  onResetEstop,
  onJoystickChange,
}) => {
  const joystickBaseRef = useRef<HTMLDivElement | null>(null);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const canControl = role === 'commander' && !isEmergencyStopped;

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!canControl) return;
    setIsDragging(true);
    updateJoystick(e.clientX, e.clientY);
  };

  const updateJoystick = (clientX: number, clientY: number) => {
    if (!joystickBaseRef.current) return;
    const rect = joystickBaseRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const maxRadius = (rect.width / 2) - 18;

    let dx = clientX - centerX;
    let dy = clientY - centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist > maxRadius) {
      const angle = Math.atan2(dy, dx);
      dx = Math.cos(angle) * maxRadius;
      dy = Math.sin(angle) * maxRadius;
    }

    setKnobOffset({ x: dx, y: dy });

    // Normalized surge (forward is positive), sway (right is positive), yaw
    const surge = -(dy / maxRadius);
    const sway = dx / maxRadius;
    const yaw = sway * 0.75;
    onJoystickChange(surge, sway, yaw);
  };

  const handlePointerMove = (e: PointerEvent) => {
    if (!isDragging) return;
    updateJoystick(e.clientX, e.clientY);
  };

  const handlePointerUp = () => {
    if (!isDragging) return;
    setIsDragging(false);
    setKnobOffset({ x: 0, y: 0 });
    onJoystickChange(0, 0, 0);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
      };
    }
  }, [isDragging]);

  return (
    <div className="bg-[#161F30] border border-[#22324D] rounded-lg p-3 text-slate-200 select-none flex flex-col justify-between h-full">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center space-x-2">
          <Gamepad2 className={`w-4 h-4 ${canControl ? 'text-[#00E5FF]' : 'text-slate-500'}`} />
          <span className="font-mono-tactical text-xs font-bold tracking-wider text-white">
            VIRTUAL TELEOPERATION OVERRIDE
          </span>
        </div>

        {role === 'field_patrol' && (
          <span className="font-mono-tactical text-[10px] text-amber-400 bg-amber-400/10 border border-amber-400/30 px-1.5 py-0.5 rounded">
            READ-ONLY PATROL TIER
          </span>
        )}
      </div>

      {/* Main Controls Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center flex-1">
        {/* Left: Floating Joystick Base */}
        <div className="sm:col-span-5 flex flex-col items-center justify-center">
          <div
            ref={joystickBaseRef}
            onPointerDown={handlePointerDown}
            className={`relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 flex items-center justify-center touch-none transition-colors ${
              canControl
                ? 'bg-[#0A0E17] border-cyan-500/40 shadow-inner cursor-grab active:cursor-grabbing'
                : 'bg-slate-900 border-slate-800 opacity-60 cursor-not-allowed'
            }`}
          >
            {/* Center cross guides */}
            <div className="absolute w-full h-[1px] bg-cyan-900/40" />
            <div className="absolute h-full w-[1px] bg-cyan-900/40" />
            <div className="absolute w-14 h-14 rounded-full border border-cyan-900/30" />

            {/* Draggable Knob */}
            <div
              className={`absolute w-10 h-10 rounded-full border-2 shadow-lg transition-transform ${
                canControl
                  ? 'bg-gradient-to-b from-[#00E5FF] to-cyan-800 border-white text-black shadow-cyan-500/30'
                  : 'bg-slate-700 border-slate-600'
              }`}
              style={{
                transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)`,
              }}
            >
              <div className="w-full h-full flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white opacity-80" />
              </div>
            </div>
          </div>
          <span className="text-[10px] font-mono-tactical text-slate-400 mt-1">
            SURGE / SWAY / YAW FLIGHT-STICK
          </span>
        </div>

        {/* Right: Gait, Height Clearance & Safety E-STOP */}
        <div className="sm:col-span-7 flex flex-col justify-between space-y-2 h-full">
          {/* Gait Protocol Switcher */}
          <div>
            <span className="text-[9px] font-mono-tactical font-bold text-slate-400 block mb-1">
              GAIT STANCE PROTOCOL
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  if (canControl) {
                    tacticalAudio.playBeep(980, 0.05);
                    onSetGait('trot');
                  }
                }}
                disabled={!canControl}
                className={`px-2 py-1.5 rounded border text-left font-mono-tactical transition-all ${
                  gait === 'trot'
                    ? 'bg-[#00E5FF] text-black font-bold border-cyan-300 shadow-sm'
                    : 'bg-[#0A0E17] border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center space-x-1">
                  <Footprints className="w-3 h-3" />
                  <span className="text-[10px]">TROT MODE</span>
                </div>
                <div className="text-[8px] opacity-80">Platform Transit</div>
              </button>

              <button
                onClick={() => {
                  if (canControl) {
                    tacticalAudio.playBeep(980, 0.05);
                    onSetGait('crawl');
                  }
                }}
                disabled={!canControl}
                className={`px-2 py-1.5 rounded border text-left font-mono-tactical transition-all ${
                  gait === 'crawl'
                    ? 'bg-[#FFB300] text-black font-bold border-amber-300 shadow-sm'
                    : 'bg-[#0A0E17] border-slate-700 text-slate-300 hover:border-slate-500'
                }`}
              >
                <div className="flex items-center space-x-1">
                  <ShieldAlert className="w-3 h-3" />
                  <span className="text-[10px]">HAZARD CRAWL</span>
                </div>
                <div className="text-[8px] opacity-80">Ballast Sweep</div>
              </button>
            </div>
          </div>

          {/* Chassis Height Clearance Slider */}
          <div className="bg-[#0A0E17] border border-slate-800 rounded p-2">
            <div className="flex justify-between items-center text-[10px] font-mono-tactical mb-1">
              <span className="text-slate-400 font-bold">CHASSIS CLEARANCE:</span>
              <span className="text-[#00E5FF] font-bold">{chassisClearance} cm</span>
            </div>
            <input
              type="range"
              min={18}
              max={65}
              value={chassisClearance}
              onChange={(e) => onSetClearance(Number(e.target.value))}
              disabled={!canControl}
              className="w-full accent-[#00E5FF] bg-slate-800 h-1.5 rounded cursor-pointer"
            />
            <div className="flex justify-between text-[8px] font-mono-tactical text-slate-500 mt-0.5">
              <span>18cm (DUCK AXLE)</span>
              <span>40cm (STD)</span>
              <span>65cm (HIGH STEP)</span>
            </div>
          </div>

          {/* Safety-Striped Emergency E-Stop Button */}
          {isEmergencyStopped ? (
            <button
              onClick={onResetEstop}
              className="w-full py-2 bg-[#00E676] hover:bg-[#00c853] text-black font-mono-tactical font-bold text-xs rounded border border-[#00E676] flex items-center justify-center space-x-2 shadow-lg transition-all"
            >
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>DISENGAGE E-STOP &amp; REBOOT 12 ACTUATORS</span>
            </button>
          ) : (
            <button
              onClick={onTriggerEstop}
              className="relative w-full py-2 rounded border-2 border-[#FF1744] font-mono-tactical font-black text-[11px] text-white tracking-wider flex items-center justify-center space-x-2 overflow-hidden hazard-stripes shadow-lg hover:brightness-110 active:scale-[0.99] transition-all"
            >
              <div className="absolute inset-0 bg-black/60" />
              <div className="relative flex items-center space-x-2">
                <AlertOctagon className="w-4 h-4 text-[#FF1744]" />
                <span className="text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]">
                  EMERGENCY E-STOP (HALT 12 ACTUATORS)
                </span>
              </div>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
