"""Toglie lo sfondo alle foto dei piatti, per i template che li mostrano ritagliati (tinte).

    pip install "rembg[cpu]" pillow
    python scripts/ritaglia.py clienti/<nome>/foto/margherita.jpg altre.jpg

Accanto a ogni foto scrive <nome>-ritaglio.webp, rifilato e pronto da mettere nella scheda.
Guardali sempre: se il bordo è sbagliato usa la foto originale, il template la mostra in un cerchio.
"""
import sys
from pathlib import Path

from PIL import Image, ImageOps
from rembg import new_session, remove

SIDE = 1080

session = new_session('isnet-general-use')
for source in map(Path, sys.argv[1:]):
    photo = ImageOps.exif_transpose(Image.open(source)).convert('RGB')
    cutout = remove(photo, session=session)
    # Gli aloni quasi trasparenti non contano per il bordo, altrimenti il piatto resterebbe piccolo.
    box = cutout.getchannel('A').point(lambda alpha: 255 if alpha > 30 else 0).getbbox()
    if not box:
        print(f'{source}: nessun piatto riconosciuto')
        continue
    cutout = cutout.crop(box)
    cutout.thumbnail((SIDE, SIDE), Image.Resampling.LANCZOS)
    target = source.with_name(f'{source.stem}-ritaglio.webp')
    cutout.save(target, quality=82, method=6)
    print(f'{target}: {cutout.width}x{cutout.height}, {target.stat().st_size // 1024} KB')
