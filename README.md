# Process Management Simulator

An interactive, dependency-free simulator of **CPU scheduling and process state transitions**. Define processes, pick a scheduler, and watch the ready queue, CPU, Gantt chart and per-process metrics evolve tick by tick.

## Features

- Six schedulers: **FCFS, SJF, SRTF, Round Robin** (configurable quantum), **Priority** (non-preemptive and preemptive)
- Editable process table: arrival time, burst time, priority; add, remove, random set, preset
- Live view: clock, running process, ready queue, process states (New / Ready / Running / Terminated)
- Gantt chart that grows as the simulation plays; Start, Pause, Step, Reset and speed control
- Metrics: completion, waiting, turnaround and response time per process, plus averages, CPU utilisation, throughput and context switches
- Side-by-side comparison of all six algorithms on the current workload
- Light and dark theme, responsive layout

## Run it

No build step. Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Tests

The scheduling engine (`js/engine.js`) has no DOM dependency and is covered by unit tests using textbook examples:

```bash
npm test      # or: node tests/engine.test.js
```

## Project structure

```
index.html          page markup
css/style.css       styles (light/dark theme)
js/engine.js        pure scheduling engine
js/app.js           UI, playback and rendering
tests/              Node unit tests for the engine
docs/               algorithm and metric notes
```

## Try this

Load the preset (arrivals 0-3, bursts 8, 4, 9, 5) and compare FCFS with SRTF in the comparison table: average waiting time drops from 8.75 to 6.5.

## Ideas for extension

- I/O bursts and a Blocked/Waiting state
- Multilevel feedback queues
- Process creation, `fork` and parent/child trees
- Synchronisation, semaphores and deadlock detection

## License

MIT, see `LICENSE`.
