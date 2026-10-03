"""Russian voice candidates on the same lively lines, to pick by ear.

    python voice_samples.py      -> samples/ru-XX-<voice>.mp3
"""
import asyncio
from pathlib import Path

import edge_tts

OUT = Path(__file__).resolve().parent / 'samples'
OUT.mkdir(exist_ok=True)

LINE = ('Смотришь сериал и бац, непонятное слово? Зажми левый край, и кадр замер. '
        'Проводишь пальцем, и вот смысл именно в этой сцене: не «рекорд», а «судимость»!')

# (voice, rate, pitch)
CANDIDATES = [
    ('ru-RU-SvetlanaNeural', '+12%', '+8Hz'),
    ('ru-RU-DmitryNeural', '+12%', '+0Hz'),
    ('en-US-EmmaMultilingualNeural', '+8%', '+0Hz'),
    ('en-US-AvaMultilingualNeural', '+8%', '+0Hz'),
    ('en-US-AndrewMultilingualNeural', '+8%', '+0Hz'),
    ('en-US-BrianMultilingualNeural', '+8%', '+0Hz'),
    ('de-DE-SeraphinaMultilingualNeural', '+8%', '+0Hz'),
    ('fr-FR-VivienneMultilingualNeural', '+8%', '+0Hz'),
    ('fr-FR-RemyMultilingualNeural', '+8%', '+0Hz'),
    ('de-DE-FlorianMultilingualNeural', '+8%', '+0Hz'),
]


async def main():
    for i, (voice, rate, pitch) in enumerate(CANDIDATES, 1):
        path = OUT / f'ru-{i:02d}-{voice.split("-")[2]}.mp3'
        for attempt in range(3):
            try:
                await edge_tts.Communicate(LINE, voice, rate=rate, pitch=pitch).save(str(path))
                print(path.name, path.stat().st_size)
                break
            except edge_tts.exceptions.NoAudioReceived:
                await asyncio.sleep(1.5)
        else:
            print(path.name, 'FAILED')


asyncio.run(main())
