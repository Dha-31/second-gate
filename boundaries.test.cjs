const test = require('node:test');
const assert = require('node:assert/strict');
require('./limits.js');

// Independent transcription of the six rows used from Qantas §7.7, Table 1.
// Samples deliberately concentrate on boundaries. They carry no population weights.
const rows = {
  A330:[150,160,150], A380:[150,160,150], B787:[150,160,150],
  B737:[100,84,125], A220:[79,79,113], 'Dash 8':[85,130,115]
};
const entries = Object.entries(rows);
const probes = axis => [...new Set(Object.values(rows).flatMap(row =>
  [row[axis]-1,row[axis],row[axis]+1]))];
function classify(value, prior, current) {
  if(value>prior && value>current) return 'persistent';
  if(value>prior) return 'resolved';
  if(value>current) return 'new';
  return prior===current?'unchanged':'within';
}

test('Every aircraft pair agrees with direct inequalities near all published limits', t => {
  let comparisons=0, mixed=0;
  for(const [before,a] of entries) for(const [after,b] of entries) {
    const leg={before,after,domestic:true,confirmed:true,carrier:'Qantas'};
    for(const width of probes(0)) for(const height of probes(1)) for(const length of probes(2)) {
      const dims=[width,height,length];
      const expected=dims.map((value,i)=>classify(value,a[i],b[i]));
      assert.deepEqual(Gate.changes(dims,leg),expected);
      const over=dims.some((v,i)=>v>b[i]);
      const options=entries.filter(([,limits])=>over && dims.every((v,i)=>v<=limits[i]));
      assert.deepEqual(Gate.alternatives(dims,leg).sort(),options.map(([name])=>name).sort());
      comparisons++;
      if(expected.includes('new') && expected.includes('resolved')) mixed++;
    }
  }
  assert(mixed>0);
  t.diagnostic(comparisons+' synthetic comparisons, '+mixed+' with simultaneous new and resolved conflicts.');
});
