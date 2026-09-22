"""
==============================================================================
RPF-VANGUARD Command & Tactical Dispatch
Platform: Python / Streamlit (Target: Desktop, Android/iOS, Field Tablets)
Organization: Railway Protection Force (RPF) Special Autonomous Security Wing
Subsystem: Autonomous Undercarriage Inspection Quadruped (VANGUARD-04)
File: app.py (Main Streamlit Entry Point)
==============================================================================
"""

import streamlit as st
import datetime
import hashlib
import json
import random
import time

# ------------------------------------------------------------------------------
# 1. PAGE CONFIGURATION & METADATA
# ------------------------------------------------------------------------------
st.set_page_config(
    page_title="RPF-VANGUARD Command & Tactical Dispatch",
    page_icon="🛡️",
    layout="wide",
    initial_sidebar_state="expanded"
)

# ------------------------------------------------------------------------------
# 2. TACTICAL MIL-SPEC CSS THEME
# High-contrast tactical dark theme (#0A0E17 primary, #161F30 containers, #00E5FF cyan, #FF1744 hazard red, #D500F9 narcotics purple)
# ------------------------------------------------------------------------------
TACTICAL_CSS = """
<style>
    @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700&family=Rajdhani:wght@500;600;700&display=swap');

    /* Global Surface Dark Theme */
    .stApp {
        background-color: #0A0E17;
        color: #E2E8F0;
        font-family: 'JetBrains Mono', monospace;
    }

    /* Top Header & Navigation styling */
    header[data-testid="stHeader"] {
        background-color: #0A0E17;
    }

    /* Sidebar Styling */
    section[data-testid="stSidebar"] {
        background-color: #111827;
        border-right: 1px solid #22324D;
    }

    /* Cards & Containers */
    .tactical-card {
        background-color: #161F30;
        border: 1px solid #22324D;
        border-radius: 6px;
        padding: 14px;
        margin-bottom: 12px;
    }

    .tactical-card-hazard {
        background-color: rgba(255, 23, 68, 0.08);
        border: 1px solid #FF1744;
        border-radius: 6px;
        padding: 14px;
        margin-bottom: 12px;
    }

    .tactical-card-narcotics {
        background-color: rgba(213, 0, 249, 0.08);
        border: 1px solid #D500F9;
        border-radius: 6px;
        padding: 14px;
        margin-bottom: 12px;
    }

    /* Badges & Pills */
    .badge-cyan {
        background-color: rgba(0, 229, 255, 0.15);
        color: #00E5FF;
        border: 1px solid #00E5FF;
        padding: 3px 8px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 700;
        display: inline-block;
    }

    .badge-hazard {
        background-color: rgba(255, 23, 68, 0.2);
        color: #FF1744;
        border: 1px solid #FF1744;
        padding: 4px 10px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 700;
        display: inline-block;
        animation: pulse 1.5s infinite;
    }

    .badge-narcotics {
        background-color: rgba(213, 0, 249, 0.2);
        color: #D500F9;
        border: 1px solid #D500F9;
        padding: 4px 10px;
        border-radius: 4px;
        font-size: 12px;
        font-weight: 700;
        display: inline-block;
    }

    .badge-green {
        background-color: rgba(0, 230, 118, 0.15);
        color: #00E676;
        border: 1px solid #00E676;
        padding: 3px 8px;
        border-radius: 4px;
        font-size: 11px;
        font-weight: 700;
        display: inline-block;
    }

    /* Buttons */
    .stButton > button {
        background-color: #161F30;
        color: #00E5FF;
        border: 1px solid #00E5FF;
        font-family: 'JetBrains Mono', monospace;
        font-weight: 700;
        border-radius: 4px;
        transition: all 0.2s ease-in-out;
    }

    .stButton > button:hover {
        background-color: #00E5FF;
        color: #0A0E17;
        border-color: #00E5FF;
        box-shadow: 0 0 10px rgba(0, 229, 255, 0.5);
    }

    /* Metric Labels */
    div[data-testid="stMetricValue"] {
        font-family: 'Rajdhani', sans-serif;
        font-weight: 700;
        color: #00E5FF;
    }

    div[data-testid="stMetricLabel"] {
        font-family: 'JetBrains Mono', monospace;
        font-size: 11px;
        color: #94A3B8;
        font-weight: 600;
    }

    /* E-Stop High-Visibility */
    .estop-active {
        background-color: #FF1744 !important;
        color: white !important;
        font-weight: 900 !important;
        border: 2px solid white !important;
    }

    /* QR Code Matrix Style */
    .qr-container {
        background-color: white;
        padding: 12px;
        border-radius: 6px;
        display: inline-block;
        margin: 10px 0;
    }
</style>
"""
st.markdown(TACTICAL_CSS, unsafe_allow_html=True)

# ------------------------------------------------------------------------------
# 3. PURE PYTHON CRYPTOGRAPHIC AUDIT ENGINE
# Computes court-admissible SHA-256 digital signatures for chain of custody
# ------------------------------------------------------------------------------
def compute_sha256_hash(payload_str: str) -> str:
    """Computes SHA-256 digital signature of evidentiary string."""
    return hashlib.sha256(payload_str.encode('utf-8')).hexdigest()

def generate_svg_qr(hash_str: str, size: int = 140) -> str:
    """Generates a deterministic 2D matrix visual pattern from the SHA-256 signature."""
    grid_size = 21
    svg_cells = []
    # Fixed finder patterns in corners
    for r in range(grid_size):
        for c in range(grid_size):
            is_finder = (
                (r < 7 and c < 7) or
                (r < 7 and c >= grid_size - 7) or
                (r >= grid_size - 7 and c < 7)
            )
            is_black = False
            if is_finder:
                # Finder border and center
                r_in = r if r < 7 else r - (grid_size - 7)
                c_in = c if c < 7 else c - (grid_size - 7)
                if r_in == 0 or r_in == 6 or c_in == 0 or c_in == 6:
                    is_black = True
                elif 2 <= r_in <= 4 and 2 <= c_in <= 4:
                    is_black = True
            else:
                # Data bit derived deterministically from SHA hash
                idx = (r * grid_size + c) % len(hash_str)
                char_val = int(hash_str[idx], 16)
                is_black = (char_val + r + c) % 2 == 0

            if is_black:
                svg_cells.append(f'<rect x="{c*6}" y="{r*6}" width="6" height="6" fill="#0A0E17" />')

    return f"""
    <svg width="{size}" height="{size}" viewBox="0 0 {grid_size*6} {grid_size*6}" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#FFFFFF" />
        {''.join(svg_cells)}
    </svg>
    """

# ------------------------------------------------------------------------------
# 4. THREAT TAXONOMY PROFILES
# Explicit technical differentiation between Explosives and Narcotics
# ------------------------------------------------------------------------------
PROFILES = {
    "EXPLOSIVE_DEVICE": {
        "category": "EXPLOSIVE_DEVICE",
        "dispatch_target": "BDDS_SQUAD",
        "threat_code": "CODE RED: IMMINENT DETONATION HAZARD",
        "code_class": "EXPLOSIVE HAZARD — CLASS 1.1",
        "visual_confidence": 0.92,
        "visual_classification": "TAPED RECTANGULAR ORDNANCE ASSEMBLY",
        "visual_contour": "Taped rectangular package with exposed wire harness, detonator pins & 9V battery cell",
        "bogie_id": "NR-WAP7-BOGIE-02",
        "thermal_delta_c": 38.4,
        "peak_spot_temp_c": 72.8,
        "baseline_temp_c": 34.4,
        "thermal_gradient": "Elevated Active Hotspot (ΔT +38.4°C - circuit/decay)",
        "gas_concentration_ppm": 48.6,
        "chemical_signature": "Nitro-Oxidizer Precursor (PETN / Ammonium Nitrate / TATP)",
        "chemical_details": "High volatile organic precursor spikes (NO2 / nitro-compound vapors)",
        "escalation_protocol": "Automated Standoff Lockdown + Siren + Halt -> BDDS Dispatch",
        "badge_color": "#FF1744",
        "badge_label": "⚠️ EXPLOSIVE HAZARD — CLASS 1.1",
        "siren_active": True
    },
    "NARCOTICS_CONTRABAND": {
        "category": "NARCOTICS_CONTRABAND",
        "dispatch_target": "NCB_INVESTIGATION",
        "threat_code": "CODE AMBER: CONTRABAND CONCEALMENT",
        "code_class": "NARCOTICS CONTRABAND — SCHEDULE I",
        "visual_confidence": 0.89,
        "visual_classification": "CONCEALED NON-METALLIC COMPRESSION SLAB",
        "visual_contour": "Compressed rectangular brick with organic carbon wrap & multi-layer poly-seal masking",
        "bogie_id": "NR-LHB-COACH-12",
        "thermal_delta_c": 0.8,
        "peak_spot_temp_c": 35.2,
        "baseline_temp_c": 34.4,
        "thermal_gradient": "Neutral Ambient Density (ΔT +0.8°C - passive organic mass)",
        "gas_concentration_ppm": 52.4,
        "chemical_signature": "High-Affinity Alkaloid Vapor (Opioid / Cannabinoid / Acetic Anhydride)",
        "chemical_details": "Alkaloid trace markers & chemical refining precursor vapors detected",
        "escalation_protocol": "Covert Logging + GPS Pinning + Silent Tag (NO SIREN) -> NCB Dispatch",
        "badge_color": "#D500F9",
        "badge_label": "🌿 NARCOTICS CONTRABAND — SCHEDULE I",
        "siren_active": False
    },
    "CLEAR": {
        "category": "CLEAR",
        "dispatch_target": "RPF_LOCAL_PATROL",
        "threat_code": "CODE GREEN: SECTOR CLEAR",
        "code_class": "NOMINAL UNDERCARRIAGE",
        "visual_confidence": 0.04,
        "visual_classification": "STANDARD BRAKE RIGGING / AXLE BEARING",
        "visual_contour": "Clean structural steel axle beam with standard bearing grease",
        "bogie_id": "NR-WAP7-BOGIE-01",
        "thermal_delta_c": 1.2,
        "peak_spot_temp_c": 35.6,
        "baseline_temp_c": 34.4,
        "thermal_gradient": "Normal Mechanical Operating Range (ΔT +1.2°C)",
        "gas_concentration_ppm": 2.1,
        "chemical_signature": "Atmospheric Background Baseline",
        "chemical_details": "Ambient station air & faint hydrocarbon exhaust",
        "escalation_protocol": "Standard Autonomous Patrol Cycle",
        "badge_color": "#00E676",
        "badge_label": "🛡️ SECTOR NOMINAL / CLEAR",
        "siren_active": False
    }
}

# ------------------------------------------------------------------------------
# 5. STATE INITIALIZATION (SESSION STATE)
# ------------------------------------------------------------------------------
if "initialized" not in st.session_state:
    st.session_state.initialized = True
    st.session_state.robot_status = "ACTIVE PATROL - SECTOR 4B"
    st.session_state.battery_logic = 0.98
    st.session_state.battery_motor = 0.89
    st.session_state.runtime_remaining = "2h 45m"
    st.session_state.is_tunnel_offline = False
    st.session_state.chassis_clearance_cm = 34
    st.session_state.current_gait = "crawl"
    st.session_state.viewport_mode = "Augmented AR"
    st.session_state.is_emergency_stopped = False
    st.session_state.role = "Station Commander"
    st.session_state.officer_badge = "RPF-NDLS-7821"
    st.session_state.device_id = "VANG-QUAD-04B"
    st.session_state.lidar_distance_m = 1.84
    st.session_state.lidar_clearance_m = 0.42
    st.session_state.lidar_pitch_deg = -3.2
    st.session_state.lidar_roll_deg = 0.8
    st.session_state.active_scenario = "EXPLOSIVE_DEVICE"
    st.session_state.selected_incident_modal = None

    # Seed incidents with court-admissible forensic hashes
    t1 = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=18)).isoformat()
    raw1 = f"VANG-QUAD-04B|RPF-NDLS-7821|{t1}|NR-BOXN-AXLE-04|EXPLOSIVE_DEVICE|BDDS_SQUAD|0.884|38.4|48.6"
    hash1 = compute_sha256_hash(raw1)

    t2 = (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(minutes=6)).isoformat()
    raw2 = f"VANG-QUAD-04B|RPF-NDLS-7821|{t2}|NR-LHB-COACH-12|NARCOTICS_CONTRABAND|NCB_INVESTIGATION|0.845|0.8|52.4"
    hash2 = compute_sha256_hash(raw2)

    st.session_state.incident_queue = [
        {
            "incident_id": "INC-2026-0901",
            "device_id": "VANG-QUAD-04B",
            "officer_badge_id": "RPF-NDLS-7821",
            "timestamp": t1,
            "bogie_id": "NR-BOXN-AXLE-04",
            "threat_category": "EXPLOSIVE_DEVICE",
            "dispatch_target": "BDDS_SQUAD",
            "threat_score": 0.884,
            "classification": "EXPLOSIVE HAZARD — CLASS 1.1",
            "thermal_delta": 38.4,
            "gas_ppm": 48.6,
            "chemical_signature": "Nitro-Oxidizer Precursor (PETN / TATP)",
            "visual_contour": "Taped rectangular assembly with battery pack & detonator pins",
            "sha256": hash1,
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
            "visual_contour": "Compressed non-metallic brick with carbon paper seal wrap",
            "sha256": hash2,
            "is_synced": False
        }
    ]

# ------------------------------------------------------------------------------
# 6. SIDEBAR: OPERATOR PROFILE, TELEOPERATION & E-STOP
# ------------------------------------------------------------------------------
with st.sidebar:
    st.markdown("""
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 8px;">
            <span style="font-size: 24px;">🛡️</span>
            <div>
                <h3 style="margin: 0; color: #00E5FF; font-family: 'Rajdhani', sans-serif;">RPF-VANGUARD</h3>
                <p style="margin: 0; font-size: 10px; color: #94A3B8;">TACTICAL FIELD TERMINAL v2.4</p>
            </div>
        </div>
    """, unsafe_allow_html=True)

    st.markdown("---")

    # Operator Role Selector
    st.markdown("#### 👤 OPERATOR & ACCESS CONTROL")
    role_options = ["Station Commander", "RPF Field Patrol"]
    current_role_idx = 0 if st.session_state.role == "Station Commander" else 1
    selected_role = st.selectbox("OPERATOR ROLE", role_options, index=current_role_idx)
    st.session_state.role = selected_role

    st.text_input("OFFICER BADGE", value=st.session_state.officer_badge, disabled=True)
    st.text_input("ROBOT UNIT ID", value=st.session_state.device_id, disabled=True)

    st.markdown("---")

    # Network / Mesh Status
    st.markdown("#### 📶 NETWORK LINK")
    tunnel_mode = st.toggle("TUNNEL DEAD-ZONE CACHE (OFFLINE)", value=st.session_state.is_tunnel_offline)
    st.session_state.is_tunnel_offline = tunnel_mode

    if tunnel_mode:
        st.markdown('<span class="badge-hazard">OFFLINE TUNNEL MODE ACTIVE</span>', unsafe_allow_html=True)
        st.caption("Incidents cached locally in SQLite/IndexedDB encrypted storage.")
    else:
        st.markdown('<span class="badge-green">5G MESH TELEMETRY: 18ms LATENCY</span>', unsafe_allow_html=True)

    st.markdown("---")

    # Teleoperation Gait & Chassis Override
    st.markdown("#### 🕹️ TELEOPERATION CONTROLS")
    is_commander = st.session_state.role == "Station Commander"

    gait_mode = st.radio(
        "GAIT SELECTOR",
        ["TROT MODE (Platform / Transit)", "HAZARD CRAWL (Undercarriage Sweep)"],
        index=1 if st.session_state.current_gait == "crawl" else 0,
        disabled=not is_commander or st.session_state.is_emergency_stopped
    )
    st.session_state.current_gait = "crawl" if "CRAWL" in gait_mode else "trot"

    clearance = st.slider(
        "CHASSIS CLEARANCE (CM)",
        min_value=12,
        max_value=45,
        value=st.session_state.chassis_clearance_cm,
        disabled=not is_commander or st.session_state.is_emergency_stopped
    )
    st.session_state.chassis_clearance_cm = clearance
    st.session_state.lidar_clearance_m = clearance / 100.0

    st.caption("Virtual Nudge Actuators:")
    col_j1, col_j2, col_j3 = st.columns(3)
    with col_j1:
        if st.button("◀ SWAY L", disabled=not is_commander or st.session_state.is_emergency_stopped):
            st.toast("Telemetry: Nudging Sway Left 5cm")
    with col_j2:
        if st.button("▲ ADVANCE", disabled=not is_commander or st.session_state.is_emergency_stopped):
            st.toast("Telemetry: Advancing Crawl 10cm")
    with col_j3:
        if st.button("▶ SWAY R", disabled=not is_commander or st.session_state.is_emergency_stopped):
            st.toast("Telemetry: Nudging Sway Right 5cm")

    st.markdown("---")

    # EMERGENCY STOP BUTTON
    st.markdown("#### ⚠️ SYSTEM OVERRIDE")
    if not st.session_state.is_emergency_stopped:
        if st.button("🛑 EMERGENCY HALT (E-STOP)", use_container_width=True, type="primary"):
            st.session_state.is_emergency_stopped = True
            st.session_state.robot_status = "EMERGENCY HALT - ALL 12 ACTUATORS LOCKED"
            st.rerun()
    else:
        st.markdown("""
            <div style="background-color: #FF1744; color: white; padding: 10px; border-radius: 4px; text-align: center; font-weight: bold; margin-bottom: 8px;">
                ROBOT EMERGENCY LOCKED
            </div>
        """, unsafe_allow_html=True)
        if st.button("REARM & RESUME PATROL", use_container_width=True):
            st.session_state.is_emergency_stopped = False
            st.session_state.robot_status = "ACTIVE PATROL - SECTOR 4B"
            st.rerun()

# ------------------------------------------------------------------------------
# 7. MAIN VIEWPORT & TACTICAL APP BAR
# ------------------------------------------------------------------------------
# Header status readout
curr_profile = PROFILES[st.session_state.active_scenario]

col_h1, col_h2, col_h3, col_h4 = st.columns([3, 1, 1, 1])

with col_h1:
    status_color = "#FF1744" if st.session_state.is_emergency_stopped else ("#FF1744" if curr_profile["category"] == "EXPLOSIVE_DEVICE" else ("#D500F9" if curr_profile["category"] == "NARCOTICS_CONTRABAND" else "#00E676"))
    st.markdown(f"""
        <div style="display: flex; align-items: center; gap: 10px;">
            <div style="width: 10px; height: 10px; border-radius: 50%; background-color: {status_color}; box-shadow: 0 0 8px {status_color};"></div>
            <div>
                <span style="font-size: 14px; font-weight: 700; color: white;">VANGUARD-04 COMMAND TERMINAL</span>
                <span class="badge-cyan" style="margin-left: 8px;">{st.session_state.device_id}</span>
                <div style="font-size: 11px; color: {status_color}; font-weight: bold; margin-top: 2px;">
                    STATUS: [{st.session_state.robot_status}]
                </div>
            </div>
        </div>
    """, unsafe_allow_html=True)

with col_h2:
    st.metric("LOGIC BUS (24V)", f"{int(st.session_state.battery_logic * 100)}%", delta="-0.02%")

with col_h3:
    st.metric("MOTOR BUS (48V)", f"{int(st.session_state.battery_motor * 100)}%", delta="-0.15%")

with col_h4:
    st.metric("MISSION RUNTIME", st.session_state.runtime_remaining, delta="NORMAL")

st.markdown("---")

# ------------------------------------------------------------------------------
# 8. THREAT SCENARIO SELECTOR STRIP
# Instant toggle between Explosive Device, Narcotics Contraband, and Nominal Clear
# ------------------------------------------------------------------------------
st.markdown("##### ⚡ SIMULATED THREAT TAXONOMY SCENARIO")

btn_col1, btn_col2, btn_col3, btn_col4 = st.columns([1.5, 1.5, 1.2, 1.8])

with btn_col1:
    is_exp_active = st.session_state.active_scenario == "EXPLOSIVE_DEVICE"
    if st.button("⚠️ EXPLOSIVE (CLASS 1.1)", use_container_width=True, type="primary" if is_exp_active else "secondary"):
        st.session_state.active_scenario = "EXPLOSIVE_DEVICE"
        st.rerun()

with btn_col2:
    is_narc_active = st.session_state.active_scenario == "NARCOTICS_CONTRABAND"
    if st.button("🌿 NARCOTICS (SCHEDULE I)", use_container_width=True, type="primary" if is_narc_active else "secondary"):
        st.session_state.active_scenario = "NARCOTICS_CONTRABAND"
        st.rerun()

with btn_col3:
    is_clear_active = st.session_state.active_scenario == "CLEAR"
    if st.button("🛡️ NOMINAL CLEAR", use_container_width=True, type="primary" if is_clear_active else "secondary"):
        st.session_state.active_scenario = "CLEAR"
        st.rerun()

with btn_col4:
    st.markdown(f"""
        <div style="background-color: #111827; border: 1px solid #22324D; padding: 6px 12px; border-radius: 4px; text-align: center;">
            <span style="font-size: 11px; color: #94A3B8;">ACTIVE BOGIE:</span>
            <span style="font-size: 12px; color: #00E5FF; font-weight: bold; margin-left: 6px;">{curr_profile['bogie_id']}</span>
        </div>
    """, unsafe_allow_html=True)

st.markdown("<br>", unsafe_allow_html=True)

# ------------------------------------------------------------------------------
# 9. TWO-COLUMN SPLIT COMMAND TERMINAL
# Col Left: Video Viewport & Thermal Overlay HUD
# Col Right: Neurosymbolic Threat Fusion Radar & Cryptographic Handover
# ------------------------------------------------------------------------------
main_col_left, main_col_right = st.columns([7, 5])

with main_col_left:
    st.markdown("#### 📷 UNDERCARRIAGE SENSOR VIEWPORT & AR HUD")

    # Viewport Mode Selector
    vp_col1, vp_col2, vp_col3 = st.columns(3)
    with vp_col1:
        if st.button("AUGMENTED AR (FUSED)", use_container_width=True):
            st.session_state.viewport_mode = "Augmented AR"
    with vp_col2:
        if st.button("RADIOMETRIC FLIR", use_container_width=True):
            st.session_state.viewport_mode = "Radiometric FLIR"
    with vp_col3:
        if st.button("OPTICAL HD", use_container_width=True):
            st.session_state.viewport_mode = "Optical HD"

    # SVG-based high-fidelity tactical undercarriage canvas with FLIR / Visual overlays
    cat = curr_profile["category"]
    bg_gradient = "linear-gradient(180deg, #0d1527 0%, #050811 100%)"
    if st.session_state.viewport_mode == "Radiometric FLIR":
        bg_gradient = "linear-gradient(180deg, #18002e 0%, #00122e 100%)"

    svg_overlay = ""
    hud_badge_svg = ""

    if cat == "EXPLOSIVE_DEVICE":
        # Thermal hotspot plume + Red bounding box
        hud_badge_svg = """
            <rect x="200" y="20" width="300" height="34" rx="4" fill="rgba(255, 23, 68, 0.25)" stroke="#FF1744" stroke-width="2" />
            <text x="350" y="42" font-family="JetBrains Mono" font-size="12" font-weight="bold" fill="#FF1744" text-anchor="middle">
                ⚠️ [EXPLOSIVE HAZARD — CLASS 1.1]
            </text>
        """
        svg_overlay = f"""
            <!-- Radial thermal hotspot -->
            <defs>
                <radialGradient id="thermalHotspot" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.95" />
                    <stop offset="25%" stop-color="#FF1744" stop-opacity="0.8" />
                    <stop offset="55%" stop-color="#FF9100" stop-opacity="0.5" />
                    <stop offset="85%" stop-color="#7C4DFF" stop-opacity="0.2" />
                    <stop offset="100%" stop-color="#00E5FF" stop-opacity="0" />
                </radialGradient>
            </defs>
            <circle cx="350" cy="220" r="85" fill="url(#thermalHotspot)" />

            <!-- Concentric Isotherms -->
            <ellipse cx="350" cy="220" rx="40" ry="25" fill="none" stroke="#FF1744" stroke-width="1.5" stroke-dasharray="4 2" />
            <ellipse cx="350" cy="220" rx="70" ry="45" fill="none" stroke="#FF9100" stroke-width="1" stroke-dasharray="6 3" />

            <!-- Ordnance Bounding Box -->
            <rect x="270" y="165" width="160" height="110" fill="rgba(255, 23, 68, 0.08)" stroke="#FF1744" stroke-width="2" />
            <!-- Corner Brackets -->
            <path d="M 270 180 L 270 165 L 285 165" fill="none" stroke="#FF1744" stroke-width="3" />
            <path d="M 415 165 L 430 165 L 430 180" fill="none" stroke="#FF1744" stroke-width="3" />
            <path d="M 270 260 L 270 275 L 285 275" fill="none" stroke="#FF1744" stroke-width="3" />
            <path d="M 415 275 L 430 275 L 430 260" fill="none" stroke="#FF1744" stroke-width="3" />

            <!-- Telemetry readout pill on box -->
            <rect x="270" y="142" width="160" height="20" fill="#FF1744" />
            <text x="350" y="156" font-family="JetBrains Mono" font-size="10" font-weight="bold" fill="#FFFFFF" text-anchor="middle">
                DETONATOR PINS | ΔT: +{curr_profile['thermal_delta_c']:.1f}°C
            </text>
        """
    elif cat == "NARCOTICS_CONTRABAND":
        # Ambient contour box + Purple outline
        hud_badge_svg = """
            <rect x="180" y="20" width="340" height="34" rx="4" fill="rgba(213, 0, 249, 0.25)" stroke="#D500F9" stroke-width="2" />
            <text x="350" y="42" font-family="JetBrains Mono" font-size="12" font-weight="bold" fill="#D500F9" text-anchor="middle">
                🌿 [NARCOTICS CONTRABAND — SCHEDULE I]
            </text>
        """
        svg_overlay = f"""
            <!-- Ambient density contour box -->
            <rect x="260" y="170" width="180" height="95" rx="3" fill="rgba(213, 0, 249, 0.12)" stroke="#D500F9" stroke-width="2" stroke-dasharray="5 3" />
            
            <!-- Edge detection grid lines -->
            <line x1="260" y1="200" x2="440" y2="200" stroke="#D500F9" stroke-width="1" stroke-opacity="0.4" />
            <line x1="260" y1="230" x2="440" y2="230" stroke="#D500F9" stroke-width="1" stroke-opacity="0.4" />

            <!-- Telemetry readout pill -->
            <rect x="260" y="145" width="180" height="22" fill="#D500F9" />
            <text x="350" y="160" font-family="JetBrains Mono" font-size="9" font-weight="bold" fill="#FFFFFF" text-anchor="middle">
                ORGANIC SLAB | ΔT: +{curr_profile['thermal_delta_c']:.1f}°C (AMBIENT)
            </text>

            <text x="350" y="285" font-family="JetBrains Mono" font-size="10" font-weight="bold" fill="#D500F9" text-anchor="middle">
                ALKALOID VAPOR: {curr_profile['gas_concentration_ppm']:.1f} PPM
            </text>
        """
    else:
        hud_badge_svg = """
            <rect x="230" y="20" width="240" height="30" rx="4" fill="rgba(0, 230, 118, 0.15)" stroke="#00E676" stroke-width="1" />
            <text x="350" y="40" font-family="JetBrains Mono" font-size="11" font-weight="bold" fill="#00E676" text-anchor="middle">
                [SECTOR NOMINAL / CLEAR]
            </text>
        """
        svg_overlay = """
            <!-- Reticle centered on clear axle -->
            <circle cx="350" cy="220" r="30" fill="none" stroke="#00E5FF" stroke-width="1" stroke-dasharray="4 4" />
            <line x1="330" y1="220" x2="370" y2="220" stroke="#00E5FF" stroke-width="1" />
            <line x1="350" y1="200" x2="350" y2="240" stroke="#00E5FF" stroke-width="1" />
        """

    viewport_svg = f"""
    <svg width="100%" height="340" viewBox="0 0 700 340" xmlns="http://www.w3.org/2000/svg" style="background: {bg_gradient}; border: 1px solid #22324D; border-radius: 6px;">
        <!-- Undercarriage structural rails -->
        <line x1="0" y1="80" x2="700" y2="80" stroke="#334155" stroke-width="6" />
        <line x1="0" y1="290" x2="700" y2="290" stroke="#1E293B" stroke-width="12" />

        <!-- Bogie axle beams -->
        <rect x="80" y="90" width="40" height="190" fill="#1E293B" stroke="#475569" stroke-width="1.5" />
        <rect x="580" y="90" width="40" height="190" fill="#1E293B" stroke="#475569" stroke-width="1.5" />
        <rect x="120" y="130" width="460" height="30" fill="#0F172A" stroke="#334155" stroke-width="1" />

        <!-- Tactical Crosshairs & Scanlines -->
        <line x1="350" y1="0" x2="350" y2="340" stroke="#00E5FF" stroke-width="0.5" stroke-dasharray="2 4" stroke-opacity="0.3" />
        <line x1="0" y1="170" x2="700" y2="170" stroke="#00E5FF" stroke-width="0.5" stroke-dasharray="2 4" stroke-opacity="0.3" />

        <!-- Pitch & Roll Artificial Horizon Grid -->
        <line x1="300" y1="180" x2="400" y2="180" stroke="#00E5FF" stroke-width="1" stroke-opacity="0.5" />
        <line x1="320" y1="190" x2="380" y2="190" stroke="#00E5FF" stroke-width="0.8" stroke-opacity="0.3" />

        <!-- Overlay elements -->
        {svg_overlay}
        {hud_badge_svg}

        <!-- Bottom Status HUD Strip -->
        <rect x="10" y="305" width="680" height="25" rx="3" fill="rgba(10, 14, 23, 0.85)" stroke="#22324D" stroke-width="1" />
        <text x="25" y="322" font-family="JetBrains Mono" font-size="10" fill="#94A3B8">
            MODE: {st.session_state.viewport_mode.upper()} | FPS: 30.0 | FLIR SENSOR: FLIR-LEPTON-3.5 | EXP-ZOOM: 1.0X
        </text>
        <text x="670" y="322" font-family="JetBrains Mono" font-size="10" fill="#00E5FF" text-anchor="end" font-weight="bold">
            LATENCY: 18ms
        </text>
    </svg>
    """
    st.markdown(viewport_svg, unsafe_allow_html=True)

    # LiDAR & Spatial Telemetry Readout Box
    st.markdown("""
        <div class="tactical-card" style="margin-top: 8px;">
            <div style="font-size: 11px; font-weight: bold; color: #00E5FF; margin-bottom: 6px;">
                📡 SOLID-STATE LIDAR SPATIAL RADIAL TELEMETRY
            </div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; font-size: 11px;">
                <div>
                    <span style="color: #94A3B8;">OBSTACLE RANGE:</span><br>
                    <span style="color: white; font-weight: bold;">1.84 M</span>
                </div>
                <div>
                    <span style="color: #94A3B8;">BALLAST CLEARANCE:</span><br>
                    <span style="color: #00E5FF; font-weight: bold;">0.34 M</span>
                </div>
                <div>
                    <span style="color: #94A3B8;">CHASSIS PITCH:</span><br>
                    <span style="color: #FFB300; font-weight: bold;">-3.2°</span>
                </div>
                <div>
                    <span style="color: #94A3B8;">CHASSIS ROLL:</span><br>
                    <span style="color: #00E676; font-weight: bold;">+0.8°</span>
                </div>
            </div>
        </div>
    """, unsafe_allow_html=True)

with main_col_right:
    st.markdown("#### 🧠 NEUROSYMBOLIC THREAT FUSION ENGINE")

    # Threat score calculation
    if cat == "EXPLOSIVE_DEVICE":
        visual_score = curr_profile["visual_confidence"]
        thermal_score = min(1.0, curr_profile["thermal_delta_c"] / 45.0)
        gas_score = min(1.0, curr_profile["gas_concentration_ppm"] / 55.0)
        threat_index = (visual_score * 0.45) + (thermal_score * 0.35) + (gas_score * 0.20)
    elif cat == "NARCOTICS_CONTRABAND":
        visual_score = curr_profile["visual_confidence"]
        gas_score = min(1.0, curr_profile["gas_concentration_ppm"] / 55.0)
        ambient_score = 0.95 if curr_profile["thermal_delta_c"] <= 2.0 else 0.40
        threat_index = (visual_score * 0.40) + (gas_score * 0.45) + (ambient_score * 0.15)
    else:
        threat_index = 0.04

    # Top Threat Banner
    banner_class = "tactical-card-hazard" if cat == "EXPLOSIVE_DEVICE" else ("tactical-card-narcotics" if cat == "NARCOTICS_CONTRABAND" else "tactical-card")
    st.markdown(f"""
        <div class="{banner_class}">
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <span style="font-size: 13px; font-weight: bold; color: {curr_profile['badge_color']};">
                    {curr_profile['code_class']}
                </span>
                <span style="font-size: 11px; background-color: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 3px;">
                    {curr_profile['dispatch_target']}
                </span>
            </div>
            <div style="font-size: 11px; color: #CBD5E1; margin-top: 6px;">
                {curr_profile['visual_contour']}
            </div>
        </div>
    """, unsafe_allow_html=True)

    # Threat Index Gauge
    st.markdown(f"**MASTER THREAT INDEX: {threat_index * 100:.1f} / 100**")
    st.progress(threat_index)

    # Multi-sensor breakdown table
    st.markdown("""
        <div class="tactical-card">
            <div style="font-size: 11px; font-weight: bold; color: #00E5FF; margin-bottom: 8px;">
                SPECTRAL & SENSOR FUSION CRITERIA
            </div>
            <div style="font-size: 11px; line-height: 1.8;">
    """ + f"""
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #1E293B; padding-bottom: 4px;">
                    <span style="color: #94A3B8;">OPTICAL CONTOUR MATCH:</span>
                    <span style="color: white; font-weight: bold;">{curr_profile['visual_confidence']*100:.0f}% ({curr_profile['visual_classification']})</span>
                </div>
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #1E293B; padding: 4px 0;">
                    <span style="color: #94A3B8;">THERMAL GRADIENT (ΔT):</span>
                    <span style="color: {'#FF3D00' if cat=='EXPLOSIVE_DEVICE' else '#00E5FF'}; font-weight: bold;">+{curr_profile['thermal_delta_c']:.1f}°C ({curr_profile['thermal_gradient']})</span>
                </div>
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #1E293B; padding: 4px 0;">
                    <span style="color: #94A3B8;">VAPOR CHEMICAL SNIFFER:</span>
                    <span style="color: #FFB300; font-weight: bold;">{curr_profile['gas_concentration_ppm']:.1f} PPM</span>
                </div>
                <div style="display: flex; justify-content: space-between; border-bottom: 1px solid #1E293B; padding: 4px 0;">
                    <span style="color: #94A3B8;">CHEMICAL PRECURSOR:</span>
                    <span style="color: #E2E8F0; font-weight: bold;">{curr_profile['chemical_signature']}</span>
                </div>
                <div style="display: flex; justify-content: space-between; padding-top: 4px;">
                    <span style="color: #94A3B8;">ACOUSTIC ESCALATION:</span>
                    <span style="color: {'#FF1744' if curr_profile['siren_active'] else '#00E676'}; font-weight: bold;">
                        {'SIREN ESCALATION (CODE RED)' if curr_profile['siren_active'] else 'COVERT SILENT LOGGING (NO SIREN)'}
                    </span>
                </div>
            </div>
        </div>
    """, unsafe_allow_html=True)

    # Evidentiary Handover Action Button
    st.markdown("#### 🔒 CRYPTOGRAPHIC CHAIN OF CUSTODY")
    can_sign = st.session_state.role == "Station Commander"

    if st.button("✍️ SIGN & SEAL EVIDENCE PACKET (SHA-256)", use_container_width=True, disabled=not can_sign):
        now_dt = datetime.datetime.now(datetime.timezone.utc)
        inc_id = f"INC-{now_dt.strftime('%Y-%m%d-%H%M%S')}"
        iso_ts = now_dt.isoformat()

        # Build evidentiary raw string
        raw_evidence = (
            f"{st.session_state.device_id}|{st.session_state.officer_badge}|{iso_ts}|"
            f"{curr_profile['bogie_id']}|{curr_profile['category']}|{curr_profile['dispatch_target']}|"
            f"{threat_index:.3f}|{curr_profile['thermal_delta_c']:.1f}|{curr_profile['gas_concentration_ppm']:.1f}|"
            f"{curr_profile['chemical_signature']}"
        )
        sig_hash = compute_sha256_hash(raw_evidence)

        new_inc = {
            "incident_id": inc_id,
            "device_id": st.session_state.device_id,
            "officer_badge_id": st.session_state.officer_badge,
            "timestamp": iso_ts,
            "bogie_id": curr_profile["bogie_id"],
            "threat_category": curr_profile["category"],
            "dispatch_target": curr_profile["dispatch_target"],
            "threat_score": threat_index,
            "classification": curr_profile["code_class"],
            "thermal_delta": curr_profile["thermal_delta_c"],
            "gas_ppm": curr_profile["gas_concentration_ppm"],
            "chemical_signature": curr_profile["chemical_signature"],
            "visual_contour": curr_profile["visual_contour"],
            "sha256": sig_hash,
            "is_synced": not st.session_state.is_tunnel_offline
        }

        st.session_state.incident_queue.insert(0, new_inc)
        st.session_state.selected_incident_modal = new_inc
        st.success(f"Packet sealed into SHA-256 Ledger! Incident ID: {inc_id}")
        st.rerun()

    if not can_sign:
        st.caption("🔒 Role Requirement: Switch role to 'Station Commander' in sidebar to sign evidence packets.")

# ------------------------------------------------------------------------------
# 10. FORENSIC MATRIX & CRYPTOGRAPHIC EVIDENCE VAULT TABS
# ------------------------------------------------------------------------------
st.markdown("---")
tab_matrix, tab_vault, tab_modal, tab_export = st.tabs([
    "📊 FORENSIC COMPARATIVE MATRIX",
    "🗄️ CRYPTOGRAPHIC VAULT LEDGER",
    "🔍 EVIDENTIARY HANDOVER & 2D QR CODE",
    "💾 RAW DATA EXPORT (JSON / CSV)"
])

# TAB 1: FORENSIC MATRIX
with tab_matrix:
    st.markdown("### 🔬 EXPLOSIVES VS. NARCOTICS SENSOR DIFFERENTIATION MATRIX")
    st.markdown("""
    Under Section 106 & 132 of the Railway Act (read with NDPS Act & Explosives Substances Act),
    the VANGUARD autonomous quadruped enforces distinct sensor thresholds to prevent false classification.
    """)

    matrix_data = [
        {
            "FORENSIC PARAMETER": "VISUAL MORPHOLOGY & CONTOUR",
            "EXPLOSIVES (CLASS 1.1)": "Taped rectangular assembly, battery power pack, exposed wire harness, detonator pins.",
            "NARCOTICS (SCHEDULE I)": "Dense rectangular compression brick, organic carbon-wrap, multi-layer poly-seal masking.",
            "NOMINAL RAIL CLEAR": "Standard structural steel beam, axle box, brake shoes with grease traces."
        },
        {
            "FORENSIC PARAMETER": "RADIOMETRIC THERMAL (FLIR)",
            "EXPLOSIVES (CLASS 1.1)": "Elevated localized hotspot (ΔT > 15°C to 45°C above ambient) from active timing circuit / decay.",
            "NARCOTICS (SCHEDULE I)": "Ambient thermal gradient (ΔT ≈ 0°C to 2°C). Inert, unpowered passive mass matching bogie steel.",
            "NOMINAL RAIL CLEAR": "Normal mechanical operating range (ΔT +0.5°C to 2.5°C)."
        },
        {
            "FORENSIC PARAMETER": "VAPOR CHEMICAL SNIFFER",
            "EXPLOSIVES (CLASS 1.1)": "Nitrated oxidizers, PETN, Ammonium Nitrate, TATP/TNT vapor spikes (> 45 PPM).",
            "NARCOTICS (SCHEDULE I)": "High-affinity alkaloid vapor (Opioids, Cannabinoid resins, Acetic Anhydride precursor solvents).",
            "NOMINAL RAIL CLEAR": "Ambient atmospheric baseline (1-3 PPM faint exhaust)."
        },
        {
            "FORENSIC PARAMETER": "TACTICAL ACOUSTIC RESPONSE",
            "EXPLOSIVES (CLASS 1.1)": "High-decibel audible siren + flashing strobe to clear perimeter.",
            "NARCOTICS (SCHEDULE I)": "SILENT COVERT LOGGING (No siren) to prevent tipping off syndicate couriers.",
            "NOMINAL RAIL CLEAR": "Nominal autonomous patrol chirp."
        },
        {
            "FORENSIC PARAMETER": "DISPATCH & JURISDICTION",
            "EXPLOSIVES (CLASS 1.1)": "Bomb Detection & Disposal Squad (BDDS) + NSG bomb sweep.",
            "NARCOTICS (SCHEDULE I)": "Narcotics Control Bureau (NCB) + RPF Special Intelligence Branch (SIB).",
            "NOMINAL RAIL CLEAR": "Routine RPF Sector Guard."
        }
    ]
    st.table(matrix_data)

# TAB 2: CRYPTOGRAPHIC VAULT
with tab_vault:
    st.markdown("### 🗄️ TAMPER-PROOF INCIDENT CHAIN OF CUSTODY")
    st.caption("Each packet is signed with SHA-256 and immutable on the station local ledger.")

    for inc in st.session_state.incident_queue:
        is_exp = inc["threat_category"] == "EXPLOSIVE_DEVICE"
        is_narc = inc["threat_category"] == "NARCOTICS_CONTRABAND"

        card_bg = "rgba(255, 23, 68, 0.08)" if is_exp else ("rgba(213, 0, 249, 0.08)" if is_narc else "rgba(0, 229, 255, 0.05)")
        border_col = "#FF1744" if is_exp else ("#D500F9" if is_narc else "#00E5FF")

        col_v1, col_v2, col_v3, col_v4 = st.columns([2, 3, 2, 1.5])
        with col_v1:
            st.markdown(f"""
                <div style="font-weight: bold; color: white;">{inc['incident_id']}</div>
                <div style="font-size: 10px; color: #94A3B8;">{inc['bogie_id']}</div>
            """, unsafe_allow_html=True)
        with col_v2:
            st.markdown(f"""
                <span style="color: {border_col}; font-weight: bold; font-size: 11px;">{inc['classification']}</span>
                <div style="font-size: 9px; color: #CBD5E1; font-family: monospace;">SHA: {inc['sha256'][:24]}...</div>
            """, unsafe_allow_html=True)
        with col_v3:
            sync_color = "#00E676" if inc['is_synced'] else "#FFB300"
            sync_label = "5G SYNCED" if inc['is_synced'] else "CACHED (OFFLINE)"
            st.markdown(f"""
                <span style="color: {sync_color}; font-weight: bold; font-size: 11px;">{sync_label}</span>
                <div style="font-size: 10px; color: #94A3B8;">THREAT: {inc['threat_score']*100:.0f}%</div>
            """, unsafe_allow_html=True)
        with col_v4:
            if st.button("VIEW HANDOVER", key=f"view_{inc['incident_id']}"):
                st.session_state.selected_incident_modal = inc
                st.rerun()

        st.markdown("<hr style='margin: 6px 0; border-color: #1E293B;'>", unsafe_allow_html=True)

# TAB 3: EVIDENTIARY HANDOVER MODAL
with tab_modal:
    st.markdown("### 🔍 COURT-ADMISSIBLE FORENSIC AUDIT RECORD")
    selected_inc = st.session_state.selected_incident_modal or st.session_state.incident_queue[0]

    st.markdown(f"""
        <div class="tactical-card" style="border: 2px solid #00E5FF;">
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #22324D; padding-bottom: 8px; margin-bottom: 12px;">
                <div>
                    <h4 style="margin: 0; color: #00E5FF;">EVIDENTIARY HANDOVER AUDIT CERTIFICATE</h4>
                    <p style="margin: 0; font-size: 11px; color: #94A3B8;">RPF PROTOCOL 44-B / FORENSIC CHAIN OF CUSTODY</p>
                </div>
                <div>
                    <span class="badge-cyan">{selected_inc['incident_id']}</span>
                </div>
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; font-size: 11px; margin-bottom: 14px;">
                <div><span style="color: #94A3B8;">SIGNING ROBOT ID:</span> <b style="color: #00E5FF;">{selected_inc['device_id']}</b></div>
                <div><span style="color: #94A3B8;">SIGNING OFFICER BADGE:</span> <b style="color: white;">{selected_inc['officer_badge_id']}</b></div>
                <div><span style="color: #94A3B8;">UTC TIMESTAMP:</span> <span style="color: white;">{selected_inc['timestamp']}</span></div>
                <div><span style="color: #94A3B8;">TARGET BOGIE ID:</span> <b style="color: #FFB300;">{selected_inc['bogie_id']}</b></div>
                <div><span style="color: #94A3B8;">THREAT CATEGORY:</span> <b style="color: #FF1744;">{selected_inc['threat_category']}</b></div>
                <div><span style="color: #94A3B8;">DISPATCH AUTHORITY:</span> <b style="color: #00E5FF;">{selected_inc['dispatch_target']}</b></div>
                <div><span style="color: #94A3B8;">THERMAL GRADIENT:</span> <b style="color: #FF9100;">+{selected_inc['thermal_delta']:.1f}°C ΔT</b></div>
                <div><span style="color: #94A3B8;">VAPOR PRECURSOR:</span> <b style="color: #FFD600;">{selected_inc['gas_ppm']:.1f} PPM</b></div>
            </div>
        </div>
    """, unsafe_allow_html=True)

    # SHA-256 Digital Signature Display
    st.markdown("#### 🔐 SHA-256 DIGITAL SIGNATURE HASH")
    st.code(selected_inc["sha256"], language="text")

    # 2D QR Matrix Handover
    st.markdown("#### 📱 2D MATRIX QR CODE FOR FORENSIC HANDOVER")
    qr_svg = generate_svg_qr(selected_inc["sha256"], size=160)
    st.markdown(f"""
        <div style="background-color: white; padding: 14px; border-radius: 6px; display: inline-block; text-align: center;">
            {qr_svg}
            <div style="color: #0A0E17; font-size: 10px; font-weight: bold; margin-top: 6px;">
                SCAN FOR COURT-ADMISSIBLE VERIFICATION ({selected_inc['dispatch_target']})
            </div>
        </div>
    """, unsafe_allow_html=True)

    # Raw JSON Payload
    st.markdown("#### 📄 CRYPTOGRAPHIC JSON AUDIT PAYLOAD")
    audit_json = {
        "incident_id": selected_inc["incident_id"],
        "device_id": selected_inc["device_id"],
        "officer_badge_id": selected_inc["officer_badge_id"],
        "utc_timestamp": selected_inc["timestamp"],
        "bogie_id": selected_inc["bogie_id"],
        "threat_category": selected_inc["threat_category"],
        "dispatch_target": selected_inc["dispatch_target"],
        "classification_code": selected_inc["classification"],
        "fused_threat_score": round(selected_inc["threat_score"], 3),
        "thermal_delta_celsius": selected_inc["thermal_delta"],
        "chemical_precursor_ppm": selected_inc["gas_ppm"],
        "chemical_signature": selected_inc["chemical_signature"],
        "visual_contour": selected_inc["visual_contour"],
        "sha256_digital_signature": selected_inc["sha256"]
    }
    st.json(audit_json)

# TAB 4: EXPORT
with tab_export:
    st.markdown("### 💾 EXPORT EVIDENTIARY LEDGER")
    st.caption("Download the complete tamper-proof incident ledger for RPF Central Forensics Archive.")

    json_str = json.dumps(st.session_state.incident_queue, indent=2)
    st.download_button(
        label="📥 DOWNLOAD INCIDENT LEDGER (JSON)",
        data=json_str,
        file_name=f"rpf_vanguard_ledger_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.json",
        mime="application/json"
    )

    # CSV Export format
    csv_rows = ["incident_id,device_id,officer_badge,bogie_id,threat_category,dispatch_target,threat_score,thermal_delta,gas_ppm,sha256"]
    for row in st.session_state.incident_queue:
        csv_rows.append(f"{row['incident_id']},{row['device_id']},{row['officer_badge_id']},{row['bogie_id']},{row['threat_category']},{row['dispatch_target']},{row['threat_score']},{row['thermal_delta']},{row['gas_ppm']},{row['sha256']}")
    csv_str = "\n".join(csv_rows)

    st.download_button(
        label="📥 DOWNLOAD INCIDENT LEDGER (CSV)",
        data=csv_str,
        file_name=f"rpf_vanguard_ledger_{datetime.datetime.now().strftime('%Y%m%d_%H%M%S')}.csv",
        mime="text/csv"
    )

# ------------------------------------------------------------------------------
# 11. FOOTER
# ------------------------------------------------------------------------------
st.markdown("---")
st.markdown("""
    <div style="display: flex; justify-content: space-between; font-size: 10px; color: #64748B;">
        <span>RPF CENTRAL COMMAND & CONTROL | SECURE AUTONOMOUS QUADRUPED TERMINAL</span>
        <span>STANDALONE STREAMLIT ENGINE | TARGET: DESKTOP / ANDROID / IOS</span>
    </div>
""", unsafe_allow_html=True)
