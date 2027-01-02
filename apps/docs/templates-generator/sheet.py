import sys
from pathlib import Path
from PIL import Image

prev = Path(__file__).resolve().parent / "preview"
base, cols = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 3
pages = sorted(prev.glob(f"{base}-*.png"))
imgs = [Image.open(p) for p in pages]
w, h = max(i.width for i in imgs), max(i.height for i in imgs)
gap = 16
rows = (len(imgs) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w + (cols + 1) * gap, rows * h + (rows + 1) * gap), (128, 128, 128))
for n, im in enumerate(imgs):
    r, c = divmod(n, cols)
    sheet.paste(im, (gap + c * (w + gap), gap + r * (h + gap)))
out = prev / f"{base}-sheet.png"
sheet.save(out)
print(out, sheet.size)
