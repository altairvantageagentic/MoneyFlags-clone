const SH = require('./engine.js');
for (const k of ['shady','steady']) {
  const s = SH.SAMPLES[k];
  const r = SH.compute(s.p, s.c, s.x);
  console.log(k, 'M=', r.M && r.M.toFixed(3), r.mLevel, 'Z=', r.Z && r.Z.toFixed(3), r.zLevel);
  console.log(' I=', Object.fromEntries(Object.entries(r.I).map(([a,b])=>[a,b==null?null:+b.toFixed(4)])));
}
