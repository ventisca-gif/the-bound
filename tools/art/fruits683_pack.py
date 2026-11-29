"""Package the five original RGBA 4x4 sheets, lossless, at full source resolution."""
from pathlib import Path
from PIL import Image
import base64,io
root=Path(__file__).resolve().parents[2]
for kind in ['hie','goro','suna','nikyu','ito']:
 src=root/'tools/art/ref/fruits683'/f'{kind}.png';im=Image.open(src).convert('RGBA');assert im.getchannel('A').getextrema()[0]==0
 buf=io.BytesIO();im.save(buf,format='WEBP',lossless=True,exact=True,method=6)
 code=f"// Original {im.width}x{im.height} RGBA sheet; four skills x four frames; lossless WebP.\nconst DF683_ART_{kind.upper()}=new Image();\nDF683_ART_{kind.upper()}.src='data:image/webp;base64,{base64.b64encode(buf.getvalue()).decode()}';\n"
 (root/'src'/f'6zzzzzzzz_fruits683_art_{kind}.js').write_text(code);print(kind,im.size,len(buf.getvalue()))
