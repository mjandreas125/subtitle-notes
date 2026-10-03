"""Voice-over and the timeline everything else is cut to.

    python voice.py ru|en

Each scene's line is synthesised on its own with word boundaries, then the
lines are laid end to end with a short breath between them. Out come:

    build/<lang>/voice.wav       the voice track, 48 kHz mono float
    build/<lang>/timeline.json   scene starts, phrase (chunk) times, words

Phrases are the `|`-separated pieces of `say`/`show` in script.json. They are
the unit of the captions and the cues the scenes animate on, so a picture
change lands on the word that names it.
"""
import asyncio
import json
import re
import subprocess
import sys
from pathlib import Path

import edge_tts
import numpy as np

HERE = Path(__file__).resolve().parent
RATE = 48000
LEAD = 0.30          # silence before the first word
GAP = 0.16           # breath between lines
TAIL = 2.4           # end card held after the last word
EXTRA_GAP = {'answer': 0.55, 'resume': 0.2, 'portrait': 0.2, 'rewind': 0.5, 'review': 0.25, 'langs': 0.2}


def norm(text):
    return re.sub(r'[^0-9a-zа-яёіїєґçéèêàâîôûäöüßñóíúõãåøæşğı]', '', text.lower().replace('ё', 'е'))


def decode(path):
    raw = subprocess.check_output(
        ['ffmpeg', '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-'])
    return np.frombuffer(raw, dtype=np.float32).copy()


async def synth(text, voice, rate, path):
    words = []
    with open(path, 'wb') as out:
        stream = edge_tts.Communicate(text, voice, rate=rate, boundary='WordBoundary').stream()
        async for part in stream:
            if part['type'] == 'audio':
                out.write(part['data'])
            elif part['type'] == 'WordBoundary':
                words.append({'text': part['text'],
                              'start': part['offset'] / 1e7,
                              'end': (part['offset'] + part['duration']) / 1e7})
    return words


def chunk_of_words(say_chunks, words):
    """Which phrase each spoken word belongs to, by finding the word in the
    normalised line rather than by counting tokens: the voice splits and
    merges words its own way ("ви-эл-си", numbers, quotes)."""
    flat, owner = '', []
    for i, chunk in enumerate(say_chunks):
        n = norm(chunk)
        flat += n
        owner += [i] * len(n)
    pos, out = 0, []
    for w in words:
        n = norm(w['text'])
        if not n:
            out.append(owner[min(pos, len(owner) - 1)])
            continue
        at = flat.find(n, pos)
        if at < 0:
            at = pos
        out.append(owner[min(at, len(owner) - 1)])
        pos = at + len(n)
    return out


async def main(lang):
    script = json.loads((HERE / 'script.json').read_text(encoding='utf-8'))
    voice, rate = script['voices'][lang], script['rate'][lang]
    out = HERE / 'build' / lang
    (out / 'lines').mkdir(parents=True, exist_ok=True)

    cursor = LEAD
    scenes, pieces = [], []
    for scene in script['scenes']:
        text = scene[lang]
        say_chunks = [c.strip() for c in text['say'].split('|')]
        show_chunks = [c.strip() for c in text['show'].split('|')]
        assert len(say_chunks) == len(show_chunks), scene['id']
        mp3 = out / 'lines' / f"{scene['id']}.mp3"
        words = await synth(' '.join(say_chunks), voice, rate, mp3)
        assert words, f"no word boundaries for {scene['id']}"
        audio = decode(mp3)
        owners = chunk_of_words(say_chunks, words)

        chunks = []
        for i, show in enumerate(show_chunks):
            mine = [w for w, o in zip(words, owners) if o == i]
            if not mine:  # a phrase the voice ran into the next one
                prev = chunks[-1]['end'] - cursor if chunks else words[0]['start']
                mine = [{'text': show, 'start': prev, 'end': prev + .2}]
            chunks.append({'text': show,
                           'start': round(cursor + mine[0]['start'], 3),
                           'end': round(cursor + mine[-1]['end'], 3),
                           'words': [{'text': w['text'], 'start': round(cursor + w['start'], 3),
                                      'end': round(cursor + w['end'], 3)} for w in mine]})
        spoken_end = cursor + words[-1]['end']
        scenes.append({'id': scene['id'], 'voiceStart': round(cursor, 3),
                       'voiceEnd': round(spoken_end, 3), 'chunks': chunks})
        pieces.append((cursor, audio))
        cursor = spoken_end + GAP + EXTRA_GAP.get(scene['id'], 0)

    total = scenes[-1]['voiceEnd'] + TAIL
    for i, s in enumerate(scenes):
        # A scene owns the frame from a beat before its first word until the
        # next one takes over.
        s['start'] = 0.0 if i == 0 else round(s['voiceStart'] - 0.12, 3)
    for i, s in enumerate(scenes):
        s['end'] = round(scenes[i + 1]['start'], 3) if i + 1 < len(scenes) else round(total, 3)

    track = np.zeros(int(total * RATE) + RATE, dtype=np.float32)
    for at, audio in pieces:
        i = int(at * RATE)
        track[i:i + len(audio)] += audio
    track = track[:int(total * RATE)]
    np.save(out / 'voice.npy', track)
    timeline = {'lang': lang, 'duration': round(total, 3), 'voice': voice, 'scenes': scenes}
    (out / 'timeline.json').write_text(json.dumps(timeline, ensure_ascii=False, indent=1), encoding='utf-8')
    (out / 'timeline.js').write_text('window.TIMELINE = ' + json.dumps(timeline, ensure_ascii=False) + ';\n',
                                     encoding='utf-8')
    print(lang, 'duration', round(total, 2), 's,', len(scenes), 'scenes')
    for s in scenes:
        print(f"  {s['id']:9s} {s['start']:6.2f}-{s['end']:6.2f}  " +
              ' | '.join(f"{c['text']}@{c['start']:.2f}" for c in s['chunks']))


if __name__ == '__main__':
    asyncio.run(main(sys.argv[1] if len(sys.argv) > 1 else 'ru'))
