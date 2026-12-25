# Data contract

The formats shared by the algorithm, graph interface, visualization and controls. Sections 1 to 3 describe what the code does **today**. Section 4 is **proposed** and not implemented.

## 1. Graph

Produced by the graph interface; read by everything else.

```js
{
  nodes: [{ id: "A", name: "Main Gate", x: 110, y: 240 }],
  edges: [{ a: "A", b: "B", w: 5 }],
  start: "A",
  target: "G"
}
```

- `id` is unique: 1 to 12 letters, digits, `_` or `-`.
- `x` and `y` are positions on a 900 × 530 drawing area. The algorithm ignores them.
- Edges are undirected. `{a:"A", b:"B"}` and `{a:"B", b:"A"}` are the same edge, so store only one.
- `w` is a finite number, zero or greater. `a` and `b` must be different, existing nodes.
- An empty graph has `start: ""` and `target: ""`.
- `target: "__ALL__"` means all locations: the search does not stop early, `path` stays empty, and the results are read from `dist` and `prev`.

## 2. Algorithm call

```js
const steps = dijkstra(graph.nodes, graph.edges, graph.start, graph.target);
```

- Returns an array of steps, or `[]` if `start` or `target` is not in the graph.
- Throws `Error("Invalid edge")` for a negative or non-numeric weight, or an unknown node.
- Does not change the graph.

## 3. Execution step

`steps[0]` is the state after initialization. Each later step is the state **after** one node was visited and its edges were relaxed.

```js
// Campus graph, A to G, steps[4]
{
  current: "D",                                  // null in steps[0]
  visited: ["A", "E", "B", "D"],                 // in visiting order, includes current
  dist: { A: 0, B: 5, C: 9, D: 6, E: 4, F: 8, G: 13 },   // Infinity = not reached
  prev: { A: null, B: "A", C: "B", D: "A", E: "A", F: "D", G: "D" },
  queue: [[8, "F"], [9, "C"], [13, "G"]],        // [distance, node], outdated entries removed
  updates: [                                     // every edge examined in this step
    { node: "F", old: 10, value: 8, from: "D", weight: 2, changed: true },
    { node: "C", old: 9, value: 13, from: "D", weight: 7, changed: false },
    { node: "G", old: Infinity, value: 13, from: "D", weight: 7, changed: true }
  ],
  history: [                                     // edges of the shortest-path tree so far
    { from: "A", to: "E", d: 4 },
    { from: "A", to: "B", d: 5 },
    { from: "A", to: "D", d: 6 }
  ],
  done: false,                                   // true only in the last step
  path: []                                       // filled only in the last step
}
```

- Last step with a non-empty `path`: route found.
- Last step with an empty `path`: destination unreachable.
- `queue` is in removal order: smaller distance first, and on a tie the entry added first.
- Treat steps as read-only. Previous and Next only change the `cursor` index.
- Do not pass steps through `JSON.stringify`: it turns `Infinity` into `null`.
- After any change to the graph, `start` or `target`, call `restart()` to rebuild the steps.

## 4. Proposed changes

1. Add `status: "running" | "found" | "unreachable"`, so the interface does not have to infer it.

## Changing this contract

Agree with the whole team first. Update this file and all affected code in one pull request.
