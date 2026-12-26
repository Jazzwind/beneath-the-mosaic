from pathlib import Path
import sys,json,numpy as np
here=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(here.parents[1]/'evidence'))
import verify as v
with v.Image.open(v.ROOT/'input.png') as im:obs=np.asarray(im,dtype=int)[np.ix_(v.Y[0],9+18*np.arange(22),[1])][:,:,0]
face=v.YaHei()
prefix='高位下拉 '
def trial(s):
 return v.first(prefix+s,face)
samples={f'{i:02}':trial(f'{i:02}') for i in range(100)}
def test(k):
 scores={s:int(np.sum((a[:,7:k]-obs[:,7:k])**2)) for s,a in samples.items()}
 print(k,sorted(scores.items(),key=lambda r:r[1])[:10],scores['95'])
 return scores
for k in [8,9,10]:test(k)
for s in ['95','95kg','95/','95  ','95/4','95/43','95kg/43','95/43 14/14/14']:
 print(s,trial(s)[:,7:13].tolist())
print('original',obs[:,7:13].tolist())
print('widths',[face.draw(c,measure=True)[3] for c in prefix+'95kg/'])
widths=[face.draw(c,measure=True)[3] for c in prefix+'95kg/']
obs6=obs[:,7:9]
scores=[]
for pair,pred in samples.items():
 block=pred[:,7:9]
 scores.append(dict(pair=pair,green=block.tolist(),sse=int(((block-obs6)**2).sum()),col1=int(((block[:,0]-obs6[:,0])**2).sum())))
scores.sort(key=lambda r:r['sse'])
assert [(a['pair'],a['sse']) for a in scores[:3]]==[('95',1),('99',10),('89',14)]
assert sorted([s['pair'] for s in scores if s['col1']==1])==[str(n) for n in range(90,100)]
assert all(int(trial('95'+c)[2,10])==g for c,g in [('kg',181),('/4',205)])
testdata=dict(prefix=prefix,widths=widths,observed=obs6.tolist(),positions={'x':[135,153],'y':[13,28,39]},trials=scores,unit={'x':189,'y':39,'actual':int(obs[2,10]),'kg':int(trial('95kg')[2,10]),'slash4':int(trial('95/4')[2,10])})
lib=v.glyph_library(face)
with v.Image.open(v.ROOT/'input.png') as im:
 green=np.asarray(im,dtype=int)[:,:,1]
recorded=green[[64,76],27]
entries={}
for ch in '策第笺算':
 tile=np.pad(lib[ch][1:],((0,0),(18,52)))
 pred=v.block_values(tile,2,2)[:,1]
 entries[ch]=dict(values=pred.tolist(),difference=int(abs(pred-recorded).sum()))
testdata['edge']={'target':recorded.tolist(),'letters':entries}
print(testdata['edge'])
(here/'digits.json').write_text(json.dumps(testdata,ensure_ascii=False,indent=2)+'\n','utf8')
face.close()
