"""7.51: icono pintado del Aura del Conquistador (skill 'cqa', solo APK original). Uso: python3 aura.py -> aura_cqa.png (48 px)."""
import os, sys
os.chdir(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, '.')
from lib import *
from specs import B


def cqa():
    im = B(('#8a0a18', '#040001', '#ff5a3a'), 140, -90, rays=22)
    im = ring(im, 0.5, 0.58, 0.42, '#ff3030', 0.04)
    im = ring(im, 0.5, 0.58, 0.3, '#ff8060', 0.025)
    im = lightning(im, T(0.17, 0.5, 0.42, 15), c='#14000a', glowc='#ff3a2a')
    im = lightning(im, T(0.84, 0.52, 0.42, -15), c='#14000a', glowc='#ff3a2a')
    im = lightning(im, T(0.5, 0.86, 0.3, 80), c='#14000a', glowc='#ff3a2a')
    im = crown(im, T(0.5, 0.48, 0.52), gem='#ff1030')
    return sparkles(im, [(0.26, 0.16, 0.05), (0.74, 0.16, 0.05)], '#ffffff', '#ff4040')


if __name__ == '__main__':
    out = finish(cqa()); out.save('aura_cqa.png'); out.resize((192, 192), Image.NEAREST).save('/tmp/claude-0/s/000806869367/scratchpad/cqa_big.png'); print('ok')
