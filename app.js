const $=id=>document.getElementById(id),canvas=$('graph'),ctx=canvas.getContext('2d');
const baseNodes=[
{id:'A',name:'Main Gate',x:110,y:240},{id:'B',name:'Science Faculty',x:440,y:100},{id:'C',name:'Library',x:735,y:100},{id:'D',name:'Walkway Junction',x:425,y:270},{id:'E',name:'Administration',x:145,y:397},{id:'F',name:'Engineering Faculty',x:415,y:442},{id:'G',name:'IT Faculty',x:758,y:366}];
const baseEdges=[['A','B',5],['B','C',4],['A','E',4],['A','D',6],['E','D',3],['E','F',6],['D','F',2],['D','C',7],['D','G',7],['C','G',4],['F','G',3]].map(([a,b,w])=>({a,b,w}));
const clone=x=>JSON.parse(JSON.stringify(x));
let campus={nodes:clone(baseNodes),edges:clone(baseEdges),start:'A',target:'G'};
let custom={nodes:clone(baseNodes).map(n=>({...n,name:n.id})),edges:clone(baseEdges),start:'A',target:'G'};
let mode='campus',steps=[],cursor=0,timer=null;
const graph=()=>mode==='campus'?campus:custom;
const fmt=v=>Number.isFinite(v)?Number(v.toFixed(5)).toString():'∞';
function optionSelect(el,items,chosen,withNames=false){el.replaceChildren(...items.map(n=>{const o=document.createElement('option');o.value=n.id;o.textContent=withNames?n.id+' · '+n.name:n.id;return o;}));if(items.some(x=>x.id===chosen))el.value=chosen;}
function sync(){
 const g=graph(),ids=g.nodes.map(n=>n.id);if(!ids.includes(g.start))g.start=ids[0]||'';if(!ids.includes(g.target))g.target=ids[ids.length-1]||'';
 optionSelect($('start'),g.nodes,g.start,mode==='campus');optionSelect($('target'),g.nodes,g.target,mode==='campus');
 for(const key of ['edgeFrom','edgeTo','deleteNode']){const old=$(key).value;optionSelect($(key),g.nodes,old||((key==='edgeTo')?ids[1]:ids[0]));}
 $('graphSub').textContent=g.nodes.length+' '+(mode==='campus'?'locations':'nodes')+' · '+g.edges.length+' weighted connections';
 restart();
}
function restart(){stop();const g=graph();steps=dijkstra(g.nodes,g.edges,g.start,g.target);cursor=0;render();}
function stop(){if(timer!==null){clearInterval(timer);timer=null;}updateButtons();}
function updateButtons(){$('run').disabled=!steps.length||timer!==null;$('pause').disabled=timer===null;$('previous').disabled=cursor===0;$('next').disabled=timer!==null||cursor>=steps.length-1;$('reset').disabled=!steps.length;}
function advance(){if(cursor<steps.length-1){cursor++;render();}if(cursor>=steps.length-1)stop();}
function play(){if(!steps.length)return;if(cursor>=steps.length-1){cursor=0;render();}advance();if(cursor<steps.length-1)timer=setInterval(advance,1150/Number($('speed').value));updateButtons();}
function switchMode(m){if(m===mode)return;stop();mode=m;$('campusTab').classList.toggle('active',m==='campus');$('customTab').classList.toggle('active',m==='custom');$('builder').hidden=m!=='custom';$('loadExample').hidden=m!=='custom';$('headline').textContent=m==='campus'?'Explore the shortest path.':'Build your own graph.';$('subtitle').textContent=m==='campus'?'Choose two locations and watch Dijkstra calculate the route, one step at a time.':'Add nodes and weighted connections, then solve your own examples.';$('modeTag').innerHTML=m==='campus'?'<span></span> Illustrative campus':'<span></span> Custom graph';$('graphTitle').textContent=m==='campus'?'Campus network':'Graph workspace';$('mapNote').textContent=m==='campus'?'SCHEMATIC · SAMPLE WEIGHTS':'UNDIRECTED · NONNEGATIVE WEIGHTS';canvas.parentElement.classList.toggle('custom',m==='custom');sync();}
function cell(text){const td=document.createElement('td');td.textContent=text;return td;}
function chip(text){const x=document.createElement('span');x.className='chip';x.textContent=text;return x;}
function empty(el,text){const x=document.createElement('span');x.className='empty-text';x.textContent=text;el.replaceChildren(x);}
function render(){
 const g=graph(),s=steps[cursor];$('distanceBody').replaceChildren();
 if(!s){$('stepLabel').textContent='No graph';$('explanation').innerHTML='<strong>Add a node to begin</strong><p>Create a graph in the builder.</p>';empty($('queue'),'Empty');empty($('history'),'No selected edges');$('pathResult').textContent='No route';$('totalDistance').textContent='—';$('progressText').textContent='Ready';$('progressFill').style.width='0%';draw();updateButtons();return;}
 $('stepLabel').textContent=cursor===0?'Ready':s.done?'Complete':'Step '+cursor;
 const heading=$('explanation').querySelector('strong'),para=$('explanation').querySelector('p');
 if(cursor===0){heading.textContent='Initialize distances';para.textContent='Set '+g.start+' = 0, all other nodes = ∞. Insert start into the priority queue.';}
 else if(s.done&&!s.path.length){heading.textContent='No reachable route';para.textContent='The queue is empty; '+g.target+' cannot be reached from '+g.start+'.';}
 else{heading.textContent='Visit '+s.current+' · distance '+fmt(s.dist[s.current]);let updates=s.updates.filter(u=>u.changed).map(u=>u.node+': '+fmt(u.old)+' to '+fmt(u.value)+' ('+fmt(s.dist[s.current])+' + '+fmt(u.weight)+')');para.textContent=(s.done?'Destination settled. ':'Minimum-distance unvisited node selected. ')+(updates.length?'Update '+updates.join(' · '):'No smaller neighbor distances.');}
 for(const n of g.nodes){const tr=document.createElement('tr');let status=s.visited.includes(n.id)?'Visited':Number.isFinite(s.dist[n.id])?'Discovered':'Unvisited';if(s.current===n.id){status='Current';tr.classList.add('active-row');}else if(s.visited.includes(n.id))tr.classList.add('done-row');if(s.done&&s.path.includes(n.id)){status='Path';tr.classList.add('path-row');}tr.append(cell(n.id),cell(fmt(s.dist[n.id])),cell(s.prev[n.id]||'—'));const t=cell(status);t.className='state';tr.append(t);$('distanceBody').append(tr);}
 if(s.queue.length)$('queue').replaceChildren(...s.queue.map(([d,n])=>chip(n+' · '+fmt(d))));else empty($('queue'),'Empty');
 if(s.history.length)$('history').replaceChildren(...s.history.map(h=>chip(h.from+'–'+h.to+' · '+fmt(h.d))));else empty($('history'),'No selected edges yet');
 $('pathResult').textContent=s.done?(s.path.length?s.path.join(' → '):'No route found'):'Run to find a route';$('totalDistance').textContent=s.done&&s.path.length?fmt(s.dist[g.target]):'—';
 $('progressText').textContent=cursor===0?'Ready to run':'Step '+cursor+' of '+(steps.length-1);$('progressFill').style.width=(steps.length>1?cursor/(steps.length-1)*100:0)+'%';
 draw();updateButtons();
}
function rounded(x,y,w,h,r,fill,stroke){ctx.beginPath();ctx.roundRect(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.5;ctx.stroke();}}
function line(x,y,x2,y2,color,width){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.stroke();}
function text(t,x,y,color,size=14,weight=600){ctx.font=weight+' '+size+'px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(t,x,y);}
function terrain(){
 ctx.fillStyle='#eaf0e3';ctx.fillRect(0,0,900,530);
 rounded(27,57,846,453,24,'#e1ebd9','#d0ddca');
 // Deliberately schematic campus grounds, not geographic coordinates.
 for(const [x,y,w,h] of [[26,160,125,65],[342,36,187,73],[657,30,178,70],[38,335,180,47],[327,449,175,61],[676,385,190,78]]){rounded(x+5,y+7,w,h,5,'#c8d5c2');rounded(x,y,w,h,5,'#f7f0df','#d0c6b3');rounded(x+7,y+7,w-14,h-14,3,'#ede2c9');for(let i=16;i<w-10;i+=26)rounded(x+i,y+12,12,7,2,'#a3bbb8');}
 line(66,294,823,294,'#f9f7ed',40);line(293,58,293,502,'#f9f7ed',34);line(575,61,575,505,'#f9f7ed',22);
 rounded(480,323,73,57,18,'#c8deb7','#b7d1aa');
 const trees=[[64,86],[92,112],[205,73],[250,107],[338,186],[369,185],[535,158],[590,112],[603,196],[830,143],[803,205],[61,457],[88,478],[202,468],[248,455],[590,451],[622,467],[808,483],[862,322],[866,368],[653,247],[210,205],[244,246],[552,393],[595,385],[485,196]];for(const [x,y] of trees){ctx.fillStyle='#a1be94';ctx.beginPath();ctx.arc(x+2,y+3,10,0,Math.PI*2);ctx.fill();ctx.fillStyle='#749f71';ctx.beginPath();ctx.arc(x,y,7.5,0,Math.PI*2);ctx.fill();}
}
function draw(){
 const rect=canvas.getBoundingClientRect();if(!rect.width)return;const ratio=Math.min(window.devicePixelRatio||1,2);canvas.width=Math.round(rect.width*ratio);canvas.height=Math.round(rect.height*ratio);
 const scale=Math.min(canvas.width/900,canvas.height/530),dx=(canvas.width-900*scale)/2,dy=(canvas.height-530*scale)/2;ctx.setTransform(scale,0,0,scale,dx,dy);
 if(mode==='campus')terrain();else{ctx.fillStyle='#f5f9fa';ctx.fillRect(0,0,900,530);ctx.fillStyle='#dce7ec';for(let x=18;x<900;x+=24)for(let y=18;y<530;y+=24){ctx.beginPath();ctx.arc(x,y,1.3,0,Math.PI*2);ctx.fill();}}
 const g=graph(),s=steps[cursor],map=Object.fromEntries(g.nodes.map(n=>[n.id,n]));const key=(a,b)=>[a,b].sort().join('|');const pathKeys=new Set();if(s?.done)for(let i=1;i<s.path.length;i++)pathKeys.add(key(s.path[i-1],s.path[i]));
 const selected=new Set(s?.history.map(h=>key(h.from,h.to))||[]);
 for(const e of g.edges){const a=map[e.a],b=map[e.b];if(!a||!b)continue;const final=pathKeys.has(key(e.a,e.b)),used=selected.has(key(e.a,e.b));line(a.x,a.y,b.x,b.y,'#fffdf6',final?11:8);line(a.x,a.y,b.x,b.y,final?'#159b65':used?'#527e95':'#8caaa9',final?6:used?4:2.5);}
 for(const e of g.edges){const a=map[e.a],b=map[e.b];if(!a||!b)continue;const final=pathKeys.has(key(e.a,e.b)),x=(a.x+b.x)/2,y=(a.y+b.y)/2;const w=Math.max(32,fmt(e.w).length*11+12);rounded(x-w/2,y-15,w,30,8,final?'#168658':'#ffffff',final?'#168658':'#b9ccc7');text(fmt(e.w),x,y,final?'#fff':'#385e60',15,800);}
 for(const n of g.nodes){const path=s?.done&&s.path.includes(n.id),cur=s?.current===n.id,visited=s?.visited.includes(n.id),discovered=s&&Number.isFinite(s.dist[n.id]);let fill=path?'#158858':cur?'#367fbd':visited?'#57778f':discovered?'#e8ac56':'#fff';ctx.beginPath();ctx.arc(n.x,n.y,25,0,Math.PI*2);ctx.fillStyle='#ffffffaa';ctx.fill();ctx.beginPath();ctx.arc(n.x,n.y,21,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=path?'#0a6c43':cur?'#1b5b9a':visited?'#45687d':discovered?'#b97928':'#466c72';ctx.lineWidth=3;ctx.stroke();text(n.id.length>5?n.id.slice(0,5)+'…':n.id,n.x,n.y,path||cur||visited?'white':'#244653',n.id.length>3?13:21,800);
 if(mode==='campus'){const name=n.name;ctx.font='700 13px system-ui';const width=ctx.measureText(name).width+18;rounded(n.x-width/2,n.y+28,width,23,5,'#ffffffee','#dbe5d9');text(name,n.x,n.y+40,'#3c5d5e',13,700);}
 if(n.id===g.start||n.id===g.target){const label=n.id===g.start&&n.id===g.target?'START / END':n.id===g.start?'START':'END';ctx.font='800 11px system-ui';let w=ctx.measureText(label).width+14;rounded(n.x-w/2,n.y-43,w,17,4,'#183c4b');text(label,n.x,n.y-34.5,'white',10,800);}}
}
function editMessage(text){$('editMessage').textContent=text;}
function position(i){const a=(i/Math.max(custom.nodes.length+1,8))*Math.PI*2-Math.PI/2;return{x:450+300*Math.cos(a),y:265+175*Math.sin(a)};}
function addNode(){let id=$('nodeName').value.trim();if(!id)return editMessage('Enter a node name.');if(!/^[A-Za-z0-9_-]{1,12}$/.test(id))return editMessage('Use 1–12 letters, digits, underscores or hyphens.');if(custom.nodes.some(n=>n.id===id))return editMessage('This node already exists.');if(custom.nodes.length>=25)return editMessage('Prototype supports up to 25 nodes.');custom.nodes.push({id,name:id,...position(custom.nodes.length)});$('nodeName').value='';editMessage('Node '+id+' added.');sync();}
function edgeChange(remove){const a=$('edgeFrom').value,b=$('edgeTo').value;if(!a||!b||a===b)return editMessage('Choose two different nodes.');const match=e=>e.a===a&&e.b===b||e.a===b&&e.b===a;const old=custom.edges.find(match);if(remove){if(!old)return editMessage('That edge does not exist.');custom.edges=custom.edges.filter(e=>!match(e));editMessage('Edge removed.');}else{const raw=$('edgeWeight').value,w=Number(raw);if(!raw||!Number.isFinite(w)||w<0)return editMessage('Weight must be a nonnegative number.');if(old)old.w=w;else custom.edges.push({a,b,w});editMessage(old?'Edge weight updated.':'Edge added.');}sync();}
$('campusTab').onclick=()=>switchMode('campus');$('customTab').onclick=()=>switchMode('custom');$('run').onclick=play;$('pause').onclick=stop;$('next').onclick=()=>{stop();advance();};$('previous').onclick=()=>{stop();if(cursor>0){cursor--;render();}};$('reset').onclick=restart;$('speed').oninput=()=>{$('speedVal').textContent=$('speed').value+'×';if(timer!==null){clearInterval(timer);timer=setInterval(advance,1150/Number($('speed').value));}};
$('start').onchange=()=>{graph().start=$('start').value;restart();};$('target').onchange=()=>{graph().target=$('target').value;restart();};$('addNode').onclick=addNode;$('nodeName').onkeydown=e=>{if(e.key==='Enter')addNode();};$('addEdge').onclick=()=>edgeChange(false);$('removeEdge').onclick=()=>edgeChange(true);$('removeNode').onclick=()=>{const id=$('deleteNode').value;if(!id)return;custom.nodes=custom.nodes.filter(n=>n.id!==id);custom.edges=custom.edges.filter(e=>e.a!==id&&e.b!==id);editMessage('Node and connected edges removed.');sync();};$('loadExample').onclick=()=>{custom={nodes:clone(baseNodes).map(n=>({...n,name:n.id})),edges:clone(baseEdges),start:'A',target:'G'};editMessage('Notebook example restored.');sync();};
new ResizeObserver(draw).observe(canvas);sync();
