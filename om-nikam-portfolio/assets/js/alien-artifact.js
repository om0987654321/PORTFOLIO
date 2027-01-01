/* Ancient alien artifact. Classic script + dynamic import so it also works from disk. */
(function(){
var hero=document.getElementById('hero'),canvas=document.getElementById('core');
if(!hero||!canvas)return;
function fail(e){hero.classList.remove('core-on');hero.classList.add('core-off');console.warn('Artifact unavailable:',e&&e.message);}
import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js').then(start).catch(fail);

function start(T){
var small=matchMedia('(max-width:900px)').matches,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
var R=new T.WebGLRenderer({canvas:canvas,alpha:true,antialias:!small});
R.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.75));
R.toneMapping=T.ACESFilmicToneMapping;
var scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,100);cam.position.z=14;

/* reflections: a dark room with warm light panels */
var env=new T.Scene();env.background=new T.Color(0x0c0603);
[[0xffa04a,5,6,2,4],[0xff6a10,3,-7,-3,1],[0xffe2bd,2,0,8,-2],[0x6a3a20,2,0,-7,3]].forEach(function(a){
  var m=new T.Mesh(new T.PlaneGeometry(6,3),new T.MeshBasicMaterial({color:new T.Color(a[0]).multiplyScalar(a[1]),side:2}));
  m.position.set(a[2],a[3],a[4]);m.lookAt(0,0,0);env.add(m);});
scene.environment=new T.PMREMGenerator(R).fromScene(env,.04).texture;
scene.add(new T.AmbientLight(0x4a2a18,1));
function dir(c,i,x,y,z){var l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l);return l;}
var key=dir(0xffd6a8,2.2,4,6,7);dir(0xff6a14,4,-6,-1,-3);

/* scratched, weathered metal */
var cv=document.createElement('canvas');cv.width=cv.height=256;var g=cv.getContext('2d');
g.fillStyle='#999';g.fillRect(0,0,256,256);
for(var i=0;i<900;i++){var x=Math.random()*256,y=Math.random()*256,v=60+Math.random()*190|0;
  g.strokeStyle='rgb('+v+','+v+','+v+')';g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.random()*30-15,y+Math.random()*8-4);g.stroke();}
var scratch=new T.CanvasTexture(cv);

/* living deformation, shared by metal and seams */
var U={t:{value:0},open:{value:0}};
function morph(m){
  m.onBeforeCompile=function(s){s.uniforms.t=U.t;s.uniforms.open=U.open;
    s.vertexShader='uniform float t,open;\n'+s.vertexShader.replace('#include <begin_vertex>',
    'vec3 transformed=position;\n'+
    'float a=sin(position.x*1.7+t*.7)*sin(position.y*1.3-t*.53);\n'+
    'float b=sin(position.z*2.1+t*.91+position.x);\n'+
    'transformed*=1.+open*(.12+.2*a)+.05*b;\n'+
    'float w=(.12+.3*open)*sin(t*.41)*transformed.y;\n'+
    'transformed.xz=mat2(cos(w),-sin(w),sin(w),cos(w))*transformed.xz;');};
  return m;}
function metal(c,r){return morph(new T.MeshStandardMaterial({color:c,metalness:.92,roughness:r,roughnessMap:scratch,bumpMap:scratch,bumpScale:.8,flatShading:true}));}
var bronze=metal(0x6b4325,.55),titan=metal(0x1d1917,.5),
    lava=morph(new T.MeshBasicMaterial({color:new T.Color(3,1.1,.18)}));

/* a bevelled, irregular bar */
function bar(l,w,d,mat){
  var geo=new T.BoxGeometry(l,w,d,14,3,3),p=geo.attributes.position;
  for(var i=0;i<p.count;i++){var x=p.getX(i),e=1-.45*Math.pow(Math.abs(x)*2/l,6);
    var j=1+.13*Math.sin(x*9.1+w*40)+.07*Math.sin(x*23);
    p.setY(i,p.getY(i)*e*j);p.setZ(i,p.getZ(i)*e);}
  geo.computeVertexNormals();return new T.Mesh(geo,mat);}
/* bake placement into vertices so the warp acts on the whole machine */
function place(m,parent,pos,rot){
  m.geometry.applyMatrix4(new T.Matrix4().compose(pos,new T.Quaternion().setFromEuler(rot),new T.Vector3(1,1,1)));parent.add(m);}

var rig=new T.Group(),body=new T.Group();scene.add(rig);rig.add(body);
/* three nested, broken cube frames */
var shells=[[1.65,.3,bronze],[1.18,.2,titan],[.78,.11,bronze]].map(function(c,k){
  var s=c[0],grp=new T.Group(),n=0;
  for(var axis=0;axis<3;axis++)[-1,1].forEach(function(u){[-1,1].forEach(function(v){
    n++;var pos=new T.Vector3(),rot=new T.Euler();
    pos.setComponent((axis+1)%3,u*s);pos.setComponent((axis+2)%3,v*s);
    if(axis===1)rot.z=Math.PI/2;if(axis===2)rot.y=Math.PI/2;
    var len=s*2*((n+k)%4===0?.62:1.04);
    place(bar(len,c[1],c[1]*1.25,c[2]),grp,pos,rot);
    if((n+k)%2===0)place(bar(len*.8,c[1]*.16,c[1]*.16,lava),grp,pos.clone().multiplyScalar(.9),rot);
    if((n+k)%3===0)place(bar(len*.45,c[1]*1.5,c[1]*.35,titan),grp,pos.clone().multiplyScalar(1.13),rot);
  });});
  body.add(grp);return grp;});

/* molten core + glow */
var core=new T.Mesh(new T.BoxGeometry(.6,.6,.6),new T.MeshBasicMaterial({color:new T.Color(2.6,1.05,.2),transparent:true,opacity:.85}));
core.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(.85,.85,.85)),new T.LineBasicMaterial({color:0xffc070})));
body.add(core);
var lamp=new T.PointLight(0xff7a18,20,9);body.add(lamp);
var gc=document.createElement('canvas');gc.width=gc.height=128;g=gc.getContext('2d');
var gr=g.createRadialGradient(64,64,0,64,64,64);
gr.addColorStop(0,'rgba(255,190,100,1)');gr.addColorStop(.25,'rgba(255,115,20,.4)');gr.addColorStop(1,'rgba(255,90,0,0)');
g.fillStyle=gr;g.fillRect(0,0,128,128);
var glowTex=new T.CanvasTexture(gc);
var add={transparent:true,blending:T.AdditiveBlending,depthWrite:false};
function glow(sx,sy,o){var s=new T.Sprite(new T.SpriteMaterial(Object.assign({map:glowTex,opacity:o},add)));s.scale.set(sx,sy,1);rig.add(s);return s;}
var halo=glow(3.4,3.4,.55),beam=glow(.16,11,.8),pad=glow(3.4,.6,.8);pad.position.y=-3.4;

var lineMat=new T.MeshBasicMaterial(Object.assign({color:0xff8a22,opacity:.75},add));
function ring(r,th,parent){var m=new T.Mesh(new T.TorusGeometry(r,th,6,160),lineMat);parent.add(m);return m;}
var orbits=[[3,.014,1.75,.15],[2.75,.008,1.3,-.35],[2.45,.006,1.95,.6]].map(function(o){
  var h=new T.Group();h.rotation.set(o[2],o[3],0);rig.add(h);
  var r=ring(o[0],o[1],h),bead=glow(.22,.22,1);h.add(bead);return {r:o[0],h:h,bead:bead};});
[1.6,1.15,.7].forEach(function(r){var m=ring(r,.012,rig);m.position.y=-3.4;m.rotation.x=1.52;});
var gyro=[.95,1.05].map(function(r){return ring(r,.022,body);});

/* floating plates and debris */
var rock=new T.MeshStandardMaterial({color:0x4a2f1c,metalness:.85,roughness:.48,roughnessMap:scratch,flatShading:true});
var shards=[];
for(i=0;i<(small?8:18);i++){
  var m=new T.Mesh(new T.DodecahedronGeometry(i<8?.24:.08,0),rock);
  m.scale.set(1.5,.45,.9);m.userData={a:i*2.4,r:2.5+Math.random()*.7,y:Math.sin(i*1.9)*2.1,s:(.04+Math.random()*.08)*(i%2?1:-1)};
  rig.add(m);shards.push(m);}
var N=small?90:260,P=new Float32Array(N*3);
for(i=0;i<N;i++){var beamy=i%3===0;
  P.set([(Math.random()-.5)*(beamy?.2:6),Math.random()*7-3.4,(Math.random()-.5)*(beamy?.2:3)],i*3);}
var pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(P,3));
var dust=new T.Points(pg,new T.PointsMaterial(Object.assign({map:glowTex,color:0xffa046,size:.09},add)));rig.add(dust);

var base={x:0,y:0};
function resize(){
  var w=hero.clientWidth,h=hero.clientHeight;if(!w||!h)return;
  R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
  var H=2*Math.tan(cam.fov*Math.PI/360)*cam.position.z,u=H/h,phone=w<=900;
  var ui=hero.querySelector('.hero-ui'),room=phone?parseFloat(getComputedStyle(ui).paddingTop)-78:0;
  var size=phone?Math.min(w*.92,room):Math.min(w*.46,h*.8);
  var cx=phone?w/2:w*.3,cy=phone?78+room/2:h*.47;
  base.x=(cx-w/2)*u;base.y=(h/2-cy)*u;rig.scale.setScalar(size*u/6.2);draw();}

var mx=0,my=0,sx=0,sy=0,t=4,last=0,raf=0,seen=true;
if(!still)addEventListener('pointermove',function(e){mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;},{passive:true});
function draw(){
  U.t.value=t;
  /* slow breathing from two unrelated periods, so it never visibly loops */
  var o=U.open.value=Math.max(0,Math.min(1,.45+.4*Math.sin(t*.33)+.2*Math.sin(t*.137+1)));
  rig.position.set(base.x+sx*.12,base.y+Math.sin(t*.6)*.08-sy*.08,0);
  body.rotation.set(.55+Math.sin(t*.19)*.15+sy*.14,.75+t*.11+sx*.22,.08*Math.sin(t*.23));
  shells.forEach(function(s,k){s.scale.setScalar(1+o*[.16,.06,-.04][k]);s.rotation[['x','y','z'][k]]=Math.sin(t*(.17+k*.09))*(.12+k*.25)*(k%2?-1:1);});
  core.rotation.set(t*.4,-t*.55,0);
  var pulse=1+.14*Math.sin(t*2.1)+.07*Math.sin(t*5.3);
  lamp.intensity=(12+o*22)*pulse;halo.scale.setScalar((2.6+o*1.5)*pulse);lava.color.setRGB(3*pulse,1.1*pulse,.18);
  gyro[0].rotation.set(t*.5,t*.23,0);gyro[1].rotation.set(-t*.31,0,t*.44);
  orbits.forEach(function(b,k){b.h.rotation.y=[.15,-.35,.6][k]+sx*.1*(k+1)+Math.sin(t*.2+k)*.08;
    var a=t*(.5+k*.2)*(k%2?-1:1);b.bead.position.set(Math.cos(a)*b.r,Math.sin(a)*b.r,0);});
  shards.forEach(function(m){var d=m.userData,a=d.a+t*d.s,r=d.r+o*.35;
    m.position.set(Math.cos(a)*r,d.y+Math.sin(t*.5+d.a)*.15,Math.sin(a)*r*.6);m.rotation.set(a*2,a+d.a,t*d.s*3);});
  dust.position.y=Math.sin(t*.25)*.2;
  key.position.x=4+sx*3;
  R.render(scene,cam);}
function loop(now){
  var dt=Math.min(.05,(now-last)/1000||0);last=now;t+=dt;
  sx+=(mx-sx)*.035;sy+=(my-sy)*.035;draw();raf=requestAnimationFrame(loop);}
function run(){
  var go=seen&&!document.hidden&&!still&&!document.body.classList.contains('intro-playing');
  if(go&&!raf){last=performance.now();raf=requestAnimationFrame(loop);}
  if(!go&&raf){cancelAnimationFrame(raf);raf=0;}}
new IntersectionObserver(function(e){seen=e[0].isIntersecting;run();}).observe(hero);
document.addEventListener('visibilitychange',run);
new MutationObserver(run).observe(document.body,{attributes:true,attributeFilter:['class']});
new ResizeObserver(resize).observe(hero);
canvas.addEventListener('webglcontextlost',function(e){e.preventDefault();seen=false;run();fail({message:'context lost'});});
hero.classList.add('core-on');resize();run();
}
})();
