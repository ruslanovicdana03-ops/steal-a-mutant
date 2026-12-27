(()=>{ 
const $=id=>document.getElementById(id), cashEl=$("cash"),incomeEl=$("income"),offerEl=$("offer"),hint=$("hint"),toastEl=$("toast");
let cash=Number(localStorage.mutantCash||500),owned=JSON.parse(localStorage.mutantOwned||"[]"),locked=false,offerIndex=0,nearOffer=false,nearBase=false,selected=null;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8bc9e8);scene.fog=new THREE.Fog(0x8bc9e8,35,90);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,200);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;$("game").appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xffffff,0x536477,2));const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(-10,20,8);sun.castShadow=true;scene.add(sun);
const mat=(c,r=.75)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
function box(w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;scene.add(m);return m}
function floor(w,d,c,x,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,.3,d),mat(c));m.position.set(x,-.18,z);m.receiveShadow=true;scene.add(m);return m}
floor(90,90,0x4caa72,0,0);
for(let i=-40;i<=40;i+=5){box(.035,.02,80,0x6bc18a,i,.0,0);box(80,.02,.035,0x6bc18a,0,.0,i)}
// central conveyor
floor(7,30,0x303c50,0,-1);box(7,.25,1,0x263247,0,.05,-16);box(7,.25,1,0x263247,0,.05,14);
for(let x=-2.8;x<=2.8;x+=.7)box(.08,.08,27,0x65778b,x,.12,-1);
const belt=box(5.8,.12,26,0x536477,0,.17,-1);belt.userData.belt=true;
const bases=[];
for(let i=0;i<8;i++){const a=i*Math.PI/4, x=Math.cos(a)*24,z=Math.sin(a)*24;floor(12,12,0x596b85,x,z);box(12,.3,.3,0x8be4d1,x,.12,z-6);box(.3,.3,12,0x8be4d1,x-6,.12,z);box(.3,.3,12,0x8be4d1,x+6,.12,z);const sign=box(3,1.3,.2,i===0?0x32d6a0:0x506078,x,1,z-5.8);bases.push({x,z,sign,items:[]})}
const player=new THREE.Group();const body=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.9,4,8),mat(0x356de0));body.position.y=1;body.castShadow=true;player.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.36,16,12),mat(0xffd2a0));head.position.y=1.82;player.add(head);scene.add(player);player.position.set(0,0,12);
let yaw=0,pitch=.28;
function makeMutant(data,x,z){const g=new THREE.Group(),m=mat(data.color);const core=new THREE.Mesh(new THREE.SphereGeometry(.72*data.scale,20,16),m);core.position.y=.9*data.scale;core.castShadow=true;g.add(core);const eyeMat=mat(0x17202d);for(const s of [-1,1]){const e=new THREE.Mesh(new THREE.SphereGeometry(.09*data.scale,10,8),eyeMat);e.position.set(s*.25*data.scale,1.02*data.scale,.59*data.scale);g.add(e)}for(let i=0;i<3;i++){const horn=new THREE.Mesh(new THREE.ConeGeometry(.14*data.scale,.45*data.scale,8),m);horn.position.set((i-1)*.32*data.scale,1.55*data.scale,0);horn.rotation.z=(i-1)*-.35;g.add(horn)}g.position.set(x,0,z);scene.add(g);return g}
function save(){localStorage.mutantCash=String(cash);localStorage.mutantOwned=JSON.stringify(owned)}
function toast(t){toastEl.textContent=t;toastEl.classList.add("show");setTimeout(()=>toastEl.classList.remove("show"),1700)}
function updateUI(){cashEl.textContent=Math.floor(cash).toLocaleString("ru-RU");incomeEl.textContent=owned.reduce((s,o)=>s+o.income,0);const d=window.MUTANTS[offerIndex];offerEl.innerHTML='<b>'+d.name+'</b><br>'+d.rarity+'<br>💵 '+d.price+' · +'+d.income+'/с';$("buyBtn").disabled=!nearOffer||cash<d.price}
function spawnOwned(){for(const b of bases)b.items.forEach(g=>scene.remove(g));bases.forEach(b=>b.items=[]);owned.forEach((o,i)=>{const b=bases[0],x=b.x-3+(i%4)*2,z=b.z-3+Math.floor(i/4)*2;const g=makeMutant(o,x,z);b.items.push(g)});bases.slice(1).forEach((b,bi)=>{(b.stock||[]).forEach((o,i)=>{const x=b.x-2+(i%2)*2,z=b.z-2+Math.floor(i/2)*2;const g=makeMutant(o,x,z);b.items.push(g)})})}
bases.slice(1).forEach((b,i)=>{b.stock=[{...window.MUTANTS[(i*2+2)%window.MUTANTS.length]}]});spawnOwned();
function buy(){const d=window.MUTANTS[offerIndex];if(cash<d.price){toast("Не хватает денег!");return}if(owned.length>=16){toast("База заполнена!");return}cash-=d.price;owned.push({...d});spawnOwned();save();toast("Куплен: "+d.name);offerIndex=(offerIndex+1)%window.MUTANTS.length;updateUI()}
$("buyBtn").onclick=buy;
$("lockBtn").onclick=()=>{locked=!locked;$("lockBtn").textContent=locked?"🔓 ОТКРЫТЬ БАЗУ":"🔒 ЗАКРЫТЬ БАЗУ";toast(locked?"База закрыта":"База открыта")};
$("stealBtn").onclick=()=>{let target=null,best=999;for(const b of bases.slice(1)){const d=dist(player.position,b);if(d<best){best=d;target=b}}if(!target||best>9){toast("Подойди к чужой базе!");return}if(locked){toast("Сначала открой свою базу");return}if(!target.stock||!target.stock.length){toast("На этой базе пусто");return}const stolen=target.stock.pop();owned.push(stolen);spawnOwned();save();updateUI();toast("Украден мутант: "+stolen.name+"!")};
function dist(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
let keys={};addEventListener("keydown",e=>keys[e.key.toLowerCase()]=true);addEventListener("keyup",e=>keys[e.key.toLowerCase()]=false);
let joy={x:0,y:0},drag=false,lastX=0,lastY=0;const joyEl=$("joy"),stick=$("stick");
function joyMove(e){const r=joyEl.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy,l=Math.hypot(dx,dy),max=35;if(l>max){dx=dx/l*max;dy=dy/l*max}joy.x=dx/max;joy.y=dy/max;stick.style.transform=`translate(${dx}px,${dy}px)`}
joyEl.addEventListener("pointerdown",e=>{drag=true;joyEl.setPointerCapture(e.pointerId);joyMove(e)});joyEl.addEventListener("pointermove",e=>{if(drag)joyMove(e)});["pointerup","pointercancel"].forEach(n=>joyEl.addEventListener(n,()=>{drag=false;joy.x=joy.y=0;stick.style.transform="translate(0,0)"}));
renderer.domElement.addEventListener("pointerdown",e=>{if(e.clientX<innerWidth*.38&&e.clientY>innerHeight*.55)return;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);dragCam=true});
let dragCam=false;renderer.domElement.addEventListener("pointermove",e=>{if(dragCam){yaw-=(e.clientX-lastX)*.006;pitch=Math.max(.08,Math.min(.65,pitch+(e.clientY-lastY)*.003));lastX=e.clientX;lastY=e.clientY}});["pointerup","pointercancel"].forEach(n=>renderer.domElement.addEventListener(n,()=>dragCam=false));
let last=performance.now(),incomeTimer=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;let f=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)-joy.y;let side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+joy.x;const len=Math.hypot(f,side);if(len>.05){f/=len;side/=len;const speed=8*dt;player.position.x+=(-Math.sin(yaw)*f+Math.cos(yaw)*side)*speed;player.position.z+=(-Math.cos(yaw)*f-Math.sin(yaw)*side)*speed}player.position.x=Math.max(-39,Math.min(39,player.position.x));player.position.z=Math.max(-39,Math.min(39,player.position.z));
const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*Math.cos(pitch)*10,player.position.y+4+Math.sin(pitch)*5,player.position.z+Math.cos(yaw)*Math.cos(pitch)*10);camera.position.lerp(target,.12);camera.lookAt(player.position.x,1,player.position.z);
nearOffer=Math.abs(player.position.x)<5&&Math.abs(player.position.z+1)<15;nearBase=dist(player.position,bases[0])<9;hint.textContent=nearOffer?"Подойди к мутанту и нажми КУПИТЬ":nearBase?"Ты возле своей базы":"WASD или джойстик — движение";$("buyBtn").disabled=!nearOffer||cash<window.MUTANTS[offerIndex].price;
incomeTimer+=dt;if(incomeTimer>=1){cash+=owned.reduce((s,o)=>s+o.income,0);incomeTimer=0;save();updateUI()}
belt.rotation.y+=dt*.08;renderer.render(scene,camera)}
requestAnimationFrame(loop);updateUI();
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
})();