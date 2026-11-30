#!/usr/bin/env python3
"""Dikey 3B çekimden (film/framesv) YouTube Shorts üretir.

Görüntü: film/capturev.js ile 1080×1920 doğrudan dikey kamerayla çekilmiş 3B kareler
(sahne bütün ekranı doldurur). Ses: yatay filmle birebir aynı zamanlama, onun ses izi.
Üstteki başlık ilk TITLE saniye görünür, sonra söner; alttaki iletişim kapsülü sürekli.

Sıra:  cd ../film && node capturev.js   (ya da üç parçaya bölüp paralel)
       cd ../shorts && node overlay.js && python3 make.py
"""
import json, os, subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(HERE, '..', 'film', 'framesv', '%04d.png')
AUDIO = os.path.join(HERE, '..', 'ADG_Yapi_Kentsel_Donusum_3D.mp4')
MASTER = os.path.join(HERE, 'ADG_3D_dikey_tam.mp4')
FADE, TITLE = 0.6, 5.0

if not os.path.exists(MASTER):
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-framerate', '30', '-i', FRAMES, '-i', AUDIO,
        '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '17',
        '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-shortest', MASTER,
    ], check=True)

for s in json.load(open(os.path.join(HERE, 'shorts.json'), encoding='utf-8')):
    a, b = s['from'], s['to']
    d = b - a
    fo = d - FADE
    fin = 0.3 if a > 0 else 0
    vf = (
        f"[0:v]trim={a}:{b},setpts=PTS-STARTPTS[v0];"
        f"[1:v]format=rgba,fade=t=out:st={TITLE}:d=0.8:alpha=1[ti];"
        "[v0][ti]overlay=0:0:shortest=1[v1];"
        "[v1][2:v]overlay=0:0,"
        f"fade=t=in:d={fin}:st=0,fade=t=out:st={fo}:d={FADE},format=yuv420p[v];"
        f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,afade=t=in:d={fin or 0.01},afade=t=out:st={fo}:d={FADE}[au]"
    )
    out = os.path.join(HERE, f"ADG_Short_{s['name']}.mp4")
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-i', MASTER,
        '-loop', '1', '-framerate', '30', '-t', str(d), '-i', os.path.join(HERE, f"ov_{s['name']}.png"),
        '-i', os.path.join(HERE, 'ov_base.png'),
        '-filter_complex', vf, '-map', '[v]', '-map', '[au]',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-r', '30',
        '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out,
    ], check=True)
    print(out, f'{d:.1f} sn')
