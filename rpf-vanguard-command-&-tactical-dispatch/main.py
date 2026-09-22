"""
==============================================================================
RPF-VANGUARD Command & Tactical Dispatch
Main entry point alias for Streamlit execution (main.py -> app.py)
Usage:
  streamlit run main.py
  OR
  streamlit run app.py
==============================================================================
"""

import runpy
import sys
from pathlib import Path

if __name__ == "__main__":
    app_path = Path(__file__).parent / "app.py"
    runpy.run_path(str(app_path), run_name="__main__")
