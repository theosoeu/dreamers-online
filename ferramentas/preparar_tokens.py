#!/usr/bin/env python3
"""Dreamers 1.2.30: prepara as imagens dos tokens.
Uso:  python preparar_tokens.py PASTA_DAS_FOTOS ARQUIVO_HTML [PASTA_SAIDA]
  - Em PASTA_DAS_FOTOS, cada foto tem o nome do personagem: tova.png, kaz.jpg, bamba.webp ...
    ids válidos: balaprada bamba pereca bee lowen dyuran evory geronimo kaz fall nox seoyeon sanah tova wilde will
  - Corta um quadrado no centro (use --topo para priorizar o rosto, que fica na parte de cima),
    reduz para 256x256, grava WebP em PASTA_SAIDA (padrão: ./tokens) e atualiza `const TOKIMG={...}` no HTML.
Requer: pip install pillow
"""
import sys, re, json, os
from pathlib import Path
from PIL import Image, ImageOps
IDS = "balaprada bamba pereca bee lowen dyuran evory geronimo kaz fall nox seoyeon sanah tova wilde will".split()
EXT = {'.png', '.jpg', '.jpeg', '.webp'}
MAX_ENTRADA = 20 * 1024 * 1024
LADO = 256

def preparar(src: Path, dst: Path, topo: bool):
    im = Image.open(src); im.verify(); im = Image.open(src)       # formato real, não só a extensão
    if im.format not in ('PNG', 'JPEG', 'WEBP'): raise ValueError('formato não aceito: %s' % im.format)
    im = ImageOps.exif_transpose(im).convert('RGBA')
    w, h = im.size; l = min(w, h)
    x0 = (w - l) // 2; y0 = 0 if topo else (h - l) // 2
    im = im.crop((x0, y0, x0 + l, y0 + l)).resize((LADO, LADO), Image.LANCZOS)
    dst.parent.mkdir(parents=True, exist_ok=True)
    im.save(dst, 'WEBP', quality=85, method=6)                    # sem metadados

def main():
    a = [x for x in sys.argv[1:] if not x.startswith('--')]; topo = '--topo' in sys.argv
    if len(a) < 2: print(__doc__); sys.exit(1)
    pasta, html = Path(a[0]), Path(a[1]); saida = Path(a[2]) if len(a) > 2 else Path('tokens')
    txt = html.read_text(encoding='utf-8')
    m = re.search(r"const TOKIMG=(\{[^}]*\});", txt)
    if not m: sys.exit('Não achei `const TOKIMG={...};` no HTML (precisa ser a 1.2.30 ou mais nova).')
    atual = dict(re.findall(r"([a-z0-9_]+):'(tokens/[a-z0-9_-]+\.webp)'", m.group(1)))
    for f in sorted(pasta.iterdir()):
        if f.suffix.lower() not in EXT: continue
        i = f.stem.lower()
        if i not in IDS: print('IGNORADO (nome não é um id):', f.name); continue
        if f.stat().st_size > MAX_ENTRADA: print('RECUSADO (acima de 20 MB):', f.name); continue
        try: preparar(f, saida / (i + '.webp'), topo)
        except Exception as e: print('RECUSADO', f.name, '-', e); continue
        atual[i] = 'tokens/%s.webp' % i; print('ok', f.name, '->', atual[i])
    novo = 'const TOKIMG={' + ','.join("%s:'%s'" % (k, v) for k, v in sorted(atual.items())) + '};'
    html.write_text(txt[:m.start()] + novo + txt[m.end():], encoding='utf-8'); print(novo)

if __name__ == '__main__': main()
