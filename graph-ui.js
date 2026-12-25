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
function position(i) {
  const a = (i / Math.max(custom.nodes.length + 1, 8)) * Math.PI * 2 - Math.PI / 2;
  return { x: 450 + 300 * Math.cos(a), y: 265 + 175 * Math.sin(a) };
}
function addNode() {
  let id = $("nodeName").value.trim();
  if (!id) return editMessage("Enter a node name.");
  if (!/^[A-Za-z0-9_-]{1,12}$/.test(id))
    return editMessage("Use 1–12 letters, digits, underscores or hyphens.");
  if (custom.nodes.some((n) => n.id === id)) return editMessage("This node already exists.");
  if (custom.nodes.length >= 25) return editMessage("Prototype supports up to 25 nodes.");
  custom.nodes.push({ id, name: id, ...position(custom.nodes.length) });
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
