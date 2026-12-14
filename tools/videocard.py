"""Makes the link-preview picture for a campaign video: the video's own poster frame with a big play button,
so a shared link looks like a video wherever it is posted. Run automatically by build.py."""
import os
from PIL import Image, ImageDraw, ImageFilter, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LEMON, INK = (255, 225, 53), (12, 12, 11)

def make(poster, out, size=(1200, 630), play_y=0.5):
    W, H = size
    src = Image.open(os.path.join(ROOT, poster.split("?")[0])).convert("RGB")
    bg = ImageOps.fit(src, (W // 4, H // 4)).filter(ImageFilter.GaussianBlur(6)).resize((W, H))
    bg = Image.blend(bg, Image.new("RGB", (W, H), INK), 0.55)
    fg = ImageOps.contain(src, (W, H))
    bg.paste(fg, ((W - fg.width) // 2, (H - fg.height) // 2))
    # play button, drawn at 4x and scaled down for clean edges
    s = 4; r = 78
    ov = Image.new("RGBA", (W * s, H * s), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    cx, cy = W * s // 2, int(H * s * play_y)
    d.ellipse((cx - r * s, cy - r * s, cx + r * s, cy + r * s), fill=LEMON + (240,))
    t = 34 * s
    d.polygon([(cx - t * 0.55, cy - t), (cx - t * 0.55, cy + t), (cx + t * 1.05, cy)], fill=INK + (255,))
    ov = ov.resize((W, H), Image.LANCZOS)
    img = Image.alpha_composite(bg.convert("RGBA"), ov).convert("RGB")
    img.save(os.path.join(ROOT, out), quality=88)
    return out
