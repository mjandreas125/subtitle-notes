"""Contact sheets of preview frames: python sheet.py ru [per_sheet]"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

lang = sys.argv[1] if len(sys.argv) > 1 else 'ru'
per = int(sys.argv[2]) if len(sys.argv) > 2 else 8
src = Path(__file__).resolve().parent / 'build' / lang / 'preview'
files = sorted(src.glob('t-*.png'), key=lambda f: float(f.stem[2:]))
tw, th, cols = 360, 640, 4
for n in range(0, len(files), per):
    group = files[n:n + per]
    rows = (len(group) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw, rows * (th + 30)), 'white')
    draw = ImageDraw.Draw(sheet)
    for i, f in enumerate(group):
        x, y = (i % cols) * tw, (i // cols) * (th + 30)
        sheet.paste(Image.open(f).convert('RGB').resize((tw, th)), (x, y + 30))
        draw.text((x + 8, y + 8), f.stem, fill='black')
    out = src.parent / f'sheet-{n // per + 1}.png'
    sheet.save(out)
    print(out)
