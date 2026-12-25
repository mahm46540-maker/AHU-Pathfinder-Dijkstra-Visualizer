# AHU Pathfinder – Dijkstra Visualizer

An interactive web application that shows, step by step, how Dijkstra's algorithm finds the shortest path in a weighted graph.

Computer Algorithms semester project, Al-Hussein Bin Talal University. Track: Algorithm Visualization.

> **Status:** working prototype. The campus map and its distances are illustrative, not real navigation data.

## Features

- **Campus Map:** a sample graph with 7 locations and 11 weighted connections.
- **Graph Builder:** add and remove nodes; add, update and remove weighted edges (up to 25 nodes).
- Choose any start and destination node.
- Playback with Run, Pause, Previous, Next step, Reset and speed control (0.5× to 3×).
- Live distance table, priority queue, selected edges and an explanation of each step.
- Final shortest path and total distance, or a clear message when no route exists.

## Run it

No installation or build step is needed.

1. Download or clone this repository.
2. Open `index.html` in a recent version of Chrome, Edge, Firefox or Safari.

## Technology

HTML5, CSS3, vanilla JavaScript and the Canvas API. There are no frameworks, external libraries, backend or database.

## Project structure

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and controls |
| `style.css` | Layout, colours and responsive rules |
| `algorithm.js` | Binary min-heap, Dijkstra and the execution trace |
| `state.js` | Sample graph and shared state (shared) |
| `graph-ui.js` | Graph builder and selectors |
| `visualization.js` | Canvas drawing, tables and explanations |
| `controls.js` | Run, pause, step, reset and speed |
| `app.js` | Connects the parts and starts the app (shared) |
| `docs/DATA_CONTRACT.md` | Data formats shared by all parts of the app |

## Algorithm

The graph is undirected and stored as an adjacency list. The algorithm repeatedly removes the closest unvisited node from a binary min-heap and relaxes its edges. It skips outdated heap entries and stops when the destination is settled.

| | Complexity |
| --- | --- |
| Time | O((V + E) log V) |
| Space | O(V + E) |

These figures cover the algorithm itself. The history recorded for the visualization uses extra time and memory.

## Limitations

- Edges are undirected and weights must be zero or greater.
- Nodes cannot be dragged or renamed.
- Custom graphs are lost when the page is reloaded.

## Team

| Member | Area |
| --- | --- |
| Mohammed | Algorithm |
| Rand | Graph interface |
| Batool | Visualization |
| Maryam | Controls, integration and testing |

## Contributing

Work on your own branch and open a pull request into `main`. Any change to a shared data format must update `docs/DATA_CONTRACT.md` in the same pull request.
