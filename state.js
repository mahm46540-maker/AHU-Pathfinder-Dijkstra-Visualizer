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
const campusNodes = [
  { id: "A", name: "Student Gate", x: 770, y: 145, lat: 30.264592, lon: 35.677511 },
  { id: "B", name: "Al-Siq", x: 650, y: 145, lat: 30.264660, lon: 35.678759 },
  { id: "C", name: "C1", x: 495, y: 80, lat: 30.265315, lon: 35.680570 },
  { id: "D", name: "Engineering", x: 310, y: 50, lat: 30.265069, lon: 35.681447 },
  { id: "E", name: "IT & Law", x: 345, y: 150, lat: 30.2660805, lon: 35.681170 },
  { id: "F", name: "Science", x: 165, y: 185, lat: 30.266003, lon: 35.681946 },
  { id: "G", name: "Business & Economics", x: 150, y: 260, lat: 30.266726, lon: 35.681942 },
  { id: "H", name: "C2", x: 135, y: 335, lat: 30.267845, lon: 35.681927 },
  { id: "I", name: "Nursing", x: 225, y: 410, lat: 30.268025, lon: 35.681370 },
  { id: "J", name: "Language", x: 355, y: 410, lat: 30.268066, lon: 35.680773 },
  { id: "K", name: "Education & Library", x: 530, y: 260, lat: 30.2668785, lon: 35.680570 },
  { id: "L", name: " Registration ", x: 775, y: 335, lat: 30.267032, lon: 35.6786755 },
  { id: "M", name: "Student Cafeteria", x: 635, y: 410, lat: 30.267914, lon: 35.680021 },
  { id: "N", name: "Jordan Hall", x: 490, y: 410, lat: 30.267659, lon: 35.6786375 },
  { id: "O", name: "Financial Affairs", x: 140, y: 475, lat: 30.268773, lon: 35.682004 }
];

function distanceMeters(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(a.lat * rad) *
    Math.cos(b.lat * rad) *
    Math.sin(dLon / 2) ** 2;

  return Math.round(
    6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
  );
}

const campusLinks = [
  ["A", "B"],
  ["B", "C"],
  ["B", "K"],
  ["B", "L"],
  ["C", "D"],
  ["C", "E"],
  ["D", "E"],
  ["D", "F"],
  ["E", "F"],
  ["E", "K"],
  ["F", "G"],
  ["G", "H"],
  ["H", "I"],
  ["H", "O"],
  ["I", "J"],
  ["J", "N"],
  ["K", "N"],
  ["K", "L"],
  ["N", "M"],
  ["M", "L"]
];

const campusEdges = campusLinks.map(([a, b]) => ({
  a,
  b,
  w: distanceMeters(
    campusNodes.find(n => n.id === a),
    campusNodes.find(n => n.id === b)
  )
}));

let campus = {
  nodes: clone(campusNodes),
  edges: clone(campusEdges),
  start: "A",
  target: "D"
};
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
