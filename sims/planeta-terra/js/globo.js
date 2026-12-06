/* =========================================================================
   PLANETA TERRA 3D — Cena 3D
   Convenção de coordenadas (referencial fixo na Terra):
     y = eixo de rotação (polo Norte em +y)
     ponto (lat 0°, lon 0°) em +z; lon 90° L em +x.
   Toda geometria (globo, fronteiras, placas, grade) usa a mesma função ll2v,
   então o que se vê, o que se toca e o que se calcula coincidem.
   ========================================================================= */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';
import * as A from './astro.js';

export const R = 1;                    // raio do globo na cena (= 6.371 km)
export const R_KM = 6371;

export function ll2v(lat, lon, r = 1, alvo = new THREE.Vector3()) {
  const f = lat * A.RAD, l = lon * A.RAD;
  return alvo.set(r * Math.cos(f) * Math.sin(l), r * Math.sin(f), r * Math.cos(f) * Math.cos(l));
}
export function v2ll(v) {
  const r = v.length();
  return { lat: Math.asin(v.y / r) * A.DEG, lon: Math.atan2(v.x, v.z) * A.DEG };
}

/* ---------- shaders ---------- */
const VERT_TERRA = /* glsl */`
  uniform sampler2D tRelevo; uniform float uRelevo;
  varying vec2 vUv; varying vec3 vN; varying vec3 vPosObj; varying vec3 vPosW;
  void main(){
    vUv = uv;
    float h = texture2D(tRelevo, uv).r;
    vec3 p = normalize(position) * (1.0 + h * uRelevo);
    vPosObj = position;
    vec4 w = modelMatrix * vec4(p, 1.0);
    vPosW = w.xyz;
    vN = normalize(mat3(modelMatrix) * normalize(position));
    gl_Position = projectionMatrix * viewMatrix * w;
  }`;
const FRAG_TERRA = /* glsl */`
  uniform sampler2D tDia; uniform sampler2D tNoite; uniform sampler2D tAgua; uniform sampler2D tRelevo; uniform sampler2D tIds;
  uniform vec3 uSol; uniform float uNoite; uniform float uRelevo; uniform float uBump; uniform float uCorte;
  uniform vec3 uSel; uniform float uTemSel; uniform float uSelForca; uniform float uLuzes; uniform float uAmb;
  varying vec2 vUv; varying vec3 vN; varying vec3 vPosObj; varying vec3 vPosW;
  vec3 hl(vec3 c, float k){ return c; }
  void main(){
    if (uCorte > 0.5 && vPosObj.x > 0.0 && vPosObj.z > 0.0) discard;
    vec3 N = normalize(vN);
    // relevo sombreado (bump) a partir do mapa de altitude
    float lat = (vUv.y - 0.5) * 3.14159265;
    vec2 du = vec2(1.0/2048.0, 0.0), dv = vec2(0.0, 1.0/1024.0);
    float hE = texture2D(tRelevo, vUv + du).r - texture2D(tRelevo, vUv - du).r;
    float hN = texture2D(tRelevo, vUv + dv).r - texture2D(tRelevo, vUv - dv).r;
    vec3 east = normalize(vec3(N.z, 0.0, -N.x) + 1e-6);
    vec3 north = normalize(cross(N, east));
    float k = uBump * (1.0 + uRelevo * 40.0);
    vec3 Nb = normalize(N - k * (hE / max(cos(lat), 0.15) * east + hN * north));
    vec3 V = normalize(cameraPosition - vPosW);
    vec3 dia = texture2D(tDia, vUv).rgb;
    float agua = texture2D(tAgua, vUv).r;
    float ndl = dot(Nb, uSol);
    float geo = dot(N, uSol);
    float luzDia = mix(1.0, smoothstep(-0.12, 0.10, geo), uNoite);
    vec3 cor = dia * (max(ndl, 0.0) * 1.15 * luzDia + uAmb);
    // brilho especular do Sol sobre a água
    vec3 H = normalize(uSol + V);
    float spec = pow(max(dot(N, H), 0.0), 140.0) * agua * smoothstep(0.0, 0.2, geo) * mix(0.06, 0.55, uNoite);
    cor += vec3(1.0, 0.93, 0.8) * spec;
    // luzes das cidades no lado noturno
    vec3 noite = texture2D(tNoite, vUv).rgb;
    cor += pow(noite, vec3(1.5)) * vec3(1.0, 0.85, 0.6) * 2.6 * (1.0 - smoothstep(-0.18, 0.05, geo)) * uNoite * uLuzes;
    // halo atmosférico na borda
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    cor += vec3(0.30, 0.55, 1.0) * fres * 0.55 * clamp(geo + 0.35, 0.0, 1.0) * (uNoite > 0.5 ? 1.0 : 0.6);
    // país ou placa selecionada
    if (uTemSel > 0.5) {
      vec3 id = texture2D(tIds, vUv).rgb;
      if (distance(id, uSel) < 0.0015) cor = mix(cor, vec3(1.0, 0.80, 0.35), uSelForca) + vec3(0.04, 0.03, 0.0);
    }
    gl_FragColor = vec4(cor, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const VERT_SIMPLES = /* glsl */`
  varying vec3 vN; varying vec3 vPosW; varying vec2 vUv; varying vec3 vPosObj;
  void main(){ vUv = uv; vPosObj = position; vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position,1.0); vPosW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
const FRAG_NUVENS = /* glsl */`
  uniform sampler2D tNuvens; uniform vec3 uSol; uniform float uOpac; uniform float uNoite; uniform float uCorte;
  varying vec3 vN; varying vec3 vPosW; varying vec2 vUv; varying vec3 vPosObj;
  void main(){
    if (uCorte > 0.5 && vPosObj.x > 0.0 && vPosObj.z > 0.0) discard;
    float a = texture2D(tNuvens, vUv).r;
    float l = mix(1.0, smoothstep(-0.15, 0.25, dot(normalize(vN), uSol)), uNoite);
    gl_FragColor = vec4(vec3(1.0) * (0.06 + 0.98 * l), a * uOpac * (0.25 + 0.75 * l));
    #include <colorspace_fragment>
  }`;
const FRAG_ATMOS = /* glsl */`
  uniform vec3 uSol; uniform float uNoite;
  varying vec3 vN; varying vec3 vPosW;
  void main(){
    vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vPosW);
    float rim = pow(clamp(1.0 - abs(dot(N, V)) , 0.0, 1.0), 2.2);
    float l = mix(1.0, smoothstep(-0.35, 0.4, dot(N, uSol)), uNoite);
    float f = smoothstep(0.0, 0.6, dot(N, V) * -1.0 + 0.62);
    gl_FragColor = vec4(vec3(0.32, 0.6, 1.0) * l, rim * l * 0.9);
    #include <colorspace_fragment>
  }`;
const FRAG_CAMADA = /* glsl */`
  uniform vec3 uC0; uniform vec3 uC1; uniform float uR0; uniform float uR1; uniform float uDest;
  varying vec3 vPosObj;
  void main(){
    float r = length(vPosObj);
    float t = clamp((r - uR0) / max(uR1 - uR0, 1e-4), 0.0, 1.0);
    vec3 c = mix(uC0, uC1, t);
    c *= 0.96 + 0.04 * sin(r * 220.0);
    c = mix(c, vec3(1.0, 0.85, 0.4), uDest * 0.35);
    gl_FragColor = vec4(c, 1.0);
    #include <colorspace_fragment>
  }`;

/* geometria do globo com UV equirretangular exata */
function geoGlobo(nLon = 256, nLat = 128) {
  const pos = [], uv = [], idx = [];
  const v = new THREE.Vector3();
  for (let i = 0; i <= nLat; i++) {
    const lat = 90 - 180 * i / nLat;
    for (let j = 0; j <= nLon; j++) {
      const lon = -180 + 360 * j / nLon;
      ll2v(lat, lon, 1, v); pos.push(v.x, v.y, v.z); uv.push(j / nLon, 1 - i / nLat);
    }
  }
  for (let i = 0; i < nLat; i++) for (let j = 0; j < nLon; j++) {
    const a = i * (nLon + 1) + j, b = a + nLon + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/* linhas espessas (px) a partir de pares de pontos lat/lon */
function linhas(pares, cor, largura, cores) {
  const g = new LineSegmentsGeometry();
  g.setPositions(pares);
  if (cores) g.setColors(cores);
  const m = new LineMaterial({ color: cores ? 0xffffff : cor, linewidth: largura, vertexColors: !!cores, transparent: true, opacity: 1, depthWrite: false });
  m.toneMapped = false;
  const l = new LineSegments2(g, m);
  l.renderOrder = 3;
  return l;
}
function paresDePolilinha(lista, r, saida, passoMax = 2) {
  // lista: [lon*10, lat*10, ...]; subdivide trechos longos para acompanhar a curvatura
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const L of lista) {
    for (let k = 0; k + 3 < L.length; k += 2) {
      const lo1 = L[k] / 10, la1 = L[k + 1] / 10, lo2 = L[k + 2] / 10, la2 = L[k + 3] / 10;
      if (Math.abs(lo2 - lo1) > 180) continue; // não cruzar o antimeridiano por dentro
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(lo2 - lo1), Math.abs(la2 - la1)) / passoMax));
      for (let s = 0; s < n; s++) {
        ll2v(la1 + (la2 - la1) * s / n, lo1 + (lo2 - lo1) * s / n, r, a);
        ll2v(la1 + (la2 - la1) * (s + 1) / n, lo1 + (lo2 - lo1) * (s + 1) / n, r, b);
        saida.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }
  return saida;
}
function paralelo(lat, r, passo = 1) { const L = []; for (let lon = -180; lon <= 180; lon += passo) L.push(lon * 10, lat * 10); return L; }
function meridiano(lon, r, passo = 1) { const L = []; for (let lat = -90; lat <= 90; lat += passo) L.push(lon * 10, lat * 10); return L; }

/* ---------- classes de limite de placas (PB2002) ---------- */
export const CLASSES = [
  { cod: 'OSR', grupo: 'div', nome: 'Dorsal oceânica (afastamento)' },
  { cod: 'CRB', grupo: 'div', nome: 'Rifte continental (afastamento)' },
  { cod: 'SUB', grupo: 'conv', nome: 'Zona de subducção (aproximação)' },
  { cod: 'OCB', grupo: 'conv', nome: 'Limite convergente oceânico (aproximação)' },
  { cod: 'CCB', grupo: 'conv', nome: 'Limite convergente continental (colisão)' },
  { cod: 'OTF', grupo: 'trans', nome: 'Falha transformante oceânica (deslizamento lateral)' },
  { cod: 'CTF', grupo: 'trans', nome: 'Falha transformante continental (deslizamento lateral)' },
];
export const COR_GRUPO = { div: new THREE.Color('#34d3c5'), conv: new THREE.Color('#ff5a4f'), trans: new THREE.Color('#ffd23f') };

/* ---------- camadas internas (modelo PREM; raios em km) ---------- */
export const CAMADAS = [
  { id: 'nucleo-interno', r0: 0, r1: 1221, c0: '#fff3c4', c1: '#ffd166' },
  { id: 'nucleo-externo', r0: 1221, r1: 3480, c0: '#ffb347', c1: '#f07a1a' },
  { id: 'manto-inferior', r0: 3480, r1: 5711, c0: '#d9481c', c1: '#a8321b' },
  { id: 'manto-superior', r0: 5711, r1: 6336, c0: '#b8421f', c1: '#8a3a22' },
  { id: 'crosta', r0: 6336, r1: 6371, c0: '#7a5a3a', c1: '#5d4a36' },
];

export class Globo {
  constructor(el, aoCarregar) {
    this.el = el;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, alpha: false });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    el.appendChild(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.01, 400);
    this.camera.position.copy(ll2v(-12, -50, 3.6));
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true; this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 1.25; this.controls.maxDistance = 9; this.controls.enablePan = false;
    this.controls.rotateSpeed = 0.55; this.controls.zoomSpeed = 0.8;
    this.terra = new THREE.Group(); this.scene.add(this.terra);
    this.solDir = new THREE.Vector3(1, 0, 0);
    this.data = new Date();
    this.tempoReal = true;
    this.velocidade = 0;        // horas simuladas por segundo
    this.iluminacao = 'real';   // 'real' | 'uniforme'
    this._labels = [];
    this._resize = () => this.redimensionar();
    new ResizeObserver(this._resize).observe(el);
    this._carregar(aoCarregar);
  }

  _carregar(aoCarregar) {
    const mgr = new THREE.LoadingManager();
    const tl = new THREE.TextureLoader(mgr);
    const tx = (f, srgb) => { const t = tl.load('img/' + f); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    this.tex = {
      dia: tx('terra-dia.jpg', true), noite: tx('terra-noite.jpg', true), agua: tx('agua.png'),
      relevo: tx('relevo.png'), nuvens: tx('nuvens.jpg'), ceu: tx('ceu.jpg', true),
    };
    this.tex.relevo.wrapS = THREE.RepeatWrapping;
    // grade de altitudes ETOPO (20′): R*256 + G − 11000 = metros
    this._etopo = new Image(); this._etopo.src = 'dados/etopo20.png';
    mgr.itemStart('etopo'); this._etopo.onload = () => mgr.itemEnd('etopo'); this._etopo.onerror = () => mgr.itemEnd('etopo');
    mgr.onProgress = (u, a, b) => aoCarregar && aoCarregar.progresso && aoCarregar.progresso(a / b);
    mgr.onLoad = () => { this._montar(); aoCarregar && aoCarregar.pronto && aoCarregar.pronto(); };
  }

  /* altitude média da célula ETOPO de 20′ (≈ 37 km) que contém o ponto, em metros */
  altitude(lat, lon) {
    if (!this._etopoPx) {
      const W = 1080, H = 540, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this._etopo, 0, 0);
      this._etopoPx = { d: g.getImageData(0, 0, W, H).data, W, H };
    }
    const { d, W, H } = this._etopoPx;
    const x = Math.min(W - 1, Math.max(0, Math.floor((lon + 180) * 3))), y = Math.min(H - 1, Math.max(0, Math.floor((90 - lat) * 3)));
    const i = (y * W + x) * 4;
    return d[i] * 256 + d[i + 1] - 11000;
  }
  ehAgua(lat, lon) {
    if (!this._aguaPx) {
      const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(this.tex.agua.image, 0, 0, W, H);
      this._aguaPx = { d: g.getImageData(0, 0, W, H).data, W, H };
    }
    const { d, W, H } = this._aguaPx;
    const x = Math.min(W - 1, Math.max(0, Math.floor((lon + 180) / 360 * W))), y = Math.min(H - 1, Math.max(0, Math.floor((90 - lat) / 180 * H)));
    return d[(y * W + x) * 4] > 127;
  }

  _montar() {
    // céu
    const ceu = new THREE.Mesh(new THREE.SphereGeometry(200, 48, 24), new THREE.MeshBasicMaterial({ map: this.tex.ceu, side: THREE.BackSide, color: 0x8a8f9c }));
    this.scene.add(ceu); this.ceu = ceu;
    // rasters de identificação (países e placas) — usados para o realce no shader
    this.idsPaises = this._rasterIds(window.PAISES.map(p => p.p.map(poly => poly)), true);
    this.idsPlacas = this._rasterIds(window.PLACAS_POL.map(p => p.p), false);
    // Terra
    this.uni = {
      tDia: { value: this.tex.dia }, tNoite: { value: this.tex.noite }, tAgua: { value: this.tex.agua }, tRelevo: { value: this.tex.relevo },
      tIds: { value: this.idsPaises.tex }, uSol: { value: this.solDir }, uNoite: { value: 1 }, uRelevo: { value: 0 }, uBump: { value: 0.9 },
      uCorte: { value: 0 }, uSel: { value: new THREE.Vector3() }, uTemSel: { value: 0 }, uSelForca: { value: 0.22 }, uLuzes: { value: 1 }, uAmb: { value: 0.035 },
    };
    this.matTerra = new THREE.ShaderMaterial({ uniforms: this.uni, vertexShader: VERT_TERRA, fragmentShader: FRAG_TERRA, side: THREE.DoubleSide });
    this.malha = new THREE.Mesh(geoGlobo(), this.matTerra);
    this.terra.add(this.malha);
    // nuvens
    this.uniN = { tNuvens: { value: this.tex.nuvens }, uSol: { value: this.solDir }, uOpac: { value: 0.85 }, uNoite: { value: 1 }, uCorte: { value: 0 } };
    this.nuvens = new THREE.Mesh(geoGlobo(128, 64), new THREE.ShaderMaterial({ uniforms: this.uniN, vertexShader: VERT_SIMPLES, fragmentShader: FRAG_NUVENS, transparent: true, depthWrite: false }));
    this.nuvens.scale.setScalar(1.009); this.nuvens.renderOrder = 4; this.terra.add(this.nuvens);
    // atmosfera
    this.uniA = { uSol: { value: this.solDir }, uNoite: { value: 1 } };
    this.atmos = new THREE.Mesh(new THREE.SphereGeometry(1.035, 96, 48), new THREE.ShaderMaterial({ uniforms: this.uniA, vertexShader: VERT_SIMPLES, fragmentShader: FRAG_ATMOS, transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.scene.add(this.atmos);
    // camadas de linhas
    this.camadas = {};
    this._linhasFronteiras();
    this._linhasGrade();
    this._linhasPlacas();
    this._linhasFusos();
    this._marcadores();
    this._interior();
    this._orbita();
    this.redimensionar();
    this.renderer.setAnimationLoop(() => this._quadro());
  }

  _rasterIds(listaPolys, paises) {
    const W = 4096, H = 2048;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d');
    g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
    listaPolys.forEach((polys, i) => {
      const id = i + 1; g.fillStyle = `rgb(${id & 255},${(id >> 8) & 255},40)`;
      g.beginPath();
      for (const off of [-3600, 0, 3600]) for (const poly of polys) for (const ring of poly) {
        for (let k = 0; k < ring.length; k += 2) {
          const x = ((ring[k] + off) / 10 + 180) / 360 * W, y = (90 - ring[k + 1] / 10) / 180 * H;
          if (k === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.closePath();
      }
      g.fill('evenodd');
    });
    const tex = new THREE.CanvasTexture(c);
    tex.minFilter = THREE.NearestFilter; tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false;
    return { tex, canvas: c };
  }

  _linhasFronteiras() {
    const r = 1.0015;
    const f = paresDePolilinha(window.FRONTEIRAS, r, [], 1);
    const c = paresDePolilinha(window.COSTAS, r, [], 1);
    const grp = new THREE.Group();
    grp.add(linhas(f, 0xfff4d6, 1.1));
    const costa = linhas(c, 0xcfe8ff, 0.8); costa.material.opacity = 0.55; grp.add(costa);
    this.terra.add(grp); this.camadas.fronteiras = grp;
  }

  _linhasGrade() {
    const r = 1.0012, grp = new THREE.Group();
    const grade = [];
    for (let lat = -75; lat <= 75; lat += 15) if (lat !== 0) paresDePolilinha([paralelo(lat, r)], r, grade);
    for (let lon = -180; lon < 180; lon += 15) paresDePolilinha([meridiano(lon, r)], r, grade);
    const gl = linhas(grade, 0xbcd7ff, 0.7); gl.material.opacity = 0.35; grp.add(gl);
    this.camadas.grade = grp;
    // linhas especiais: Equador, trópicos e círculos polares (obliquidade atual)
    const eps = A.sol(new Date()).eps;
    this.paralelosEsp = [
      { nome: 'Equador', lat: 0, cor: 0xffd166 },
      { nome: 'Trópico de Câncer', lat: eps, cor: 0xff9f6b },
      { nome: 'Trópico de Capricórnio', lat: -eps, cor: 0xff9f6b },
      { nome: 'Círculo Polar Ártico', lat: 90 - eps, cor: 0x9ad7ff },
      { nome: 'Círculo Polar Antártico', lat: -(90 - eps), cor: 0x9ad7ff },
    ];
    const esp = new THREE.Group();
    for (const p of this.paralelosEsp) {
      const l = linhas(paresDePolilinha([paralelo(p.lat, r, 0.5)], r, []), p.cor, p.lat === 0 ? 2 : 1.6);
      esp.add(l);
    }
    const gm = linhas(paresDePolilinha([meridiano(0, r, 0.5)], r, []), 0xffd166, 1.6); esp.add(gm);
    this.camadas.paralelos = esp;
    this.terra.add(grp, esp);
  }

  _linhasPlacas() {
    const S = window.PLACAS_SEG, r = 1.0025;
    const pos = [], cor = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    this.segs = [];
    for (let i = 0; i < S.length; i += 7) {
      const lo1 = S[i] / 10, la1 = S[i + 1] / 10, lo2 = S[i + 2] / 10, la2 = S[i + 3] / 10, cl = S[i + 4], vel = S[i + 5] / 10, par = window.PLACAS_PARES[S[i + 6]];
      if (Math.abs(lo2 - lo1) > 180) continue;
      ll2v(la1, lo1, r, a); ll2v(la2, lo2, r, b);
      pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
      const c = COR_GRUPO[CLASSES[cl].grupo]; cor.push(c.r, c.g, c.b, c.r, c.g, c.b);
      this.segs.push({ la: (la1 + la2) / 2, lo: (lo1 + lo2) / 2, cl, vel, par, lo1, la1, lo2, la2 });
    }
    const grp = new THREE.Group(); grp.add(linhas(pos, 0xffffff, 2.6, cor));
    this.camadas.placas = grp; this.terra.add(grp);
  }

  _linhasFusos() {
    const r = 1.002, grp = new THREE.Group(), p = [];
    for (let k = -12; k <= 12; k++) { const lon = k * 15 + 7.5; if (lon >= 180) continue; paresDePolilinha([meridiano(lon, r, 1)], r, p); }
    const l = linhas(p, 0xd9b8ff, 1.2); l.material.opacity = 0.8; grp.add(l);
    this.camadas.fusos = grp; this.terra.add(grp);
  }

  _marcadores() {
    // ponto subsolar
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._texSol(), depthTest: true, transparent: true }));
    s.scale.setScalar(0.12); this.marcaSol = s; this.terra.add(s);
    // alfinete do local escolhido
    const pin = new THREE.Group();
    const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.06, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    haste.position.y = 0.03; pin.add(haste);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 8), new THREE.MeshBasicMaterial({ color: 0xff4d6d }));
    cab.position.y = 0.062; pin.add(cab);
    pin.visible = false; this.pino = pin; this.terra.add(pin);
  }
  _texSol() {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.25, 'rgba(255,220,120,.95)'); gr.addColorStop(0.5, 'rgba(255,170,60,.35)'); gr.addColorStop(1, 'rgba(255,150,40,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }

  colocarPino(lat, lon) {
    if (lat == null) { this.pino.visible = false; return; }
    const v = ll2v(lat, lon, 1);
    this.pino.position.copy(v);
    this.pino.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().normalize());
    this.pino.position.multiplyScalar(1 + this.uni.uRelevo.value * 0.5);
    this.pino.visible = true;
  }

  /* ---------- interior em corte ---------- */
  _interior() {
    const grp = new THREE.Group();
    this.aneis = [];
    for (const c of CAMADAS) {
      const mat = new THREE.ShaderMaterial({
        uniforms: { uC0: { value: new THREE.Color(c.c0) }, uC1: { value: new THREE.Color(c.c1) }, uR0: { value: c.r0 / R_KM }, uR1: { value: c.r1 / R_KM }, uDest: { value: 0 } },
        vertexShader: VERT_SIMPLES, fragmentShader: FRAG_CAMADA, side: THREE.DoubleSide,
      });
      const r0 = Math.max(c.r0 / R_KM, 0.0005), r1 = c.r1 / R_KM;
      const a = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160, 1, -Math.PI / 2, Math.PI), mat);
      a.rotation.y = -Math.PI / 2;  // plano x = 0, lado z > 0
      const b = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 160, 1, -Math.PI / 2, Math.PI), mat); // plano z = 0, lado x > 0
      a.userData.camada = b.userData.camada = c.id;
      grp.add(a, b); this.aneis.push({ c, a, b, mat });
    }
    this.interior = grp;
    this._arcos([1221, 3480, 5711, 6336]);
    grp.visible = false; this.terra.add(grp);
  }
  _arcos(raios) {
    if (this._arcosLn) { this.interior.remove(this._arcosLn); this._arcosLn.geometry.dispose(); }
    const arcos = [];
    for (const rk of raios) {
      const rr = rk / R_KM;
      for (let k = 0; k < 90; k++) {
        const t0 = -Math.PI / 2 + Math.PI * k / 90, t1 = -Math.PI / 2 + Math.PI * (k + 1) / 90;
        arcos.push(0, rr * Math.sin(t0), rr * Math.cos(t0), 0, rr * Math.sin(t1), rr * Math.cos(t1));
        arcos.push(rr * Math.cos(t0), rr * Math.sin(t0), 0, rr * Math.cos(t1), rr * Math.sin(t1), 0);
      }
    }
    const ln = linhas(arcos, 0x1b0d06, 1.2); ln.material.opacity = 0.6;
    if (this._res) ln.material.resolution.copy(this._res);
    this.interior.add(ln); this._arcosLn = ln;
  }
  exagerarCrosta(fator) {
    // fator 1 = escala real; acima disso, a crosta e o manto superior são desenhados mais espessos (fora de escala)
    const crosta = 35 * fator, ms = 660 - 35;
    const rCrosta = R_KM - crosta, rMS = Math.max(rCrosta - ms, 3600);
    const lim = [[0, 1221], [1221, 3480], [3480, rMS], [rMS, rCrosta], [rCrosta, R_KM]];
    this.aneis.forEach((x, i) => {
      const [r0, r1] = lim[i];
      for (const m of [x.a, x.b]) { m.geometry.dispose(); m.geometry = new THREE.RingGeometry(Math.max(r0 / R_KM, 0.0005), r1 / R_KM, 160, 1, -Math.PI / 2, Math.PI); }
      x.mat.uniforms.uR0.value = r0 / R_KM; x.mat.uniforms.uR1.value = r1 / R_KM;
    });
    this.limitesInterior = lim;
    this._arcos([lim[0][1], lim[1][1], lim[2][1], lim[3][1]]);
  }
  destacarCamada(id) { for (const x of this.aneis) x.mat.uniforms.uDest.value = x.c.id === id ? 1 : 0; }

  /* ---------- órbita (Sol no centro, fora de escala) ---------- */
  _orbita() {
    const grp = new THREE.Group(); grp.visible = false;
    const A_ORB = 6, e = 0.0167;
    // Sol
    const sol = new THREE.Mesh(new THREE.SphereGeometry(0.55, 48, 24), new THREE.MeshBasicMaterial({ color: 0xffd36b }));
    grp.add(sol);
    const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: this._texSol(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    brilho.scale.setScalar(3.2); grp.add(brilho);
    // órbita elíptica real (e = 0,0167): o Sol ocupa um dos focos
    const pts = [];
    for (let k = 0; k <= 360; k++) {
      const nu = k * A.RAD, r = A_ORB * (1 - e * e) / (1 + e * Math.cos(nu));
      // periélio na longitude heliocêntrica ≈ 103° (eclíptica)
      const L = nu + 102.9 * A.RAD;
      pts.push(new THREE.Vector3(r * Math.cos(L), 0, -r * Math.sin(L)));
    }
    const orb = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0x8fb6ff, transparent: true, opacity: 0.6 }));
    grp.add(orb);
    // Terra pequena com o mesmo shader (iluminada pelo Sol real)
    this.uniO = Object.assign({}, this.uni, { uSol: { value: new THREE.Vector3() }, uRelevo: { value: 0 }, uCorte: { value: 0 }, uTemSel: { value: 0 }, uNoite: { value: 1 }, uAmb: { value: 0.05 } });
    const terraO = new THREE.Mesh(geoGlobo(96, 48), new THREE.ShaderMaterial({ uniforms: this.uniO, vertexShader: VERT_TERRA, fragmentShader: FRAG_TERRA }));
    terraO.scale.setScalar(0.55);
    const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 3.0, 8), new THREE.MeshBasicMaterial({ color: 0xffe9b0 }));
    terraO.add(eixo);
    grp.add(terraO); this.terraO = terraO; this.A_ORB = A_ORB; this.E_ORB = e;
    // marcos (fantasmas) — preenchidos por app
    this.marcosOrb = new THREE.Group(); grp.add(this.marcosOrb);
    this.scene.add(grp); this.orbita = grp;
  }
  marcoOrbita(p) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.07, 24, 12), new THREE.MeshBasicMaterial({ color: 0x8fb6ff, transparent: true, opacity: 0.55 }));
    m.position.copy(p); this.marcosOrb.add(m);
  }
  vistaOrbita(perto) {
    this.seguirTerra = perto;
    this.atualizarOrbita();
    if (perto) {
      const p = this.terraO.position.clone(), radial = p.clone().normalize();
      const lado = new THREE.Vector3(0, 1, 0).cross(radial).normalize();
      this.controls.minDistance = 1.2; this.controls.maxDistance = 12;
      this.controls.target.copy(p);
      this._voo = null;
      this.camera.position.copy(p).addScaledVector(lado, 4.4).addScaledVector(radial, 1.2).add(new THREE.Vector3(0, 1.1, 0));
    } else {
      this.controls.minDistance = 4; this.controls.maxDistance = 30;
      this.controls.target.set(0, 0, 0);
      this.voarPara(new THREE.Vector3(9, 8.5, 13));
    }
  }
  posOrbita(lambdaSol, distUA) {
    const L = (lambdaSol + 180) * A.RAD, r = this.A_ORB * distUA;
    return new THREE.Vector3(r * Math.cos(L), 0, -r * Math.sin(L));
  }
  atualizarOrbita() {
    const s = A.sol(this.data);
    const p = this.posOrbita(s.lambda, s.dist);
    this.terraO.position.copy(p);
    // orientação: polo apontado para a longitude eclíptica 90° (inclinação ε) e ponto subsolar voltado ao Sol
    const eps = s.eps * A.RAD;
    const eixo = new THREE.Vector3(0, Math.cos(eps), -Math.sin(eps));
    const dirSol = p.clone().negate().normalize();
    const nb = new THREE.Vector3(0, 1, 0), sb = ll2v(s.dec, s.lonSub, 1);
    const e2 = sb.clone().sub(nb.clone().multiplyScalar(sb.dot(nb))).normalize(), e3 = new THREE.Vector3().crossVectors(nb, e2);
    const f2 = dirSol.clone().sub(eixo.clone().multiplyScalar(dirSol.dot(eixo))).normalize(), f3 = new THREE.Vector3().crossVectors(eixo, f2);
    const E = new THREE.Matrix4().makeBasis(nb, e2, e3), F = new THREE.Matrix4().makeBasis(eixo, f2, f3);
    const M = F.multiply(E.transpose());
    this.terraO.quaternion.setFromRotationMatrix(M);
    this.terraO.updateMatrixWorld();
    // direção do Sol em coordenadas de mundo para o shader
    this.uniO.uSol.value.copy(dirSol);
    return s;
  }

  /* ---------- modos ---------- */
  modo(m) {
    this._modo = m;
    const eOrb = m === 'orbita';
    this.terra.visible = !eOrb; this.atmos.visible = !eOrb && m !== 'interior';
    this.orbita.visible = eOrb;
    this.interior.visible = m === 'interior';
    this.uni.uCorte.value = this.uniN.uCorte.value = m === 'interior' ? 1 : 0;
    this.controls.minDistance = eOrb ? 4 : 1.25; this.controls.maxDistance = eOrb ? 30 : 9;
    this.controls.target.set(0, 0, 0); this.seguirTerra = false;
  }
  voarPara(pos, dur = 1100) {
    const ini = this.camera.position.clone(), t0 = performance.now();
    const r0 = ini.length(), r1 = pos.length();
    const a = ini.clone().normalize(), b = pos.clone().normalize();
    this._voo = (t) => {
      let k = Math.min(1, (t - t0) / dur); k = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const d = new THREE.Vector3().copy(a).lerp(b, k); if (d.lengthSq() < 1e-6) d.copy(b);
      this.camera.position.copy(d.normalize().multiplyScalar(r0 + (r1 - r0) * k));
      if (k >= 1) this._voo = null;
    };
  }
  olharPara(lat, lon, dist) { this.voarPara(ll2v(lat, lon, dist || Math.max(2.2, Math.min(this.camera.position.length(), 3.6)))); }

  selecionar(tipo, indice) {
    if (indice == null || indice < 0) { this.uni.uTemSel.value = 0; return; }
    this.uni.tIds.value = tipo === 'placa' ? this.idsPlacas.tex : this.idsPaises.tex;
    this.uni.uSelForca.value = tipo === 'placa' ? 0.13 : 0.22;
    const id = indice + 1;
    this.uni.uSel.value.set((id & 255) / 255, ((id >> 8) & 255) / 255, 40 / 255);
    this.uni.uTemSel.value = 1;
  }

  /* toque → lat/lon (interseção raio–esfera de raio 1) */
  tocar(x, y) {
    const r = this.renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    const rc = new THREE.Raycaster(); rc.setFromCamera(v, this.camera);
    if (this._modo === 'interior') {
      const hits = rc.intersectObjects(this.interior.children.filter(o => o.userData.camada), false);
      if (hits.length) return { camada: hits[0].object.userData.camada, ponto: hits[0].point };
    }
    if (this._modo === 'orbita') return null;
    const o = rc.ray.origin, d = rc.ray.direction;
    const b = o.dot(d), c = o.lengthSq() - 1, disc = b * b - c;
    if (disc < 0) return null;
    const t = -b - Math.sqrt(disc);
    const p = o.clone().addScaledVector(d, t);
    if (this._modo === 'interior' && p.x > 0 && p.z > 0) return null;
    return v2ll(p);
  }

  /* rótulos HTML presos a pontos do globo */
  rotulos(lista) { this._labels = lista; }
  _posTela(v) {
    const p = v.clone().project(this.camera);
    const r = this.renderer.domElement;
    return { x: (p.x + 1) / 2 * r.clientWidth, y: (1 - p.y) / 2 * r.clientHeight, z: p.z };
  }

  redimensionar() {
    const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1 ? Math.min(75, 2 * Math.atan(Math.tan(19 * Math.PI / 180) / (w / h)) * 180 / Math.PI) : 38;
    this.camera.updateProjectionMatrix();
    const res = new THREE.Vector2(w * this.renderer.getPixelRatio(), h * this.renderer.getPixelRatio()); this._res = res;
    this.scene.traverse(o => { if (o.material && o.material.isLineMaterial) o.material.resolution.copy(res); });
  }

  _quadro() {
    const agora = performance.now();
    const dt = this._t ? Math.min(0.1, (agora - this._t) / 1000) : 0; this._t = agora;
    if (this.tempoReal) this.data = new Date();
    else if (this.velocidade) this.data = new Date(this.data.getTime() + dt * this.velocidade * 3600000);
    if (this._voo) this._voo(agora);
    this.controls.update();
    const s = A.sol(this.data); this.solAtual = s;
    if (this.iluminacao === 'uniforme') {
      this.solDir.copy(this.camera.position).normalize();
      this.solDir.applyAxisAngle(new THREE.Vector3(0, 1, 0), 0.35).add(new THREE.Vector3(0, 0.35, 0)).normalize();
      this.uni.uNoite.value = this.uniN.uNoite.value = this.uniA.uNoite.value = 0;
    } else {
      ll2v(s.dec, s.lonSub, 1, this.solDir);
      this.uni.uNoite.value = this.uniN.uNoite.value = this.uniA.uNoite.value = 1;
    }
    this.marcaSol.position.copy(ll2v(s.dec, s.lonSub, 1.06));
    this.marcaSol.visible = this.iluminacao === 'real' && this._mostrarSol !== false && this._modo !== 'interior';
    if (this._modo === 'orbita') {
      const antes = this.terraO.position.clone();
      this.atualizarOrbita();
      if (this.seguirTerra) { const d = this.terraO.position.clone().sub(antes); this.camera.position.add(d); this.controls.target.copy(this.terraO.position); }
    }
    if (this.aoQuadro) this.aoQuadro(s, dt);
    this.renderer.render(this.scene, this.camera);
    this._desenharRotulos();
  }

  _desenharRotulos() {
    const cam = this.camera.position.clone().normalize();
    for (const L of this._labels) {
      if (!L.el) continue;
      const v = L.v3 || ll2v(L.lat, L.lon, L.r || 1.01);
      const visivel = (L.sempre || v.clone().normalize().dot(cam) > 0.12) && (L.ativo ? L.ativo() : true);
      if (!visivel) { L.el.style.display = 'none'; continue; }
      const p = this._posTela(L.mundo ? L.mundo() : v);
      L.el.style.display = '';
      L.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
    }
  }

  foto() { this.renderer.render(this.scene, this.camera); return this.renderer.domElement.toDataURL('image/png'); }
}

/* ---------- utilidades geográficas ---------- */
export function pontoNoPoligono(lon, lat, poly) {
  // poly: lista de anéis [lon*10, lat*10, ...]; regra par–ímpar
  let dentro = false; const x = lon * 10, y = lat * 10;
  for (const ring of poly) {
    for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
      const xi = ring[i], yi = ring[i + 1], xj = ring[j], yj = ring[j + 1];
      if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) dentro = !dentro;
    }
  }
  return dentro;
}
export function distKm(la1, lo1, la2, lo2) {
  const f1 = la1 * A.RAD, f2 = la2 * A.RAD, dl = (lo2 - lo1) * A.RAD, df = f2 - f1;
  const h = Math.sin(df / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin(dl / 2) ** 2;
  return 2 * R_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}
