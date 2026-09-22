import React, { useRef, useEffect } from 'react';
import { ViewportMode, ThreatData } from '../types/tactical';
import { Crosshair, Eye, Flame, Layers, AlertTriangle } from 'lucide-react';

interface Props {
  mode: ViewportMode;
  onSetMode: (mode: ViewportMode) => void;
  threat: ThreatData;
  lidarDistance: number;
  lidarClearance: number;
  lidarPitch: number;
  isThreatDetected: boolean;
  isEmergencyStopped: boolean;
}

export const VideoViewport: React.FC<Props> = ({
  mode,
  onSetMode,
  threat,
  lidarDistance,
  lidarClearance,
  lidarPitch,
  isThreatDetected,
  isEmergencyStopped,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let animationFrameId: number;
    let t = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;
      t += 0.03;

      // 1. Clear background
      ctx.clearRect(0, 0, width, height);

      // 2. Render simulated multi-spectrum camera stream
      const isExplosive = threat.category === 'EXPLOSIVE_DEVICE';
      const isNarcotic = threat.category === 'NARCOTICS_CONTRABAND';

      if (mode === 'thermal') {
        // Radiometric false-color FLIR gradient
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, '#0a083b');
        grad.addColorStop(0.3, '#4d0382');
        grad.addColorStop(0.6, '#a81c7d');
        grad.addColorStop(0.85, '#e65100');
        grad.addColorStop(1, '#ffea00');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        if (isExplosive) {
          // Elevated active thermal hotspot (timing circuit / battery / exothermic)
          const spotX = width * 0.58 + Math.sin(t) * 4;
          const spotY = height * 0.48 + Math.cos(t) * 3;
          const radialGrad = ctx.createRadialGradient(spotX, spotY, 5, spotX, spotY, 65);
          radialGrad.addColorStop(0, '#ffffff');
          radialGrad.addColorStop(0.35, '#ff3d00');
          radialGrad.addColorStop(0.75, '#ff9100');
          radialGrad.addColorStop(1, 'transparent');
          ctx.fillStyle = radialGrad;
          ctx.beginPath();
          ctx.arc(spotX, spotY, 70, 0, Math.PI * 2);
          ctx.fill();
        } else if (isNarcotic) {
          // Neutral ambient thermal gradient (passive organic mass without active electronics, ΔT ~ 0.8°C)
          const slabX = width * 0.52;
          const slabY = height * 0.44;
          ctx.fillStyle = 'rgba(74, 20, 140, 0.45)'; // Passive organic purple-indigo density
          ctx.fillRect(slabX, slabY, 60, 35);
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(slabX, slabY, 60, 35);
        }

      } else if (mode === 'visual') {
        // High-definition optical undercarriage inspection
        const grad = ctx.createLinearGradient(0, 0, 0, height);
        grad.addColorStop(0, '#1a2233');
        grad.addColorStop(0.5, '#0f1724');
        grad.addColorStop(1, '#05070a');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);

        // Train wheel axle and ballast tracks simulation lines
        ctx.strokeStyle = '#27354d';
        ctx.lineWidth = 4;
        // Rails
        ctx.beginPath();
        ctx.moveTo(width * 0.15, height);
        ctx.lineTo(width * 0.35, height * 0.3);
        ctx.moveTo(width * 0.85, height);
        ctx.lineTo(width * 0.65, height * 0.3);
        ctx.stroke();

        // Bogie structural frame
        ctx.strokeStyle = '#374966';
        ctx.lineWidth = 6;
        ctx.strokeRect(width * 0.28, height * 0.22, width * 0.44, height * 0.42);

        // Contour sketch of detected item
        if (isExplosive) {
          // Taped rectangular package + wire harness
          ctx.fillStyle = '#422006';
          ctx.fillRect(width * 0.50, height * 0.42, 54, 38);
          ctx.strokeStyle = '#eab308';
          ctx.lineWidth = 2;
          ctx.strokeRect(width * 0.50, height * 0.42, 54, 38);
          // Wire harness
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(width * 0.50 + 8, height * 0.42);
          ctx.bezierCurveTo(width * 0.48, height * 0.37, width * 0.56, height * 0.36, width * 0.54, height * 0.42);
          ctx.stroke();
        } else if (isNarcotic) {
          // Compressed slab with plastic wrap masking
          ctx.fillStyle = '#2e1065';
          ctx.fillRect(width * 0.52, height * 0.44, 60, 32);
          ctx.strokeStyle = '#c084fc';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(width * 0.52, height * 0.44, 60, 32);
        }

      } else {
        // Combined AR: Optical dark background with thermal radiometric anomaly overlay
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, width, height);

        // Bogie structural lines
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 3;
        ctx.strokeRect(width * 0.28, height * 0.22, width * 0.44, height * 0.42);

        if (isExplosive) {
          // Thermal anomaly blob
          const spotX = width * 0.58 + Math.sin(t) * 3;
          const spotY = height * 0.48 + Math.cos(t) * 2;
          const radialGrad = ctx.createRadialGradient(spotX, spotY, 2, spotX, spotY, 55);
          radialGrad.addColorStop(0, 'rgba(255, 61, 0, 0.85)');
          radialGrad.addColorStop(0.5, 'rgba(255, 179, 0, 0.4)');
          radialGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = radialGrad;
          ctx.beginPath();
          ctx.arc(spotX, spotY, 60, 0, Math.PI * 2);
          ctx.fill();
        } else if (isNarcotic) {
          // Passive organic boundary
          const slabX = width * 0.52;
          const slabY = height * 0.44;
          ctx.fillStyle = 'rgba(168, 85, 247, 0.25)';
          ctx.fillRect(slabX, slabY, 60, 32);
          ctx.strokeStyle = 'rgba(192, 132, 252, 0.7)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(slabX, slabY, 60, 32);
        }
      }

      // 3. Grid scanlines
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.05)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // 4. LiDAR HUD Crosshair in center
      const cx = width / 2;
      const cy = height / 2;
      const accent = isThreatDetected ? '#FF1744' : '#00E5FF';

      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;

      // Cross lines
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy);
      ctx.lineTo(cx - 10, cy);
      ctx.moveTo(cx + 10, cy);
      ctx.lineTo(cx + 32, cy);
      ctx.moveTo(cx, cy - 32);
      ctx.lineTo(cx, cy - 10);
      ctx.moveTo(cx, cy + 10);
      ctx.lineTo(cx, cy + 32);
      ctx.stroke();

      // Center ring with radar sweep
      ctx.beginPath();
      ctx.arc(cx, cy, 18 + Math.sin(t * 2) * 2, 0, Math.PI * 2);
      ctx.stroke();

      // 5. AR Bounding Box around suspect bogie undercarriage
      const boxW = width * 0.44;
      const boxH = height * 0.42;
      const boxX = cx - boxW * 0.35 + Math.sin(t * 0.5) * 2;
      const boxY = cy - boxH * 0.45;

      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      const corner = 16;

      // Draw military corner brackets
      // TL
      ctx.beginPath();
      ctx.moveTo(boxX, boxY + corner);
      ctx.lineTo(boxX, boxY);
      ctx.lineTo(boxX + corner, boxY);
      ctx.stroke();
      // TR
      ctx.beginPath();
      ctx.moveTo(boxX + boxW - corner, boxY);
      ctx.lineTo(boxX + boxW, boxY);
      ctx.lineTo(boxX + boxW, boxY + corner);
      ctx.stroke();
      // BL
      ctx.beginPath();
      ctx.moveTo(boxX, boxY + boxH - corner);
      ctx.lineTo(boxX, boxY + boxH);
      ctx.lineTo(boxX + corner, boxY + boxH);
      ctx.stroke();
      // BR
      ctx.beginPath();
      ctx.moveTo(boxX + boxW - corner, boxY + boxH);
      ctx.lineTo(boxX + boxW, boxY + boxH);
      ctx.lineTo(boxX + boxW, boxY + boxH - corner);
      ctx.stroke();

      // Bounding tag background
      ctx.fillStyle = 'rgba(10, 14, 23, 0.85)';
      ctx.fillRect(boxX, boxY - 26, 210, 22);
      ctx.strokeStyle = accent;
      ctx.strokeRect(boxX, boxY - 26, 210, 22);

      // Label text inside bounding box
      ctx.fillStyle = accent;
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(
        `BOGIE: ${threat.currentBogieId} [${Math.round(threat.visualConfidence * 100)}%]`,
        boxX + 6,
        boxY - 11
      );

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [mode, threat, isThreatDetected]);

  return (
    <div className="relative w-full h-full bg-black rounded-lg border border-[#22324D] overflow-hidden flex flex-col select-none">
      {/* Simulation Viewport Canvas */}
      <canvas
        ref={canvasRef}
        width={640}
        height={360}
        className="w-full h-full object-cover"
      />

      {/* Top Viewport Mode Switcher Chips */}
      <div className="absolute top-2.5 left-2.5 flex items-center bg-black/75 backdrop-blur-sm border border-slate-700 rounded p-1 space-x-1">
        <button
          onClick={() => onSetMode('combined')}
          className={`px-2 py-1 rounded text-[10px] font-mono-tactical font-bold flex items-center space-x-1 transition-colors ${
            mode === 'combined'
              ? 'bg-[#00E5FF] text-black'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Layers className="w-3 h-3" />
          <span>COMBINED AR</span>
        </button>

        <button
          onClick={() => onSetMode('thermal')}
          className={`px-2 py-1 rounded text-[10px] font-mono-tactical font-bold flex items-center space-x-1 transition-colors ${
            mode === 'thermal'
              ? 'bg-[#00E5FF] text-black'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Flame className="w-3 h-3" />
          <span>FLIR THERMAL</span>
        </button>

        <button
          onClick={() => onSetMode('visual')}
          className={`px-2 py-1 rounded text-[10px] font-mono-tactical font-bold flex items-center space-x-1 transition-colors ${
            mode === 'visual'
              ? 'bg-[#00E5FF] text-black'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Eye className="w-3 h-3" />
          <span>OPTICAL HD</span>
        </button>
      </div>

      {/* Top-Right Real-time LiDAR Telemetry Badge */}
      <div className="absolute top-2.5 right-2.5 bg-black/80 backdrop-blur-sm border border-cyan-800/80 rounded px-2.5 py-1 text-right font-mono-tactical text-[10px]">
        <div className="flex items-center justify-end space-x-1 text-[#00E5FF] font-bold">
          <Crosshair className="w-3 h-3 text-[#00E5FF]" />
          <span>LiDAR: {lidarDistance.toFixed(2)}m</span>
        </div>
        <div className="text-slate-400 text-[9px]">
          CLR: {(lidarClearance * 100).toFixed(0)}cm | P: {lidarPitch.toFixed(1)}°
        </div>
      </div>

      {/* Center-Top Dual Classification HUD Badges */}
      {isThreatDetected && !isEmergencyStopped && (
        <div className="absolute top-12 inset-x-0 flex justify-center pointer-events-none">
          {threat.category === 'EXPLOSIVE_DEVICE' ? (
            <div className="bg-red-600/95 border-2 border-white text-white px-3 py-1 rounded-full font-mono-tactical font-black text-xs sm:text-sm tracking-wider flex items-center space-x-2 shadow-2xl shadow-red-600/70 animate-bounce">
              <span className="text-base animate-spin">⚠️</span>
              <span>EXPLOSIVE HAZARD — CLASS 1.1</span>
              <span className="text-[10px] bg-black/60 px-1.5 py-0.5 rounded border border-red-300">
                BDDS DISPATCH
              </span>
            </div>
          ) : threat.category === 'NARCOTICS_CONTRABAND' ? (
            <div className="bg-purple-900/95 border-2 border-amber-400 text-amber-300 px-3 py-1 rounded-full font-mono-tactical font-black text-xs sm:text-sm tracking-wider flex items-center space-x-2 shadow-2xl shadow-purple-900/70 animate-pulse">
              <span className="text-base">🌿</span>
              <span>NARCOTICS CONTRABAND — SCHEDULE I</span>
              <span className="text-[10px] bg-black/60 text-purple-300 px-1.5 py-0.5 rounded border border-purple-400">
                COVERT NCB TAG
              </span>
            </div>
          ) : (
            <div className="bg-cyan-500/90 text-black px-3 py-1 rounded-full font-mono-tactical font-bold text-xs">
              ANOMALY UNDER SCAN
            </div>
          )}
        </div>
      )}

      {/* Bottom Telemetry & Hazard Strip */}
      <div className="absolute bottom-2 inset-x-2 flex items-center justify-between pointer-events-none">
        <div className="bg-black/85 border border-slate-700 px-2 py-0.5 rounded text-[10px] font-mono-tactical text-slate-300">
          TARGET: <span className="text-[#00E5FF] font-bold">{threat.currentBogieId}</span> [WAP-7 AXLE 3]
        </div>

        {isEmergencyStopped ? (
          <div className="bg-[#FF1744] text-white px-3 py-0.5 rounded font-mono-tactical font-bold text-[10px] flex items-center space-x-1 shadow-lg animate-pulse">
            <AlertTriangle className="w-3 h-3" />
            <span>ACTUATORS LOCKED: E-STOP ACTIVE</span>
          </div>
        ) : isThreatDetected ? (
          threat.category === 'EXPLOSIVE_DEVICE' ? (
            <div className="bg-[#FF1744] text-white px-3 py-0.5 rounded font-mono-tactical font-bold text-[10px] flex items-center space-x-1.5 shadow-lg animate-pulse">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>CODE RED: IMMINENT DETONATION HAZARD | BDDS LOCKDOWN</span>
            </div>
          ) : threat.category === 'NARCOTICS_CONTRABAND' ? (
            <div className="bg-purple-900/90 border border-purple-500 text-purple-200 px-3 py-0.5 rounded font-mono-tactical font-bold text-[10px] flex items-center space-x-1.5 shadow-lg">
              <span>🌿</span>
              <span>CODE AMBER: CONTRABAND CONCEALMENT | COVERT NCB PIN</span>
            </div>
          ) : (
            <div className="bg-amber-600 text-black px-3 py-0.5 rounded font-mono-tactical font-bold text-[10px]">
              CRITICAL HAZARD DETECTED
            </div>
          )
        ) : (
          <div className="bg-[#00E676]/20 border border-[#00E676] text-[#00E676] px-2 py-0.5 rounded font-mono-tactical text-[10px]">
            SECTOR SCAN CLEAR
          </div>
        )}
      </div>
    </div>
  );
};
