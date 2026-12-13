"""V37 Dev2 supersedes the old isolated preview. Run the current library scenario."""
from pathlib import Path
import runpy
runpy.run_path(str(Path(__file__).with_name('v37_dev2_library_browser.py')),run_name='__main__')
