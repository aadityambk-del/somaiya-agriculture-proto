import * as THREE from 'three';
import skinURL from './skin.webp';
const L = 6, N = 6;
const COMMON = `
  float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
  float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
      mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
  float fbm(vec3 p){return noise(p)*.55+noise(p*2.1+3.)*.3+noise(p*4.3+7.)*.15;}`;

// One light for every part: a warm sun, a sky dome with a soft bright patch, then a film-like finish
const LIGHT = `
  const vec3 SUN=normalize(vec3(-.52,.72,.62));
  vec3 dome(vec3 d,float r){float u=d.y*.5+.5; vec3 c=mix(vec3(.26,.15,.12),vec3(.95,.94,.93),smoothstep(.30-r*.3,.62+r*.35,u)); c=mix(c,vec3(.70,.82,1.),smoothstep(.62,1.,u)*.7);
    float k=max(dot(d,normalize(vec3(-.42,.62,.66))),0.); return c+vec3(1.,.96,.90)*2.6*smoothstep(.90-r*.32,.985-r*.06,k)*(1.-r*.62);}
  float ggx(float nh,float r){float a=r*r;a*=a;float d=nh*nh*(a-1.)+1.;return a/(3.14159*d*d);}
  vec3 lit(vec3 c,vec3 n,vec3 V,float rough,float ao,float thin,float shine){
    float ndl=dot(n,SUN), wrap=max(0.,(ndl+.18)/1.18), nv=max(dot(n,V),.02); vec3 H=normalize(SUN+V);
    vec3 sky=mix(vec3(.46,.36,.31),vec3(.86,.90,.98),n.y*.5+.5)*ao;
    vec3 o=c*(sky*.72+vec3(1.,.93,.82)*wrap*1.55*mix(.55,1.,ao));
    o+=c*c*thin*vec3(1.,.80,.72)*(max(0.,-ndl)*1.3+.28)*1.1; // light glowing through thin layers
    float F=.04+.96*pow(1.-nv,5.);
    o+=vec3(1.,.95,.88)*ggx(max(dot(n,H),0.),rough)*max(ndl,0.)*.085*shine*ao;
    o+=dome(reflect(-V,n),rough)*(F*.40+.012)*shine*mix(.25,1.,ao)*(1.-rough*.45);
    return o;}
  vec3 film(vec3 x){x*=.92;x=x*(1.+x/7.)/(1.+x*.42)*1.12;return pow(clamp(x,0.,1.),vec3(1./2.2));}`;

const petalVert = `
  attribute vec4 aInfo; // layer, azimuth, random, petal index
  uniform float uOpen[${L}], uFall[${L}], uHalf, uDry;
  varying vec3 vN, vV, vO; varying float vS, vU, vLayer, vRand, vAz, vOpen;
  ${COMMON}
  vec3 shape(float u, float s){
    int li=int(aInfo.x+.5); float o=uOpen[li], f=uFall[li];
    float gone = step(aInfo.z,.5)*uHalf; f=max(f, clamp(gone*1.6-aInfo.z*1.1,0.,1.));
    float ly=aInfo.x, k=smoothstep(.78,1.,s);
    float sc = ly<.5?1.:ly<1.5?.955:ly<2.5?.86:ly<3.5?.74:ly<4.5?.60:.44;
    // the same bulb the pictures were rendered from: flattened globe, soft shoulder, dry twisted neck
    float A=min(1.,s/.8), th0=3.14159*(.015+.985*A), n0=max(0.,(s-.70)/.30), kk=smoothstep(.62,.88,s), q=clamp(n0/.62,0.,1.); q=q*q*(3.-2.*q);
    float r=mix(pow(max(sin(th0),0.),.88), mix(.40,.075,pow(max(q,0.),.8))*(1.-.12*n0), kk), y=mix(-cos(th0)*.86, .74+n0*(ly<.5?.50:.30), kk);
    float wid=3.14159/${N}.*(1.004-o*(.05+.16*s*s))*(ly<.5?1.:1.-o*.96*smoothstep(.62,.97,s));
    float az=aInfo.y+u*wid;
    // fine ribs and a little hand-grown irregularity
    r*=1.+.014*sin(az*3.+ly)+(.0075*sin(az*9.+1.7)+.0032*sin(az*34.+sin(s*9.)*.6))*(1.-kk)+kk*n0*(.20*sin(az*7.+s*9.)+.12*sin(az*13.-s*20.))*(ly<.5?1.:.35);
    r*=1.-uDry*.05*(ly<.5?0.:1.)*(1.+.5*sin(az*11.));
    vec3 e=vec3(cos(aInfo.y),0.,sin(aInfo.y)), t=vec3(-e.z,0.,e.x);
    float a=az-aInfo.y; float x=r*cos(a), z=r*sin(a), yy=y+.84;
    float th=o*(.22+1.05*s+.25*s*s)*(.92+.2*aInfo.z)+f*1.5;
    float cx=x*cos(th)+yy*sin(th), cy=-x*sin(th)+yy*cos(th);
    vec3 p=e*cx+t*z*(1.-o*.1)+vec3(0.,cy-.84,0.);
    p*=sc; p+=e*(f*1.1+f*f*1.2); p.y-=f*f*6.5; 
    float tw=f*(aInfo.z-.5)*2.; p.xz=mat2(cos(tw),-sin(tw),sin(tw),cos(tw))*p.xz;
    return p;
  }
  void main(){
    float u=position.x, s=position.y;
    vec3 p=shape(u,s); float d=.012;
    vec3 du=shape(u+d,s)-shape(u-d,s), ds=shape(u,min(s+d,.999))-shape(u,max(s-d,.001));
    vec3 n=normalize(cross(ds,du)+vec3(1e-6));
    vS=s;vU=u;vLayer=aInfo.x;vRand=aInfo.z;vOpen=uOpen[int(aInfo.x+.5)];
    float az=aInfo.y+u*3.14159/${N}.;vAz=az/6.28318; float rr=sin(3.14159*s);
    vO=vec3(cos(az)*rr,-cos(3.14159*s),sin(az)*rr);
    vec4 mv=modelViewMatrix*vec4(p,1.); vN=normalMatrix*n; vV=-mv.xyz; gl_Position=projectionMatrix*mv;
  }`;
const petalFrag = `
  uniform sampler2D uSkin; uniform float uRot, uDry; varying vec3 vN,vV,vO; varying float vS,vU,vLayer,vRand,vAz,vOpen; ${COMMON} ${LIGHT}
  void main(){
    vec3 V=normalize(vV), n=normalize(vN); bool back=!gl_FrontFacing; if(dot(n,V)<0.)n=-n;
    vec2 uv=vec2(vAz+vLayer*.137,vS); vec3 tx=texture2D(uSkin,uv).rgb; tx=pow(tx,vec3(2.2)); float lum=dot(tx,vec3(.45,.35,.2));
    // fine relief from the skin picture
    vec3 px=dFdx(vV), py=dFdy(vV); float hx=dFdx(lum), hy=dFdy(lum); vec3 R1=cross(py,n), R2=cross(n,px); float dt=dot(px,R1); vec3 gr=sign(dt)*(hx*R1+hy*R2); n=normalize(abs(dt)*n-gr*(vLayer<.5?.055:.03));
    float fb=fbm(vO*3.2+vLayer*5.), rough=.34, ao=1., thin=.35, shine=1.; vec3 c;
    if(vLayer<.5){ // dry outer skin
      c=tx*1.22; rough=.36+fb*.14+smoothstep(.72,.86,vS)*.3; thin=.5;
      if(back){c=mix(c*1.5,vec3(.50,.23,.15),.60);rough=.5;shine=.6;}
      float tear=noise(vec3(vAz*44.,vS*8.,3.))*.5+noise(vec3(vAz*160.,vS*20.,9.))*.2; if(vS>.985-tear*.08)discard;
    } else { if(vS>mix(1.1,.80+.03*sin(vU*2.+vRand*9.),smoothstep(.05,.5,vOpen)))discard; // juicy inner layers: glossy purple outside, near-white inside
      float k=(vLayer-1.)/4., vein=smoothstep(.02,.20,lum);
      vec3 deep=mix(vec3(.30,.018,.110),vec3(.62,.24,.42),pow(k,.85)), pale=mix(vec3(.70,.20,.36),vec3(.90,.82,.80),k);
      c=mix(pale,deep,smoothstep(.02,.50,vS+fb*.14)*(1.-smoothstep(.86,1.,vS)*.3));
      if(vLayer>4.5)c=mix(vec3(.92,.90,.82),vec3(.55,.72,.25),smoothstep(.35,.95,vS));
      c*=mix(.72,1.18,vein); c=mix(c,pale,smoothstep(.16,.32,lum)*.16);
      if(back)c=mix(c,mix(vec3(.58,.36,.42),vec3(.74,.62,.62),smoothstep(.0,.55,vS))*mix(.86,1.05,vein),.86);
      c=mix(c,vec3(.42,.05,.20),smoothstep(.92,1.,abs(vU))*(1.-k)*.45*vOpen);
      rough=back?.30:.24; thin=.42; ao=mix(1.,smoothstep(-.05,.42,vS),vOpen*(back?.85:.5));
    }
    if(vLayer>.5&&uRot>0.){ // soft brown decay with a dusting of dark mould
      float b=fbm(vO*2.0+vec3(0.,1.7,vLayer*1.3)), th=mix(.90,.585+vLayer*.03,uRot), m=smoothstep(th,th+.12,b)*(back?.6:1.), core=smoothstep(th+.10,th+.20,b+.05*noise(vO*22.));
      c=mix(c,vec3(.19,.055,.028),m*.86); c=mix(c,vec3(.055,.026,.020),core*(.55+.35*noise(vO*46.))); rough=mix(rough,.55,m); shine*=1.-core*.7; thin*=1.-m;
    }
    c*=1.-uDry*.05; gl_FragColor=vec4(film(lit(c,n,V,rough,ao,thin,shine)),1.);
  }`;
const bladeVert = `
  attribute vec4 aB; // azimuth, length, lean, kind (0 sprout, 1 root)
  uniform float uGrow,uRoots; varying vec3 vN,vV; varying float vS,vK;
  vec3 sh(float a,float s){float g=aB.w>.5?1.:uGrow; float ln=aB.y*g*(aB.w>.5?1.+uRoots*8.5:1.); float r=(aB.w>.5?.0085:.066)*(1.-pow(s,1.7))*(aB.w>.5?1.:min(1.,g*1.6));
    vec3 e=vec3(cos(aB.x),0.,sin(aB.x)); float o=aB.z*s*s*g; float dir=aB.w>.5?-1.:1.;
    vec3 c=e*((aB.w>.5?.05:.035)+o)+vec3(0.,(aB.w>.5?-.83:-.35)+dir*s*ln,0.);
    if(aB.w>.5)c.xz+=(.03+uRoots*.10*s)*vec2(sin(s*(9.+uRoots*6.)+aB.x*5.),cos(s*(7.+uRoots*5.)+aB.x*3.))+e.xz*uRoots*s*.34;
    return c+vec3(cos(a),0.,sin(a))*r;}
  void main(){float a=position.x*6.28318,s=position.y;vec3 p=sh(a,s);
    vec3 n=normalize(cross(sh(a,min(s+.02,1.))-sh(a,max(s-.02,0.)),sh(a+.1,min(s,.96))-sh(a-.1,min(s,.96)))+1e-6);
    vS=s;vK=aB.w;vec4 mv=modelViewMatrix*vec4(p,1.);vN=normalMatrix*n;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`;
const bladeFrag = `varying vec3 vN,vV;varying float vS,vK; ${LIGHT} void main(){vec3 n=normalize(vN),V=normalize(vV);if(dot(n,V)<0.)n=-n;
    vec3 c=vK>.5?mix(vec3(.62,.47,.30),vec3(.80,.70,.54),vS):mix(vec3(.70,.80,.42),vec3(.085,.26,.045),smoothstep(.08,.7,vS));
    gl_FragColor=vec4(film(lit(c,n,V,vK>.5?.7:.34,vK>.5?mix(.5,1.,smoothstep(0.,.12,vS)):smoothstep(-.1,.4,vS),.6,vK>.5?.35:.8)),1.);}`;
const flakeVert = `
  attribute vec4 aF; attribute vec3 aP; uniform float uT,uFlake,uAspect; varying float vS,vU,vR;varying vec3 vN;
  mat3 rot(vec3 a){float x=a.x,y=a.y,z=a.z;return mat3(cos(z),sin(z),0.,-sin(z),cos(z),0.,0.,0.,1.)*mat3(1.,0.,0.,0.,cos(x),sin(x),0.,-sin(x),cos(x))*mat3(cos(y),0.,-sin(y),0.,1.,0.,sin(y),0.,cos(y));}
  void main(){float u=position.x,s=position.y;vU=u;vS=s;vR=aF.x;
    vec3 p=vec3(u*sin(3.14159*pow(s,.8))*.42,s-.5,.34*(u*u*.5+(s-.5)*(s-.5)*1.4)); mat3 R=rot(vec3(uT*.22*aF.y+aF.x*6.,uT*.17+aF.x*9.,aF.z*3.+sin(uT*.3+aF.x*6.)*.5));
    vN=R*normalize(vec3(-u*.4,-(s-.5)*.9,1.)); p=R*p*aF.w;
    vec3 c=aP; c.x*=uAspect; c.y=mod(c.y-uT*.10*(.5+aF.y)+6.,12.)-6.; c.x+=sin(uT*.25+aF.x*9.)*.3;
    gl_Position=projectionMatrix*viewMatrix*vec4(p+c,1.);}`;
const flakeFrag = `uniform sampler2D uSkin;uniform float uFlake;varying float vS,vU,vR;varying vec3 vN; ${LIGHT} void main(){vec3 n=normalize(vN);if(n.z<0.)n=-n;
    vec3 c=pow(texture2D(uSkin,vec2(vR+vU*.06,.25+vS*.32)).rgb,vec3(2.2));c=mix(c*1.7,vec3(.62,.30,.20),.38);
    gl_FragColor=vec4(film(lit(c,n,vec3(0.,0.,1.),.42,1.,1.,.8)),.90*uFlake);}`;
// a soft shadow the bulb throws on the soil behind it
const shadeFrag = `uniform float uShade,uGround;varying vec2 vP;void main(){if(gl_FragCoord.y>uGround)discard;float d=length((vP-vec2(.10,-.10))*vec2(1.,1.06));gl_FragColor=vec4(.10,.045,.02,uShade*.62*smoothstep(1.45,.72,d));}`;

const ramp = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

export function createOnion(canvas) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // colours in the shaders are already display values
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(24, 1, .1, 60); cam.position.set(0, 0, 14);
  const grid = (a, b, x0) => { const g = new THREE.InstancedBufferGeometry(), p = [], ix = [];
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) p.push(x0 + (1 - x0) * i / a, .001 + .998 * j / b, 0);
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i; ix.push(q, q + a + 1, q + 1, q + 1, q + a + 1, q + a + 2); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); return g; };
  const inst = (g, name, arr, size) => { g.setAttribute(name, new THREE.InstancedBufferAttribute(new Float32Array(arr), size)); g.instanceCount = arr.length / size; };
  const rnd = i => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };

  const U = { uOpen: { value: new Array(L).fill(0) }, uFall: { value: new Array(L).fill(0) }, uHalf: { value: 0 }, uRot: { value: 0 }, uDry: { value: 0 }, uSkin: { value: null } };
  const skin = U.uSkin.value = new THREE.Texture(), im = new Image(); im.onload = () => { skin.image = im; skin.needsUpdate = true; }; im.src = skinURL; skin.wrapS = THREE.RepeatWrapping; skin.minFilter = THREE.LinearMipmapLinearFilter; skin.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const pg = grid(small ? 14 : 22, small ? 44 : 64, -1), info = [];
  // in every layer exactly half the petals carry a value under .5, so "half falls" is literal
  for (let l = 0; l < L; l++) for (let k = 0; k < N; k++) info.push(l, (k + (l % 2) * .5) / N * Math.PI * 2, ((k + (l >> 1)) % 2 ? .5 : 0) + rnd(l * 9 + k) * .46 + .02, k);
  inst(pg, 'aInfo', info, 4);
  const petals = new THREE.Mesh(pg, new THREE.ShaderMaterial({ vertexShader: petalVert, fragmentShader: petalFrag, uniforms: U, side: THREE.DoubleSide }));
  const G = { uGrow: { value: 0 }, uRoots: { value: 0 } }, bg = grid(7, 40, 0), bl = [];
  [[.3, 1.75, .28], [2.3, 1.45, .5], [4.3, 1.55, .42], [5.4, 1.1, .62], [1.4, 1.2, .7]].forEach(b => bl.push(...b, 0));
  for (let i = 0; i < 46; i++) bl.push(rnd(i) * 6.28, .08 + rnd(i + 40) * .16, .08 + rnd(i + 80) * .16, 1);
  inst(bg, 'aB', bl, 4);
  const blades = new THREE.Mesh(bg, new THREE.ShaderMaterial({ vertexShader: bladeVert, fragmentShader: bladeFrag, uniforms: G, side: THREE.DoubleSide }));
  const F = { uSkin: U.uSkin, uT: { value: 0 }, uFlake: { value: 1 }, uAspect: { value: 1 } }, fg = grid(8, 12, -1), fa = [], fp = [];
  for (let i = 0; i < (small ? 7 : 18); i++) { fa.push(rnd(i), rnd(i + 20), rnd(i + 50), .22 + rnd(i + 70) * .34); fp.push((rnd(i + 5) - .5) * 7.4, (rnd(i + 9) - .5) * 12, i % 5 === 0 ? 4 : -2.5 - rnd(i) * 3); }
  inst(fg, 'aF', fa, 4); inst(fg, 'aP', fp, 3);
  const flakes = new THREE.Mesh(fg, new THREE.ShaderMaterial({ vertexShader: flakeVert, fragmentShader: flakeFrag, uniforms: F, side: THREE.DoubleSide, transparent: true, depthWrite: false }));
  const group = new THREE.Group(); group.add(petals, blades); const Sh = { uShade: { value: 0 }, uGround: { value: 0 } }, shade = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.ShaderMaterial({ uniforms: Sh, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: shadeFrag })); shade.renderOrder = -1; scene.add(shade, group, flakes);
  scene.traverse(o => { o.frustumCulled = false; });

  let W = 1, H = 1, spin = 0, kick = 0, angle = .4;
  // sharpness steps down by itself when frames keep arriving late, and never draws more pixels than a laptop screen needs
  let ratio = Math.min(devicePixelRatio, small ? 1.75 : 2), slow = 0, seen = 0; const cap = () => renderer.setPixelRatio(Math.min(ratio, Math.max(1, Math.sqrt(5.4e6 / (innerWidth * innerHeight)))));
  const pace = dt => { if (!dt || dt >= .05) return; seen++; if (dt > .0215) slow++; if (seen === 45) { if (slow > 18 && ratio > 1) { ratio = Math.max(1, ratio * .75); resize(); } seen = slow = 0; } };
  const resize = () => { cap(); W = canvas.clientWidth; H = canvas.clientHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); F.uAspect.value = Math.min(1.2, W / H / 1.5 + .12); };
  resize();
  const viewH = 2 * Math.tan(12 * Math.PI / 180) * 14;
  return {
    resize, kick: () => { kick = 9; },
    // q: 0 whole .. 1 half gone. pose: centre x,y and half-width, all in px
    render(q, pose, t, dt, tilt, flake, roots = 0, soil = 0, ground = 0) {
      pace(dt);
      G.uRoots.value = roots;
      const o = U.uOpen.value, f = U.uFall.value;
      o[0] = ramp(q, .06, .24) * .95; f[0] = ramp(q, .15, .32); U.uDry.value = ramp(q, .10, .30);
      U.uRot.value = ramp(q, .32, .46);
      o[1] = ramp(q, .42, .60) * .92; o[2] = ramp(q, .50, .68) * .70; o[3] = ramp(q, .54, .72) * .52; o[4] = ramp(q, .57, .74) * .34; o[5] = ramp(q, .60, .76) * .16;
      G.uGrow.value = ramp(q, .56, .76); U.uHalf.value = ramp(q, .80, .95);
      F.uT.value = t; F.uFlake.value = flake; flakes.visible = flake > .01;
      kick *= Math.exp(-dt * 2.4); angle += dt * (.10 + kick);
      const px = viewH / H; group.position.set((pose.x - W / 2) * px, (H / 2 - pose.y) * px, 0);
      const sc = pose.r * px * (1 - U.uDry.value * .06); group.scale.setScalar(sc); shade.position.copy(group.position); shade.position.z = -1.5; shade.scale.setScalar(sc * 1.1); Sh.uShade.value = Math.min(1, soil); shade.visible = soil > .01; Sh.uGround.value = (H - ground) * renderer.getPixelRatio();
      group.rotation.set(.10 + ramp(q, .42, .74) * .42 + tilt.y * .10, angle + tilt.x * .35, tilt.x * -.05 + .04);
      renderer.render(scene, cam);
    }
  };
}
