"""Extract the generated 4x8 VFX atlas, preserving RGBA and source resolution."""
from pathlib import Path
from PIL import Image
import base64,io,json
root=Path(__file__).resolve().parents[2]
p=root/'tools/art/ref/transmutador678/vfx.png'
im=Image.open(p).convert('RGBA');frames=[]
# Keep uniform cell bounds/anchors: no per-frame recentering or changing scale.
# Generated rows have centers 100,250,...,1150; preserve each animation's
# common window while excluding neighboring rows at the bottom.
yrows=[(0,172),(176,310),(326,470),(478,615),(626,760),(785,925),(935,1068),(1080,1254)]
for row in range(8):
 line=[]
 for col in range(4):
  x0,y0=round(col*im.width/4),round(yrows[row][0]*im.height/1254)
  x1,y1=round((col+1)*im.width/4),round(yrows[row][1]*im.height/1254)
  assert im.crop((x0,y0,x1,y1)).getchannel('A').getbbox(),(row,col)
  line.append([x0,y0,x1-x0,y1-y0])
 frames.append(line)
b=io.BytesIO();im.save(b,format='WEBP',lossless=True,exact=True,method=6)
out='// Generated VFX: 4 frames x 8 skills, original RGBA resolution.\n'
out+='const TM_VFX678_FRAMES='+json.dumps(frames,separators=(',',':'))+';\n'
out+="const TM_VFX678_SHEET=new Image();\nTM_VFX678_SHEET.src='data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n"
(root/'src/6zzzzzzzz_transmutador_z_fx_art.js').write_text(out)
print(im.size,len(b.getvalue()),'lossless bytes; 32 transparent frames')
