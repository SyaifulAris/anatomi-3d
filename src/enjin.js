// Enjin 3D: satu mesh bagi setiap fail, keadaan setiap bahagian disimpan dalam tekstur.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { MeshoptDecoder } from 'meshoptimizer/decoder';

const W = 512;
const VERT = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
in vec4 aP; in vec4 aB;
uniform sampler2D tS, tPal; uniform int uBase; uniform vec3 uLo; uniform float uSpan, uTime;
uniform vec4 uP[4]; uniform vec3 uU[4], uA[4];
uniform float uHeart, uBreath, uGut, uFlow, uNerve; uniform vec2 uBeat; uniform float uAir; uniform vec3 uHeartC, uHead;
out vec3 vN, vW, vC; out float vA, vHi, vGlow; flat out int vId;
vec3 rot(vec3 v, vec3 k, float a){ float c=cos(a),s=sin(a); return v*c+cross(k,v)*s+k*dot(k,v)*(1.-c); }
vec4 S(int i,int r){ return texelFetch(tS, ivec2(i%${W}, (i/${W})*4+r), 0); }
void main(){
  int id=uBase+int(aP.w*65535.+.5); vId=id;
  vec4 s0=S(id,0), s1=S(id,1), s2=S(id,2), s3=S(id,3);
  vec3 p=uLo+aP.xyz*uSpan; vec3 n=vec3(aB.x>127.?aB.x-256.:aB.x, aB.y>127.?aB.y-256.:aB.y, aB.z>127.?aB.z-256.:aB.z)/127.; n=normalize(n+1e-5);
  float g=0.; int t=int(s1.z+.5);
  if(t==1){ p=s2.xyz+(p-s2.xyz)*(1.-s2.w*uBeat.y*uHeart); }
  else if(t==2){ p=s2.xyz+(p-s2.xyz)*(1.-s2.w*uBeat.x*uHeart); }
  else if(t==3){ vec3 d=p-s2.xyz; p=s2.xyz+d*(1.+uBreath*uAir*vec3(.035,.075,.05)); }
  else if(t==4){ p.y-=s2.w*uAir*uBreath; }
  else if(t==5){ float r=length((p.xz-s2.xz)/vec2(.13,.09)); p.y-=.018*uAir*uBreath*(1.-smoothstep(.35,1.05,r)); }
  else if(t==6){ float w=sin(p.y*70.+p.x*40.+uTime*2.6); p+=n*w*s2.w*uGut; g=max(0.,w)*.35*uGut; }
  else if(t==7){ float d=distance(p,uHeartC); float w=pow(max(0.,sin(d*38.*1.-uTime*5.)),6.); g=w*uFlow; p+=n*w*.0009*uFlow; }
  else if(t==8){ float d=distance(p,uHeartC); float w=pow(max(0.,sin(d*38.+uTime*3.2)),6.); g=w*.8*uFlow; }
  else if(t==9){ vec3 d=p-s2.xyz; float w=smoothstep(0.,.16,d.z); p.x+=d.x*.03*uAir*uBreath*w; p.z+=.010*uAir*uBreath*w; p.y+=.006*uAir*uBreath*w; }
  else if(t==10){ float d=distance(p,uHead); float w=pow(max(0.,sin(d*26.-uTime*7.)),14.); g=w*1.3*uNerve; }
  int L=int(s3.x+.5)-1;
  if(L>=0 && L<4 && uP[L].w!=0.){
    vec3 q=p-uP[L].xyz; float w=s3.y; if(w<-.5){ float z=dot(q,uA[L]); w=smoothstep(-.045,.05,z); }
    float a=uP[L].w*w; p=uP[L].xyz+rot(q,uU[L],a); n=rot(n,uU[L],a);
  }
  p+=s0.xyz; vA=s0.w; vHi=s1.x; vGlow=g+s1.w; vN=n; vW=p;
  vec3 c=texelFetch(tPal, ivec2(int(aB.w+.5),0),0).rgb; vC=c;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`;
const FRAG = /* glsl */`
precision highp float; precision highp int;
in vec3 vN,vW,vC; in float vA,vHi,vGlow; flat in int vId; out vec4 o;
uniform vec4 uClip; uniform float uGhost, uPick; uniform vec3 uAcc, uRim;
void main(){
  if(dot(vW,uClip.xyz)>uClip.w) discard;
  if(uPick>.5){ int i=vId+1; o=vec4(float(i&255),float((i>>8)&255),float((i>>16)&255),255.)/255.; return; }
  vec3 V=normalize(cameraPosition-vW), n=normalize(vN); vec3 c=vC;
  if(!gl_FrontFacing){ if(uClip.w<50.){ c=c*.62+vec3(.06,.02,.02); o=vec4(mix(c,uAcc,vHi*.45), uGhost>.5?vA:1.); return; } n=-n; }
  if(dot(n,V)<0.) n=normalize(n-V*dot(n,V)*1.05);
  vec3 R=normalize(cross(V,vec3(0.,1.,.001))), U=cross(R,V);
  vec3 K=normalize(V*.75-R*-.45+U*.65);
  float d=max(0.,dot(n,K)), h=.5+.5*n.y, f=1.-max(0.,dot(n,V));
  vec3 lin=c*c; vec3 col=lin*(d*1.02+mix(vec3(.16,.20,.22),vec3(.44,.43,.41),h));
  col*=mix(1.,.62,smoothstep(.45,1.,f)); 
  col+=pow(max(0.,dot(n,normalize(K+V))),42.)*.16; col+=uRim*pow(f,4.)*.22;
  col=mix(col,uAcc*uAcc*(d*.8+.45),vHi*.42); col+=uAcc*pow(f,2.)*vHi*.5; col+=vGlow*(lin*1.3+.12);
  col=sqrt(col/(1.+max(0.,max(col.r,max(col.g,col.b))-.85)*.6));
  o=vec4(col, uGhost>.5? clamp(vA*(.55+f*1.1),0.,1.) : 1.);
}`;

export class Enjin {
  constructor(canvas, onProgress) {
    this.canvas = canvas; this.files = {}; this.dirtyVis = new Set(); this.need = true; this.anim = { heart: 0, breath: 0, gut: 0, flow: 0, nerve: 0 }; this.bpm = 72; this.auto = false; this.onProgress = onProgress; this.onSettle = null; this.beatPhase = 0; this.time = 0;
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); this.r.setClearColor(0, 0); this.r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(28, 1, .02, 30); this.cam.position.set(0, .95, 4.4);
    this.ctl = new OrbitControls(this.cam, canvas); Object.assign(this.ctl, { enableDamping: true, dampingFactor: .12, rotateSpeed: .9, zoomSpeed: 1.1, minDistance: .06, maxDistance: 9, zoomToCursor: true }); this.ctl.target.set(0, .87, 0);
    this.ctl.addEventListener('change', () => { this.need = true; this.lastMove = performance.now(); this.settled = false; });
    this.ctl.addEventListener('start', () => { this.tw = null; });
    this.inset = { l: 0, r: 0, t: 0, b: 0 }; this.pickRT = new THREE.WebGLRenderTarget(1, 1); this.last = performance.now();
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => location.reload());
    this.loop = this.loop.bind(this); requestAnimationFrame(this.loop);
  }
  init(atlas) {
    this.atlas = atlas; const n = atlas.parts.length; this.H = Math.ceil(n / W) * 4; this.S = new Float32Array(W * this.H * 4); this.N = n;
    this.tS = new THREE.DataTexture(this.S, W, this.H, THREE.RGBAFormat, THREE.FloatType); this.tS.needsUpdate = true;
    const pal = new Uint8Array(256 * 4); atlas.pal.forEach((h, i) => { const c = parseInt(h, 16); pal.set([c >> 16, c >> 8 & 255, c & 255, 255], i * 4); }); this.tPal = new THREE.DataTexture(pal, 256, 1); this.tPal.needsUpdate = true;
    const J = ['ull', 'ulr', 'lll', 'llr'], R = atlas.rig, v3 = a => new THREE.Vector3(...a);
    this.uP = J.map(j => new THREE.Vector4(...R[j].p, 0));
    this.U = { tS: { value: this.tS }, tPal: { value: this.tPal }, uLo: { value: v3(atlas.lo) }, uSpan: { value: atlas.span }, uTime: { value: 0 }, uP: { value: this.uP }, uU: { value: J.map(j => v3(R[j].u)) }, uA: { value: J.map(j => v3(R[j].a)) }, uHeart: { value: 0 }, uBreath: { value: 0 }, uGut: { value: 0 }, uFlow: { value: 0 }, uNerve: { value: 0 }, uBeat: { value: new THREE.Vector2() }, uAir: { value: 0 }, uHeartC: { value: v3([.01, 1.25, .03]) }, uHead: { value: v3([0, 1.6, 0]) }, uClip: { value: new THREE.Vector4(0, 0, 0, 99) }, uAcc: { value: new THREE.Color(.2, .86, .8) }, uRim: { value: new THREE.Color(.55, .8, .8) } };
    this.alpha = new Float32Array(n).fill(0); this.vec = (i, r) => ((i / W | 0) * 4 + r) * W * 4 + (i % W) * 4;
  }
  mat(base, o = {}) { return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...this.U, uBase: { value: base }, uGhost: { value: o.ghost ? 1 : 0 }, uPick: { value: o.pick ? 1 : 0 } }, transparent: !!o.ghost, colorWrite: o.colorWrite ?? true, depthWrite: true, depthFunc: THREE.LessEqualDepth, blending: o.pick ? THREE.NoBlending : THREE.NormalBlending }); }
  async load(name, url) {
    if (this.files[name]) return this.files[name].ready; const F = this.files[name] = {}; 
    return F.ready = (async () => {
      const m = this.atlas.files[name]; await MeshoptDecoder.ready; const res = await fetch(url); if (!res.ok) throw Error(name + ' ' + res.status); const buf = new Uint8Array(await res.arrayBuffer());
      const P = new Uint8Array(m.nv * 8), B = new Uint8Array(m.nv * 4), I = new Uint8Array(m.ni * 4);
      MeshoptDecoder.decodeGltfBuffer(P, m.nv, 8, buf.subarray(0, m.a), 'ATTRIBUTES'); MeshoptDecoder.decodeGltfBuffer(B, m.nv, 4, buf.subarray(m.a, m.a + m.b), 'ATTRIBUTES'); MeshoptDecoder.decodeGltfBuffer(I, m.ni, 4, buf.subarray(m.a + m.b), 'TRIANGLES');
      F.idx = new Uint32Array(I.buffer); F.parts = this.atlas.parts.map((p, i) => i).filter(i => this.atlas.parts[i].f === name); F.base = F.parts[0];
      // id tekstur mesti berturutan dalam satu fail
      const aP = new THREE.BufferAttribute(new Uint16Array(P.buffer), 4, true), aB = new THREE.BufferAttribute(B, 4, false);
      const mk = (mat, order) => { const g = new THREE.BufferGeometry(); g.setAttribute('aP', aP); g.setAttribute('aB', aB); g.setIndex(new THREE.BufferAttribute(new Uint32Array(m.ni), 1)); g.setDrawRange(0, 0); const o = new THREE.Mesh(g, mat); o.frustumCulled = false; o.renderOrder = order; this.scene.add(o); return o; };
      F.solid = mk(this.mat(F.base), 0); F.ghost = mk(this.mat(F.base, { ghost: 1, colorWrite: false }), 10); F.ghost2 = new THREE.Mesh(F.ghost.geometry, this.mat(F.base, { ghost: 1 })); F.ghost2.frustumCulled = false; F.ghost2.renderOrder = 11; this.scene.add(F.ghost2); F.pick = this.mat(F.base, { pick: 1 });
      F.ok = true; this.dirtyVis.add(name); this.need = true; this.onProgress?.(name);
    })().catch(e => { delete this.files[name]; throw e; });
  }
  setAlpha(i, a) { const o = this.alpha[i]; if (Math.abs(o - a) < .002) return; this.alpha[i] = a; this.S[this.vec(i, 0) + 3] = a; this.stateDirty = true; const c = x => x >= .985 ? 2 : x > .012 ? 1 : 0; if (c(o) !== c(a)) this.dirtyVis.add(this.atlas.parts[i].f); }
  setOff(i, x, y, z) { const k = this.vec(i, 0); this.S[k] = x; this.S[k + 1] = y; this.S[k + 2] = z; this.stateDirty = true; }
  off(i) { const k = this.vec(i, 0); return [this.S[k], this.S[k + 1], this.S[k + 2]]; }
  setHi(i, h) { this.S[this.vec(i, 1)] = h; this.stateDirty = true; }
  setGlow(i, h) { this.S[this.vec(i, 1) + 3] = h; this.stateDirty = true; }
  setAnim(i, t, piv, amp) { this.S[this.vec(i, 1) + 2] = t; const k = this.vec(i, 2); this.S.set([...piv, amp], k); }
  setLimb(i, l, w) { const k = this.vec(i, 3); this.S[k] = l + 1; this.S[k + 1] = w; }
  rebuild() {
    for (const f of this.dirtyVis) {
      const F = this.files[f]; if (!F?.ok) continue; const A = F.solid.geometry.index, B = F.ghost.geometry.index; let a = 0, b = 0;
      for (const i of F.parts) { const x = this.alpha[i]; if (x <= .012) continue; const [s, n] = this.atlas.parts[i].i, src = F.idx.subarray(s, s + n); if (x >= .985) { A.array.set(src, a); a += n; } else { B.array.set(src, b); b += n; } }
      for (const [at, n, me] of [[A, a, [F.solid]], [B, b, [F.ghost, F.ghost2]]]) { if (n) { at.clearUpdateRanges(); at.addUpdateRange(0, n); at.needsUpdate = true; } me[0].geometry.setDrawRange(0, n); me.forEach(o => o.visible = n > 0); }
      F.na = a; F.nb = b; this.dirtyVis.delete(f);
    }
  }
  resize() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight; if (!w || !h) return; this.r.setSize(w, h, false); this.cam.aspect = w / h; this.applyInset(); }
  applyInset() { const w = this.canvas.clientWidth, h = this.canvas.clientHeight, I = this.inset; this.vo = [(I.r - I.l) / 2, (I.b - I.t) / 2]; this.cam.setViewOffset(w, h, this.vo[0], this.vo[1], w, h); this.cam.updateProjectionMatrix(); this.need = true; this.settled = false; }
  setInset(o) { const n = { ...this.inset, ...o }; if (JSON.stringify(n) === JSON.stringify(this.inset)) return; this.inset = n; this.applyInset(); }
  /** bawa kamera ke sfera (c,r); dir = arah kamera pilihan */
  fly(c, r, dir, ms = 700, hw = r) {
    const h = this.canvas.clientHeight, w = this.canvas.clientWidth, uh = Math.max(120, h - this.inset.t - this.inset.b), uw = Math.max(120, w - this.inset.l - this.inset.r); const t = Math.tan(this.cam.fov * Math.PI / 360); const d = Math.max(.09, Math.max(r * h / uh, hw * h / uw) / t * 1.08 + Math.min(r, hw) * .5);
    const V = dir ? new THREE.Vector3(...dir).normalize() : this.cam.position.clone().sub(this.ctl.target).normalize(); const T = new THREE.Vector3(...c); this.tw = { t0: performance.now(), ms: matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : ms, p0: this.cam.position.clone(), q0: this.ctl.target.clone(), p1: T.clone().addScaledVector(V, d), q1: T }; this.need = true;
  }
  worldPos(i) { const p = this.atlas.parts[i], o = this.off(i); return p.c.map((x, k) => x + o[k]); }
  renderPick(rt, solidOnly) {
    this.flush(); const vis = []; for (const F of Object.values(this.files)) if (F.ok) { vis.push([F, F.solid.visible, F.ghost.visible]); F.sm = F.solid.material; F.gm = F.ghost.material; F.solid.material = F.pick; F.ghost.material = F.pick; F.ghost2.visible = false; if (solidOnly) F.ghost.visible = false; else F.solid.visible = false; }
    this.r.setRenderTarget(rt); this.r.setClearColor(0, 0); this.r.clear(); this.r.render(this.scene, this.cam); this.r.setRenderTarget(null);
    for (const [F, s, g] of vis) { F.solid.material = F.sm; F.ghost.material = F.gm; F.solid.visible = s; F.ghost.visible = F.ghost2.visible = g; }
  }
  pick(x, y, rad = 7) {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, n = rad * 2 + 1; this.pickRT.setSize(n, n); const px = new Uint8Array(n * n * 4); this.cam.setViewOffset(w, h, this.vo[0] + x - rad, this.vo[1] + y - rad, n, n); let best = -1;
    for (const so of [true, false]) { this.renderPick(this.pickRT, so); this.r.readRenderTargetPixels(this.pickRT, 0, 0, n, n, px); let bd = 1e9; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = (j * n + i) * 4, id = px[k] + px[k + 1] * 256 + px[k + 2] * 65536; if (!id) continue; const d = (i - rad) ** 2 + (n - 1 - j - rad) ** 2; if (d < bd) { bd = d; best = id - 1; } } if (best >= 0) break; }
    this.cam.setViewOffset(w, h, this.vo[0], this.vo[1], w, h); this.need = true; return best;
  }
  /** bahagian yang benar-benar kelihatan: id -> {n, x, y} pada piksel sebenar */
  visibleMap() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight, s = Math.min(1, 260 / Math.max(w, h)), W2 = Math.round(w * s), H2 = Math.round(h * s); const rt = this.mapRT ??= new THREE.WebGLRenderTarget(4, 4); rt.setSize(W2, H2); this.renderPick(rt, true); const px = new Uint8Array(W2 * H2 * 4); this.r.readRenderTargetPixels(rt, 0, 0, W2, H2, px); const M = new Map();
    for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { const k = (j * W2 + i) * 4, id = px[k] + px[k + 1] * 256 + px[k + 2] * 65536; if (!id) continue; let e = M.get(id - 1); if (!e) M.set(id - 1, e = { n: 0, sx: 0, sy: 0, pts: [] }); e.n++; e.sx += i; e.sy += j; e.pts.push(i, j); }
    for (const e of M.values()) { const cx = e.sx / e.n, cy = e.sy / e.n; let b = 1e9; for (let q = 0; q < e.pts.length; q += 2) { const d = (e.pts[q] - cx) ** 2 + (e.pts[q + 1] - cy) ** 2; if (d < b) { b = d; e.x = (e.pts[q] + .5) / s; e.y = h - (e.pts[q + 1] + .5) / s; } } e.pts = null; } this.need = true; return M;
  }
  flush() { if (this.dirtyVis.size) this.rebuild(); if (this.stateDirty) { this.tS.needsUpdate = true; this.stateDirty = false; this.need = true; } }
  render() { this.flush(); this.r.render(this.scene, this.cam); }
  loop(now) {
    requestAnimationFrame(this.loop); const dt = Math.min(.05, (now - this.last) / 1000); this.last = now; if (!this.U || this.lost || document.hidden) return;
    if (this.tw) { const T = this.tw, k = Math.min(1, (now - T.t0) / T.ms), e = 1 - (1 - k) ** 3; this.cam.position.lerpVectors(T.p0, T.p1, e); this.ctl.target.lerpVectors(T.q0, T.q1, e); this.lastMove = now; this.settled = false; this.need = true; if (k >= 1) this.tw = null; }
    this.ctl.autoRotate = this.auto; this.ctl.autoRotateSpeed = 2.2; this.ctl.update(dt); this.tick?.(dt);
    const U = this.U; let live = this.auto;
    for (const [k, u] of [['heart', 'uHeart'], ['breath', 'uBreath'], ['gut', 'uGut'], ['flow', 'uFlow'], ['nerve', 'uNerve']]) { const v = U[u].value, t = this.anim[k]; if (v !== t) U[u].value = Math.abs(v - t) < .02 ? t : v + (t - v) * Math.min(1, dt * 6); if (U[u].value > 0) live = true; }
    if (live) { this.time += dt; U.uTime.value = this.time; this.beatPhase = (this.beatPhase + dt * this.bpm / 60) % 1; const b = this.beatPhase, g = (c, w) => Math.exp(-((((b - c + 1.5) % 1 - .5) / w) ** 2)); U.uBeat.value.set(g(.1, .07), g(.34, .11)); U.uAir.value = .5 - .5 * Math.cos(this.time * 2 * Math.PI / 4.2); this.need = true; }
    this.flush(); if (this.need) { this.need = false; this.r.render(this.scene, this.cam); this.onFrame?.(); }
    if (!this.settled && now - (this.lastMove || 0) > 160) { this.settled = true; this.onSettle?.(); }
  }
}
