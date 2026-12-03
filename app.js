const $ = id => document.getElementById(id);
const NAMES = { fcfs: 'FCFS', sjf: 'SJF (non-preemptive)', srtf: 'SRTF (preemptive SJF)', rr: 'Round Robin', prio: 'Priority (non-preemptive)', 'prio-p': 'Priority (preemptive)' };
const CELL = 30;
let procs = [], nextPid = 1, sim = null, t = 0, timer = null;
const col = p => 'hsl(' + ((p * 47) % 360) + ' 62% 72%)';
const algo = () => $('algo').value, quantum = () => +$('quantum').value || 2;

function add(a, b, p) { procs.push({ pid: nextPid++, arrival: a, burst: b, priority: p }); }
function preset() { procs = []; nextPid = 1; [[0, 8, 3], [1, 4, 1], [2, 9, 4], [3, 5, 2]].forEach(x => add(...x)); }
function random() {
  procs = []; nextPid = 1;
  for (let i = 0; i < 5; i++) add(Math.floor(Math.random() * 9), 1 + Math.floor(Math.random() * 10), 1 + Math.floor(Math.random() * 5));
}
function rebuild() {
  stop(); t = 0;
  sim = procs.length ? Engine.simulate(procs, algo(), quantum()) : null;
  $('qwrap').style.display = algo() === 'rr' ? '' : 'none';
  live(); compare();
}
function renderInputs() {
  const tb = $('inputs'); tb.innerHTML = '';
  procs.forEach(p => {
    const tr = document.createElement('tr');
    tr.innerHTML = '<td><span class="sw" style="background:' + col(p.pid) + '"></span>P' + p.pid + '</td>';
    [['arrival', 0], ['burst', 1], ['priority', 1]].forEach(([f, min]) => {
      const td = document.createElement('td'), i = document.createElement('input');
      i.type = 'number'; i.min = min; i.value = p[f]; i.setAttribute('aria-label', f + ' of P' + p.pid);
      i.onchange = () => { p[f] = Math.max(min, parseInt(i.value, 10) || min); i.value = p[f]; rebuild(); };
      td.appendChild(i); tr.appendChild(td);
    });
    const td = document.createElement('td'), b = document.createElement('button');
    b.textContent = 'Remove'; b.onclick = () => { procs = procs.filter(x => x !== p); renderInputs(); rebuild(); };
    td.appendChild(b); tr.appendChild(td); tb.appendChild(tr);
  });
  if (!procs.length) tb.innerHTML = '<tr><td colspan="5" class="mute">No processes. Add one or load a preset.</td></tr>';
}
function f(n) { return Number.isInteger(n) ? n : n.toFixed(2); }
function live() {
  $('clock').textContent = t;
  if (!sim) { $('cpu').textContent = 'No processes'; $('queue').innerHTML = ''; $('gantt').innerHTML = ''; $('states').innerHTML = ''; $('summary').innerHTML = ''; return; }
  const fin = t >= sim.tl.length, sn = fin ? { run: null, ready: [] } : sim.snaps[t];
  const cpu = $('cpu');
  cpu.textContent = sn.run ? 'P' + sn.run : (fin ? 'Finished' : 'Idle');
  cpu.style.background = sn.run ? col(sn.run) : '';
  cpu.style.color = sn.run ? '#1a1a1a' : '';
  $('queue').innerHTML = sn.ready.length ? sn.ready.map(p => '<span class="chip" style="background:' + col(p) + '">P' + p + '</span>').join('') : '<span class="mute">empty</span>';
  const segs = [];
  sim.tl.slice(0, t).forEach((p, i) => { const l = segs[segs.length - 1]; if (l && l.p === p) l.n++; else segs.push({ p, s: i, n: 1 }); });
  $('gantt').innerHTML = segs.map(g => '<div class="g' + (g.p === null ? ' idle' : '') + '" style="width:' + g.n * CELL + 'px;' + (g.p ? 'background:' + col(g.p) : '') + '"><b>' + (g.p ? 'P' + g.p : 'idle') + '</b><i>' + g.s + '</i></div>').join('') + (t ? '<div class="tail">' + t + '</div>' : '<span class="mute">Press Start or Step to begin.</span>');
  $('gantt').scrollLeft = $('gantt').scrollWidth;
  $('states').innerHTML = procs.map(p => {
    const r = sim.rows.find(x => x.pid === p.pid), term = r.end <= t;
    const st = term ? 'Terminated' : sn.run === p.pid ? 'Running' : sn.ready.includes(p.pid) ? 'Ready' : 'New';
    const rem = p.burst - sim.tl.slice(0, t).filter(x => x === p.pid).length;
    return '<tr><td><span class="sw" style="background:' + col(p.pid) + '"></span>P' + p.pid + '</td><td class="st-' + st + '">' + st + '</td><td>' + rem + '</td>' +
      (term ? '<td>' + r.end + '</td><td>' + r.wt + '</td><td>' + r.tat + '</td><td>' + r.rt + '</td>' : '<td>-</td><td>-</td><td>-</td><td>-</td>') + '</tr>';
  }).join('');
  $('summary').innerHTML = fin ? [['avg waiting', f(sim.avg.wt)], ['avg turnaround', f(sim.avg.tat)], ['avg response', f(sim.avg.rt)], ['CPU utilisation', Math.round(sim.util * 100) + '%'], ['throughput /unit', sim.throughput.toFixed(2)], ['context switches', sim.cs]]
    .map(([k, v]) => '<div class="stat"><b>' + v + '</b><span>' + k + '</span></div>').join('') : '';
}
function compare() {
  const tb = $('compare'); tb.innerHTML = '';
  if (!procs.length) return;
  const res = Object.keys(NAMES).map(a => [a, Engine.simulate(procs, a, quantum())]);
  const min = Math.min(...res.map(r => r[1].avg.wt));
  res.forEach(([a, r]) => {
    const tr = document.createElement('tr'); if (r.avg.wt === min) tr.className = 'best';
    tr.innerHTML = '<td>' + NAMES[a] + '</td><td>' + f(r.avg.wt) + '</td><td>' + f(r.avg.tat) + '</td><td>' + f(r.avg.rt) + '</td><td>' + r.cs + '</td><td>' + Math.round(r.util * 100) + '%</td>';
    tb.appendChild(tr);
  });
}
function step() { if (sim && t < sim.tl.length) { t++; live(); } if (!sim || t >= sim.tl.length) stop(); }
function start() {
  if (!sim) return;
  if (timer) return stop();
  if (t >= sim.tl.length) t = 0;
  timer = setInterval(step, +$('speed').value);
  $('play').textContent = 'Pause'; $('play').classList.add('on');
}
function stop() { if (timer) { clearInterval(timer); timer = null; } $('play').textContent = 'Start'; $('play').classList.remove('on'); }

$('play').onclick = start;
$('step').onclick = () => { stop(); step(); };
$('reset').onclick = () => { stop(); t = 0; live(); };
$('algo').onchange = rebuild;
$('quantum').onchange = rebuild;
$('speed').onchange = () => { if (timer) { stop(); start(); } };
$('add').onclick = () => { add(0, 5, 1); renderInputs(); rebuild(); };
$('random').onclick = () => { random(); renderInputs(); rebuild(); };
$('preset').onclick = () => { preset(); renderInputs(); rebuild(); };
preset(); renderInputs(); rebuild();
