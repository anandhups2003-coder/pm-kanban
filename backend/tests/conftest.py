import os
from pathlib import Path

# Resolve before app.main imports STATIC_DIR
os.environ.setdefault(
    "STATIC_DIR",
    str(Path(__file__).parent / "fixtures" / "static"),
)
