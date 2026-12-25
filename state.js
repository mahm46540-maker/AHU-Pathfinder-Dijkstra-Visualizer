const $ = (id) => document.getElementById(id),
  canvas = $("graph"),
  ctx = canvas.getContext("2d");
const baseNodes = [
  { id: "A", name: "Main Gate", x: 110, y: 240 },
  { id: "B", name: "Science Faculty", x: 440, y: 100 },
  { id: "C", name: "Library", x: 735, y: 100 },
  { id: "D", name: "Walkway Junction", x: 425, y: 270 },
  { id: "E", name: "Administration", x: 145, y: 397 },
  { id: "F", name: "Engineering Faculty", x: 415, y: 442 },
  { id: "G", name: "IT Faculty", x: 758, y: 366 },
];
const baseEdges = [
  ["A", "B", 5],
  ["B", "C", 4],
  ["A", "E", 4],
  ["A", "D", 6],
  ["E", "D", 3],
  ["E", "F", 6],
  ["D", "F", 2],
  ["D", "C", 7],
  ["D", "G", 7],
  ["C", "G", 4],
  ["F", "G", 3],
].map(([a, b, w]) => ({ a, b, w }));
const clone = (x) => JSON.parse(JSON.stringify(x));
let campus = { nodes: clone(baseNodes), edges: clone(baseEdges), start: "A", target: "G" };
let custom = {
  nodes: clone(baseNodes).map((n) => ({ ...n, name: n.id })),
  edges: clone(baseEdges),
  start: "A",
  target: "G",
};
let mode = "campus",
  steps = [],
  cursor = 0,
  timer = null;
const graph = () => (mode === "campus" ? campus : custom);
const fmt = (v) => (Number.isFinite(v) ? Number(v.toFixed(5)).toString() : "∞");
