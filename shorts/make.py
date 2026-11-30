#!/usr/bin/env python3
"""3B filmden dikey (1080×1920) YouTube Shorts üretir.

Arka plan: aynı görüntü bulanık ve koyulaştırılmış; ortada filmin tamamı
(1080×608, yanlardan kırpma yok, alt yazılar ve rozetler görünür kalır);
üstte başlık, altta logo + slogan + telefon (overlay.js'nin PNG'si).
Önce `node overlay.js`, sonra `python3 make.py`.
"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'ADG_Yapi_Kentsel_Donusum_3D.mp4')
FADE = 0.6

for s in json.load(open(os.path.join(HERE, 'shorts.json'), encoding='utf-8')):
    a, b = s['from'], s['to']
    d = b - a
    fo = d - FADE
    fin = 0.3 if a > 0 else 0
    vf = (
        f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS,split[v1][v2];"
        "[v1]scale=-2:1920,crop=1080:1920,boxblur=30:3,eq=brightness=-0.18:saturation=1.2[bg];"
        "[v2]scale=1080:-2[fg];"
        "[bg][fg]overlay=0:656[base];"
        f"[base][1:v]overlay=0:0,fade=t=in:d={fin}:st=0,fade=t=out:st={fo}:d={FADE},format=yuv420p[v];"
        f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={fin or 0.01},afade=t=out:st={fo}:d={FADE}[au]"
    )
    out = os.path.join(HERE, f"ADG_Short_{s['name']}.mp4")
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', SRC, '-i', os.path.join(HERE, f"ov_{s['name']}.png"),
        '-filter_complex', vf, '-map', '[v]', '-map', '[au]',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-r', '30',
        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out,
    ], check=True)
    print(out, f'{d:.1f} sn')
