"""Frames + stems -> the TikTok MP4.   python encode.py ru|en"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
LANG = sys.argv[1] if len(sys.argv) > 1 else 'ru'
B = HERE / 'build' / LANG
OUT = HERE / 'out'
OUT.mkdir(exist_ok=True)
dur = json.loads((B / 'timeline.json').read_text(encoding='utf-8'))['duration']
frames = len(list((B / 'frames').glob('*.png')))
assert frames >= round(dur * 30) - 1, f'only {frames} frames for {dur}s'
target = OUT / f'SubtitleNotes-TikTok-{LANG}.mp4'

audio = (
    '[1:a]highpass=f=90,acompressor=threshold=-21dB:ratio=3:attack=5:release=90:makeup=2.5,'
    'equalizer=f=3800:t=q:w=1.2:g=2[v];'
    '[2:a]volume=0.95[m];[3:a]volume=1.0[s];'
    '[v][m][s]amix=inputs=3:normalize=0:duration=longest,'
    'alimiter=limit=0.95:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]'
)
subprocess.run([
    'ffmpeg', '-y', '-v', 'error', '-stats',
    '-framerate', '30', '-i', str(B / 'frames' / '%05d.png'),
    '-i', str(B / 'voice.wav'), '-i', str(B / 'music.wav'), '-i', str(B / 'sfx.wav'),
    '-filter_complex', audio, '-map', '0:v', '-map', '[a]',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p',
    '-profile:v', 'high', '-level', '4.2', '-r', '30',
    '-c:a', 'aac', '-b:a', '256k', '-ar', '48000',
    '-movflags', '+faststart', '-t', f'{dur:.3f}', str(target),
], check=True)
probe = json.loads(subprocess.check_output(
    ['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(target)], text=True))
v = next(s for s in probe['streams'] if s['codec_type'] == 'video')
print(target.name, f"{v['width']}x{v['height']}", v['r_frame_rate'], round(float(probe['format']['duration']), 2), 's',
      round(int(probe['format']['size']) / 1e6, 1), 'MB')
