"""Fast-compositing transparent RGBA matte paper grain (zero blend-mode GPU penalty)."""
import os
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.abspath(__file__))
rng = np.random.default_rng(42)
W = H = 512
n = rng.normal(0.0, 1.0, (H, W))
n = (n + np.roll(n, 1, 0) * 0.25 + np.roll(n, 1, 1) * 0.25) / 1.5
rgba = np.zeros((H, W, 4), dtype=np.uint8)
pos = n > 0
rgba[pos, :3] = 255
rgba[~pos, :3] = 20
rgba[:, :, 3] = np.clip(np.abs(n) * 14.0, 0, 32).astype(np.uint8)
out = os.path.join(ROOT, "grain.png")
Image.fromarray(rgba, mode="RGBA").save(out)
print("Generated grain.png ->", out)
