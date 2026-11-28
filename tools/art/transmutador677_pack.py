"""Pack generated transparent sheets losslessly at their original resolution; never shrink HD sources."""
from pathlib import Path
import base64, io, json
from PIL import Image
import numpy as np
from scipy import ndimage
ROOT = Path(__file__).resolve().parents[2]
REF = ROOT / 'tools/art/ref/transmutador677'
frames, tiles = {}, []
for name, rows in [('insecto',8),('pequena',4),('vfx',4)]:
    sheet=Image.open(REF/(name+'.png')).convert('RGBA')
    data=[]
    for row in range(rows):
        line=[]
        for col in range(4):
            box=(round(col*sheet.width/4),round(row*sheet.height/rows),round((col+1)*sheet.width/4),round((row+1)*sheet.height/rows))
            tile=sheet.crop(box)
            if name!='vfx':
                a=np.array(tile)
                labels,n=ndimage.label(a[:,:,3]>32)
                sizes=np.bincount(labels.ravel()); sizes[0]=0
                keep=np.flatnonzero(sizes>=max(15,sizes.max()*.004))
                # Remove disconnected generation dust only; retain original RGBA within the subject.
                mask=ndimage.binary_dilation(np.isin(labels,keep),iterations=2)
                a[~mask]=0
                tile=Image.fromarray(a)
            bbox=tile.getbbox()
            assert bbox, (name,row,col)
            tile=tile.crop(bbox)
            line.append(len(tiles)); tiles.append(tile)
        data.append(line)
    frames[name]=data
W=1536; x=y=4; rowh=0; rects=[]
for tile in tiles:
    if x+tile.width+4>W: x=4; y+=rowh+8; rowh=0
    rects.append([x,y,tile.width,tile.height]); x+=tile.width+8; rowh=max(rowh,tile.height)
packed=Image.new('RGBA',(W,y+rowh+4))
for tile,(x,y,w,h) in zip(tiles,rects): packed.paste(tile,(x,y))
for name,rows in frames.items(): frames[name]=[[rects[i] for i in row] for row in rows]
buf=io.BytesIO(); packed.save(buf,format='WEBP',lossless=True,method=6,exact=True)
(REF/'packed.webp').write_bytes(buf.getvalue())
out='// Original-resolution, lossless source regions. Generated sheets: tools/art/ref/transmutador677.\n'
out+='const TM_EXTRA_FRAMES = '+json.dumps(frames,separators=(',',':'))+';\n'
out+="const TM_EXTRA_SHEET = new Image();\nTM_EXTRA_SHEET.src = 'data:image/webp;base64,"+base64.b64encode(buf.getvalue()).decode()+"';\n"
(ROOT/'src/6zzzzzzzz_transmutador_z_art.js').write_text(out)
print('Packed',packed.size,len(buf.getvalue()),'bytes;',len(tiles),'HD regions')
