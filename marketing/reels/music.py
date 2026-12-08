# Amapiano / afro-house style groove, synthesized from scratch (no samples, no copyright).
import numpy as np, wave, sys
SR=44100; BPM=float(sys.argv[2]) if len(sys.argv)>2 else 112; DUR=float(sys.argv[3]) if len(sys.argv)>3 else 16
seed=int(sys.argv[4]) if len(sys.argv)>4 else 1
rng=np.random.default_rng(seed)
step=60/BPM/4; N=int(SR*DUR); out=np.zeros(N); 
def t(n): return np.arange(n)/SR
def add(sig,at,g=1.0):
    i=int(at*SR); 
    if i>=N: return
    j=min(N,i+len(sig)); out[i:j]+=sig[:j-i]*g
def kick():
    n=int(.35*SR); tt=t(n); f=50+90*np.exp(-tt*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-tt*9)
def shaker(a=1):
    n=int(.06*SR); x=rng.standard_normal(n); x=np.diff(np.concatenate([[0],x])); return x*np.exp(-t(n)*70)*.25*a
def bell(f):
    n=int(.25*SR); tt=t(n); return (np.sin(2*np.pi*f*tt)+.6*np.sin(2*np.pi*f*1.48*tt)+.3*np.sin(2*np.pi*f*2.7*tt))*np.exp(-tt*22)*.18
def logdrum(f):
    n=int(.45*SR); tt=t(n); fr=f*(1+.5*np.exp(-tt*40)); ph=2*np.pi*np.cumsum(fr)/SR
    s=np.sin(ph)+.35*np.sin(2*ph); s=np.tanh(1.8*s); return s*np.exp(-tt*6)*.5
def marimba(f):
    n=int(.5*SR); tt=t(n); return (np.sin(2*np.pi*f*tt)+.25*np.sin(2*np.pi*f*4*tt)*np.exp(-tt*30))*np.exp(-tt*7)*.22
def keys(fs,ln):
    n=int(ln*SR); tt=t(n); s=sum(np.sin(2*np.pi*f*tt)+.3*np.sin(4*np.pi*f*tt) for f in fs)/len(fs)
    env=np.minimum(1,tt*40)*np.exp(-tt*2.2); return s*env*.16
hz=lambda m:440*2**((m-69)/12)
chords=[[57,60,64,67],[53,57,60,64],[55,59,62,65],[52,55,59,62]]  # Am7 Fmaj7 G7 Em7
bass=[45,41,43,40]
scale=[57,60,62,64,67,69,72]
mel=[rng.choice(scale) for _ in range(16)]
steps=int(DUR/step)
for s in range(steps):
    at=s*step; bar=(s//16)%4; p=s%16
    if p%4==0: add(kick(),at,.9)
    add(shaker(1.4 if p%2 else .7),at)
    if p in (3,6,10,14): add(bell(820),at)
    if p in (0,3,7,10,13): add(logdrum(hz(bass[bar]+(12 if p==13 else 0))),at)
    if p in (2,10): add(keys([hz(m) for m in chords[bar]],step*3),at)
    if p in (0,3,6,8,11,14) and s>=16: add(marimba(hz(mel[(s//2)%16]+12)),at)
# simple echo + fades
d=int(step*3*SR); e=out.copy(); e[d:]+=out[:-d]*.25; out=e
fi=int(.3*SR); fo=int(1.2*SR); out[:fi]*=np.linspace(0,1,fi); out[-fo:]*=np.linspace(1,0,fo)
out=out/np.max(np.abs(out))*.85
pcm=(out*32767).astype(np.int16); st=np.repeat(pcm[:,None],2,axis=1)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
