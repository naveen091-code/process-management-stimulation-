/* Pure CPU-scheduling engine: no DOM access, so it can be unit-tested in Node. */
(function (root) {
  function simulate(input, algo, quantum) {
    const q = Math.max(1, parseInt(quantum, 10) || 2);
    const ps = input.map(p => ({ ...p, rem: p.burst, start: null, end: null }))
      .sort((a, b) => a.arrival - b.arrival || a.pid - b.pid);
    const key = { sjf: p => p.burst, srtf: p => p.rem, prio: p => p.priority, 'prio-p': p => p.priority }[algo];
    const preemptive = algo === 'srtf' || algo === 'prio-p';
    const tl = [], snaps = [];
    let t = 0, cur = null, used = 0, done = 0, ready = [], cs = 0, last = null;
    const best = () => { let b = 0; for (let i = 1; i < ready.length; i++) if (key(ready[i]) < key(ready[b])) b = i; return b; };
    while (done < ps.length && t < 10000) {
      ps.forEach(p => { if (p.arrival === t) ready.push(p); });          // arrivals enter first
      if (cur && algo === 'rr' && used >= q) { ready.push(cur); cur = null; } // quantum expired
      if (cur && preemptive && ready.length) {
        if (key(ready[best()]) < key(cur)) { ready.push(cur); cur = null; }   // strictly better process preempts
      }
      if (!cur && ready.length) { cur = ready.splice(key ? best() : 0, 1)[0]; used = 0; }
      snaps.push({ run: cur ? cur.pid : null, ready: ready.map(p => p.pid) });
      if (cur) {
        if (cur.start === null) cur.start = t;
        if (last !== null && last !== cur.pid) cs++;
        last = cur.pid; cur.rem--; used++; tl.push(cur.pid);
        if (cur.rem === 0) { cur.end = t + 1; done++; cur = null; }
      } else tl.push(null);
      t++;
    }
    const rows = ps.map(p => {
      const tat = p.end - p.arrival;
      return { pid: p.pid, arrival: p.arrival, burst: p.burst, priority: p.priority, start: p.start, end: p.end, tat, wt: tat - p.burst, rt: p.start - p.arrival };
    });
    const avg = k => rows.reduce((s, r) => s + r[k], 0) / (rows.length || 1);
    const busy = tl.filter(x => x !== null).length;
    return { tl, snaps, rows, cs, avg: { wt: avg('wt'), tat: avg('tat'), rt: avg('rt') },
      util: busy / (tl.length || 1), throughput: rows.length / (tl.length || 1) };
  }
  const api = { simulate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(this);
