function sync() {
  const g = graph(),
    ids = g.nodes.map((n) => n.id);
  if (!ids.includes(g.start)) g.start = ids[0] || "";
if (g.target !== "__ALL__" && !ids.includes(g.target))
  g.target = ids[ids.length - 1] || "";

optionSelect($("start"), g.nodes, g.start, mode === "campus");
optionSelect($("target"), g.nodes, g.target, mode === "campus");

$("target").add(new Option("All Locations", "__ALL__"));
$("target").value = g.target;
$("target").disabled = false;
  for (const key of ["edgeFrom", "edgeTo", "deleteNode"]) {
    const old = $(key).value;
    optionSelect($(key), g.nodes, old || (key === "edgeTo" ? ids[1] : ids[0]));
  }
  $("graphSub").textContent =
    g.nodes.length +
    " " +
    (mode === "campus" ? "locations" : "nodes") +
    " · " +
    g.edges.length +
    " weighted connections";
  restart();
}
function switchMode(m) {
  if (m === mode) return;
  stop();
  mode = m;
  $("campusTab").classList.toggle("active", m === "campus");
  $("customTab").classList.toggle("active", m === "custom");
  $("builder").hidden = m !== "custom";
  $("loadExample").hidden = m !== "custom";
  $("headline").textContent =
    m === "campus" ? "Explore the shortest path." : "Build your own graph.";
  $("subtitle").textContent =
    m === "campus"
      ? "Choose two locations and watch Dijkstra calculate the route, one step at a time."
      : "Add nodes and weighted connections, then solve your own examples.";
  $("modeTag").innerHTML =
    m === "campus" ? "<span></span> Illustrative campus" : "<span></span> Custom graph";
  $("graphTitle").textContent = m === "campus" ? "Campus network" : "Graph workspace";
  $("mapNote").textContent =
    m === "campus" ? "SCHEMATIC · SAMPLE WEIGHTS" : "UNDIRECTED · NONNEGATIVE WEIGHTS";
  canvas.parentElement.classList.toggle("custom", m === "custom");
  sync();
}
new ResizeObserver(draw).observe(canvas);
sync();
