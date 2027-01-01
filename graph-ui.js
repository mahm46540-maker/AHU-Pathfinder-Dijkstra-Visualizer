let draggedNode = null;
function optionSelect(el, items, chosen, withNames = false) {
  el.replaceChildren(
    ...items.map((n) => {
      const o = document.createElement("option");
      o.value = n.id;
      o.textContent = withNames ? n.id + " · " + n.name : n.id;
      return o;
    }),
  );
  if (items.some((x) => x.id === chosen)) el.value = chosen;
}
function editMessage(text) {
  $("editMessage").textContent = text;
}
// 5 x 5 grid: one slot for each of the 25 nodes, all inside the 900 x 530 canvas.
function gridSlot(i) {
  return { x: 90 + (i % 5) * 180, y: 80 + Math.floor(i / 5) * 95 };
}
// First slot that no node is close to, so a new node never lands on another one.
function freePosition() {
  const gap = (p) => Math.min(...custom.nodes.map((n) => Math.hypot(n.x - p.x, n.y - p.y)));
  for (let i = 0; i < 25; i++) if (gap(gridSlot(i)) >= 70) return gridSlot(i);
  // Dragged nodes can block every slot: take the point farthest from all nodes.
  let best = gridSlot(0);
  for (let x = 40; x <= 860; x += 20)
    for (let y = 60; y <= 480; y += 20) if (gap({ x, y }) > gap(best)) best = { x, y };
  return best;
}

 function getNodeAt(x, y) {
  const g = graph();

  for (const n of g.nodes) {
    const dx = n.x - x;
    const dy = n.y - y;

    if (Math.sqrt(dx * dx + dy * dy) <= 25) {
      return n;
    }
  }

  return null;
}
function addNode() {
  let id = $("nodeName").value.trim();
  if (!id) return editMessage("Enter a node name.");
  if (!/^[A-Za-z0-9_-]{1,12}$/.test(id))
    return editMessage("Use 1–12 letters, digits, underscores or hyphens.");
  if (custom.nodes.some((n) => n.id === id)) return editMessage("This node already exists.");
  if (custom.nodes.length >= 25) return editMessage("Prototype supports up to 25 nodes.");
  custom.nodes.push({ id, name: id, ...freePosition() });
$("nodeName").value = "";
editMessage("Node " + id + " added.");

sync();
}
function edgeChange(remove) {
  const a = $("edgeFrom").value,
    b = $("edgeTo").value;
  if (!a || !b || a === b) return editMessage("Choose two different nodes.");
  const match = (e) => (e.a === a && e.b === b) || (e.a === b && e.b === a);
  const old = custom.edges.find(match);
  if (remove) {
    if (!old) return editMessage("That edge does not exist.");
    custom.edges = custom.edges.filter((e) => !match(e));
    editMessage("Edge removed.");
  } else {
    const raw = $("edgeWeight").value,
      w = Number(raw);
    if (!raw || !Number.isFinite(w) || w < 0)
      return editMessage("Weight must be a nonnegative number.");
    if (old) old.w = w;
    else custom.edges.push({ a, b, w });
    editMessage(old ? "Edge weight updated." : "Edge added.");
  }
  sync();
}
$("start").onchange = () => {
  graph().start = $("start").value;
  restart();
};
$("target").onchange = () => {
  graph().target = $("target").value;
  restart();
};
$("addNode").onclick = addNode;
$("autoArrange").onclick = autoArrange;
$("nodeName").onkeydown = (e) => {
  if (e.key === "Enter") addNode();
};
$("addEdge").onclick = () => edgeChange(false);
$("removeEdge").onclick = () => edgeChange(true);
$("removeNode").onclick = () => {
  const id = $("deleteNode").value;
  if (!id) return;
  custom.nodes = custom.nodes.filter((n) => n.id !== id);
  custom.edges = custom.edges.filter((e) => e.a !== id && e.b !== id);
  editMessage("Node and connected edges removed.");
  sync();
};
$("loadExample").onclick = () => {
  custom = {
    nodes: clone(baseNodes).map((n) => ({ ...n, name: n.id })),
    edges: clone(baseEdges),
    start: "A",
    target: "G",
  };
  editMessage("Notebook example restored.");
  sync();
};
canvas.addEventListener("mousedown", (e) => {
  const rect = canvas.getBoundingClientRect();

  const x = (e.clientX - rect.left) * (900 / rect.width);
  const y = (e.clientY - rect.top) * (530 / rect.height);

  draggedNode = getNodeAt(x, y);

  console.log("clicked", draggedNode);
});
canvas.addEventListener("mousemove", (e) => {
  if (!draggedNode) return;

  const rect = canvas.getBoundingClientRect();

   const x = (e.clientX - rect.left) * (900 / rect.width);
   const y = (e.clientY - rect.top) * (530 / rect.height);

  let newX = Math.max(25, Math.min(875, x));
let newY = Math.max(25, Math.min(505, y));

let overlap = false;

for (const n of graph().nodes) {
  if (n === draggedNode) continue;

  const dx = n.x - newX;
  const dy = n.y - newY;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance < 50) {
    overlap = true;
    break;
  }
}

if (!overlap) {
  draggedNode.x = newX;
  draggedNode.y = newY;
}

  draw();
});
  canvas.addEventListener("mouseup", () => {
   draggedNode = null;
});
function autoArrange() {
  custom.nodes.forEach((n, i) => Object.assign(n, gridSlot(i)));
  draw();
}
