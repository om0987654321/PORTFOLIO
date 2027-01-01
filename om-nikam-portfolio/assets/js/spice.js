/* Spice melange: one persistent canvas behind all site content. */
(function(){
  var canvas = document.getElementById('spice');
  var ctx = canvas && canvas.getContext('2d');
  if(!ctx) return;
  var intro = document.getElementById('intro');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var W = 0, H = 0, dpr = 1, motes = [], hazes = [], raf = 0, last = 0;

  // Pre-rendered soft dots: cheaper than per-frame blur.
  function sprite(rgb, core){
    var s = document.createElement('canvas'); s.width = s.height = 64;
    var g = s.getContext('2d'), r = g.createRadialGradient(32,32,0,32,32,32);
    r.addColorStop(0, 'rgba('+rgb+',1)');
    r.addColorStop(core, 'rgba('+rgb+',.8)');
    r.addColorStop(Math.min(core + .28, .95), 'rgba('+rgb+',.14)');
    r.addColorStop(1, 'rgba('+rgb+',0)');
    g.fillStyle = r; g.fillRect(0,0,64,64); return s;
  }
  var SHARP = [sprite('240,200,128',.34), sprite('214,142,58',.34), sprite('255,226,170',.3)];
  var SOFT  = [sprite('225,160,80',.06), sprite('190,110,45',.06)];
  var HAZE = sprite('176,100,36',0);

  function rand(a,b){ return a + Math.random()*(b-a); }
  function gauss(){ return (Math.random()+Math.random()+Math.random()-1.5)/1.5; }

  function build(){
    var area = W*H, small = W < 700;
    var n = Math.round(Math.min(small ? 110 : 320, area/(small ? 3600 : 4400)));
    if(reduce.matches) n = Math.round(n*.55);
    // drifts of spice: most motes gather in loose clouds, the rest float alone
    var clouds = [];
    for(var c=0;c<6;c++) clouds.push([Math.random()*W, Math.random()*H, rand(.12,.3)*Math.max(W,H)]);
    motes = [];
    for(var i=0;i<n;i++){
      var cl = clouds[(Math.random()*clouds.length)|0], grouped = Math.random() < .62;
      var z = Math.pow(Math.random(), 1.8);           // 0 far, 1 near
      var big = Math.random() < .045;
      motes.push({
        x: grouped ? cl[0]+gauss()*cl[2] : Math.random()*W,
        y: grouped ? cl[1]+gauss()*cl[2]*.55 : Math.random()*H,
        z: z,
        size: big ? rand(12,30) : rand(1.4,3) + z*3.2,
        img: big ? SOFT[(Math.random()*2)|0] : SHARP[(Math.random()*3)|0],
        a: big ? rand(.12,.3) : rand(.2,.5) + z*.3,
        vx: rand(3,9)*(.35+z), vy: rand(-3.5,1)*(.35+z),
        sway: rand(3,11), phase: rand(0,6.28), rate: rand(.18,.6)
      });
    }
    hazes = [[.82,.2,.75,.085],[.08,.72,.65,.065],[.55,1.02,.9,.075]];
  }

  function wrap(v, max){ var m = max + 80; return ((v+40)%m+m)%m - 40; }

  function draw(t){
    ctx.clearRect(0,0,W,H);
    ctx.globalCompositeOperation = 'lighter';
    var m = Math.max(W,H), sc = window.scrollY || 0;
    for(var h=0;h<hazes.length;h++){
      var z = hazes[h], d = z[2]*m;
      ctx.globalAlpha = z[3]*(.85 + .15*Math.sin(t*.12 + h*2));
      ctx.drawImage(HAZE, z[0]*W - d/2 + Math.sin(t*.035 + h)*40, z[1]*H - d/2, d, d);
    }
    for(var i=0;i<motes.length;i++){
      var p = motes[i];
      var x = wrap(p.x + p.vx*t + Math.sin(t*p.rate + p.phase)*p.sway, W);
      var y = wrap(p.y + p.vy*t + Math.cos(t*p.rate*.7 + p.phase)*p.sway - sc*p.z*.12, H);
      ctx.globalAlpha = p.a*(.74 + .26*Math.sin(t*p.rate*1.7 + p.phase*3));
      ctx.drawImage(p.img, x - p.size/2, y - p.size/2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function covered(){ return intro && !intro.classList.contains('hidden') && !intro.classList.contains('fading'); }
  function frame(now){
    raf = requestAnimationFrame(frame);
    if(now - last < 30) return;      // ~30fps is plenty for slow dust
    last = now; draw(now/1000);
  }
  function sync(){
    cancelAnimationFrame(raf); raf = 0;
    if(reduce.matches){ draw(0); return; }          // still field
    if(!document.hidden && !covered()) raf = requestAnimationFrame(frame);
  }
  function resize(){
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if(w === W && Math.abs(h-H) < 120) return;      // ignore mobile toolbar jitter
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(W*dpr); canvas.height = Math.round(H*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    build(); sync();
  }
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', sync);
  if(reduce.addEventListener) reduce.addEventListener('change', function(){ build(); sync(); });
  if(intro) new MutationObserver(sync).observe(intro, {attributes:true, attributeFilter:['class']});
  resize();
})();
