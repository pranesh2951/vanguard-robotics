"""
==============================================================================
RPF-VANGUARD Command & Tactical Dispatch
Target Framework: Python / Streamlit (v1.30.0+)
Organization: Railway Protection Force (RPF) Special Autonomous Security Wing
Subsystem: Autonomous Undercarriage Inspection Quadruped (VANGUARD-04)
Main Entry File: app.py / main.py
==============================================================================
"""

import streamlit as st
import streamlit.components.v1 as components
import datetime
import hashlib
import json
import time

# ------------------------------------------------------------------------------
# 1. PAGE CONFIGURATION
# ------------------------------------------------------------------------------
st.set_page_config(
    page_title="RPF-VANGUARD Command & Tactical Dispatch",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ------------------------------------------------------------------------------
# 2. BULLETPROOF CSS OVERRIDES
# Enforces tactical dark colors (#0A0E17, #161F30, #00E5FF) across Streamlit widgets
# ------------------------------------------------------------------------------
TACTICAL_STYLE = """
<style>
    /* Force tactical dark canvas */
    .stApp {
        background-color: #0A0E17 !important;
        color: #E2E8F0 !important;
        font-family: 'JetBrains Mono', 'Courier New', monospace !important;
    }
    
    /* Sidebar styling */
    [data-testid="stSidebar"] {
        background-color: #111827 !important;
        border-right: 1px solid #22324D !important;
    }
    
    /* Metrics */
    [data-testid="stMetricValue"] {
        font-family: 'Rajdhani', sans-serif !important;
        font-weight: 700 !important;
        color: #00E5FF !important;
    }
    [data-testid="stMetricLabel"] {
        font-family: monospace !important;
        color: #94A3B8 !important;
        font-size: 11px !important;
    }

    /* Buttons */
    .stButton > button {
        background-color: #161F30 !important;
        color: #00E5FF !important;
        border: 1px solid #00E5FF !important;
        font-family: monospace !important;
        font-weight: 700 !important;
        border-radius: 4px !important;
    }
    .stButton > button:hover {
        background-color: #00E5FF !important;
        color: #0A0E17 !important;
        border-color: #00E5FF !important;
    }

    /* Tabs */
    .stTabs [data-baseweb="tab-list"] {
        gap: 8px;
        background-color: #111827;
        padding: 4px;
        border-radius: 6px;
        border: 1px solid #22324D;
    }
    .stTabs [data-baseweb="tab"] {
        color: #94A3B8 !important;
        font-family: monospace !important;
        font-size: 12px !important;
        border-radius: 4px;
        padding: 6px 12px;
    }
    .stTabs [aria-selected="true"] {
        background-color: #161F30 !important;
        color: #00E5FF !important;
        font-weight: bold !important;
        border-bottom: 2px solid #00E5FF !important;
    }
</style>
"""
st.markdown(TACTICAL_STYLE, unsafe_allow_html=True)

# ------------------------------------------------------------------------------
# 3. CRYPTOGRAPHIC UTILITIES (PURE PYTHON)
# ------------------------------------------------------------------------------
def compute_sha256(payload_str: str) -> str:
    """Computes tamper-proof SHA-256 cryptographic signature."""
    return hashlib.sha256(payload_str.encode("utf-8")).hexdigest()

def render_qr_svg_html(hash_str: str, size: int = 150) -> str:
    """Generates a deterministic 2D matrix QR pattern from hash string."""
    grid_size = 21
    rects = []
    for r in range(grid_size):
        for c in range(grid_size):
            is_finder = (
                (r < 7 and c < 7) or
                (r < 7 and c >= grid_size - 7) or
                (r >= grid_size - 7 and c < 7)
            )
            is_black = False
            if is_finder:
                r_in = r if r < 7 else r - (grid_size - 7)
                c_in = c if c < 7 else c - (grid_size - 7)
                if r_in == 0 or r_in == 6 or c_in == 0 or c_in == 6:
                    is_black = True
                elif 2 <= r_in <= 4 and 2 <= c_in <= 4:
                    is_black = True
            else:
                idx = (r * grid_size + c) % len(hash_str)
                is_black = (int(hash_str[idx], 16) + r + c) % 2 == 0

            if is_black:
                rects.append(f'<rect x="{c*6}" y="{r*6}" width="6" height="6" fill="#0A0E17" />')

    return f"""
    <div style="background: white; padding: 12px; border-radius: 6px; display: inline-block;">
        <svg width="{size}" height="{size}" viewBox="0 0 {grid_size*6} {grid_size*6}" xmlns="http://www.w3.org/2000/svg">
            <rect width="100%" height="100%" fill="#FFFFFF" />
            {''.join(rects)}
        </svg>
    </div>
    """

# ------------------------------------------------------------------------------
# 4. TAXONOMY SPECIFICATIONS (EXPLOSIVES VS NARCOTICS)
# ------------------------------------------------------------------------------
TAXONOMY_PROFILES = {
    "EXPLOSIVE_DEVICE": {
        "category": "EXPLOSIVE_DEVICE",
        "dispatch_target": "BDDS_SQUAD",
        "title": "EXPLOSIVE HAZARD — CLASS 1.1",
        "code": "CODE RED: IMMINENT DETONATION HAZARD",
        "color": "#FF1744",
        "visual_confidence": 0.92,
        "visual_classification": "TAPED RECTANGULAR ORDNANCE ASSEMBLY",
        "visual_contour": "Taped package with wire harness, detonator pins & 9V power cell",
        "bogie_id": "NR-WAP7-BOGIE-02",
        "thermal_delta_c": 38.4,
        "thermal_desc": "Active Hotspot (ΔT +38.4°C - circuit/decay)",
        "gas_concentration_ppm": 48.6,
        "chemical_signature": "Nitro-Oxidizer Precursor (PETN / Ammonium Nitrate / TATP)",
        "siren_active": True,
        "action": "Automated Standoff + Perimeter Siren -> BDDS Dispatch"
    },
    "NARCOTICS_CONTRABAND": {
        "category": "NARCOTICS_CONTRABAND",
        "dispatch_target": "NCB_INVESTIGATION",
        "title": "NARCOTICS CONTRABAND — SCHEDULE I",
        "code": "CODE AMBER: CONTRABAND CONCEALMENT",
        "color": "#D500F9",
        "visual_confidence": 0.89,
        "visual_classification": "CONCEALED NON-METALLIC COMPRESSION SLAB",
        "visual_contour": "Dense compression brick with organic carbon-wrap & poly-seal masking",
        "bogie_id": "NR-LHB-COACH-12",
        "thermal_delta_c": 0.8,
        "thermal_desc": "Ambient Density (ΔT +0.8°C - inert passive mass)",
        "gas_concentration_ppm": 52.4,
        "chemical_signature": "High-Affinity Alkaloid Vapor (Opioid / Acetic Anhydride)",
        "siren_active": False,
        "action": "Covert Silent Logging + GPS Pinning (NO SIREN) -> NCB Dispatch"
    },
    "CLEAR": {
        "category": "CLEAR",
        "dispatch_target": "RPF_LOCAL_PATROL",
        "title": "SECTOR NOMINAL / CLEAR",
        "code": "CODE GREEN: NOMINAL PATROL",
        "color": "#00E676",
        "visual_confidence": 0.04,
        "visual_classification": "STANDARD BRAKE RIGGING / AXLE BEARING",
        "visual_contour": "Structural steel axle beam with standard bearing grease",
        "bogie_id": "NR-WAP7-BOGIE-01",
        "thermal_delta_c": 1.2,
        "thermal_desc": "Normal Mechanical Range (ΔT +1.2°C)",
        "gas_concentration_ppm": 2.1,
        "chemical_signature": "Atmospheric Background Baseline",
        "siren_active": False,
        "action": "Standard Autonomous Patrol Sweep"
    }
}

# ------------------------------------------------------------------------------
# 5. INITIALIZE STATE
# ------------------------------------------------------------------------------
if "initialized" not in st.session_state:
    st.session_state.initialized = True
    st.session_state.role = "Station Commander"
    st.session_state.officer_badge = "RPF-NDLS-7821"
    st.session_state.device_id = "VANG-QUAD-04B"
    st.session_state.robot_status = "ACTIVE PATROL - SECTOR 4B"
    st.session_state.is_emergency_stopped = False
    st.session_state.is_tunnel_offline = False
    st.session_state.current_gait = "crawl"
    st.session_state.chassis_clearance_cm = 34
    st.session_state.viewport_mode = "Augmented AR"
    st.session_state.active_scenario = "EXPLOSIVE_DEVICE"

    # Pre-seed incident ledger
    t1 = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=15)).isoformat()
    raw1 = f"VANG-QUAD-04B|RPF-NDLS-7821|{t1}|NR-WAP7-BOGIE-02|EXPLOSIVE_DEVICE|BDDS_SQUAD|0.884|38.4|48.6"
    
    t2 = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=5)).isoformat()
    raw2 = f"VANG-QUAD-04B|RPF-NDLS-7821|{t2}|NR-LHB-COACH-12|NARCOTICS_CONTRABAND|NCB_INVESTIGATION|0.845|0.8|52.4"

    st.session_state.incident_queue = [
        {
            "incident_id": "INC-2026-0901",
            "device_id": "VANG-QUAD-04B",
            "officer_badge_id": "RPF-NDLS-7821",
            "timestamp": t1,
            "bogie_id": "NR-WAP7-BOGIE-02",
            "threat_category": "EXPLOSIVE_DEVICE",
            "dispatch_target": "BDDS_SQUAD",
            "threat_score": 0.884,
            "classification": "EXPLOSIVE HAZARD — CLASS 1.1",
            "thermal_delta": 38.4,
            "gas_ppm": 48.6,
            "chemical_signature": "Nitro-Oxidizer Precursor (PETN / TATP)",
            "visual_contour": "Taped rectangular package with detonator pins & 9V cell",
            "sha256": compute_sha256(raw1),
            "is_synced": True
        },
        {
            "incident_id": "INC-2026-0902",
            "device_id": "VANG-QUAD-04B",
            "officer_badge_id": "RPF-NDLS-7821",
            "timestamp": t2,
            "bogie_id": "NR-LHB-COACH-12",
            "threat_category": "NARCOTICS_CONTRABAND",
            "dispatch_target": "NCB_INVESTIGATION",
            "threat_score": 0.845,
            "classification": "NARCOTICS CONTRABAND — SCHEDULE I",
            "thermal_delta": 0.8,
            "gas_ppm": 52.4,
            "chemical_signature": "High-Affinity Alkaloid Vapor (Opioid / Acetic Anhydride)",
            "visual_contour": "Compressed brick with carbon-wrap & poly-seal masking",
            "sha256": compute_sha256(raw2),
            "is_synced": False
        }
    ]
    st.session_state.selected_incident = st.session_state.incident_queue[0]

# ------------------------------------------------------------------------------
# 6. SIDEBAR CONTROLS
# ------------------------------------------------------------------------------
with st.sidebar:
    st.markdown("""
        <div style="display: flex; align-items: center; gap: 10px; padding: 6px 0;">
            <span style="font-size: 26px;">🛡️</span>
            <div>
                <h3 style="margin: 0; color: #00E5FF; font-family: monospace;">RPF-VANGUARD</h3>
                <span style="font-size: 10px; color: #94A3B8;">TACTICAL FIELD TERMINAL</span>
            </div>
        </div>
    """, unsafe_allow_html=True)
    st.divider()

    st.subheader("👤 ACCESS CONTROL")
    role = st.selectbox(
        "OPERATOR ROLE",
        ["Station Commander", "RPF Field Patrol"],
        index=0 if st.session_state.role == "Station Commander" else 1
    )
    st.session_state.role = role
    st.text_input("OFFICER BADGE", value=st.session_state.officer_badge, disabled=True)
    st.text_input("DEVICE UNIT ID", value=st.session_state.device_id, disabled=True)

    st.divider()

    st.subheader("📶 NETWORK STATE")
    tunnel = st.toggle("TUNNEL DEAD-ZONE (OFFLINE)", value=st.session_state.is_tunnel_offline)
    st.session_state.is_tunnel_offline = tunnel
    if tunnel:
        st.warning("⚠️ TUNNEL OFFLINE: Encrypted cache active.")
    else:
        st.success("🟢 5G MESH: Online (18ms latency)")

    st.divider()

    st.subheader("🕹️ GAIT & TELEOPERATION")
    is_cmd = st.session_state.role == "Station Commander"
    gait = st.radio(
        "GAIT SELECTOR",
        ["TROT (Transit)", "HAZARD CRAWL (Undercarriage Sweep)"],
        index=1 if st.session_state.current_gait == "crawl" else 0,
        disabled=not is_cmd or st.session_state.is_emergency_stopped
    )
    st.session_state.current_gait = "crawl" if "CRAWL" in gait else "trot"

    clearance = st.slider(
        "CHASSIS CLEARANCE (CM)",
        min_value=12,
        max_value=45,
        value=st.session_state.chassis_clearance_cm,
        disabled=not is_cmd or st.session_state.is_emergency_stopped
    )
    st.session_state.chassis_clearance_cm = clearance

    st.divider()

    st.subheader("🛑 EMERGENCY OVERRIDE")
    if not st.session_state.is_emergency_stopped:
        if st.button("EMERGENCY STOP (E-STOP)", type="primary", use_container_width=True):
            st.session_state.is_emergency_stopped = True
            st.session_state.robot_status = "EMERGENCY HALT - ALL ACTUATORS LOCKED"
            st.rerun()
    else:
        st.error("🛑 ROBOT IS EMERGENCY LOCKED")
        if st.button("REARM & RESUME PATROL", use_container_width=True):
            st.session_state.is_emergency_stopped = False
            st.session_state.robot_status = "ACTIVE PATROL - SECTOR 4B"
            st.rerun()

# ------------------------------------------------------------------------------
# 7. MAIN HEADER & TELEMETRY
# ------------------------------------------------------------------------------
curr = TAXONOMY_PROFILES[st.session_state.active_scenario]

# Top banner rendered via components.html for 100% reliable tactical layout
banner_html = f"""
<div style="background-color: #111827; border: 1px solid #22324D; border-radius: 6px; padding: 12px 16px; font-family: monospace; display: flex; justify-content: space-between; align-items: center; color: white;">
    <div style="display: flex; align-items: center; gap: 12px;">
        <div style="width: 12px; height: 12px; border-radius: 50%; background-color: {'#FF1744' if st.session_state.is_emergency_stopped else curr['color']}; box-shadow: 0 0 10px {curr['color']};"></div>
        <div>
            <div style="font-weight: bold; font-size: 14px; color: #FFFFFF;">RPF-VANGUARD COMMAND TERMINAL &bull; {st.session_state.device_id}</div>
            <div style="font-size: 11px; color: {'#FF1744' if st.session_state.is_emergency_stopped else curr['color']}; font-weight: bold; margin-top: 2px;">
                STATUS: [{st.session_state.robot_status}]
            </div>
        </div>
    </div>
    <div style="display: flex; gap: 20px; font-size: 11px; text-align: right;">
        <div>
            <div style="color: #94A3B8;">TARGET BOGIE</div>
            <div style="color: #00E5FF; font-weight: bold;">{curr['bogie_id']}</div>
        </div>
        <div>
            <div style="color: #94A3B8;">BATTERY LOGIC</div>
            <div style="color: #00E5FF; font-weight: bold;">98%</div>
        </div>
        <div>
            <div style="color: #94A3B8;">BATTERY MOTOR</div>
            <div style="color: #FFB300; font-weight: bold;">89%</div>
        </div>
    </div>
</div>
"""
components.html(banner_html, height=75)

# Scenario Quick Switch Strip
st.write("##### ⚡ SIMULATED THREAT TAXONOMY SCENARIO")
sc_c1, sc_c2, sc_c3, sc_c4 = st.columns([1.5, 1.5, 1.2, 1.8])

with sc_c1:
    if st.button("⚠️ EXPLOSIVE (CLASS 1.1)", use_container_width=True, type="primary" if st.session_state.active_scenario == "EXPLOSIVE_DEVICE" else "secondary"):
        st.session_state.active_scenario = "EXPLOSIVE_DEVICE"
        st.rerun()

with sc_c2:
    if st.button("🌿 NARCOTICS (SCHEDULE I)", use_container_width=True, type="primary" if st.session_state.active_scenario == "NARCOTICS_CONTRABAND" else "secondary"):
        st.session_state.active_scenario = "NARCOTICS_CONTRABAND"
        st.rerun()

with sc_c3:
    if st.button("🛡️ NOMINAL CLEAR", use_container_width=True, type="primary" if st.session_state.active_scenario == "CLEAR" else "secondary"):
        st.session_state.active_scenario = "CLEAR"
        st.rerun()

with sc_c4:
    st.info(f"Active Mode: **{curr['category']}** -> Dispatch: **{curr['dispatch_target']}**")

# ------------------------------------------------------------------------------
# 8. TWO-COLUMN SPLIT VIEWPORT & RADAR
# ------------------------------------------------------------------------------
col_left, col_right = st.columns([7, 5])

with col_left:
    st.write("#### 📷 UNDERCARRIAGE SENSOR VIEWPORT & AR HUD")

    # Mode Selector
    m1, m2, m3 = st.columns(3)
    with m1:
        if st.button("AUGMENTED AR (FUSED)", use_container_width=True):
            st.session_state.viewport_mode = "Augmented AR"
    with m2:
        if st.button("RADIOMETRIC FLIR", use_container_width=True):
            st.session_state.viewport_mode = "Radiometric FLIR"
    with m3:
        if st.button("OPTICAL HD", use_container_width=True):
            st.session_state.viewport_mode = "Optical HD"

    # Robust Isolated HTML/SVG Viewport
    cat = curr["category"]
    bg_style = "linear-gradient(180deg, #0d1527 0%, #050811 100%)"
    if st.session_state.viewport_mode == "Radiometric FLIR":
        bg_style = "linear-gradient(180deg, #18002e 0%, #00122e 100%)"

    overlay_elements = ""
    if cat == "EXPLOSIVE_DEVICE":
        overlay_elements = f"""
            <!-- Thermal Plume -->
            <defs>
                <radialGradient id="hotspot" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
                    <stop offset="30%" stop-color="#FF1744" stop-opacity="0.8" />
                    <stop offset="65%" stop-color="#FF9100" stop-opacity="0.5" />
                    <stop offset="100%" stop-color="#00E5FF" stop-opacity="0" />
                </radialGradient>
            </defs>
            <circle cx="340" cy="180" r="75" fill="url(#hotspot)" />
            <ellipse cx="340" cy="180" rx="45" ry="30" fill="none" stroke="#FF1744" stroke-width="1.5" stroke-dasharray="4 2" />

            <!-- Red Bounding Box -->
            <rect x="250" y="125" width="180" height="110" fill="rgba(255, 23, 68, 0.08)" stroke="#FF1744" stroke-width="2" />
            
            <!-- Classification Badge -->
            <rect x="180" y="20" width="320" height="32" rx="4" fill="rgba(255, 23, 68, 0.25)" stroke="#FF1744" stroke-width="1.5" />
            <text x="340" y="41" font-family="monospace" font-size="12" font-weight="bold" fill="#FF1744" text-anchor="middle">
                ⚠️ [EXPLOSIVE HAZARD — CLASS 1.1]
            </text>

            <rect x="250" y="105" width="180" height="20" fill="#FF1744" />
            <text x="340" y="119" font-family="monospace" font-size="9" font-weight="bold" fill="#FFFFFF" text-anchor="middle">
                ORDNANCE DETECTED | ΔT: +{curr['thermal_delta_c']}°C
            </text>
        """
    elif cat == "NARCOTICS_CONTRABAND":
        overlay_elements = f"""
            <!-- Ambient Contour Box -->
            <rect x="240" y="130" width="200" height="100" fill="rgba(213, 0, 249, 0.12)" stroke="#D500F9" stroke-width="2" stroke-dasharray="5 3" />
            
            <!-- Classification Badge -->
            <rect x="160" y="20" width="360" height="32" rx="4" fill="rgba(213, 0, 249, 0.25)" stroke="#D500F9" stroke-width="1.5" />
            <text x="340" y="41" font-family="monospace" font-size="12" font-weight="bold" fill="#D500F9" text-anchor="middle">
                🌿 [NARCOTICS CONTRABAND — SCHEDULE I]
            </text>

            <rect x="240" y="108" width="200" height="22" fill="#D500F9" />
            <text x="340" y="123" font-family="monospace" font-size="9" font-weight="bold" fill="#FFFFFF" text-anchor="middle">
                ORGANIC BRICK | ΔT: +{curr['thermal_delta_c']}°C (AMBIENT)
            </text>

            <text x="340" y="250" font-family="monospace" font-size="10" font-weight="bold" fill="#D500F9" text-anchor="middle">
                ALKALOID VAPOR: {curr['gas_concentration_ppm']} PPM
            </text>
        """
    else:
        overlay_elements = """
            <rect x="220" y="20" width="240" height="30" rx="4" fill="rgba(0, 230, 118, 0.15)" stroke="#00E676" stroke-width="1" />
            <text x="340" y="40" font-family="monospace" font-size="11" font-weight="bold" fill="#00E676" text-anchor="middle">
                [SECTOR NOMINAL / CLEAR]
            </text>
            <circle cx="340" cy="180" r="30" fill="none" stroke="#00E5FF" stroke-width="1" stroke-dasharray="4 4" />
        """

    full_viewport_html = f"""
    <div style="background: {bg_style}; border: 1px solid #22324D; border-radius: 6px; overflow: hidden; position: relative;">
        <svg width="100%" height="320" viewBox="0 0 680 320" xmlns="http://www.w3.org/2000/svg">
            <!-- Train Chassis Rails -->
            <line x1="0" y1="70" x2="680" y2="70" stroke="#334155" stroke-width="5" />
            <line x1="0" y1="270" x2="680" y2="270" stroke="#1E293B" stroke-width="10" />
            <rect x="60" y="80" width="35" height="180" fill="#1E293B" stroke="#475569" stroke-width="1.5" />
            <rect x="585" y="80" width="35" height="180" fill="#1E293B" stroke="#475569" stroke-width="1.5" />

            <!-- Reticles -->
            <line x1="340" y1="0" x2="340" y2="320" stroke="#00E5FF" stroke-width="0.5" stroke-dasharray="2 4" stroke-opacity="0.3" />
            <line x1="0" y1="180" x2="680" y2="180" stroke="#00E5FF" stroke-width="0.5" stroke-dasharray="2 4" stroke-opacity="0.3" />

            {overlay_elements}

            <!-- Bottom HUD Strip -->
            <rect x="10" y="285" width="660" height="25" rx="3" fill="rgba(10, 14, 23, 0.85)" stroke="#22324D" stroke-width="1" />
            <text x="20" y="302" font-family="monospace" font-size="10" fill="#94A3B8">
                MODE: {st.session_state.viewport_mode.upper()} &bull; FLIR LEPTON 3.5 &bull; CLEARANCE: {st.session_state.chassis_clearance_cm}CM
            </text>
            <text x="655" y="302" font-family="monospace" font-size="10" fill="#00E5FF" text-anchor="end" font-weight="bold">
                18ms LATENCY
            </text>
        </svg>
    </div>
    """
    components.html(full_viewport_html, height=330)

    # Spatial LiDAR telemetry block
    st.markdown("""
        <div style="background-color: #111827; border: 1px solid #22324D; border-radius: 6px; padding: 10px; margin-top: 8px; font-family: monospace; font-size: 11px;">
            <div style="color: #00E5FF; font-weight: bold; margin-bottom: 6px;">📡 SOLID-STATE LIDAR SPATIAL RADIAL TELEMETRY</div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px;">
                <div><span style="color: #94A3B8;">OBSTACLE:</span> <b style="color: white;">1.84 M</b></div>
                <div><span style="color: #94A3B8;">CLEARANCE:</span> <b style="color: #00E5FF;">0.34 M</b></div>
                <div><span style="color: #94A3B8;">PITCH:</span> <b style="color: #FFB300;">-3.2°</b></div>
                <div><span style="color: #94A3B8;">ROLL:</span> <b style="color: #00E676;">+0.8°</b></div>
            </div>
        </div>
    """, unsafe_allow_html=True)

with col_right:
    st.write("#### 🧠 NEUROSYMBOLIC THREAT FUSION")

    # Dynamic Scoring
    if cat == "EXPLOSIVE_DEVICE":
        visual_score = curr["visual_confidence"]
        thermal_score = min(1.0, curr["thermal_delta_c"] / 45.0)
        gas_score = min(1.0, curr["gas_concentration_ppm"] / 55.0)
        threat_index = (visual_score * 0.45) + (thermal_score * 0.35) + (gas_score * 0.20)
    elif cat == "NARCOTICS_CONTRABAND":
        visual_score = curr["visual_confidence"]
        gas_score = min(1.0, curr["gas_concentration_ppm"] / 55.0)
        ambient_score = 0.95 if curr["thermal_delta_c"] <= 2.0 else 0.40
        threat_index = (visual_score * 0.40) + (gas_score * 0.45) + (ambient_score * 0.15)
    else:
        threat_index = 0.04

    # Top Alert Card
    alert_html = f"""
    <div style="background-color: {curr['color']}18; border: 1px solid {curr['color']}; border-radius: 6px; padding: 12px; font-family: monospace;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
            <span style="font-weight: bold; color: {curr['color']}; font-size: 13px;">{curr['title']}</span>
            <span style="background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 3px; font-size: 10px; color: white;">{curr['dispatch_target']}</span>
        </div>
        <div style="font-size: 11px; color: #CBD5E1; margin-top: 6px;">
            {curr['visual_contour']}
        </div>
    </div>
    """
    components.html(alert_html, height=75)

    st.write(f"**MASTER THREAT INDEX: {threat_index*100:.1f} / 100**")
    st.progress(threat_index)

    # Spectral Metrics Grid
    c_m1, c_m2, c_m3 = st.columns(3)
    c_m1.metric("VISUAL MATCH", f"{int(curr['visual_confidence']*100)}%")
    c_m2.metric("THERMAL ΔT", f"+{curr['thermal_delta_c']}°C")
    c_m3.metric("GAS SNIFFER", f"{curr['gas_concentration_ppm']} PPM")

    st.markdown(f"""
        <div style="background-color: #111827; border: 1px solid #22324D; border-radius: 6px; padding: 10px; font-family: monospace; font-size: 11px; margin-top: 8px;">
            <div style="margin-bottom: 4px;"><span style="color: #94A3B8;">CHEMICAL PRECURSOR:</span> <b style="color: #E2E8F0;">{curr['chemical_signature']}</b></div>
            <div><span style="color: #94A3B8;">ACOUSTIC POLICY:</span> <b style="color: {'#FF1744' if curr['siren_active'] else '#00E676'};">{'PERIMETER SIREN ESCALATION' if curr['siren_active'] else 'COVERT SILENT LOGGING (NO SIREN)'}</b></div>
        </div>
    """, unsafe_allow_html=True)

    st.divider()

    st.write("#### 🔒 CRYPTOGRAPHIC CHAIN OF CUSTODY")
    can_sign = st.session_state.role == "Station Commander"
    
    if st.button("✍️ SIGN & SEAL EVIDENCE PACKET (SHA-256)", use_container_width=True, disabled=not can_sign):
        now_dt = datetime.datetime.now(datetime.timezone.utc)
        inc_id = f"INC-{now_dt.strftime('%Y-%m%d-%H%M%S')}"
        iso_ts = now_dt.isoformat()

        raw_str = f"{st.session_state.device_id}|{st.session_state.officer_badge}|{iso_ts}|{curr['bogie_id']}|{curr['category']}|{curr['dispatch_target']}|{threat_index:.3f}|{curr['thermal_delta_c']}|{curr['gas_concentration_ppm']}"
        sig = compute_sha256(raw_str)

        new_rec = {
            "incident_id": inc_id,
            "device_id": st.session_state.device_id,
            "officer_badge_id": st.session_state.officer_badge,
            "timestamp": iso_ts,
            "bogie_id": curr["bogie_id"],
            "threat_category": curr["category"],
            "dispatch_target": curr["dispatch_target"],
            "threat_score": threat_index,
            "classification": curr["title"],
            "thermal_delta": curr["thermal_delta_c"],
            "gas_ppm": curr["gas_concentration_ppm"],
            "chemical_signature": curr["chemical_signature"],
            "visual_contour": curr["visual_contour"],
            "sha256": sig,
            "is_synced": not st.session_state.is_tunnel_offline
        }

        st.session_state.incident_queue.insert(0, new_rec)
        st.session_state.selected_incident = new_rec
        st.success(f"Packet sealed into SHA-256 Ledger: {inc_id}")
        st.rerun()

    if not can_sign:
        st.caption("🔒 Switch role to 'Station Commander' in sidebar to sign evidence packets.")

# ------------------------------------------------------------------------------
# 9. TABS: MATRIX, LEDGER, HANDOVER, EXPORT
# ------------------------------------------------------------------------------
st.divider()
t_matrix, t_ledger, t_handover, t_export = st.tabs([
    "📊 FORENSIC COMPARATIVE MATRIX",
    "🗄️ CRYPTOGRAPHIC VAULT LEDGER",
    "🔍 EVIDENTIARY HANDOVER AUDIT",
    "💾 EXPORT DATA"
])

with t_matrix:
    st.subheader("🔬 EXPLOSIVES VS NARCOTICS TECHNICAL MATRIX")
    matrix_rows = [
        {
            "DIMENSION": "VISUAL MORPHOLOGY",
            "EXPLOSIVES (CLASS 1.1)": "Taped assembly, detonator pins, exposed wire harness, 9V battery cell.",
            "NARCOTICS (SCHEDULE I)": "Dense compression brick, organic carbon paper wrap, poly-seal masking.",
            "NOMINAL CLEAR": "Structural steel axle box & mechanical brake rigging with standard grease."
        },
        {
            "DIMENSION": "RADIOMETRIC THERMAL (FLIR)",
            "EXPLOSIVES (CLASS 1.1)": "Active elevated hotspot (ΔT > 15°C to 45°C) from timer circuit / chemical exothermic decay.",
            "NARCOTICS (SCHEDULE I)": "Ambient density gradient (ΔT ≈ 0°C to 2°C). Inert, unpowered passive mass.",
            "NOMINAL CLEAR": "Normal operating bearing temperature (ΔT +0.5°C to 2.5°C)."
        },
        {
            "DIMENSION": "CHEMICAL VAPOR SNIFFER",
            "EXPLOSIVES (CLASS 1.1)": "Nitrated oxidizers, PETN, Ammonium Nitrate, TATP volatile spikes (> 45 PPM).",
            "NARCOTICS (SCHEDULE I)": "High-affinity alkaloid vapor (Opioid, Cannabinoid, Acetic Anhydride solvent precursors).",
            "NOMINAL CLEAR": "Ambient atmospheric baseline (1-3 PPM faint exhaust)."
        },
        {
            "DIMENSION": "ACOUSTIC PERIMETER POLICY",
            "EXPLOSIVES (CLASS 1.1)": "Audible high-decibel siren + flashing strobe to clear platform perimeter.",
            "NARCOTICS (SCHEDULE I)": "SILENT COVERT LOGGING (No siren) to prevent tipping off syndicate couriers.",
            "NOMINAL CLEAR": "Silent autonomous patrol sweep."
        },
        {
            "DIMENSION": "DISPATCH AUTHORITY",
            "EXPLOSIVES (CLASS 1.1)": "Bomb Detection & Disposal Squad (BDDS) + NSG bomb sweep.",
            "NARCOTICS (SCHEDULE I)": "Narcotics Control Bureau (NCB) + RPF Special Intelligence Branch (SIB).",
            "NOMINAL CLEAR": "Routine RPF Sector Guard."
        }
    ]
    st.table(matrix_rows)

with t_ledger:
    st.subheader("🗄️ TAMPER-PROOF INCIDENT LEDGER")
    st.caption("Immutable SHA-256 digital signatures ensuring court-admissible chain of custody.")

    for inc in st.session_state.incident_queue:
        is_exp = inc["threat_category"] == "EXPLOSIVE_DEVICE"
        border_c = "#FF1744" if is_exp else ("#D500F9" if inc["threat_category"] == "NARCOTICS_CONTRABAND" else "#00E5FF")

        l_c1, l_c2, l_c3, l_c4 = st.columns([2, 3, 2, 1.5])
        with l_c1:
            st.markdown(f"**{inc['incident_id']}**<br><span style='font-size: 10px; color: #94A3B8;'>{inc['bogie_id']}</span>", unsafe_allow_html=True)
        with l_c2:
            st.markdown(f"<span style='color: {border_c}; font-weight: bold;'>{inc['classification']}</span><br><span style='font-size: 10px; font-family: monospace;'>SHA: {inc['sha256'][:24]}...</span>", unsafe_allow_html=True)
        with l_c3:
            sync_c = "#00E676" if inc["is_synced"] else "#FFB300"
            st.markdown(f"<span style='color: {sync_c}; font-weight: bold;'>{'5G SYNCED' if inc['is_synced'] else 'CACHED (OFFLINE)'}</span><br><span style='font-size: 10px; color: #94A3B8;'>SCORE: {inc['threat_score']*100:.0f}%</span>", unsafe_allow_html=True)
        with l_c4:
            if st.button("INSPECT", key=f"btn_{inc['incident_id']}"):
                st.session_state.selected_incident = inc
                st.rerun()

        st.markdown("<hr style='margin: 4px 0; border-color: #22324D;'>", unsafe_allow_html=True)

with t_handover:
    st.subheader("🔍 EVIDENTIARY HANDOVER AUDIT CERTIFICATE")
    sel = st.session_state.selected_incident

    # Handover card
    handover_card_html = f"""
    <div style="background-color: #111827; border: 2px solid #00E5FF; border-radius: 6px; padding: 14px; font-family: monospace; color: white;">
        <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #22324D; padding-bottom: 8px; margin-bottom: 10px;">
            <div>
                <b style="color: #00E5FF; font-size: 13px;">EVIDENTIARY HANDOVER CERTIFICATE</b>
                <div style="font-size: 10px; color: #94A3B8;">RPF PROTOCOL 44-B / LEGAL CHAIN OF CUSTODY</div>
            </div>
            <div style="background: rgba(0, 229, 255, 0.15); border: 1px solid #00E5FF; padding: 2px 8px; border-radius: 4px; color: #00E5FF; font-weight: bold;">
                {sel['incident_id']}
            </div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; font-size: 11px;">
            <div><span style="color: #94A3B8;">SIGNING ROBOT:</span> <b style="color: #00E5FF;">{sel['device_id']}</b></div>
            <div><span style="color: #94A3B8;">OFFICER BADGE:</span> <b style="color: white;">{sel['officer_badge_id']}</b></div>
            <div><span style="color: #94A3B8;">TIMESTAMP (UTC):</span> <span style="color: white;">{sel['timestamp']}</span></div>
            <div><span style="color: #94A3B8;">TARGET BOGIE:</span> <b style="color: #FFB300;">{sel['bogie_id']}</b></div>
            <div><span style="color: #94A3B8;">CATEGORY:</span> <b style="color: #FF1744;">{sel['threat_category']}</b></div>
            <div><span style="color: #94A3B8;">DISPATCH AUTHORITY:</span> <b style="color: #00E5FF;">{sel['dispatch_target']}</b></div>
        </div>
    </div>
    """
    components.html(handover_card_html, height=130)

    st.write("##### 🔐 SHA-256 DIGITAL SIGNATURE HASH")
    st.code(sel["sha256"], language="text")

    st.write("##### 📱 2D MATRIX QR CODE FOR FORENSIC HANDOVER")
    qr_html = render_qr_svg_html(sel["sha256"], size=160)
    components.html(qr_html, height=190)

    st.write("##### 📄 CRYPTOGRAPHIC JSON AUDIT PAYLOAD")
    st.json({
        "incident_id": sel["incident_id"],
        "device_id": sel["device_id"],
        "officer_badge_id": sel["officer_badge_id"],
        "timestamp_utc": sel["timestamp"],
        "bogie_id": sel["bogie_id"],
        "threat_category": sel["threat_category"],
        "dispatch_target": sel["dispatch_target"],
        "classification": sel["classification"],
        "threat_score": round(sel["threat_score"], 3),
        "thermal_delta_c": sel["thermal_delta"],
        "chemical_precursor_ppm": sel["gas_ppm"],
        "chemical_signature": sel["chemical_signature"],
        "sha256_digital_signature": sel["sha256"]
    })

with t_export:
    st.subheader("💾 EXPORT INCIDENT RECORDS")
    st.caption("Export the complete court-admissible ledger for Central Forensics.")

    ledger_json = json.dumps(st.session_state.incident_queue, indent=2)
    st.download_button(
        "📥 DOWNLOAD AUDIT LEDGER (JSON)",
        data=ledger_json,
        file_name="rpf_vanguard_ledger.json",
        mime="application/json"
    )

    csv_lines = ["incident_id,device_id,officer_badge,bogie_id,threat_category,dispatch_target,threat_score,thermal_delta,gas_ppm,sha256"]
    for r in st.session_state.incident_queue:
        csv_lines.append(f"{r['incident_id']},{r['device_id']},{r['officer_badge_id']},{r['bogie_id']},{r['threat_category']},{r['dispatch_target']},{r['threat_score']},{r['thermal_delta']},{r['gas_ppm']},{r['sha256']}")
    
    st.download_button(
        "📥 DOWNLOAD AUDIT LEDGER (CSV)",
        data="\n".join(csv_lines),
        file_name="rpf_vanguard_ledger.csv",
        mime="text/csv"
    )
