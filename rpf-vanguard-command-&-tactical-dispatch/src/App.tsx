import React, { useState, useEffect } from 'react';
import { 
  TelemetryData, 
  ThreatData, 
  EvidenceRecord, 
  GaitMode, 
  ViewportMode, 
  UserRole,
  ThreatCategory 
} from './types/tactical';
import { TopTacticalBar } from './components/TopTacticalBar';
import { VideoViewport } from './components/VideoViewport';
import { TeleoperationPanel } from './components/TeleoperationPanel';
import { ThreatFusionRadar } from './components/ThreatFusionRadar';
import { CryptographicVault } from './components/CryptographicVault';
import { FlutterSourceModal } from './components/FlutterSourceModal';
import { StreamlitSourceModal } from './components/StreamlitSourceModal';
import { ForensicComparativeModal } from './components/ForensicComparativeModal';
import { computeSha256 } from './utils/crypto';
import { tacticalAudio } from './utils/sound';
import { ShieldAlert, Zap, BookOpen } from 'lucide-react';

const EXPLOSIVE_PROFILE: ThreatData = {
  category: 'EXPLOSIVE_DEVICE',
  dispatchTarget: 'BDDS_SQUAD',
  threatCode: 'CODE RED: IMMINENT DETONATION HAZARD',
  codeClass: 'EXPLOSIVE HAZARD — CLASS 1.1',
  visualConfidence: 0.92,
  visualTargetClassification: 'TAPED RECTANGULAR ORDNANCE ASSEMBLY',
  visualContourDescription: 'Taped rectangular package with exposed wire harness, detonator pins & 9V battery cell',
  currentBogieId: 'NR-WAP7-BOGIE-02',
  thermalDeltaC: 38.4,
  peakSpotTempC: 72.8,
  baselineTempC: 34.4,
  thermalGradientCheck: 'Elevated Active Hotspot (ΔT +38.4°C - circuit/decay)',
  gasConcentrationPpm: 48.6,
  chemicalFingerprintType: 'Nitro-Oxidizer Precursor (PETN / Ammonium Nitrate / TATP)',
  chemicalFingerprintDetails: 'High volatile organic precursor spikes (NO2 / nitro-compound vapors)',
  escalationProtocol: 'Automated Standoff Lockdown + Siren + Halt -> BDDS Dispatch',
};

const NARCOTICS_PROFILE: ThreatData = {
  category: 'NARCOTICS_CONTRABAND',
  dispatchTarget: 'NCB_INVESTIGATION',
  threatCode: 'CODE AMBER: CONTRABAND CONCEALMENT',
  codeClass: 'NARCOTICS CONTRABAND — SCHEDULE I',
  visualConfidence: 0.89,
  visualTargetClassification: 'CONCEALED NON-METALLIC COMPRESSION SLAB',
  visualContourDescription: 'Compressed rectangular brick with organic carbon wrap & multi-layer poly-seal masking',
  currentBogieId: 'NR-LHB-COACH-12',
  thermalDeltaC: 0.8,
  peakSpotTempC: 35.2,
  baselineTempC: 34.4,
  thermalGradientCheck: 'Neutral Ambient Density (ΔT +0.8°C - passive organic mass)',
  gasConcentrationPpm: 52.4,
  chemicalFingerprintType: 'High-Affinity Alkaloid Vapor (Opioid / Cannabinoid / Acetic Anhydride)',
  chemicalFingerprintDetails: 'Alkaloid trace markers & chemical refining precursor vapors detected',
  escalationProtocol: 'Covert Logging + GPS Pinning + Silent Tag (NO SIREN) -> NCB Dispatch',
};

const CLEAR_PROFILE: ThreatData = {
  category: 'CLEAR',
  dispatchTarget: 'RPF_LOCAL_PATROL',
  threatCode: 'CODE GREEN: SECTOR CLEAR',
  codeClass: 'NOMINAL UNDERCARRIAGE',
  visualConfidence: 0.05,
  visualTargetClassification: 'STANDARD BRAKE RIGGING / AXLE BEARING',
  visualContourDescription: 'Clean structural steel axle beam with standard bearing grease',
  currentBogieId: 'NR-WAP7-BOGIE-01',
  thermalDeltaC: 1.2,
  peakSpotTempC: 35.6,
  baselineTempC: 34.4,
  thermalGradientCheck: 'Normal Mechanical Operating Range (ΔT +1.2°C)',
  gasConcentrationPpm: 2.1,
  chemicalFingerprintType: 'Atmospheric Background Baseline',
  chemicalFingerprintDetails: 'Ambient station air & faint hydrocarbon exhaust',
  escalationProtocol: 'Standard Autonomous Patrol Cycle',
};

export default function App() {
  // 1. Telemetry State
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    robotStatus: 'ACTIVE PATROL - SECTOR 4B',
    batteryLogic: 0.98,
    batteryMotor: 0.89,
    runtimeRemaining: '2h 45m',
    isTunnelOfflineMode: false,
    chassisClearanceCm: 34,
    currentGait: 'crawl',
    currentViewport: 'combined',
    isEmergencyStopped: false,
    role: 'commander',
    officerBadgeId: 'RPF-NDLS-7821',
    deviceId: 'VANG-QUAD-04B',
    lidarDistanceM: 1.84,
    lidarPitchDeg: -3.2,
    lidarRollDeg: 0.8,
    lidarClearanceM: 0.42,
  });

  // 2. Threat & Sensor Breakdown State (Defaults to Explosive Profile for immediate tactile inspection)
  const [threat, setThreat] = useState<ThreatData>(EXPLOSIVE_PROFILE);

  // 3. Cryptographic Incident Vault & Modal States
  const [incidentQueue, setIncidentQueue] = useState<EvidenceRecord[]>([]);
  const [activeModalRecord, setActiveModalRecord] = useState<EvidenceRecord | null>(null);
  const [isFlutterModalOpen, setIsFlutterModalOpen] = useState(false);
  const [isStreamlitModalOpen, setIsStreamlitModalOpen] = useState(false);
  const [isComparativeModalOpen, setIsComparativeModalOpen] = useState(false);
  const [deviceMode, setDeviceMode] = useState<'tablet' | 'mobile'>('tablet');
  const [activeMobileTab, setActiveMobileTab] = useState<'hud' | 'radar' | 'vault'>('hud');
  const [isMuted, setIsMuted] = useState(false);

  // Neurosymbolic Edge Sensor Fusion Calculation:
  // Differentiates based on threat profile taxonomy
  let masterThreatIndex = 0;
  if (threat.category === 'EXPLOSIVE_DEVICE') {
    // Explosive: Visual Contour (45%) + Elevated Thermal ΔT (35%) + Nitro-Oxidizer Precursor (20%)
    const visualScore = threat.visualConfidence;
    const thermalScore = Math.min(1.0, threat.thermalDeltaC / 45.0);
    const gasScore = Math.min(1.0, threat.gasConcentrationPpm / 55.0);
    masterThreatIndex = (visualScore * 0.45) + (thermalScore * 0.35) + (gasScore * 0.20);
  } else if (threat.category === 'NARCOTICS_CONTRABAND') {
    // Narcotics: Visual Contraband Contour (40%) + Alkaloid Vapor Sniffer (45%) + Ambient Consistency (15%)
    const visualScore = threat.visualConfidence;
    const gasScore = Math.min(1.0, threat.gasConcentrationPpm / 55.0);
    // Ambient density check: ΔT between 0°C and 2°C is a positive match for passive contraband mass
    const ambientScore = threat.thermalDeltaC <= 2.5 ? 0.95 : 0.4;
    masterThreatIndex = (visualScore * 0.40) + (gasScore * 0.45) + (ambientScore * 0.15);
  } else {
    masterThreatIndex = 0.04;
  }

  const isCriticalThreat = masterThreatIndex >= 0.70;

  // Initialize seed incidents with distinct Explosives vs Narcotics classifications
  useEffect(() => {
    async function initSeed() {
      const now = new Date();
      const t1 = new Date(now.getTime() - 18 * 60000).toISOString();
      const raw1 = `VANG-QUAD-04B|RPF-NDLS-7821|${t1}|NR-BOXN-AXLE-04|EXPLOSIVE_DEVICE|BDDS_SQUAD|0.884|38.4|48.6`;
      const hash1 = await computeSha256(raw1);

      const t2 = new Date(now.getTime() - 6 * 60000).toISOString();
      const raw2 = `VANG-QUAD-04B|RPF-NDLS-7821|${t2}|NR-LHB-COACH-12|NARCOTICS_CONTRABAND|NCB_INVESTIGATION|0.845|0.8|52.4`;
      const hash2 = await computeSha256(raw2);

      setIncidentQueue([
        {
          incidentId: 'INC-2026-0901',
          deviceId: 'VANG-QUAD-04B',
          officerBadgeId: 'RPF-NDLS-7821',
          timestamp: t1,
          bogieId: 'NR-BOXN-AXLE-04',
          threatCategory: 'EXPLOSIVE_DEVICE',
          dispatchTarget: 'BDDS_SQUAD',
          threatScore: 0.884,
          classification: 'EXPLOSIVE HAZARD — CLASS 1.1',
          thermalDelta: 38.4,
          gasPpm: 48.6,
          chemicalSignature: 'Nitro-Oxidizer Precursor (PETN / TATP)',
          visualContour: 'Taped rectangular assembly with battery pack & detonator pins',
          sha256Signature: hash1,
          isSynced: true,
        },
        {
          incidentId: 'INC-2026-0902',
          deviceId: 'VANG-QUAD-04B',
          officerBadgeId: 'RPF-NDLS-7821',
          timestamp: t2,
          bogieId: 'NR-LHB-COACH-12',
          threatCategory: 'NARCOTICS_CONTRABAND',
          dispatchTarget: 'NCB_INVESTIGATION',
          threatScore: 0.845,
          classification: 'NARCOTICS CONTRABAND — SCHEDULE I',
          thermalDelta: 0.8,
          gasPpm: 52.4,
          chemicalSignature: 'High-Affinity Alkaloid Vapor (Opioid / Acetic Anhydride)',
          visualContour: 'Compressed non-metallic brick with carbon paper seal wrap',
          sha256Signature: hash2,
          isSynced: false,
        },
      ]);
    }
    initSeed();
  }, []);

  // Sensor jitter & telemetry live update loop
  useEffect(() => {
    const timer = setInterval(() => {
      if (telemetry.isEmergencyStopped) return;
      const rnd = Math.random();

      setTelemetry((prev) => ({
        ...prev,
        lidarDistanceM: 1.80 + rnd * 0.12,
        lidarClearanceM: (prev.chassisClearanceCm / 100.0) + (rnd * 0.02 - 0.01),
        batteryLogic: Math.max(0.1, prev.batteryLogic - 0.00003),
        batteryMotor: Math.max(0.1, prev.batteryMotor - (prev.currentGait === 'trot' ? 0.00012 : 0.00006)),
      }));

      // Gentle realistic sensor jitter around active profile baselines
      setThreat((prev) => {
        if (prev.category === 'EXPLOSIVE_DEVICE') {
          return {
            ...prev,
            thermalDeltaC: 38.0 + rnd * 1.2,
            peakSpotTempC: 72.4 + rnd * 1.2,
            gasConcentrationPpm: 48.0 + rnd * 2.5,
          };
        } else if (prev.category === 'NARCOTICS_CONTRABAND') {
          return {
            ...prev,
            thermalDeltaC: 0.7 + rnd * 0.3,
            peakSpotTempC: 35.1 + rnd * 0.3,
            gasConcentrationPpm: 52.0 + rnd * 2.2,
          };
        }
        return prev;
      });
    }, 850);

    return () => clearInterval(timer);
  }, [telemetry.isEmergencyStopped]);

  // Offline tunnel synchronization background worker
  useEffect(() => {
    if (telemetry.isTunnelOfflineMode) return;

    const syncTimer = setInterval(() => {
      setIncidentQueue((prev) => {
        const hasUnsynced = prev.some((item) => !item.isSynced);
        if (!hasUnsynced) return prev;

        return prev.map((item) => {
          if (!item.isSynced) {
            return { ...item, isSynced: true };
          }
          return item;
        });
      });
    }, 4500);

    return () => clearInterval(syncTimer);
  }, [telemetry.isTunnelOfflineMode]);

  // Audio escalation trigger:
  // Strictly enforces: SIREN triggers ONLY for EXPLOSIVE_DEVICE.
  // For NARCOTICS_CONTRABAND: Siren is SILENCED to prevent tipping off traffickers (Covert Logging)
  useEffect(() => {
    if (threat.category === 'EXPLOSIVE_DEVICE' && isCriticalThreat && !telemetry.isEmergencyStopped && !isMuted) {
      tacticalAudio.startSiren();
    } else {
      tacticalAudio.stopSiren();
    }
    return () => {
      tacticalAudio.stopSiren();
    };
  }, [threat.category, isCriticalThreat, telemetry.isEmergencyStopped, isMuted]);

  // Handle Threat Scenario Switcher
  const handleSelectScenario = (cat: ThreatCategory) => {
    if (cat === 'EXPLOSIVE_DEVICE') {
      setThreat(EXPLOSIVE_PROFILE);
      tacticalAudio.playBeep(880, 0.12);
    } else if (cat === 'NARCOTICS_CONTRABAND') {
      setThreat(NARCOTICS_PROFILE);
      // Discrete covert double-pip for narcotics
      tacticalAudio.playBeep(520, 0.08);
      setTimeout(() => tacticalAudio.playBeep(640, 0.08), 120);
    } else {
      setThreat(CLEAR_PROFILE);
      tacticalAudio.playBeep(440, 0.1);
    }
  };

  // Handle Emergency Stop
  const handleTriggerEstop = () => {
    tacticalAudio.playEstopThump();
    setTelemetry((prev) => ({
      ...prev,
      isEmergencyStopped: true,
      robotStatus: 'EMERGENCY HALT - ALL 12 ACTUATORS LOCKED',
    }));
  };

  const handleResetEstop = () => {
    tacticalAudio.playBeep(660, 0.15);
    setTelemetry((prev) => ({
      ...prev,
      isEmergencyStopped: false,
      robotStatus: 'ACTIVE PATROL - SECTOR 4B',
    }));
  };

  // Evidentiary Handover Generation with explicit category & dispatch tagging
  const handleSignPacket = async () => {
    tacticalAudio.playBeep(1040, 0.1);
    const now = new Date();
    const pad = (n: number) => n.toString().padStart(2, '0');
    const incId = `INC-${now.getFullYear()}-${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(now.getMinutes())}${pad(now.getSeconds())}`;
    const timestampStr = now.toISOString();

    const rawData = `${telemetry.deviceId}|${telemetry.officerBadgeId}|${timestampStr}|${threat.currentBogieId}|${threat.category}|${threat.dispatchTarget}|${masterThreatIndex.toFixed(3)}|${threat.thermalDeltaC.toFixed(1)}|${threat.gasConcentrationPpm.toFixed(1)}|${threat.chemicalFingerprintType}`;
    const shaSignature = await computeSha256(rawData);

    const newRecord: EvidenceRecord = {
      incidentId: incId,
      deviceId: telemetry.deviceId,
      officerBadgeId: telemetry.officerBadgeId,
      timestamp: timestampStr,
      bogieId: threat.currentBogieId,
      threatCategory: threat.category,
      dispatchTarget: threat.dispatchTarget,
      threatScore: masterThreatIndex,
      classification: threat.codeClass,
      thermalDelta: threat.thermalDeltaC,
      gasPpm: threat.gasConcentrationPpm,
      chemicalSignature: threat.chemicalFingerprintType,
      visualContour: threat.visualContourDescription,
      sha256Signature: shaSignature,
      isSynced: !telemetry.isTunnelOfflineMode,
    };

    setIncidentQueue((prev) => [newRecord, ...prev]);
    setActiveModalRecord(newRecord);
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] text-slate-100 flex flex-col select-none tactical-grid">
      {/* Module 1: Top Tactical App Bar */}
      <TopTacticalBar
        telemetry={telemetry}
        isHazard={isCriticalThreat}
        onToggleTunnelMode={() => {
          tacticalAudio.playBeep(700, 0.08);
          setTelemetry((prev) => ({ ...prev, isTunnelOfflineMode: !prev.isTunnelOfflineMode }));
        }}
        onToggleRole={() => {
          tacticalAudio.playBeep(850, 0.08);
          setTelemetry((prev) => ({
            ...prev,
            role: prev.role === 'commander' ? 'field_patrol' : 'commander',
          }));
        }}
        onOpenFlutterModal={() => setIsFlutterModalOpen(true)}
        onOpenStreamlitModal={() => setIsStreamlitModalOpen(true)}
        deviceMode={deviceMode}
        onToggleDeviceMode={() => setDeviceMode((prev) => (prev === 'tablet' ? 'mobile' : 'tablet'))}
        isMuted={isMuted}
        onToggleMute={() => {
          setIsMuted((prev) => !prev);
          tacticalAudio.isMuted = !isMuted;
        }}
      />

      {/* Threat Scenario Selector & Forensic Matrix Strip */}
      <div className="bg-[#111827] border-b border-[#22324D] px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-tactical">
        <div className="flex items-center space-x-2">
          <span className="text-slate-400 font-bold text-[10px] flex items-center space-x-1">
            <Zap className="w-3.5 h-3.5 text-[#00E5FF]" />
            <span className="hidden sm:inline">SIMULATED THREAT PROFILE:</span>
            <span className="sm:hidden">PROFILE:</span>
          </span>

          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => handleSelectScenario('EXPLOSIVE_DEVICE')}
              className={`px-2.5 py-1 rounded font-bold text-[10px] flex items-center space-x-1 transition-all ${
                threat.category === 'EXPLOSIVE_DEVICE'
                  ? 'bg-red-600 text-white shadow-md ring-1 ring-red-300'
                  : 'bg-[#161F30] border border-red-900/80 text-red-300 hover:bg-red-950/40'
              }`}
            >
              <span>⚠️</span>
              <span>EXPLOSIVE (CLASS 1.1)</span>
            </button>

            <button
              onClick={() => handleSelectScenario('NARCOTICS_CONTRABAND')}
              className={`px-2.5 py-1 rounded font-bold text-[10px] flex items-center space-x-1 transition-all ${
                threat.category === 'NARCOTICS_CONTRABAND'
                  ? 'bg-purple-600 text-white shadow-md ring-1 ring-purple-300'
                  : 'bg-[#161F30] border border-purple-900/80 text-purple-300 hover:bg-purple-950/40'
              }`}
            >
              <span>🌿</span>
              <span>NARCOTICS (SCHEDULE I)</span>
            </button>

            <button
              onClick={() => handleSelectScenario('CLEAR')}
              className={`px-2.5 py-1 rounded font-bold text-[10px] flex items-center space-x-1 transition-all ${
                threat.category === 'CLEAR'
                  ? 'bg-[#00E676] text-black shadow-md'
                  : 'bg-[#161F30] border border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <span>NOMINAL CLEAR</span>
            </button>
          </div>
        </div>

        {/* Forensic Matrix Launcher */}
        <button
          onClick={() => setIsComparativeModalOpen(true)}
          className="px-2.5 py-1 rounded bg-[#161F30] border border-cyan-700 text-[#00E5FF] hover:bg-cyan-950 hover:text-white font-bold text-[10px] flex items-center space-x-1.5 transition-colors"
          title="Open side-by-side comparative inspection card between Explosives and Narcotics"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>FORENSIC COMPARATIVE MATRIX</span>
        </button>
      </div>

      {/* Main Terminal Viewport: Tablet Split vs Handheld Patrol */}
      <main className="flex-1 p-2 sm:p-3 overflow-hidden flex flex-col">
        {deviceMode === 'tablet' ? (
          /* Rugged Android Tablet Split View (Command Dispatch) */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1">
            {/* Left 7 Columns: Video Viewport + Teleoperation Overrides */}
            <div className="lg:col-span-7 flex flex-col space-y-3 h-full">
              {/* Module 1: Video Viewport & AR HUD */}
              <div className="flex-1 min-h-[300px]">
                <VideoViewport
                  mode={telemetry.currentViewport}
                  onSetMode={(m) => setTelemetry((prev) => ({ ...prev, currentViewport: m }))}
                  threat={threat}
                  lidarDistance={telemetry.lidarDistanceM}
                  lidarClearance={telemetry.lidarClearanceM}
                  lidarPitch={telemetry.lidarPitchDeg}
                  isThreatDetected={isCriticalThreat}
                  isEmergencyStopped={telemetry.isEmergencyStopped}
                />
              </div>

              {/* Module 2: Virtual Teleoperation Controls */}
              <div className="h-[210px]">
                <TeleoperationPanel
                  role={telemetry.role}
                  gait={telemetry.currentGait}
                  onSetGait={(gait) => setTelemetry((prev) => ({ ...prev, currentGait: gait }))}
                  chassisClearance={telemetry.chassisClearanceCm}
                  onSetClearance={(val) => setTelemetry((prev) => ({ ...prev, chassisClearanceCm: val }))}
                  isEmergencyStopped={telemetry.isEmergencyStopped}
                  onTriggerEstop={handleTriggerEstop}
                  onResetEstop={handleResetEstop}
                  onJoystickChange={() => {}}
                />
              </div>
            </div>

            {/* Right 5 Columns: Threat Fusion Radar + Cryptographic Vault */}
            <div className="lg:col-span-5 flex flex-col space-y-3 h-full">
              {/* Module 3: Neurosymbolic Threat Fusion Radar */}
              <div className="flex-1 min-h-[320px]">
                <ThreatFusionRadar
                  threat={threat}
                  masterIndex={masterThreatIndex}
                  isCritical={isCriticalThreat}
                  onSignPacket={handleSignPacket}
                  onOpenComparativeModal={() => setIsComparativeModalOpen(true)}
                />
              </div>

              {/* Module 4: Cryptographic Vault & Offline Sync Queue */}
              <div className="h-[200px]">
                <CryptographicVault
                  incidentQueue={incidentQueue}
                  activeModalRecord={activeModalRecord}
                  onCloseModal={() => setActiveModalRecord(null)}
                  onSelectRecord={(rec) => setActiveModalRecord(rec)}
                  isTunnelOffline={telemetry.isTunnelOfflineMode}
                />
              </div>
            </div>
          </div>
        ) : (
          /* Mobile Handheld View (Patrol Officers) */
          <div className="flex-1 flex flex-col max-w-md mx-auto w-full">
            {/* Mobile Tab Navigation */}
            <div className="flex border-b border-slate-800 bg-[#111827] rounded-t-lg font-mono-tactical text-xs font-bold">
              <button
                onClick={() => setActiveMobileTab('hud')}
                className={`flex-1 py-2 text-center transition-colors ${
                  activeMobileTab === 'hud'
                    ? 'text-[#00E5FF] border-b-2 border-[#00E5FF] bg-cyan-950/20'
                    : 'text-slate-400'
                }`}
              >
                HUD &amp; TELEOP
              </button>
              <button
                onClick={() => setActiveMobileTab('radar')}
                className={`flex-1 py-2 text-center transition-colors ${
                  activeMobileTab === 'radar'
                    ? 'text-[#00E5FF] border-b-2 border-[#00E5FF] bg-cyan-950/20'
                    : 'text-slate-400'
                }`}
              >
                THREAT RADAR
              </button>
              <button
                onClick={() => setActiveMobileTab('vault')}
                className={`flex-1 py-2 text-center transition-colors ${
                  activeMobileTab === 'vault'
                    ? 'text-[#00E5FF] border-b-2 border-[#00E5FF] bg-cyan-950/20'
                    : 'text-slate-400'
                }`}
              >
                VAULT &amp; LOGS
              </button>
            </div>

            {/* Mobile Tab Contents */}
            <div className="flex-1 overflow-y-auto bg-[#0A0E17] border border-t-0 border-[#22324D] rounded-b-lg p-2 flex flex-col space-y-3">
              {activeMobileTab === 'hud' && (
                <>
                  <div className="h-64">
                    <VideoViewport
                      mode={telemetry.currentViewport}
                      onSetMode={(m) => setTelemetry((prev) => ({ ...prev, currentViewport: m }))}
                      threat={threat}
                      lidarDistance={telemetry.lidarDistanceM}
                      lidarClearance={telemetry.lidarClearanceM}
                      lidarPitch={telemetry.lidarPitchDeg}
                      isThreatDetected={isCriticalThreat}
                      isEmergencyStopped={telemetry.isEmergencyStopped}
                    />
                  </div>
                  <div className="h-56">
                    <TeleoperationPanel
                      role={telemetry.role}
                      gait={telemetry.currentGait}
                      onSetGait={(gait) => setTelemetry((prev) => ({ ...prev, currentGait: gait }))}
                      chassisClearance={telemetry.chassisClearanceCm}
                      onSetClearance={(val) => setTelemetry((prev) => ({ ...prev, chassisClearanceCm: val }))}
                      isEmergencyStopped={telemetry.isEmergencyStopped}
                      onTriggerEstop={handleTriggerEstop}
                      onResetEstop={handleResetEstop}
                      onJoystickChange={() => {}}
                    />
                  </div>
                </>
              )}

              {activeMobileTab === 'radar' && (
                <div className="flex-1">
                  <ThreatFusionRadar
                    threat={threat}
                    masterIndex={masterThreatIndex}
                    isCritical={isCriticalThreat}
                    onSignPacket={handleSignPacket}
                    onOpenComparativeModal={() => setIsComparativeModalOpen(true)}
                  />
                </div>
              )}

              {activeMobileTab === 'vault' && (
                <div className="flex-1 min-h-[350px]">
                  <CryptographicVault
                    incidentQueue={incidentQueue}
                    activeModalRecord={activeModalRecord}
                    onCloseModal={() => setActiveModalRecord(null)}
                    onSelectRecord={(rec) => setActiveModalRecord(rec)}
                    isTunnelOffline={telemetry.isTunnelOfflineMode}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Side-by-Side Forensic Comparative Matrix Modal */}
      <ForensicComparativeModal
        isOpen={isComparativeModalOpen}
        onClose={() => setIsComparativeModalOpen(false)}
        currentThreat={threat}
      />

      {/* Production-Ready Flutter main.dart Source Viewer Modal */}
      <FlutterSourceModal
        isOpen={isFlutterModalOpen}
        onClose={() => setIsFlutterModalOpen(false)}
      />

      {/* Production-Ready Streamlit app.py Source Viewer Modal */}
      <StreamlitSourceModal
        isOpen={isStreamlitModalOpen}
        onClose={() => setIsStreamlitModalOpen(false)}
      />
    </div>
  );
}

