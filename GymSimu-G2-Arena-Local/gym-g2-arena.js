(() => {
/* GymSimu G2 arena – rebuilt procedural Three.js scene.
   Replaces the old Blender/GLB gym while keeping the same mount API:
   mountGymScene(stage, config, onSave, onPurchase). Uses Three.js r150 bundled locally. */
let world = null;
const FLOOR_URL = id => (window.G2_FLOORS && window.G2_FLOORS[id]) || '';
const DEF = { floorColor: '#b5b9c6', wallColor: '#aebbd2', curtainColor: '#c82a3b', accent: '#d3202b' };
const RESET = { floor: 'stone', wall: 'slate', court: 'original', curtains: 'original', light: 'cool', furniture: 'bench', banner: true, plants: true,
  floorColor: '#b5b9c6', wallColor: '#aebbd2', courtColor: '#a91635', borderColor: '#3d4656', lineColor: '#f7f5f2', accentColor: '#e03545',
  ceilingColor: '#293142', curtainColor: '#c82a3b', floorFinish: 'polished', wallFinish: 'painted', courtFinish: 'sport' };

function buildArena(T) {
const V = (x, y, z) => new T.Vector3(x, y, z);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let host = null, ro = null, root = null, cfg = {}, save = null;
const THEMES = { crimson: 0xd3202b };
const renderer=(()=>{try{return new T.WebGLRenderer({antialias:true})}catch(e){return new T.WebGLRenderer({antialias:false,powerPreference:'low-power'})}})();
renderer.setPixelRatio(Math.min(devicePixelRatio||1,2.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.outputEncoding=T.sRGBEncoding;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.8;
const scene=new T.Scene();scene.background=new T.Color(0x0f1520);
const camera=new T.PerspectiveCamera(84,1,.1,120);

const mat=(c,r=.7,m=0,o={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...o});
const rgeo=(w,h,d)=>{const b=Math.min(.045,w/3,h/3,d/3),a=(w-2*b)/2,c=(h-2*b)/2,s=new T.Shape();s.moveTo(-a,-c);s.lineTo(a,-c);s.lineTo(a,c);s.lineTo(-a,c);s.closePath();
const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:5,curveSegments:1});g.translate(0,0,-(d-2*b)/2);return g};
const box=(w,h,d,m,x=0,y=0,z=0,p=scene)=>{const o=new T.Mesh(rgeo(w,h,d),m);o.position.set(x,y,z);p.add(o);return o};
const tex=c=>{const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t};
const hex=n=>'#'+n.toString(16).padStart(6,'0');

const steel=mat(0xa3adc0,.28,.6),navy=mat(0x4d505b,.55,.15),white=mat(0xe9e5ee,.5,.05),trim=mat(THEMES.crimson,.28,.25);
/* procedural room textures */
const cv=(n,f)=>{const c=document.createElement('canvas');c.width=c.height=n;f(c.getContext('2d'),n);return c};
const rep=c=>{const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const rnd=Math.random;
const brushT=rep(cv(512,(x,n)=>{x.fillStyle='#d3d9e6';x.fillRect(0,0,n,n);for(let i=0;i<3000;i++){x.fillStyle=`rgba(${rnd()<.5?'255,255,255':'70,80,100'},${.03+rnd()*.08})`;x.fillRect(rnd()*n,rnd()*n,40+rnd()*220,1)}}));
steel.map=steel.bumpMap=brushT;steel.bumpScale=.5;steel.color.setHex(0x70737f);
const paintT=rep(cv(256,(x,n)=>{x.fillStyle='#f3f5f9';x.fillRect(0,0,n,n);for(let i=0;i<2500;i++){x.fillStyle=`rgba(90,100,125,${rnd()*.07})`;x.fillRect(rnd()*n,rnd()*n,1+rnd()*3,1+rnd()*3)}}));
navy.map=paintT;
const panelT=rep(cv(512,(x,n)=>{x.fillStyle='#eef1f7';x.fillRect(0,0,n,n);for(let i=0;i<4000;i++){x.fillStyle=`rgba(120,130,150,${rnd()*.05})`;x.fillRect(rnd()*n,rnd()*n,1+rnd()*3,1+rnd()*3)}
const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(90,100,125,.16)');x.fillStyle=g;x.fillRect(0,0,n,n);
x.strokeStyle='rgba(60,70,92,.6)';x.lineWidth=6;x.strokeRect(3,3,n-6,n-6);x.strokeStyle='rgba(255,255,255,.75)';x.lineWidth=2;x.strokeRect(10,10,n-20,n-20);
for(const[px,py]of[[28,28],[n-28,28],[28,n-28],[n-28,n-28]]){x.fillStyle='#7d879b';x.beginPath();x.arc(px,py,7,0,7);x.fill();x.fillStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(px-2,py-2,3,0,7);x.fill()}}));
white.map=white.bumpMap=panelT;white.bumpScale=1.6;
const fb=rep(cv(512,(x,n)=>{x.fillStyle='#fff';x.fillRect(0,0,n,n);x.strokeStyle='#000';x.lineWidth=8;x.strokeRect(0,0,n,n);x.beginPath();x.moveTo(256,0);x.lineTo(256,n);x.moveTo(0,256);x.lineTo(n,256);x.stroke()}));fb.repeat.set(16/6,14/6);
const fr=rep(cv(512,(x,n)=>{x.fillStyle='#303030';x.fillRect(0,0,n,n);for(let i=0;i<500;i++){x.strokeStyle=`rgba(255,255,255,${rnd()*.25})`;x.lineWidth=1+rnd()*2;x.beginPath();const a=rnd()*n,b=rnd()*n;x.moveTo(a,b);x.lineTo(a+rnd()*60-30,b+rnd()*60-30);x.stroke()}x.strokeStyle='#fff';x.lineWidth=8;x.strokeRect(0,0,n,n);x.beginPath();x.moveTo(256,0);x.lineTo(256,n);x.moveTo(0,256);x.lineTo(n,256);x.stroke()}));fr.repeat.set(16/6,14/6);
const ct=rep(cv(512,(x,n)=>{x.fillStyle='#fff';x.fillRect(0,0,n,n);x.strokeStyle='rgba(60,70,92,.6)';x.lineWidth=5;x.strokeRect(0,0,n,n);x.strokeStyle='rgba(255,255,255,.6)';x.lineWidth=2;x.strokeRect(7,7,n-14,n-14);x.beginPath();x.moveTo(n/2,0);x.lineTo(n/2,n);x.stroke()}));ct.repeat.set(4,3.5);
/* stylized game-art textures: bevels, baked edge shading, bolts, vents */
const plate=(x,ox,oy,s,base,vents)=>{x.save();x.translate(ox,oy);x.fillStyle=base;x.fillRect(0,0,s,s);
let g=x.createRadialGradient(s/2,s/2,s*.25,s/2,s/2,s*.75);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(40,50,75,.3)');x.fillStyle=g;x.fillRect(0,0,s,s);
x.strokeStyle='rgba(35,42,62,.8)';x.lineWidth=s*.016;x.strokeRect(s*.01,s*.01,s*.98,s*.98);const b=s*.05,a=s*.02,z=s*.98;
x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.moveTo(a,a);x.lineTo(z,a);x.lineTo(z-b,a+b);x.lineTo(a+b,a+b);x.lineTo(a+b,z-b);x.lineTo(a,z);x.closePath();x.fill();
x.fillStyle='rgba(60,70,100,.4)';x.beginPath();x.moveTo(z,a);x.lineTo(z,z);x.lineTo(a,z);x.lineTo(a+b,z-b);x.lineTo(z-b,z-b);x.lineTo(z-b,a+b);x.closePath();x.fill();
x.strokeStyle='rgba(60,70,100,.38)';x.lineWidth=s*.006;x.strokeRect(a+b*1.4,a+b*1.4,s*.96-b*2.8,s*.96-b*2.8);
for(const[u,v]of[[.1,.1],[.9,.1],[.1,.9],[.9,.9]]){x.fillStyle='rgba(50,58,82,.6)';x.beginPath();x.arc(s*u,s*v+s*.004,s*.016,0,7);x.fill();x.fillStyle='#fafcff';x.beginPath();x.arc(s*u-s*.003,s*v-s*.003,s*.012,0,7);x.fill()}
if(vents)for(let i=0;i<3;i++){x.fillStyle='rgba(40,48,70,.65)';x.beginPath();x.rect(s*.3,s*(.44+i*.07),s*.4,s*.035);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.fillRect(s*.31,s*(.475+i*.07),s*.38,s*.004)}
x.restore()};
const speck=(x,n,al)=>{for(let i=0;i<n*n/60;i++){x.fillStyle=`rgba(90,100,125,${rnd()*al})`;x.fillRect(rnd()*n,rnd()*n,1+rnd()*3,1+rnd()*3)}};
white.map=rep(cv(2048,(x,n)=>{plate(x,0,0,n,'#ded9e1',true);speck(x,n,.06);const g=x.createLinearGradient(0,0,0,n);g.addColorStop(0,'rgba(255,240,225,.25)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(120,100,120,.18)');x.fillStyle=g;x.fillRect(0,0,n,n)}));
white.bumpMap=rep(cv(512,(x,n)=>{x.fillStyle='#b4b4b4';x.fillRect(0,0,n,n);x.fillStyle='#fff';x.fillRect(n*.07,n*.07,n*.86,n*.86);x.strokeStyle='#000';x.lineWidth=n*.02;x.strokeRect(n*.01,n*.01,n*.98,n*.98);x.fillStyle='#000';for(let i=0;i<3;i++)x.fillRect(n*.3,n*(.44+i*.07),n*.4,n*.035)}));white.bumpScale=2.2;
const steelT=rep(cv(512,(x,n)=>{const g=x.createLinearGradient(0,0,n,0);g.addColorStop(0,'#8f9ab2');g.addColorStop(.35,'#f2f5fb');g.addColorStop(.65,'#c3ccdc');g.addColorStop(1,'#8f9ab2');x.fillStyle=g;x.fillRect(0,0,n,n);
for(let i=0;i<2200;i++){x.fillStyle=`rgba(${rnd()<.5?'255,255,255':'60,70,95'},${.04+rnd()*.08})`;x.fillRect(rnd()*n,rnd()*n,1,20+rnd()*140)}
for(let y=0;y<n;y+=171){x.fillStyle='rgba(40,48,70,.55)';x.fillRect(0,y,n,5);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(0,y+5,n,3);for(const u of[.06,.94]){x.fillStyle='#4b5470';x.beginPath();x.arc(n*u,y+30,6,0,7);x.fill();x.fillStyle='#e8edf7';x.beginPath();x.arc(n*u-1,y+29,3,0,7);x.fill()}}
for(let i=0;i<60;i++){x.strokeStyle=`rgba(255,255,255,${.2+rnd()*.3})`;x.lineWidth=1;x.beginPath();const a=rnd()*n,b=rnd()*n;x.moveTo(a,b);x.lineTo(a+rnd()*30-15,b+rnd()*30-15);x.stroke()}}));
steel.map=steel.bumpMap=steelT;
navy.map=rep(cv(256,(x,n)=>{x.fillStyle='#f1f3f8';x.fillRect(0,0,n,n);for(let i=0;i<14;i++){const px=rnd()*n,py=rnd()*n,g=x.createRadialGradient(px,py,0,px,py,40+rnd()*60);g.addColorStop(0,`rgba(70,80,110,${.06+rnd()*.06})`);g.addColorStop(1,'rgba(70,80,110,0)');x.fillStyle=g;x.fillRect(0,0,n,n)}x.strokeStyle='rgba(70,80,110,.05)';x.lineWidth=2;for(let i=-n;i<n;i+=10){x.beginPath();x.moveTo(i,0);x.lineTo(i+n,n);x.stroke()}}));
const tones=['#bcbfcc','#c6c9d6','#b3b7c6','#c0c3d0'];
const gfl=rep(cv(2048,(x,n)=>{x.scale(2,2);for(let i=0;i<2;i++)for(let j=0;j<2;j++){const ox=i*512,oy=j*512;plate(x,ox,oy,512,tones[i*2+j],false);const g=x.createLinearGradient(ox,oy,ox+512,oy+512);g.addColorStop(.3,'rgba(255,255,255,0)');g.addColorStop(.45,'rgba(255,255,255,.22)');g.addColorStop(.6,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(ox,oy,512,512);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=4;x.strokeRect(ox+60,oy+60,392,392)}}));gfl.repeat.set(16/3,14/3);
const fb2=rep(cv(2048,(x,n0)=>{const n=1024;x.scale(2,2);x.fillStyle='#b4b4b4';x.fillRect(0,0,n,n);for(let i=0;i<2;i++)for(let j=0;j<2;j++){x.fillStyle='#fff';x.fillRect(i*512+36,j*512+36,440,440);x.strokeStyle='#000';x.lineWidth=10;x.strokeRect(i*512+5,j*512+5,502,502)}}));fb2.repeat.set(16/3,14/3);
const fr2=rep(cv(2048,(x,n0)=>{const n=1024;x.scale(2,2);x.fillStyle='#303030';x.fillRect(0,0,n,n);for(let i=0;i<900;i++){x.strokeStyle=`rgba(255,255,255,${rnd()*.25})`;x.lineWidth=1+rnd()*2;x.beginPath();const a=rnd()*n,b=rnd()*n;x.moveTo(a,b);x.lineTo(a+rnd()*60-30,b+rnd()*60-30);x.stroke()}x.strokeStyle='#fff';x.lineWidth=14;for(let i=0;i<2;i++)for(let j=0;j<2;j++)x.strokeRect(i*512+5,j*512+5,502,502)}));fr2.repeat.set(16/3,14/3);
const cg=rep(cv(1024,(x,n)=>{plate(x,0,0,n,'#d9dfeb',true);speck(x,n,.05)}));cg.repeat.set(4,3.5);
const W=16,D=14,H=4.5;
const phys=(c,r,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,metalness:0,clearcoat:.6,clearcoatRoughness:.15,...o});

/* floor */
(()=>{const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');
for(let i=0;i<2;i++)for(let j=0;j<2;j++){const g=205+Math.random()*35|0;x.fillStyle=`rgb(${g-8},${g},${g+14})`;x.fillRect(i*256,j*256,256,256)}for(let i=0;i<900;i++){x.fillStyle='rgba(120,130,150,'+Math.random()*.07+')';x.fillRect(Math.random()*512,Math.random()*512,2+Math.random()*5,2+Math.random()*5)}x.strokeStyle='#9aa4b8';x.lineWidth=6;x.strokeRect(0,0,512,512);x.beginPath();x.moveTo(256,0);x.lineTo(256,512);x.moveTo(0,256);x.lineTo(512,256);x.stroke();
const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(W/6,D/6);
const f=new T.Mesh(new T.PlaneGeometry(W,D).rotateX(-Math.PI/2),phys(0xffffff,1,{roughnessMap:fr2,bumpMap:fb2,bumpScale:2.5,map:gfl,clearcoat:1,clearcoatRoughness:.08}));scene.add(f);})();

const ceilG=new T.Group();scene.add(ceilG);
const hc=document.createElement('canvas');hc.width=hc.height=128;{const x=hc.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128)}
const haloM=new T.SpriteMaterial({map:new T.CanvasTexture(hc),color:0xffcf8a,transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false});
const halo=(x,y,z,s,p=scene)=>{const h=new T.Sprite(haloM);h.position.set(x,y,z);h.scale.set(s,s,1);p.add(h)};
/* ceiling + light panels (face down, so invisible from the overhead camera) */
const ceil=new T.Mesh(new T.PlaneGeometry(W,D).rotateX(Math.PI/2),mat(0xcfcdd8,.55,.1,{map:cg}));ceil.position.y=H;ceilG.add(ceil);for(const j of[-5.2,-2.6,0,2.6,5.2])box(W,.22,.18,trim,0,H-.11,j,ceilG);for(const x of[-5.25,-1.05,1.05,5.25])box(.18,.22,D,trim,x,H-.11,0,ceilG);
const lampM=new T.MeshBasicMaterial({color:0xf0d2a0});
for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++){const l=new T.Mesh(new T.PlaneGeometry(1.5,.5).rotateX(Math.PI/2),lampM);l.position.set(i*2.1,H-.26,j*2.6+1.3);ceilG.add(l);halo(i*2.1,H-.5,j*2.6+1.3,1.5,ceilG)}

/* ball emblem */
function ball(x,cx,cy,r,col){x.fillStyle=col;x.beginPath();x.arc(cx,cy,r,Math.PI,0);x.fill();
x.fillStyle='#f4f6fa';x.beginPath();x.arc(cx,cy,r,0,Math.PI);x.fill();
x.fillStyle='#2b3550';x.fillRect(cx-r,cy-r*.1,r*2,r*.2);
x.beginPath();x.arc(cx,cy,r*.28,0,7);x.fillStyle='#2b3550';x.fill();x.beginPath();x.arc(cx,cy,r*.15,0,7);x.fillStyle='#f4f6fa';x.fill()}

/* walls */
function wall(len,pillars,rotY,px,pz){
 const g=new T.Group();
 box(len+.4,H,.3,navy,0,H/2,-.15,g);
 box(len-.4,2.6,.04,white,0,1.75,.02,g);
 box(len-.4,.95,.06,trim,0,.475,.05,g);box(len-.4,.06,.07,trim,0,1.25,.06,g);
 box(len-.4,.3,.07,trim,0,3.3,.06,g);
 for(const p of pillars){box(.34,3.9,.3,steel,p,1.95,.15,g);box(.46,.16,.4,steel,p,.08,.18,g);box(.46,.16,.4,steel,p,3.86,.18,g);box(.08,3.3,.04,trim,p,1.95,.32,g)}
 g.rotation.y=rotY;g.position.set(px,0,pz);scene.add(g);return g}
wall(W-.2,[-6.6,-4.5,4.5,6.6],0,0,-7);
const sideP=[-5.6,-3.3,-1,1.3,3.6,5.9];
wall(D-.2,sideP,Math.PI/2,-8,0);
wall(D-.2,sideP,-Math.PI/2,8,0);
for(const s of[-1,1]){box(5.2,H,.3,navy,s*5.4,H/2,7.15);box(.4,H,.3,steel,s*2.8,H/2,7.15)}
box(5.6,1.1,.3,navy,0,H-.55,7.15);
/* wall lights on side pillars */
const glow=new T.MeshBasicMaterial({color:0xffdf9e});
for(const s of[-1,1])for(const z of[-4.45,.15,4.75]){box(.1,1.5,.44,mat(0x3a3d48,.4,.4),s*7.94,2.0,z);box(.07,1.3,.34,glow,s*7.9,2.0,z);halo(s*7.6,2.0,z,2.4)};

/* screen + banners */
const sc=document.createElement('canvas');sc.width=1024;sc.height=480;
const frame=box(4.5,2.05,.14,mat(0x1d212c,.5,.3),0,2.42,-6.8);
const screenMat=new T.MeshBasicMaterial();
const screen=new T.Mesh(new T.PlaneGeometry(4.0,1.62),screenMat);screen.position.set(0,2.42,-6.72);scene.add(screen);
for(const s of[-1,1]){box(.6,2.1,.14,mat(0x1d212c,.5,.3),s*2.95,2.2,-6.8);box(.26,1.7,.05,glow,s*2.95,2.2,-6.72);halo(s*2.95,2.2,-6.4,2.4)}
box(5,.3,.9,navy,0,.15,-6.5);box(4.6,.04,.05,glow,0,.32,-6.07);
for(const s of[-1,1])for(const z of[-5,-1.5,2,5.2])box(.05,.03,2.4,glow,s*6.9,.015,z);
for(const x of[-5,-1.7,1.7,5])box(2.4,.03,.05,glow,x,.015,-5.4);
const bTex=[];const bMat=new T.MeshStandardMaterial({roughness:.9});
function paintBanner(col){const c=document.createElement('canvas');c.width=256;c.height=600;const x=c.getContext('2d');x.scale(2,2);
x.fillStyle=col;x.fillRect(0,0,128,300);x.strokeStyle='#e8b84a';x.lineWidth=3;x.strokeRect(6,6,116,288);x.fillStyle='#e8b84a';x.fillRect(6,6,116,6);x.lineWidth=2.5;for(const sx of[1,-1]){x.beginPath();const bx=sx>0?10:118;x.moveTo(bx,262);x.quadraticCurveTo(bx+sx*14,266,bx+sx*16,286);x.stroke()}x.beginPath();x.moveTo(40,288);x.lineTo(64,272);x.lineTo(88,288);x.stroke();
x.fillStyle='#efe6d2';x.beginPath();x.arc(64,86,34,0,7);x.fill();x.fillStyle=col;x.fillRect(30,82,68,8);x.beginPath();x.arc(64,86,12,0,7);x.fill();x.fillStyle='#efe6d2';x.beginPath();x.arc(64,86,6,0,7);x.fill();return tex(c)}
const banners=[];
for(const x of[-5.55,-3.7,3.7,5.55]){const b=new T.Mesh(new T.PlaneGeometry(.95,2.1),new T.MeshStandardMaterial({roughness:.9}));b.position.set(x,2.0,-6.88);scene.add(b);banners.push(b)}
for(const s of[-1,1])for(const z of[-2.15,2.45]){const b=new T.Mesh(new T.PlaneGeometry(.95,2.1),banners[0].material.clone());b.position.set(s*7.88,2.0,z);b.rotation.y=-s*Math.PI/2;scene.add(b);banners.push(b)}
function paintScreen(col){const x=sc.getContext('2d');x.setTransform(2,0,0,2,0,0);x.fillStyle=col;x.fillRect(0,0,512,240);x.fillStyle='#ffffff22';x.fillRect(0,0,512,120);
ball(x,256,120,78,'#f4f6fa');x.fillStyle=col;x.beginPath();x.arc(256,120,78,Math.PI,0);x.fill();x.fillStyle='#2b3550';x.fillRect(178,114,156,12);x.beginPath();x.arc(256,120,24,0,7);x.fill();x.fillStyle='#f4f6fa';x.beginPath();x.arc(256,120,13,0,7);x.fill();
if(screenMat.map)screenMat.map.dispose();screenMat.map=tex(sc);screenMat.needsUpdate=true}

/* court */
const court=new T.Group();court.position.set(0,0,-.4);scene.add(court);
const cBase=box(8.0,.07,5.2,mat(0x6b7692,.5,.4),0,.035,0,court);
const courtMat=phys(0xffffff,.3);
const cTop=new T.Mesh(new T.PlaneGeometry(7.6,4.8).rotateX(-Math.PI/2),courtMat);cTop.position.y=.072;court.add(cTop);
const lc=document.createElement('canvas');lc.width=1520;lc.height=960;{const x=lc.getContext('2d');x.scale(2,2);x.strokeStyle='#fff';x.lineWidth=5;x.globalAlpha=.9;
x.strokeRect(22,22,716,436);x.beginPath();x.moveTo(380,22);x.lineTo(380,458);x.stroke();x.beginPath();x.arc(380,240,62,0,7);x.stroke();x.beginPath();x.arc(22,240,120,-Math.PI/2,Math.PI/2);x.stroke();x.beginPath();x.arc(738,240,120,Math.PI/2,Math.PI*1.5);x.stroke();ball(x,380,240,40,'#d3202b')}
const lines=new T.Mesh(new T.PlaneGeometry(7.6,4.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:tex(lc),transparent:true}));lines.position.y=.075;court.add(lines);
const cGlow=new T.Group();court.add(cGlow);const gl2=new T.MeshBasicMaterial({color:0xffffff});
for(const s of[-1,1]){box(7.84,.025,.05,gl2,0,.08,s*2.5,cGlow);box(.05,.025,4.96,gl2,s*3.9,.08,0,cGlow)}
const ring=new T.Mesh(new T.RingGeometry(.64,.68,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}));ring.position.y=.082;cGlow.add(ring);
const mat2=box(2.6,.05,1.1,trim,0,.025,5.7);for(const s of[-1,1])box(.9,.04,1.1,mat(0x555864,.4,.3),s*1.8,.02,5.7);

/* props */
function bench(x,z,r){const g=new T.Group();box(1.7,.12,.5,mat(0x6a6d78,.4),0,.46,0,g);box(.08,.4,.4,steel,-.7,.2,0,g);box(.08,.4,.4,steel,.7,.2,0,g);g.position.set(x,0,z);g.rotation.y=r;scene.add(g)}
bench(-7.2,-.4,Math.PI/2);bench(7.2,-.4,-Math.PI/2);
for(const s of[-1,1]){bench(s*6.6,-5.4,0);bench(s*6.6,4.9,0)}
const plants=[];function plant(x,z){const g=new T.Group();const pot=new T.Mesh(new T.CylinderGeometry(.3,.24,.42,48),mat(0xf2f2f5,.5));pot.position.y=.21;g.add(pot);
const lm=mat(0x45c03c,.65);for(let i=0;i<12;i++){const l=new T.Mesh(new T.SphereGeometry(.2,12,8),lm);l.scale.set(.55,.1,1.3);const a=i/12*Math.PI*2,r=.1+(i%3)*.05;l.position.set(Math.cos(a)*r,.62+(i%3)*.15,Math.sin(a)*r);l.rotation.set(0,Math.PI/2-a,0);l.rotateX(-.9);g.add(l)}
g.position.set(x,0,z);scene.add(g);plants.push(g)}
plant(-7.15,-6.15);plant(7.15,-6.15);plant(-7.25,5.85);plant(7.25,5.85);

/* lights */
scene.add(new T.HemisphereLight(0xfff1e6,0x8f8798,.5));
const sun=new T.DirectionalLight(0xffffff,.4);sun.position.set(2,8,5);scene.add(sun);
for(const[x,z]of[[0,-3],[-4.5,2],[4.5,2]]){const p=new T.PointLight(0xffe2bd,.4,16);p.position.set(x,3.8,z);scene.add(p)}

/* reflections + shadows */
const pm=new T.PMREMGenerator(renderer),es=new T.Scene();es.background=new T.Color(0x8a8592);
for(let i=-2;i<=2;i++)for(const z of[-3,3]){const p=new T.Mesh(new T.PlaneGeometry(2.6,.8).rotateX(Math.PI/2),new T.MeshBasicMaterial({color:new T.Color(7.5,6.3,5)}));p.position.set(i*3.4,6,z);es.add(p)}
scene.environment=pm.fromScene(es,.04).texture;scene.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial)o.material.envMapIntensity=.35});
sun.castShadow=true;const ms=renderer.capabilities.maxTextureSize>=8192?4096:2048;sun.shadow.mapSize.set(ms,ms);const sc2=sun.shadow.camera;sc2.left=-11;sc2.right=11;sc2.top=11;sc2.bottom=-11;sc2.near=.5;sc2.far=30;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;sun.shadow.radius=3;
scene.traverse(o=>{if(o.isMesh&&o.material!==lampM&&o.material!==glow&&o.material!==screenMat){o.castShadow=o.receiveShadow=true}});
ceilG.traverse(o=>{o.castShadow=false});

/* ---- integration layer ---- */
renderer.domElement.style.cssText = 'display:block;width:100%;height:100%'; renderer.domElement.className = 'gs-three-canvas';
renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
const floorMesh = scene.children.find(o => o.isMesh && o.geometry.type === 'PlaneGeometry' && o.geometry.parameters.width === 16);
const loader = new T.TextureLoader();
function setFloor(id){loader.load(FLOOR_URL(id),t=>{t.encoding=T.sRGBEncoding;t.anisotropy=renderer.capabilities.getMaxAnisotropy();courtMat.map=t;courtMat.bumpMap=['dirt','grass','rocky','icy'].includes(id)?t:null;courtMat.bumpScale=3;courtMat.roughness={dirt:.95,grass:.95,rocky:.9,icy:.18,red:.35,futuristic:.4,fire:.5}[id];courtMat.clearcoat=['red','futuristic','icy'].includes(id)?.6:0;courtMat.needsUpdate=true});
lines.visible=false;{const d=id!=='fire';cBase.visible=!d;cGlow.visible=!d;cTop.scale.set(d?8/7.6:1,1,d?5.2/4.8:1);cTop.position.y=d?.04:.072}}
let curAccent = null;
function setAccent(col) {
  if (col === curAccent) return; curAccent = col;
  trim.color.set(col);
  banners.forEach(b => { if (b.material.map) b.material.map.dispose(); b.material.map = paintBanner(col); b.material.needsUpdate = true; });
  paintScreen(col);
}
const VIEWS = { rest: { p: V(0, 3.4, 6.2), l: V(0, 1.65, -.5), f: 84 }, top: { p: V(0, 22, .5), l: V(0, .1, 0), f: 36 } };
let view = 'rest'; const cur = { p: VIEWS.rest.p.clone(), l: VIEWS.rest.l.clone(), f: 84 };
function setView(v) { view = v; ceilG.visible = v !== 'top'; }
function resize() {
  if (!host) return; const r = host.getBoundingClientRect();
  if (r.width < 2 || r.height < 2) return;
  renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
}
const get = (name) => { const el = root && root.querySelector('[data-gs-setting="' + name + '"]'); return el ? el.value : cfg[name]; };
function applySettings() {
  const wallHex = get('wallColor'), floorHex = get('floorColor'), curtainHex = get('curtainColor'), W3 = new T.Color(0xffffff);
  white.color.set(wallHex && wallHex !== DEF.wallColor ? new T.Color(wallHex).lerp(W3, .45) : 0xe9e5ee);
  if (floorMesh) floorMesh.material.color.set(floorHex && floorHex !== DEF.floorColor ? new T.Color(floorHex).lerp(W3, .4) : 0xffffff);
  setAccent(curtainHex && curtainHex !== DEF.curtainColor ? curtainHex : DEF.accent);
  const yes = n => { const v = get(n); return v !== 'no' && v !== false; };
  banners.forEach(b => { b.visible = yes('banner'); });
  plants.forEach(p => { p.visible = yes('plants'); });
  const bright = get('light') === 'bright';
  lampM.color.set(bright ? 0xfff4e0 : 0xf0d2a0); haloM.color.set(bright ? 0xffffff : 0xffcf8a);
}
const onInput = e => {
  const el = e.target.closest && e.target.closest('[data-gs-setting]'); if (!el) return;
  const k = el.dataset.gsSetting; cfg[k] = (k === 'banner' || k === 'plants') ? el.value !== 'no' : el.value;
  applySettings(); if (e.type === 'change' && save) save();
};
const label = t => { const l = root && root.querySelector('[data-gs-selection]'); if (l) l.textContent = t; };
const onClick = e => {
  const b = e.target.closest && e.target.closest('[data-gs-edit]'); if (!b) return;
  e.preventDefault();
  if (b.dataset.gsEdit === 'reset-room') {
    Object.assign(cfg, RESET);
    root.querySelectorAll('[data-gs-setting]').forEach(c => { const v = cfg[c.dataset.gsSetting]; c.value = typeof v === 'boolean' ? (v ? 'yes' : 'no') : v; });
    applySettings(); if (save) save(); label('Original room design restored');
  } else label('Furniture placement is not available in the rebuilt G2 arena yet');
};
function tick(now) {
  requestAnimationFrame(tick);
  if (!host || !host.isConnected) { last = now; return; }
  const ed = host.closest('.gs-scene')?.classList.contains('gs-editor');
  if ((ed ? 'top' : 'rest') !== view) setView(ed ? 'top' : 'rest');
  const dt = Math.min((now - last) / 1000, .1); last = now;
  const v = VIEWS[view], k = reduced ? 1 : 1 - Math.exp(-dt * 3);
  cur.p.lerp(v.p, k); cur.l.lerp(v.l, k); cur.f += (v.f - cur.f) * k;
  camera.position.copy(cur.p); if (view === 'rest' && !reduced) camera.position.x += Math.sin(now / 4000) * .18;
  camera.lookAt(cur.l); camera.fov = cur.f; camera.updateProjectionMatrix();
  try { renderer.render(scene, camera); } catch (err) { if (!tick.failed) { tick.failed = true; showError(host, err); } }
}
let last = performance.now(); requestAnimationFrame(tick);
setAccent(DEF.accent);
return {
  attach(stage, config, onSave) {
    cfg = config; save = onSave;
    if (host !== stage) {
      ro && ro.disconnect(); stage.appendChild(renderer.domElement); host = stage;
      ro = new ResizeObserver(resize); ro.observe(stage);
    }
    resize();
    const scene2 = stage.closest('.gs-scene') || stage;
    const r = scene2.closest('.command-arena') || scene2.closest('.ground-space') || scene2;
    if (r !== root) {
      if (root) { root.removeEventListener('input', onInput); root.removeEventListener('change', onInput); root.removeEventListener('click', onClick); }
      root = r; root.addEventListener('input', onInput); root.addEventListener('change', onInput); root.addEventListener('click', onClick);
    }
    setFloor(config.equippedFloor || config.activeField || 'dirt');
    applySettings();
  }
};
}

function showError(stage, error) {
  console.error('GymSimu 3D arena error:', error);
  const d = document.createElement('div');
  d.style.cssText = 'position:absolute;inset:0;z-index:5;display:grid;place-items:center;padding:24px;text-align:center;color:#fff;background:#1a2233;font:14px/1.4 system-ui,sans-serif';
  d.textContent = 'The 3D arena could not start: ' + ((error && error.message) || error) + '. Open the browser console (F12) for details.';
  stage.appendChild(d);
}
window.mountGymSceneG2 = async function mountGymScene(stage, config = {}, onSave = null, onPurchase = null) {
  if (!stage) return;
  try {
    const T = window.THREE; if (!T || !window.G2_FLOORS) throw new Error('Three.js or the court textures are missing');
    if (!world) world = buildArena(T);
    world.attach(stage, config && typeof config === 'object' ? config : {}, typeof onSave === 'function' ? onSave : null);
    const scene = stage.closest('.gs-scene');
    scene?.classList.add('gs-scene-three-ready', 'gs-scene-blender-ready');
    if (scene) delete scene.dataset.gymModelError;
  } catch (error) {
    console.error('GymSimu 3D gym could not start:', error);
    stage.closest('.gs-scene')?.classList.add('gs-scene-three-ready'); showError(stage, error);
  }
};
})();
