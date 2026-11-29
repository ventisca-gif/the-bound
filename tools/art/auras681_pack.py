"""Embed five generated 2x2 RGBA aura sheets losslessly, without resizing source artwork."""
from pathlib import Path
from PIL import Image
import base64,io
root=Path(__file__).resolve().parents[2]
for key in ['dragon','zorro','serafin','sakura','abismo']:
 im=Image.open(root/f'tools/art/ref/auras681/{key}.png').convert('RGBA')
 assert im.width==im.height and im.getchannel('A').getextrema()==(0,255)
 out=io.BytesIO();im.save(out,format='WEBP',lossless=True,exact=True,method=6)
 text='// Original-resolution generated aura, four cells in a 2x2 grid.\n'
 text+=f'const AURA681_{key.upper()}=new Image();\n'
 text+=f"AURA681_{key.upper()}.src='data:image/webp;base64,"+base64.b64encode(out.getvalue()).decode()+"';\n"
 (root/f'src/6zzzzzzzz_wardrobe_681_art_{key}.js').write_text(text)
 print(key,im.size,len(out.getvalue()),'bytes lossless')
