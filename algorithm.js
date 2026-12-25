// Original prototype implementation: Dijkstra using an adjacency list and binary min-heap.
class MinHeap {
  constructor() {
    this.a = [];
    this.count = 0; // gives every entry its arrival number
  }
  // Smaller distance first; equal distances leave in arrival order (oldest first).
  less(x, y) {
    return x[0] < y[0] || (x[0] === y[0] && x[2] < y[2]);
  }
  push(v) {
    const a = this.a;
    v[2] = this.count++;
    a.push(v);
    let i = a.length - 1;
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (!this.less(a[i], a[p])) break;
      [a[p], a[i]] = [a[i], a[p]];
      i = p;
    }
  }
  pop() {
    const a = this.a;
    if (!a.length) return null;
    const root = a[0], last = a.pop();
    if (a.length) {
      a[0] = last;
      let i = 0;
      while (true) {
        const l = i * 2 + 1, r = l + 1;
        let m = i;
        if (l < a.length && this.less(a[l], a[m])) m = l;
        if (r < a.length && this.less(a[r], a[m])) m = r;
        if (m === i) break;
        [a[i], a[m]] = [a[m], a[i]];
        i = m;
      }
    }
    return root;
  }
}
function dijkstra(nodes,edges,start,target){
  const ids=nodes.map(n=>n.id),adj=Object.fromEntries(ids.map(x=>[x,[]])),dist=Object.fromEntries(ids.map(x=>[x,Infinity])),prev=Object.fromEntries(ids.map(x=>[x,null]));
  if (!ids.includes(start) || (target !== "__ALL__" && !ids.includes(target))) return [];
  edges.forEach(e=>{if(!adj[e.a]||!adj[e.b]||!Number.isFinite(e.w)||e.w<0)throw Error('Invalid edge');adj[e.a].push([e.b,e.w]);adj[e.b].push([e.a,e.w]);});
  const heap=new MinHeap(),visited=new Set(),steps=[],history=[];dist[start]=0;heap.push([0,start]);
  const snapshot=(current,updates,done=false)=>{let logical=heap.a.filter(([d,n])=>!visited.has(n)&&d===dist[n]);logical=[...new Map(logical.map(entry=>[entry[1],entry])).values()].sort((a,b)=>a[0]-b[0]||a[2]-b[2]).map(([d,n])=>[d,n]);steps.push({dist:{...dist},prev:{...prev},visited:[...visited],current,updates,queue:logical,history:history.map(h=>({...h})),done,path:[]});};
  snapshot(null,[]);
  while(heap.a.length){const [d,u]=heap.pop();if(visited.has(u)||d!==dist[u])continue;visited.add(u);if(prev[u])history.push({from:prev[u],to:u,d});const updates=[];
    for(const [v,w] of adj[u]){if(visited.has(v))continue;const candidate=d+w;if(candidate<dist[v]){updates.push({node:v,old:dist[v],value:candidate,from:u,weight:w,changed:true});dist[v]=candidate;prev[v]=u;heap.push([candidate,v]);}else updates.push({node:v,old:dist[v],value:candidate,from:u,weight:w,changed:false});}
 snapshot(u, updates, target !== "__ALL__" && u === target);
if (target !== "__ALL__" && u === target) break;
  }
  const last=steps[steps.length-1];last.done=true;
  if(visited.has(target)){let n=target;while(n!==null){last.path.unshift(n);n=prev[n];}}
  return steps;
}
if(typeof module!=='undefined')module.exports={dijkstra};
