"""Reproduce the fourth-slot examples using only the archived screenshot and rendering model."""
import sys, json
from pathlib import Path
sys.dont_write_bytecode=True
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[1]/'evidence'))
import verify as v
import numpy as np
chars='字问作长线颜菜学每健我发总比边点转清色你力湖考淅有'
face=v.YaHei()
try:
 lib=v.glyph_library(face)
finally:
 face.close()
with v.Image.open(v.ROOT/'input.png') as im:
 target=v.BG-np.asarray(im,dtype=int)[53,102:130,1]
pred={c:np.round(x[0]*.63,2) for c,x in lib.items()}
err={c:round(float(np.abs(target-a).sum()),2) for c,a in pred.items()}
hits=[c for c,e in err.items() if e<4]
assert hits==['有'] and err['有']==1.32
assert len(lib)==6768
out=dict(order=chars,target=target.tolist(),glyphs={c:lib[c].tolist() for c in chars},
         predicted={c:pred[c].tolist() for c in chars},errors={c:err[c] for c in chars})
(here/'grid.json').write_text(json.dumps(out,ensure_ascii=False,separators=(',',':'))+'\n','utf8')
print(hits,out['errors'])
