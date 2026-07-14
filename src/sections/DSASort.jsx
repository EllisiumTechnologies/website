import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { motion, useInView } from "framer-motion";

/* ═══════════════════════════════════════════════════════════════
   ALGORITHMS & UTILITIES
   ═══════════════════════════════════════════════════════════════ */

const TABS = [
  { key: "sort", label: "Sorting" },
  { key: "search", label: "Searching" },
  { key: "path", label: "Pathfinding" },
  { key: "ds", label: "Data Structures" },
];

const SORT_ALGOS = {
  bubble:     { name: "Bubble Sort",     time: "O(n²)",      color: "#d4607a" },
  selection:  { name: "Selection Sort",  time: "O(n²)",      color: "#8b5cf6" },
  insertion:  { name: "Insertion Sort",  time: "O(n²)",      color: "#22c55e" },
  quick:      { name: "Quick Sort",      time: "O(n log n)", color: "#3b82f6" },
  merge:      { name: "Merge Sort",      time: "O(n log n)", color: "#f97316" },
  heap:       { name: "Heap Sort",       time: "O(n log n)", color: "#06b6d4" },
};

const SEARCH_ALGOS = {
  linear:  { name: "Linear Search",  time: "O(n)",      color: "#d4607a" },
  binary:  { name: "Binary Search",  time: "O(log n)",  color: "#3b82f6" },
};

const PATH_ALGOS = {
  bfs:  { name: "BFS",  desc: "Breadth-First Search — explores layer by layer", color: "#22c55e" },
  dfs:  { name: "DFS",  desc: "Depth-First Search — dives deep then backtracks", color: "#8b5cf6" },
};

const DS_TYPES = {
  stack:   { name: "Stack",   desc: "LIFO — Last In, First Out" },
  queue:   { name: "Queue",   desc: "FIFO — First In, First Out" },
  linked:  { name: "Linked List", desc: "Nodes connected by pointers" },
};

function genArray(size = 40) {
  return Array.from({ length: size }, () => Math.random() * 0.92 + 0.08);
}
function genSorted(size = 40) {
  return Array.from({ length: size }, (_, i) => (i + 1) / size);
}
function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

/* ═══════════════════════════════════════════════════════════════
   SORTING ALGORITHMS
   ═══════════════════════════════════════════════════════════════ */

async function bubbleSort(setBars, setColors, arr, speed, running, setStats) {
  const a = [...arr]; const n = a.length; let comp = 0, swaps = 0;
  const c = new Array(n).fill("#d4607a");
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      if (!running.current) return;
      c[j] = "#fff"; c[j+1] = "#fff"; setColors([...c]); comp++;
      setStats({ comparisons: comp, swaps });
      await sleep(speed.current);
      if (a[j] > a[j+1]) { [a[j], a[j+1]] = [a[j+1], a[j]]; swaps++; setBars([...a]); setStats({ comparisons: comp, swaps }); }
      c[j] = "#d4607a"; c[j+1] = "#d4607a";
    }
    c[n-i-1] = "#22c55e";
  }
  c[0] = "#22c55e"; setColors([...c]);
}

async function selectionSort(setBars, setColors, arr, speed, running, setStats) {
  const a = [...arr]; const n = a.length; let comp = 0, swaps = 0;
  const c = new Array(n).fill("#8b5cf6");
  for (let i = 0; i < n - 1; i++) {
    let min = i; c[i] = "#fff";
    for (let j = i+1; j < n; j++) {
      if (!running.current) return;
      c[j] = "#fff"; setColors([...c]); comp++;
      setStats({ comparisons: comp, swaps });
      await sleep(speed.current);
      if (a[j] < a[min]) min = j;
      c[j] = "#8b5cf6";
    }
    if (min !== i) { [a[i], a[min]] = [a[min], a[i]]; swaps++; setBars([...a]); }
    c[i] = "#22c55e";
  }
  c[n-1] = "#22c55e"; setColors([...c]);
}

async function insertionSort(setBars, setColors, arr, speed, running, setStats) {
  const a = [...arr]; const n = a.length; let comp = 0, swaps = 0;
  const c = new Array(n).fill("#22c55e");
  for (let i = 1; i < n; i++) {
    const key = a[i]; let j = i - 1; c[i] = "#fff";
    while (j >= 0 && a[j] > key) {
      if (!running.current) return;
      comp++; a[j+1] = a[j]; swaps++; c[j] = "#fff";
      setBars([...a]); setColors([...c]); setStats({ comparisons: comp, swaps });
      await sleep(speed.current);
      c[j] = "#22c55e"; j--;
    }
    a[j+1] = key; setBars([...a]); c[i] = "#22c55e";
  }
  setColors(new Array(n).fill("#22c55e"));
}

async function quickSort(setBars, setColors, arr, speed, running, setStats) {
  const a = [...arr]; const c = new Array(a.length).fill("#3b82f6");
  let comp = 0, swaps = 0;
  async function partition(lo, hi) {
    const piv = a[hi]; c[hi] = "#d4607a"; let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      if (!running.current) return hi;
      c[j] = "#fff"; setColors([...c]); comp++;
      setStats({ comparisons: comp, swaps });
      await sleep(speed.current);
      if (a[j] < piv) { i++; [a[i], a[j]] = [a[j], a[i]]; swaps++; setBars([...a]); }
      c[j] = "#3b82f6";
    }
    [a[i+1], a[hi]] = [a[hi], a[i+1]]; swaps++; setBars([...a]);
    c[hi] = "#3b82f6"; c[i+1] = "#22c55e"; setColors([...c]);
    return i+1;
  }
  async function qs(lo, hi) { if (lo < hi && running.current) { const p = await partition(lo, hi); await qs(lo, p-1); await qs(p+1, hi); } }
  await qs(0, a.length-1);
  setColors(new Array(a.length).fill("#22c55e"));
}

async function mergeSort(setBars, setColors, arr, speed, running, setStats) {
  const a = [...arr]; const c = new Array(a.length).fill("#f97316");
  let comp = 0, swaps = 0;
  async function merge(l, m, r) {
    const left = a.slice(l, m+1), right = a.slice(m+1, r+1);
    let i = 0, j = 0, k = l;
    while (i < left.length && j < right.length) {
      if (!running.current) return;
      comp++; c[k] = "#fff"; setColors([...c]);
      setStats({ comparisons: comp, swaps });
      await sleep(speed.current);
      if (left[i] <= right[j]) { a[k] = left[i]; i++; } else { a[k] = right[j]; j++; swaps++; }
      setBars([...a]); c[k] = "#f97316"; k++;
    }
    while (i < left.length) { a[k] = left[i]; setBars([...a]); i++; k++; }
    while (j < right.length) { a[k] = right[j]; setBars([...a]); j++; k++; }
  }
  async function ms(l, r) {
    if (l < r && running.current) {
      const m = Math.floor((l+r)/2);
      await ms(l, m); await ms(m+1, r); await merge(l, m, r);
    }
  }
  await ms(0, a.length-1);
  setColors(new Array(a.length).fill("#22c55e"));
}

async function heapSort(setBars, setColors, arr, speed, running, setStats) {
  const a = [...arr]; const n = a.length; const c = new Array(n).fill("#06b6d4");
  let comp = 0, swaps = 0;
  async function heapify(size, root) {
    let largest = root; const l = 2*root+1, r = 2*root+2;
    if (l < size) { comp++; c[l] = "#fff"; setColors([...c]); await sleep(speed.current); if (a[l] > a[largest]) largest = l; c[l] = "#06b6d4"; }
    if (r < size) { comp++; c[r] = "#fff"; setColors([...c]); await sleep(speed.current); if (a[r] > a[largest]) largest = r; c[r] = "#06b6d4"; }
    if (largest !== root && running.current) {
      [a[root], a[largest]] = [a[largest], a[root]]; swaps++;
      setBars([...a]); setStats({ comparisons: comp, swaps });
      await heapify(size, largest);
    }
  }
  for (let i = Math.floor(n/2)-1; i >= 0; i--) await heapify(n, i);
  for (let i = n-1; i > 0; i--) {
    if (!running.current) return;
    [a[0], a[i]] = [a[i], a[0]]; swaps++; c[i] = "#22c55e";
    setBars([...a]); setColors([...c]); setStats({ comparisons: comp, swaps });
    await sleep(speed.current);
    await heapify(i, 0);
  }
  c[0] = "#22c55e"; setColors([...c]);
}

const SORT_FNS = { bubble: bubbleSort, selection: selectionSort, insertion: insertionSort, quick: quickSort, merge: mergeSort, heap: heapSort };

/* ═══════════════════════════════════════════════════════════════
   PATHFINDING
   ═══════════════════════════════════════════════════════════════ */

const GRID_ROWS = 20;
const GRID_COLS = 35;

function makeGrid() {
  return Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(0));
}

function bfs(grid, setGrid, start, end, speed, running) {
  const q = [start]; const visited = new Set(); const parent = {};
  visited.add(`${start[0]},${start[1]}`);
  const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
  const order = [];
  while (q.length && running.current) {
    const [r, c] = q.shift();
    if (r === end[0] && c === end[1]) break;
    for (const [dr, dc] of dirs) {
      const nr = r+dr, nc = c+dc;
      if (nr>=0 && nr<GRID_ROWS && nc>=0 && nc<GRID_COLS && !visited.has(`${nr},${nc}`) && grid[nr][nc] !== 1) {
        visited.add(`${nr},${nc}`); parent[`${nr},${nc}`] = [r,c]; q.push([nr,nc]);
        order.push([nr,nc]);
      }
    }
  }
  return { order, parent };
}

function dfs(grid, setGrid, start, end, speed, running) {
  const stack = [start]; const visited = new Set(); const parent = {};
  const dirs = [[0,1],[0,-1],[1,0],[-1,0]];
  const order = [];
  while (stack.length && running.current) {
    const [r, c] = stack.pop();
    const key = `${r},${c}`;
    if (visited.has(key)) continue;
    visited.add(key);
    order.push([r,c]);
    if (r === end[0] && c === end[1]) break;
    for (const [dr, dc] of dirs) {
      const nr = r+dr, nc = c+dc;
      if (nr>=0 && nr<GRID_ROWS && nc>=0 && nc<GRID_COLS && !visited.has(`${nr},${nc}`) && grid[nr][nc] !== 1) {
        parent[`${nr},${nc}`] = [r,c]; stack.push([nr,nc]);
      }
    }
  }
  return { order, parent };
}

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT
   ═══════════════════════════════════════════════════════════════ */

export default function DSASort() {
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.1 });
  const [tab, setTab] = useState("sort");

  return (
    <section ref={sectionRef} className="w-full bg-[#fafaf8] relative overflow-hidden py-16 md:py-24 border-t border-[rgba(26,10,20,0.06)]">
      <div className="max-w-8xl mx-auto px-4 md:px-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={isInView ? { opacity: 1, y: 0 } : {}} transition={{ duration: 0.6 }} className="mb-8 md:mb-12">
          <div className="flex items-center gap-2.5 mb-5 text-[10px] tracking-[0.2em] uppercase text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>
            <div className="w-5 h-px bg-[rgba(26,10,20,0.3)]" />
            Interactive
          </div>
          <h2 className="text-[clamp(36px,6vw,72px)] leading-[0.9] font-bold text-[#1a0a14]" style={{ fontFamily: "Compacta" }}>
            DSA LAB
          </h2>
          <p className="mt-3 text-sm text-[rgba(26,10,20,0.4)] max-w-lg" style={{ fontFamily: "PPEditorialNew" }}>
            Pick a category, choose an algorithm, and watch it run. This is how I break down problems.
          </p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-1 mb-8 border-b border-[rgba(26,10,20,0.08)] overflow-x-auto">
          {TABS.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`px-5 py-3 text-[11px] tracking-[0.12em] uppercase border-b-2 transition-all whitespace-nowrap ${
                tab === t.key ? "border-[#1a0a14] text-[#1a0a14]" : "border-transparent text-[rgba(26,10,20,0.35)] hover:text-[rgba(26,10,20,0.6)]"
              }`} style={{ fontFamily: "PPEditorialNew" }}>
              {t.label}
            </button>
          ))}
        </div>

        {tab === "sort" && <SortPanel />}
        {tab === "search" && <SearchPanel />}
        {tab === "path" && <PathPanel />}
        {tab === "ds" && <DSPanel />}
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SORT PANEL
   ═══════════════════════════════════════════════════════════════ */

function SortPanel() {
  const [algo, setAlgo] = useState("bubble");
  const [bars, setBars] = useState(() => genArray());
  const [colors, setColors] = useState(() => bars.map(() => SORT_ALGOS.bubble.color));
  const [sorting, setSorting] = useState(false);
  const [stats, setStats] = useState({ comparisons: 0, swaps: 0 });
  const [size, setSize] = useState(40);
  const [speedVal, setSpeedVal] = useState(30);
  const speedRef = useRef(30);
  const running = useRef(false);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  useEffect(() => { speedRef.current = speedVal; }, [speedVal]);

  const handleSort = useCallback(async () => {
    if (sorting) return;
    running.current = true; setSorting(true);
    await SORT_FNS[algo](setBars, setColors, bars, speedRef, running, setStats);
    running.current = false; setSorting(false);
  }, [algo, bars, sorting]);

  const handleReset = () => {
    running.current = false; setSorting(false); setStats({ comparisons: 0, swaps: 0 });
    const a = genArray(size); setBars(a); setColors(a.map(() => SORT_ALGOS[algo].color));
  };

  const handleSizeChange = (newSize) => {
    setSize(newSize);
    if (!sorting) { const a = genArray(newSize); setBars(a); setColors(a.map(() => SORT_ALGOS[algo].color)); }
  };

  return (
    <div>
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {Object.entries(SORT_ALGOS).map(([k, v]) => (
          <button key={k} onClick={() => { if (!sorting) { setAlgo(k); setColors(bars.map(() => v.color)); } }}
            className={`px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase border transition-all ${
              algo === k ? "border-[#1a0a14] bg-[#1a0a14] text-white" : "border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)] hover:border-[rgba(26,10,20,0.25)]"
            }`} style={{ fontFamily: "PPEditorialNew" }}>
            {v.name}
          </button>
        ))}
      </div>

      {/* Sliders + Buttons */}
      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[rgba(26,10,20,0.35)] uppercase tracking-wider w-12" style={{ fontFamily: "PPEditorialNew" }}>Size</span>
          <input type="range" min="10" max="80" value={size} onChange={(e) => handleSizeChange(+e.target.value)}
            className="w-24 accent-[#1a0a14]" disabled={sorting} />
          <span className="text-[10px] text-[rgba(26,10,20,0.4)] w-6" style={{ fontFamily: "PPEditorialNew" }}>{size}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[rgba(26,10,20,0.35)] uppercase tracking-wider w-12" style={{ fontFamily: "PPEditorialNew" }}>Speed</span>
          <input type="range" min="1" max="100" value={speedVal} onChange={(e) => setSpeedVal(+e.target.value)}
            className="w-24 accent-[#d4607a]" />
          <span className="text-[10px] text-[rgba(26,10,20,0.4)] w-6" style={{ fontFamily: "PPEditorialNew" }}>{101 - speedVal}ms</span>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSort} disabled={sorting}
            className="px-4 py-1.5 text-[10px] tracking-[0.1em] uppercase border border-[#d4607a] text-[#d4607a] hover:bg-[#d4607a] hover:text-white transition-all disabled:opacity-30"
            style={{ fontFamily: "PPEditorialNew" }}>
            {sorting ? "Sorting..." : "Play"}
          </button>
          <button onClick={handleReset}
            className="px-4 py-1.5 text-[10px] tracking-[0.1em] uppercase border border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)] hover:border-[rgba(26,10,20,0.25)] transition-all"
            style={{ fontFamily: "PPEditorialNew" }}>
            Reset
          </button>
        </div>
      </div>

      {/* Bars */}
      <div className="w-full border border-[rgba(26,10,20,0.08)] bg-white p-3 md:p-4" style={{ height: isMobile ? 180 : 300 }}>
        <div className="flex items-end justify-center gap-px h-full">
          {bars.map((v, i) => (
            <div key={i} className="flex-1 rounded-t-sm transition-[height,background] duration-75" style={{ height: `${v * 100}%`, background: colors[i], minWidth: 1 }} />
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-6 mt-3">
        <span className="text-[10px] text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>
          {SORT_ALGOS[algo].name} — <span className="text-[rgba(26,10,20,0.25)]">{SORT_ALGOS[algo].time}</span>
        </span>
        <span className="text-[10px] text-[rgba(26,10,20,0.3)]" style={{ fontFamily: "PPEditorialNew" }}>
          Comparisons: <span className="text-[#1a0a14]">{stats.comparisons}</span>
        </span>
        <span className="text-[10px] text-[rgba(26,10,20,0.3)]" style={{ fontFamily: "PPEditorialNew" }}>
          Swaps: <span className="text-[#1a0a14]">{stats.swaps}</span>
        </span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SEARCH PANEL
   ═══════════════════════════════════════════════════════════════ */

function SearchPanel() {
  const [algo, setAlgo] = useState("binary");
  const [bars, setBars] = useState(() => genSorted());
  const [colors, setColors] = useState(() => bars.map(() => "#3b82f6"));
  const [searching, setSearching] = useState(false);
  const [targetIdx, setTargetIdx] = useState(Math.floor(Math.random() * 35));
  const [stats, setStats] = useState({ comparisons: 0 });
  const speedRef = useRef(60);
  const running = useRef(false);
  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  const handleSearch = useCallback(async () => {
    if (searching) return;
    running.current = true; setSearching(true);
    const c = bars.map(() => "#3b82f6");
    const target = bars[targetIdx];
    let comp = 0;

    if (algo === "linear") {
      for (let i = 0; i < bars.length && running.current; i++) {
        comp++; c[i] = "#fff"; setColors([...c]); setStats({ comparisons: comp });
        await sleep(speedRef.current);
        if (bars[i] === target) { c[i] = "#22c55e"; setColors([...c]); break; }
        c[i] = "#d4607a";
      }
    } else {
      let lo = 0, hi = bars.length - 1;
      while (lo <= hi && running.current) {
        const mid = Math.floor((lo + hi) / 2);
        comp++; c[mid] = "#fff"; setColors([...c]); setStats({ comparisons: comp });
        await sleep(speedRef.current);
        if (bars[mid] === target) { c[mid] = "#22c55e"; setColors([...c]); break; }
        if (bars[mid] < target) { c[mid] = "#d4607a"; lo = mid + 1; } else { c[mid] = "#d4607a"; hi = mid - 1; }
      }
    }
    running.current = false; setSearching(false);
  }, [algo, bars, targetIdx, searching]);

  const handleReset = () => {
    running.current = false; setSearching(false); setStats({ comparisons: 0 });
    const a = genSorted(); setBars(a); setColors(a.map(() => "#3b82f6"));
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {Object.entries(SEARCH_ALGOS).map(([k, v]) => (
          <button key={k} onClick={() => { if (!searching) { setAlgo(k); setColors(bars.map(() => v.color)); } }}
            className={`px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase border transition-all ${
              algo === k ? "border-[#1a0a14] bg-[#1a0a14] text-white" : "border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)]"
            }`} style={{ fontFamily: "PPEditorialNew" }}>
            {v.name}
          </button>
        ))}
        <button onClick={handleSearch} disabled={searching}
          className="px-4 py-1.5 text-[10px] tracking-[0.1em] uppercase border border-[#3b82f6] text-[#3b82f6] hover:bg-[#3b82f6] hover:text-white transition-all disabled:opacity-30 ml-2"
          style={{ fontFamily: "PPEditorialNew" }}>
          {searching ? "Searching..." : "Find Target"}
        </button>
        <button onClick={handleReset}
          className="px-4 py-1.5 text-[10px] tracking-[0.1em] uppercase border border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)] hover:border-[rgba(26,10,20,0.25)] transition-all"
          style={{ fontFamily: "PPEditorialNew" }}>
          Reset
        </button>
        <span className="text-[10px] text-[rgba(26,10,20,0.3)] ml-2" style={{ fontFamily: "PPEditorialNew" }}>
          Target index: {targetIdx}
        </span>
      </div>

      <div className="w-full border border-[rgba(26,10,20,0.08)] bg-white p-3 md:p-4" style={{ height: isMobile ? 180 : 300 }}>
        <div className="flex items-end justify-center gap-px h-full">
          {bars.map((v, i) => (
            <div key={i} className="flex-1 rounded-t-sm transition-[height,background] duration-75 relative" style={{ height: `${v * 100}%`, background: colors[i], minWidth: 1 }}>
              {i === targetIdx && <div className="absolute -top-4 left-1/2 -translate-x-1/2 text-[8px] text-[#d4607a] font-bold">▼</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-6 mt-3">
        <span className="text-[10px] text-[rgba(26,10,20,0.4)]" style={{ fontFamily: "PPEditorialNew" }}>
          {SEARCH_ALGOS[algo].name} — <span className="text-[rgba(26,10,20,0.25)]">{SEARCH_ALGOS[algo].time}</span>
        </span>
        <span className="text-[10px] text-[rgba(26,10,20,0.3)]" style={{ fontFamily: "PPEditorialNew" }}>
          Comparisons: <span className="text-[#1a0a14]">{stats.comparisons}</span>
        </span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PATHFINDING PANEL
   ═══════════════════════════════════════════════════════════════ */

function PathPanel() {
  const [algo, setAlgo] = useState("bfs");
  const [grid, setGrid] = useState(() => makeGrid());
  const [cellColors, setCellColors] = useState(() => makeGrid());
  const [running, setRunning] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [drawMode, setDrawMode] = useState("wall");
  const [start] = useState([10, 5]);
  const [end] = useState([10, 29]);
  const runRef = useRef(false);
  const speedRef = useRef(15);

  const cellW = `calc((100% - ${GRID_COLS - 1}px) / ${GRID_COLS})`;

  const handleDraw = (r, c) => {
    if (running) return;
    if (r === start[0] && c === start[1]) return;
    if (r === end[0] && c === end[1]) return;
    const g = grid.map((row) => [...row]);
    g[r][c] = drawMode === "wall" ? 1 : 0;
    setGrid(g);
  };

  const handleRun = useCallback(async () => {
    if (running) return;
    runRef.current = true; setRunning(true);
    setCellColors(makeGrid());

    const fn = algo === "bfs" ? bfs : dfs;
    const { order, parent } = fn(grid, setGrid, start, end, speedRef, runRef);

    // Animate explored cells
    for (let i = 0; i < order.length && runRef.current; i++) {
      const [r, c] = order[i];
      const nc = cellColors.map((row) => [...row]);
      if (!(r === start[0] && c === start[1]) && !(r === end[0] && c === end[1])) {
        nc[r][c] = "#3b82f620";
      }
      setCellColors(nc);
      await sleep(speedRef.current);
    }

    // Trace path
    const path = [];
    let cur = `${end[0]},${end[1]}`;
    while (parent[cur]) {
      const [r, c] = parent[cur];
      path.unshift([r, c]);
      cur = `${r},${c}`;
    }

    const nc = cellColors.map((row) => [...row]);
    for (const [r, c] of path) {
      if (r === start[0] && c === start[1]) continue;
      nc[r][c] = "#22c55e60";
    }
    setCellColors(nc);
    runRef.current = false; setRunning(false);
  }, [algo, grid, start, end, running]);

  const handleClear = () => {
    runRef.current = false; setRunning(false); setGrid(makeGrid()); setCellColors(makeGrid());
  };

  const handleGenMaze = () => {
    const g = makeGrid();
    for (let r = 0; r < GRID_ROWS; r++) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (Math.random() < 0.25) g[r][c] = 1;
      }
    }
    g[start[0]][start[1]] = 0; g[end[0]][end[1]] = 0;
    setGrid(g); setCellColors(makeGrid());
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        {Object.entries(PATH_ALGOS).map(([k, v]) => (
          <button key={k} onClick={() => setAlgo(k)}
            className={`px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase border transition-all ${
              algo === k ? "border-[#1a0a14] bg-[#1a0a14] text-white" : "border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)]"
            }`} style={{ fontFamily: "PPEditorialNew" }}>
            {v.name}
          </button>
        ))}
        <div className="hidden md:block h-5 w-px bg-[rgba(26,10,20,0.1)]" />
        <div className="flex gap-1">
          <button onClick={() => setDrawMode("wall")} className={`px-2 py-1 text-[9px] uppercase border transition-all ${drawMode === "wall" ? "border-[#1a0a14] bg-[#1a0a14] text-white" : "border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.4)]"}`} style={{ fontFamily: "PPEditorialNew" }}>Wall</button>
          <button onClick={() => setDrawMode("erase")} className={`px-2 py-1 text-[9px] uppercase border transition-all ${drawMode === "erase" ? "border-[#d4607a] bg-[#d4607a] text-white" : "border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.4)]"}`} style={{ fontFamily: "PPEditorialNew" }}>Erase</button>
        </div>
        <button onClick={handleRun} disabled={running}
          className="px-4 py-1.5 text-[10px] tracking-[0.1em] uppercase border border-[#22c55e] text-[#22c55e] hover:bg-[#22c55e] hover:text-white transition-all disabled:opacity-30"
          style={{ fontFamily: "PPEditorialNew" }}>
          {running ? "Running..." : "Run"}
        </button>
        <button onClick={handleGenMaze} disabled={running}
          className="px-4 py-1.5 text-[10px] tracking-[0.1em] uppercase border border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)] hover:border-[rgba(26,10,20,0.25)] transition-all disabled:opacity-30"
          style={{ fontFamily: "PPEditorialNew" }}>
          Maze
        </button>
        <button onClick={handleClear} disabled={running}
          className="px-4 py-1.5 text-[10px] tracking-[0.1em] uppercase border border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)] hover:border-[rgba(26,10,20,0.25)] transition-all disabled:opacity-30"
          style={{ fontFamily: "PPEditorialNew" }}>
          Clear
        </button>
      </div>

      {/* Grid */}
      <div className="w-full border border-[rgba(26,10,20,0.08)] bg-white p-2 md:p-3 overflow-hidden">
        <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)` }}>
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const isStart = r === start[0] && c === start[1];
              const isEnd = r === end[0] && c === end[1];
              let bg = cellColors[r][c] || "transparent";
              if (cell === 1) bg = "#1a0a14";
              if (isStart) bg = "#22c55e";
              if (isEnd) bg = "#d4607a";
              return (
                <div key={`${r}-${c}`}
                  className="aspect-square cursor-pointer hover:opacity-80 transition-[background] duration-75"
                  style={{ background: bg, borderRadius: 1 }}
                  onMouseDown={() => handleDraw(r, c)}
                  onMouseEnter={() => drawing && handleDraw(r, c)}
                  onMouseDownCapture={() => setDrawing(true)}
                  onMouseUp={() => setDrawing(false)}
                  onMouseLeave={() => {}}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 mt-3">
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#22c55e]" /><span className="text-[9px] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>Start</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#d4607a]" /><span className="text-[9px] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>End</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#1a0a14]" /><span className="text-[9px] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>Wall</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#3b82f640]" /><span className="text-[9px] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>Visited</span></div>
        <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-[#22c55e60]" /><span className="text-[9px] text-[rgba(26,10,20,0.35)]" style={{ fontFamily: "PPEditorialNew" }}>Path</span></div>
        <span className="text-[9px] text-[rgba(26,10,20,0.25)] ml-auto" style={{ fontFamily: "PPEditorialNew" }}>Click & drag to draw walls</span>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   DATA STRUCTURES PANEL
   ═══════════════════════════════════════════════════════════════ */

function DSPanel() {
  const [ds, setDs] = useState("stack");
  const [stack, setStack] = useState([3, 7, 1, 9, 4]);
  const [queue, setQueue] = useState([2, 8, 5, 1]);
  const [list, setList] = useState([10, 25, 30, 15]);
  const [inputVal, setInputVal] = useState("");
  const [highlight, setHighlight] = useState(-1);

  const flash = (idx) => { setHighlight(idx); setTimeout(() => setHighlight(-1), 400); };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-6">
        {Object.entries(DS_TYPES).map(([k, v]) => (
          <button key={k} onClick={() => setDs(k)}
            className={`px-3 py-1.5 text-[10px] tracking-[0.1em] uppercase border transition-all ${
              ds === k ? "border-[#1a0a14] bg-[#1a0a14] text-white" : "border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.45)]"
            }`} style={{ fontFamily: "PPEditorialNew" }}>
            {v.name}
          </button>
        ))}
      </div>

      <p className="text-[11px] text-[rgba(26,10,20,0.35)] mb-4" style={{ fontFamily: "PPEditorialNew" }}>
        {DS_TYPES[ds].desc}
      </p>

      {/* Input */}
      <div className="flex items-center gap-2 mb-6">
        <input type="number" value={inputVal} onChange={(e) => setInputVal(e.target.value)} placeholder="Value"
          className="px-3 py-1.5 text-[11px] border border-[rgba(26,10,20,0.12)] bg-white w-24 text-[#1a0a14] outline-none focus:border-[#d4607a] transition-colors"
          style={{ fontFamily: "PPEditorialNew" }} />

        {ds === "stack" && (
          <>
            <button onClick={() => { if (inputVal) { setStack([...stack, +inputVal]); setInputVal(""); flash(stack.length); } }}
              className="px-3 py-1.5 text-[10px] uppercase border border-[#22c55e] text-[#22c55e] hover:bg-[#22c55e] hover:text-white transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Push</button>
            <button onClick={() => { if (stack.length) { flash(stack.length - 1); setTimeout(() => setStack(stack.slice(0, -1)), 200); } }}
              className="px-3 py-1.5 text-[10px] uppercase border border-[#d4607a] text-[#d4607a] hover:bg-[#d4607a] hover:text-white transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Pop</button>
            <button onClick={() => setStack([])}
              className="px-3 py-1.5 text-[10px] uppercase border border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.4)] hover:border-[rgba(26,10,20,0.25)] transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Clear</button>
          </>
        )}

        {ds === "queue" && (
          <>
            <button onClick={() => { if (inputVal) { setQueue([...queue, +inputVal]); setInputVal(""); flash(queue.length); } }}
              className="px-3 py-1.5 text-[10px] uppercase border border-[#22c55e] text-[#22c55e] hover:bg-[#22c55e] hover:text-white transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Enqueue</button>
            <button onClick={() => { if (queue.length) { flash(0); setTimeout(() => setQueue(queue.slice(1)), 200); } }}
              className="px-3 py-1.5 text-[10px] uppercase border border-[#d4607a] text-[#d4607a] hover:bg-[#d4607a] hover:text-white transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Dequeue</button>
            <button onClick={() => setQueue([])}
              className="px-3 py-1.5 text-[10px] uppercase border border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.4)] hover:border-[rgba(26,10,20,0.25)] transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Clear</button>
          </>
        )}

        {ds === "linked" && (
          <>
            <button onClick={() => { if (inputVal) { const i = Math.floor(Math.random() * (list.length + 1)); const n = [...list]; n.splice(i, 0, +inputVal); setList(n); setInputVal(""); flash(i); } }}
              className="px-3 py-1.5 text-[10px] uppercase border border-[#22c55e] text-[#22c55e] hover:bg-[#22c55e] hover:text-white transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Insert</button>
            <button onClick={() => { if (list.length) { const i = Math.floor(Math.random() * list.length); flash(i); setTimeout(() => { const n = [...list]; n.splice(i, 1); setList(n); }, 200); } }}
              className="px-3 py-1.5 text-[10px] uppercase border border-[#d4607a] text-[#d4607a] hover:bg-[#d4607a] hover:text-white transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Delete</button>
            <button onClick={() => setList([])}
              className="px-3 py-1.5 text-[10px] uppercase border border-[rgba(26,10,20,0.12)] text-[rgba(26,10,20,0.4)] hover:border-[rgba(26,10,20,0.25)] transition-all"
              style={{ fontFamily: "PPEditorialNew" }}>Clear</button>
          </>
        )}
      </div>

      {/* Visualizations */}
      <div className="border border-[rgba(26,10,20,0.08)] bg-white p-4 md:p-6 min-h-[200px]">
        {ds === "stack" && (
          <div className="flex flex-col-reverse items-center gap-0">
            {stack.map((val, i) => (
              <motion.div key={`${i}-${val}`} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                className="w-40 md:w-56 h-10 flex items-center justify-center border border-[rgba(26,10,20,0.1)] text-sm transition-all duration-200"
                style={{
                  fontFamily: "Compacta",
                  background: highlight === i ? "#d4607a20" : i === stack.length - 1 ? "#1a0a14" : "rgba(26,10,20,0.03)",
                  color: i === stack.length - 1 ? "#fff" : "#1a0a14",
                }}>
                {val}
              </motion.div>
            ))}
            {stack.length === 0 && <span className="text-[11px] text-[rgba(26,10,20,0.25)]" style={{ fontFamily: "PPEditorialNew" }}>Empty stack — push a value</span>}
          </div>
        )}

        {ds === "queue" && (
          <div className="flex items-center justify-center gap-0 flex-wrap">
            {queue.map((val, i) => (
              <motion.div key={`${i}-${val}`} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                className="w-14 md:w-16 h-14 flex items-center justify-center border border-[rgba(26,10,20,0.1)] text-sm transition-all duration-200"
                style={{
                  fontFamily: "Compacta",
                  background: highlight === i ? "#8b5cf620" : i === 0 ? "#22c55e" : i === queue.length - 1 ? "#1a0a14" : "rgba(26,10,20,0.03)",
                  color: i === 0 || i === queue.length - 1 ? "#fff" : "#1a0a14",
                }}>
                {val}
              </motion.div>
            ))}
            {queue.length === 0 && <span className="text-[11px] text-[rgba(26,10,20,0.25)]" style={{ fontFamily: "PPEditorialNew" }}>Empty queue — enqueue a value</span>}
          </div>
        )}

        {ds === "linked" && (
          <div className="flex items-center justify-center gap-0 flex-wrap">
            {list.map((val, i) => (
              <motion.div key={`${i}-${val}`} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                className="flex items-center">
                <div className="w-14 md:w-16 h-14 flex items-center justify-center border border-[rgba(26,10,20,0.1)] text-sm transition-all duration-200"
                  style={{
                    fontFamily: "Compacta",
                    background: highlight === i ? "#06b6d420" : "rgba(26,10,20,0.03)",
                    color: "#1a0a14",
                  }}>
                  {val}
                </div>
                {i < list.length - 1 && (
                  <div className="w-6 h-px bg-[rgba(26,10,20,0.15)] relative">
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[3px] border-b-[3px] border-l-[5px] border-transparent border-l-[rgba(26,10,20,0.15)]" />
                  </div>
                )}
              </motion.div>
            ))}
            {list.length === 0 && <span className="text-[11px] text-[rgba(26,10,20,0.25)]" style={{ fontFamily: "PPEditorialNew" }}>Empty list — insert a value</span>}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="mt-3 flex items-center gap-4">
        <span className="text-[10px] text-[rgba(26,10,20,0.3)]" style={{ fontFamily: "PPEditorialNew" }}>
          Size: <span className="text-[#1a0a14]">{ds === "stack" ? stack.length : ds === "queue" ? queue.length : list.length}</span>
        </span>
        <span className="text-[10px] text-[rgba(26,10,20,0.25)]" style={{ fontFamily: "PPEditorialNew" }}>
          {ds === "stack" ? "Top → bottom" : ds === "queue" ? "Front (green) → Back (black)" : "Random insert/delete"}
        </span>
      </div>
    </div>
  );
}
