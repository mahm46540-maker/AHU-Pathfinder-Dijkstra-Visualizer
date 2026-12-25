function restart() {
  stop();
  const g = graph();
  steps = dijkstra(g.nodes, g.edges, g.start, g.target);
  cursor = 0;
  render();
}
function stop() {
  if (timer !== null) {
    clearInterval(timer);
    timer = null;
  }
  updateButtons();
}
function updateButtons() {
  $("run").disabled = !steps.length || timer !== null;
  $("pause").disabled = timer === null;
  $("previous").disabled = cursor === 0;
  $("next").disabled = timer !== null || cursor >= steps.length - 1;
  $("reset").disabled = !steps.length;
}
function advance() {
  if (cursor < steps.length - 1) {
    cursor++;
    render();
  }
  if (cursor >= steps.length - 1) stop();
}
function play() {
  if (!steps.length) return;
  if (cursor >= steps.length - 1) {
    cursor = 0;
    render();
  }
  advance();
  if (cursor < steps.length - 1) timer = setInterval(advance, 1150 / Number($("speed").value));
  updateButtons();
}
$("campusTab").onclick = () => switchMode("campus");
$("customTab").onclick = () => switchMode("custom");
$("run").onclick = play;
$("pause").onclick = stop;
$("next").onclick = () => {
  stop();
  advance();
};
$("previous").onclick = () => {
  stop();
  if (cursor > 0) {
    cursor--;
    render();
  }
};
$("reset").onclick = restart;
$("speed").oninput = () => {
  $("speedVal").textContent = $("speed").value + "×";
  if (timer !== null) {
    clearInterval(timer);
    timer = setInterval(advance, 1150 / Number($("speed").value));
  }
};
