"""Keep the 58 matches in image order. Recompute the two sampling methods from the archived glyphs."""
import json,sys
from pathlib import Path
import numpy as np
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here.parents[1]/'evidence'))
sys.dont_write_bytecode=True
import verify as v
from replay import score
data=json.loads((v.ROOT/'data.json').read_text('utf-8'))
archive=json.loads((v.ROOT/'replay.json').read_text('utf-8'))
face=v.YaHei()
try: alphabet=v.glyph_library(face)
finally: face.close()
text=data['lines'][1]
ink=np.hstack([alphabet[c] for c in text])[1:]
ink=np.pad(ink,((0,6),(18,52)))
loss=v.LOSS[np.rint(ink.astype(float)/255*16).astype(int)]
xs=np.arange(49,78)*18+11
with v.Image.open(v.ROOT/'input.png') as im:
    green=np.asarray(im,dtype=int)[:,:,1]
orig=green[np.ix_([64,76],xs)]
def shifted(dx):
    shape=loss[::2,dx:dx+18*78:2].reshape(2,9,78,9)
    return (210-shape.mean((1,3)))[:,49:]
plain=shifted(0)
right=shifted(2)
final=v.second(text,alphabet)[:,49:]
coeff=(np.arange(49,78)-18.5)/73
assert np.array_equal(np.floor(plain+(right-plain)*coeff).astype(int), final)
for i,f in enumerate([np.floor(plain).astype(int),np.floor(right).astype(int),final]):
    assert score(f,orig)==archive['shifts'][i+1]['right']
assert np.array_equal(orig,np.array([row['observed'][49:] for row in data['rows'][3:]]))
out=dict(xs=xs.tolist(),ys=[64,76],original=orig.tolist(),unshifted=np.floor(plain).astype(int).tolist(),
         shifted=np.floor(right).astype(int).tolist(),weighted=final.tolist(),before=plain.round(4).tolist(),
         after=right.round(4).tolist(),weight=coeff.round(5).tolist(),example={"x":45,"y":64,"original":int(green[64,45]),"calculated":data['rows'][3]['predicted'][2]})
assert (out['example']['original'],out['example']['calculated'])==(162,163)
out['variants']=[]
for phrase in ['已经吃力了','有点吃力了','比较吃力了']:
    values=v.second(text.replace('比较吃力了',phrase),alphabet)[:,29:37]
    observed=np.array([r['observed'][29:37] for r in data['rows'][3:]])
    out['variants'].append(dict(phrase=phrase,actual=observed.tolist(),predicted=values.tolist(),error=int(np.abs(values-observed).sum())))
assert [v['error'] for v in out['variants']]==[56,37,2]
(here/'measure.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n','utf8')
print(out['example'])
for i in (6,8,9):
    print(xs[i],orig[:,i],plain[:,i],right[:,i],final[:,i])
