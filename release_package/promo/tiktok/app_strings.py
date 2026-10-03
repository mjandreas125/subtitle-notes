import io, re, sys
sys.stdout.reconfigure(encoding='utf-8')
s = io.open(r'D:\LiisbetSystem\vlc_subtitle_translator\mobile\lib\i18n.dart', encoding='utf-8').read()
keys = ['Library', 'Learned', 'Fill the line', 'Match the pairs', 'Pick words', 'Whole line',
        'When you hold the edge', 'Double tap on the edge rewinds by', 'Practice', 'Save', 'Saved']
ru = s[s.index("    'ru': {"):s.index("    'sv': {")]
for k in keys:
    m = re.search(r"\n\s*'" + re.escape(k) + r"':\s*'([^']*)'", ru)
    print(k, '=>', m.group(1) if m else None)
