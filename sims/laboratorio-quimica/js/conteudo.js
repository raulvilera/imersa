/* =========================================================================
   LABORATÓRIO DE QUÍMICA 3D — Conteúdo
   Geometrias experimentais: NIST Computational Chemistry Comparison and
   Benchmark Database (CCCBDB). Cristais: parâmetros de rede de referência.
   ========================================================================= */

export const CATEGORIAS = {
  alc: ['Metal alcalino', '#ff8a65'],
  alct: ['Metal alcalinoterroso', '#ffc15e'],
  trans: ['Metal de transição', '#f2d16b'],
  pos: ['Outros metais', '#9ed0a0'],
  semi: ['Semimetal', '#6fd3c4'],
  nmetal: ['Não metal', '#7ec8ff'],
  halo: ['Halogênio', '#b9a4ff'],
  nobre: ['Gás nobre', '#ff9ad5'],
  lant: ['Lantanídeo', '#d7b98e'],
  acti: ['Actinídeo', '#e3a3a3'],
};
export const ESTADOS = { s: ['Sólido', '#9fb4c8'], l: ['Líquido', '#3ea6ff'], g: ['Gasoso', '#ffd166'], x: ['Sem dado', '#4b5a58'] };

/* Exceções a 1 atm (os dados do PubChem trazem pontos medidos sob pressão maior) */
export const EXCECOES = {
  He: { nota: 'O hélio não solidifica a 1 atm, nem perto do zero absoluto: só vira sólido sob pressão de cerca de 25 atm.', semSolido: true },
  C: { nota: 'A 1 atm, o carbono (grafite) não derrete: sublima, passando direto de sólido a gás, por volta de 3.915 K (3.642 °C).', sublima: 3915 },
  As: { nota: 'A 1 atm, o arsênio sublima a 887 K (615 °C). Ele só derrete sob pressão mais alta.', sublima: 887 },
};

export const PROPRIEDADES = {
  nenhuma: { nome: 'Sem altura', un: '' },
  massa: { nome: 'Massa atômica', un: 'u' },
  en: { nome: 'Eletronegatividade (Pauling)', un: '' },
  raio: { nome: 'Raio atômico (van der Waals)', un: 'pm' },
  ei: { nome: '1ª energia de ionização', un: 'eV' },
  dens: { nome: 'Densidade', un: 'g/cm³' },
};

/* ---------- moléculas ---------- */
/* Formato: átomos [símbolo, x, y, z] em pm; ligações [i, j, ordem]. Gerados por montadores abaixo. */
export const MOLECULAS = [
  { id: 'h2', f: 'H₂', nome: 'Gás hidrogênio', geo: 'Linear', polar: false, tipo: 'Covalente simples (H–H)', fonte: 'exp',
    medidas: [['H–H', '74,1 pm']], m: () => diat('H', 'H', 74.14, 1) },
  { id: 'o2', f: 'O₂', nome: 'Gás oxigênio', geo: 'Linear', polar: false, tipo: 'Covalente dupla (O=O)', fonte: 'exp',
    medidas: [['O=O', '120,8 pm']], m: () => diat('O', 'O', 120.75, 2) },
  { id: 'n2', f: 'N₂', nome: 'Gás nitrogênio', geo: 'Linear', polar: false, tipo: 'Covalente tripla (N≡N)', fonte: 'exp',
    medidas: [['N≡N', '109,8 pm']], m: () => diat('N', 'N', 109.77, 3), extra: 'Cerca de 78% do ar seco é N₂. A ligação tripla é muito forte, por isso o N₂ reage pouco.' },
  { id: 'cl2', f: 'Cl₂', nome: 'Gás cloro', geo: 'Linear', polar: false, tipo: 'Covalente simples (Cl–Cl)', fonte: 'exp',
    medidas: [['Cl–Cl', '198,8 pm']], m: () => diat('Cl', 'Cl', 198.8, 1) },
  { id: 'hcl', f: 'HCl', nome: 'Cloreto de hidrogênio', geo: 'Linear', polar: true, dip: '1,11 D', tipo: 'Covalente polar', fonte: 'exp',
    medidas: [['H–Cl', '127,5 pm']], m: () => diat('H', 'Cl', 127.46, 1), extra: 'Dissolvido em água, forma o ácido clorídrico, presente no suco gástrico.' },
  { id: 'co', f: 'CO', nome: 'Monóxido de carbono', geo: 'Linear', polar: true, dip: '0,11 D', tipo: 'Covalente tripla', fonte: 'exp',
    medidas: [['C≡O', '112,8 pm']], m: () => diat('C', 'O', 112.83, 3), extra: 'Gás tóxico, sem cor e sem cheiro, formado na queima incompleta de combustíveis.' },
  { id: 'h2o', f: 'H₂O', nome: 'Água', geo: 'Angular', polar: true, dip: '1,85 D', tipo: 'Covalente polar', fonte: 'exp',
    medidas: [['O–H', '95,8 pm'], ['Ângulo H–O–H', '104,5°']], m: () => angular('O', 'H', 95.84, 104.45, 1), extra: 'Os dois pares de elétrons não ligantes do oxigênio fecham o ângulo para menos que os 109,5° do tetraedro. A forma angular torna a molécula polar.' },
  { id: 'co2', f: 'CO₂', nome: 'Dióxido de carbono', geo: 'Linear', polar: false, tipo: 'Covalente dupla (O=C=O)', fonte: 'exp',
    medidas: [['C=O', '116,0 pm'], ['Ângulo O–C–O', '180°']], m: () => angular('C', 'O', 116.0, 180, 2), extra: 'Cada ligação C=O é polar, mas, como a molécula é linear, os dois efeitos se cancelam: a molécula é apolar.' },
  { id: 'o3', f: 'O₃', nome: 'Ozônio', geo: 'Angular', polar: true, dip: '0,53 D', tipo: 'Covalente (ressonância)', fonte: 'exp',
    medidas: [['O–O', '127,8 pm'], ['Ângulo O–O–O', '116,8°']], m: () => angular('O', 'O', 127.8, 116.8, 1.5), extra: 'Na estratosfera, a camada de ozônio absorve grande parte da radiação ultravioleta do Sol.' },
  { id: 'nh3', f: 'NH₃', nome: 'Amônia', geo: 'Piramidal', polar: true, dip: '1,47 D', tipo: 'Covalente polar', fonte: 'exp',
    medidas: [['N–H', '101,2 pm'], ['Ângulo H–N–H', '106,7°']], m: () => piramide('N', 'H', 101.2, 106.7), extra: 'Matéria-prima de fertilizantes, produzida a partir de N₂ e H₂ (processo Haber–Bosch).' },
  { id: 'ch4', f: 'CH₄', nome: 'Metano', geo: 'Tetraédrica', polar: false, tipo: 'Covalente', fonte: 'exp',
    medidas: [['C–H', '108,7 pm'], ['Ângulo H–C–H', '109,5°']], m: () => tetra('C', 'H', 108.7), extra: 'Principal componente do gás natural e um gás de efeito estufa.' },
  { id: 'c2h4', f: 'C₂H₄', nome: 'Eteno (etileno)', geo: 'Plana', polar: false, tipo: 'Covalente, com ligação dupla C=C', fonte: 'exp',
    medidas: [['C=C', '133,9 pm'], ['C–H', '108,6 pm'], ['Ângulo H–C–H', '117,4°']], m: () => eteno(), extra: 'Hormônio vegetal que acelera o amadurecimento de frutas e matéria-prima do polietileno.' },
  { id: 'c2h2', f: 'C₂H₂', nome: 'Etino (acetileno)', geo: 'Linear', polar: false, tipo: 'Covalente, com ligação tripla C≡C', fonte: 'exp',
    medidas: [['C≡C', '120,3 pm'], ['C–H', '106,3 pm']], m: () => etino(), extra: 'Usado em maçaricos de solda: a chama oxiacetilênica passa de 3.000 °C.' },
  { id: 'c6h6', f: 'C₆H₆', nome: 'Benzeno', geo: 'Plana (anel hexagonal)', polar: false, tipo: 'Covalente, com elétrons deslocalizados no anel', fonte: 'exp',
    medidas: [['C–C (todas iguais)', '139,7 pm'], ['C–H', '108,4 pm'], ['Ângulos', '120°']], m: () => benzeno(), extra: 'As seis ligações C–C têm o mesmo comprimento: os elétrons das ligações duplas se espalham pelo anel.' },
  { id: 'etanol', f: 'C₂H₅OH', nome: 'Etanol', geo: 'Tetraédrica em torno de cada C', polar: true, dip: '1,69 D', tipo: 'Covalente polar', fonte: 'tipica',
    medidas: [['C–C', '≈ 151 pm'], ['C–O', '≈ 143 pm'], ['O–H', '≈ 97 pm']], m: () => etanol(), extra: 'O álcool combustível e das bebidas. O grupo –OH permite pontes de hidrogênio, por isso ele se mistura com a água.' },
  { id: 'nacl', f: 'NaCl', nome: 'Cloreto de sódio (cristal)', geo: 'Retículo cúbico de faces centradas', polar: null, tipo: 'Iônica (Na⁺ e Cl⁻)', fonte: 'cristal',
    medidas: [['Distância Na⁺–Cl⁻', '282,0 pm'], ['Aresta da célula unitária', '564,0 pm']], m: () => naclCristal(), extra: 'Não existem "moléculas" de NaCl no sal: é uma rede de íons, cada Na⁺ cercado por 6 Cl⁻ e vice-versa.' },
  { id: 'diamante', f: 'C (diamante)', nome: 'Diamante', geo: 'Rede tetraédrica', polar: null, tipo: 'Covalente em rede', fonte: 'cristal',
    medidas: [['C–C', '154,4 pm'], ['Aresta da célula unitária', '356,7 pm']], m: () => diamante(), extra: 'Cada carbono se liga a outros 4 em todas as direções: por isso é o material natural mais duro.' },
  { id: 'grafite', f: 'C (grafite)', nome: 'Grafite', geo: 'Camadas hexagonais', polar: null, tipo: 'Covalente nas camadas; forças fracas entre camadas', fonte: 'cristal',
    medidas: [['C–C na camada', '142,1 pm'], ['Distância entre camadas', '335,4 pm']], m: () => grafite(), extra: 'As camadas deslizam umas sobre as outras: é por isso que o grafite do lápis risca o papel. Mesmo elemento do diamante, arranjo diferente (alotropia).' },
];

/* ---------- montadores de geometria (pm) ---------- */
const R = Math.PI / 180;
function diat(a, b, d, o) { return { at: [[a, -d / 2, 0, 0], [b, d / 2, 0, 0]], lig: [[0, 1, o]] }; }
function angular(c, x, d, ang, o) {
  const h = ang / 2 * R;
  return { at: [[c, 0, 0, 0], [x, -d * Math.sin(h), -d * Math.cos(h), 0], [x, d * Math.sin(h), -d * Math.cos(h), 0]], lig: [[0, 1, o], [0, 2, o]] };
}
function piramide(c, x, d, ang) {
  // três ligações iguais com ângulo ang entre elas (eixo de simetria = y)
  const ca = Math.cos(ang * R);
  const cosT = Math.sqrt((1 + 2 * ca) / 3); // cos do ângulo entre a ligação e o eixo
  const t = Math.acos(cosT), at = [[c, 0, 0, 0]], lig = [];
  for (let k = 0; k < 3; k++) { const f = k * 120 * R; at.push([x, d * Math.sin(t) * Math.cos(f), -d * cosT, d * Math.sin(t) * Math.sin(f)]); lig.push([0, k + 1, 1]); }
  return { at, lig };
}
function tetra(c, x, d) {
  const s = d / Math.sqrt(3), v = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
  return { at: [[c, 0, 0, 0], ...v.map(p => [x, p[0] * s, p[1] * s, p[2] * s])], lig: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] };
}
function eteno() {
  const cc = 133.9, ch = 108.6, a = 117.4 / 2 * R;
  const at = [['C', -cc / 2, 0, 0], ['C', cc / 2, 0, 0]];
  for (const [i, sx] of [[0, -1], [1, 1]]) for (const sy of [1, -1]) at.push(['H', sx * (cc / 2 + ch * Math.cos(a)), sy * ch * Math.sin(a), 0]);
  return { at, lig: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] };
}
function etino() { const cc = 120.3, ch = 106.3; return { at: [['H', -cc / 2 - ch, 0, 0], ['C', -cc / 2, 0, 0], ['C', cc / 2, 0, 0], ['H', cc / 2 + ch, 0, 0]], lig: [[0, 1, 1], [1, 2, 3], [2, 3, 1]] }; }
function benzeno() {
  const cc = 139.7, ch = 108.4, at = [], lig = [];
  for (let k = 0; k < 6; k++) { const f = k * 60 * R; at.push(['C', cc * Math.cos(f), cc * Math.sin(f), 0]); }
  for (let k = 0; k < 6; k++) { const f = k * 60 * R; at.push(['H', (cc + ch) * Math.cos(f), (cc + ch) * Math.sin(f), 0]); }
  for (let k = 0; k < 6; k++) { lig.push([k, (k + 1) % 6, 1.5]); lig.push([k, k + 6, 1]); }
  return { at, lig };
}
/* matriz Z: [símbolo, ref. ligação, distância, ref. ângulo, ângulo, ref. diedro, diedro] */
function zmat(linhas) {
  const P = [];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };
  linhas.forEach((l, i) => {
    if (i === 0) P.push([0, 0, 0]);
    else if (i === 1) P.push([l[2], 0, 0]);
    else if (i === 2) { const a = P[l[1]], b = P[l[3]]; const d = norm(sub(b, a)); const ang = l[4] * R; const c = Math.cos(ang), s = Math.sin(ang); P.push([a[0] + l[2] * (d[0] * c - d[1] * s), a[1] + l[2] * (d[0] * s + d[1] * c), 0]); }
    else {
      const A = P[l[1]], B = P[l[3]], C = P[l[5]];
      const bc = norm(sub(A, B)), n = norm(cross(sub(B, C), bc)), m = cross(n, bc);
      const ang = l[4] * R, dih = l[6] * R;
      const d2 = [-l[2] * Math.cos(ang), l[2] * Math.sin(ang) * Math.cos(dih), l[2] * Math.sin(ang) * Math.sin(dih)];
      P.push([A[0] + d2[0] * bc[0] + d2[1] * m[0] + d2[2] * n[0], A[1] + d2[0] * bc[1] + d2[1] * m[1] + d2[2] * n[1], A[2] + d2[0] * bc[2] + d2[1] * m[2] + d2[2] * n[2]]);
    }
  });
  return P;
}
function etanol() {
  const L = [['C'], ['C', 0, 151.2], ['O', 1, 143.1, 0, 107.8], ['H', 2, 97.1, 1, 108.5, 0, 180], ['H', 0, 109.3, 1, 110.5, 2, 180], ['H', 0, 109.3, 1, 110.5, 2, 60], ['H', 0, 109.3, 1, 110.5, 2, -60], ['H', 1, 109.6, 0, 110.0, 2, 120], ['H', 1, 109.6, 0, 110.0, 2, -120]];
  const P = zmat(L);
  const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3;
  return { at: L.map((l, i) => [l[0], P[i][0] - cx, P[i][1] - cy, P[i][2]]), lig: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [0, 4, 1], [0, 5, 1], [0, 6, 1], [1, 7, 1], [1, 8, 1]] };
}
function naclCristal() {
  const d = 282.0, at = [], idx = {};
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (let k = -1; k <= 1; k++) {
    idx[[i, j, k]] = at.length; at.push([(i + j + k) % 2 === 0 ? 'Na' : 'Cl', i * d, j * d, k * d]);
  }
  const lig = [];
  for (const key in idx) { const [i, j, k] = key.split(',').map(Number); for (const [a, b, c] of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { const n = [i + a, j + b, k + c]; if (idx[n] != null) lig.push([idx[key], idx[n], 0]); } }
  return { at, lig, ions: true };
}
function diamante() {
  const a = 356.7, base = [[0, 0, 0], [0, .5, .5], [.5, 0, .5], [.5, .5, 0]], at = [];
  for (const p of base) { at.push(p); at.push([p[0] + .25, p[1] + .25, p[2] + .25]); }
  const pts = [];
  for (const p of at) for (let i = 0; i <= 1; i++) for (let j = 0; j <= 1; j++) for (let k = 0; k <= 1; k++) {
    const q = [p[0] + i, p[1] + j, p[2] + k]; if (q.every(v => v <= 1.001) && !pts.some(r => r.every((v, n) => Math.abs(v - q[n]) < 1e-3))) pts.push(q);
  }
  const A = pts.map(p => ['C', (p[0] - .5) * a, (p[1] - .5) * a, (p[2] - .5) * a]);
  const lig = []; for (let i = 0; i < A.length; i++) for (let j = i + 1; j < A.length; j++) { const d = Math.hypot(A[i][1] - A[j][1], A[i][2] - A[j][2], A[i][3] - A[j][3]); if (Math.abs(d - 154.45) < 3) lig.push([i, j, 1]); }
  return { at: A, lig };
}
function grafite() {
  const d = 142.1, sep = 335.4, at = [], lig = [];
  const a1 = [d * Math.sqrt(3), 0], a2 = [d * Math.sqrt(3) / 2, d * 1.5];
  for (let c = 0; c < 2; c++) {
    const ofs = c === 0 ? [0, 0] : [d * Math.sqrt(3) / 2, d / 2]; // empilhamento AB
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const b of [[0, 0], [0, d]]) {
      const x = i * a1[0] + j * a2[0] + b[0] + ofs[0], z = i * a1[1] + j * a2[1] + b[1] + ofs[1];
      if (Math.hypot(x, z) < 330) at.push(['C', x, (c - .5) * sep, z]);
    }
  }
  for (let i = 0; i < at.length; i++) for (let j = i + 1; j < at.length; j++) { const dd = Math.hypot(at[i][1] - at[j][1], at[i][2] - at[j][2], at[i][3] - at[j][3]); if (Math.abs(dd - d) < 2) lig.push([i, j, 1.33]); }
  return { at, lig };
}

/* ---------- reações (coeficientes corretos, menores inteiros) ---------- */
export const REACOES = [
  { id: 'agua', nome: 'Formação da água', r: [['H2', 2], ['O2', 1]], p: [['H2O', 2]], nota: 'Hidrogênio queimando no oxigênio: a reação que move alguns foguetes e células a combustível.' },
  { id: 'metano', nome: 'Combustão do metano (gás natural)', r: [['CH4', 1], ['O2', 2]], p: [['CO2', 1], ['H2O', 2]], nota: 'A chama azul do fogão a gás natural.' },
  { id: 'etanol', nome: 'Combustão do etanol', r: [['C2H5OH', 1], ['O2', 3]], p: [['CO2', 2], ['H2O', 3]], nota: 'Queima do álcool combustível no motor.' },
  { id: 'propano', nome: 'Combustão do propano', r: [['C3H8', 1], ['O2', 5]], p: [['CO2', 3], ['H2O', 4]], nota: 'O propano é um dos gases do botijão de gás de cozinha (GLP).' },
  { id: 'amonia', nome: 'Síntese da amônia', r: [['N2', 1], ['H2', 3]], p: [['NH3', 2]], nota: 'Processo Haber–Bosch, base da produção de fertilizantes.' },
  { id: 'ferrugem', nome: 'Oxidação do ferro', r: [['Fe', 4], ['O2', 3]], p: [['Fe2O3', 2]], nota: 'Representação simplificada da ferrugem: na prática, a água também participa e o produto é um óxido hidratado.' },
  { id: 'magnesio', nome: 'Queima do magnésio', r: [['Mg', 2], ['O2', 1]], p: [['MgO', 2]], nota: 'Produz uma luz branca muito intensa.' },
  { id: 'sodio', nome: 'Sódio + cloro', r: [['Na', 2], ['Cl2', 1]], p: [['NaCl', 2]], nota: 'Um metal reativo e um gás tóxico formam o sal de cozinha.' },
  { id: 'neutra', nome: 'Neutralização', r: [['HCl', 1], ['NaOH', 1]], p: [['NaCl', 1], ['H2O', 1]], nota: 'Ácido + base formam sal + água.' },
  { id: 'calcario', nome: 'Decomposição do calcário', r: [['CaCO3', 1]], p: [['CaO', 1], ['CO2', 1]], nota: 'Aquecido, o calcário vira cal virgem — etapa da produção de cimento.' },
  { id: 'bicarbonato', nome: 'Vinagre + bicarbonato', r: [['NaHCO3', 1], ['CH3COOH', 1]], p: [['CH3COONa', 1], ['H2O', 1], ['CO2', 1]], nota: 'As bolhas são de gás carbônico: evidência de uma transformação química.' },
  { id: 'fotossintese', nome: 'Fotossíntese (equação global)', r: [['CO2', 6], ['H2O', 6]], p: [['C6H12O6', 1], ['O2', 6]], nota: 'Equação global, com a energia da luz. Na planta, a reação acontece em muitas etapas.' },
];
export const NOMES_ESPECIE = { H2: 'gás hidrogênio', O2: 'gás oxigênio', H2O: 'água', CH4: 'metano', CO2: 'gás carbônico', C2H5OH: 'etanol', C3H8: 'propano', N2: 'gás nitrogênio', NH3: 'amônia', Fe: 'ferro', Fe2O3: 'óxido de ferro(III)', Mg: 'magnésio', MgO: 'óxido de magnésio', Na: 'sódio', Cl2: 'gás cloro', NaCl: 'cloreto de sódio', HCl: 'ácido clorídrico', NaOH: 'hidróxido de sódio', CaCO3: 'carbonato de cálcio', CaO: 'óxido de cálcio (cal virgem)', NaHCO3: 'bicarbonato de sódio', CH3COOH: 'ácido acético (vinagre)', CH3COONa: 'acetato de sódio', C6H12O6: 'glicose' };
export const ESPECIE_MOLECULA = { H2: 'h2', O2: 'o2', N2: 'n2', H2O: 'h2o', CO2: 'co2', CH4: 'ch4', NH3: 'nh3', Cl2: 'cl2', HCl: 'hcl', C2H5OH: 'etanol' };

/* ---------- substâncias para estados físicos (1 atm, °C) ---------- */
export const SUBSTANCIAS = [
  { id: 'agua', nome: 'Água', f: 'H₂O', fus: 0, ebu: 100, fonte: 'CRC Handbook', cor: '#5fb6ff' },
  { id: 'etanol', nome: 'Etanol', f: 'C₂H₅OH', fus: -114.1, ebu: 78.3, fonte: 'CRC Handbook', cor: '#c8a6ff' },
  { id: 'oxigenio', nome: 'Oxigênio', f: 'O₂', fus: -218.79, ebu: -182.96, fonte: 'PubChem', cor: '#ff6b6b' },
  { id: 'nitrogenio', nome: 'Nitrogênio', f: 'N₂', fus: -210.0, ebu: -195.8, fonte: 'PubChem', cor: '#7c9cff' },
  { id: 'mercurio', nome: 'Mercúrio', f: 'Hg', fus: -38.83, ebu: 356.73, fonte: 'PubChem', cor: '#c9d3dc' },
  { id: 'nacl', nome: 'Cloreto de sódio (sal)', f: 'NaCl', fus: 800.7, ebu: 1465, fonte: 'CRC Handbook', cor: '#e9eef2' },
  { id: 'ferro', nome: 'Ferro', f: 'Fe', fus: 1538, ebu: 2861, fonte: 'PubChem', cor: '#e08a5a' },
];
/* Curva de aquecimento da água (1 g, 1 atm) */
export const AGUA_TERMO = { cGelo: 2.09, cAgua: 4.18, cVapor: 2.01, lFus: 334, lVap: 2257 };

/* ---------- modelos atômicos ---------- */
export const MODELOS = [
  { id: 'dalton', ano: '1808', nome: 'Dalton', t: 'Átomo como esfera maciça e indivisível. Átomos de um mesmo elemento são iguais; nas reações, eles se recombinam.' },
  { id: 'thomson', ano: '1904', nome: 'Thomson', t: 'Depois da descoberta do elétron (1897): esfera de carga positiva com elétrons espalhados — o "pudim de passas".' },
  { id: 'rutherford', ano: '1911', nome: 'Rutherford', t: 'O experimento da folha de ouro mostrou um núcleo minúsculo e denso, com carga positiva; os elétrons ficam ao redor, num espaço quase vazio.' },
  { id: 'bohr', ano: '1913', nome: 'Bohr', t: 'Elétrons em camadas (níveis de energia) com energias definidas. Ao trocar de camada, o elétron absorve ou emite luz de energia certa.' },
  { id: 'quantico', ano: '1926', nome: 'Modelo quântico', t: 'Com a equação de Schrödinger, o elétron é descrito por orbitais: regiões onde é mais provável encontrá-lo. Não há trajetórias definidas. (O nêutron foi descoberto por Chadwick em 1932.)' },
];

/* ---------- BNCC (texto oficial) ---------- */
export const BNCC = [
  ['EF05CI01', '5º ano · Ciências', 'Explorar fenômenos da vida cotidiana que evidenciem propriedades físicas dos materiais – como densidade, condutibilidade térmica e elétrica, respostas a forças magnéticas, solubilidade, respostas a forças mecânicas (dureza, elasticidade etc.), entre outras.', 'tabela'],
  ['EF06CI02', '6º ano · Ciências', 'Identificar evidências de transformações químicas a partir do resultado de misturas de materiais que originam produtos diferentes dos que foram misturados (mistura de ingredientes para fazer um bolo, mistura de vinagre com bicarbonato de sódio etc.).', 'reacoes'],
  ['EF09CI01', '9º ano · Ciências', 'Investigar as mudanças de estado físico da matéria e explicar essas transformações com base no modelo de constituição submicroscópica.', 'estados'],
  ['EF09CI02', '9º ano · Ciências', 'Comparar quantidades de reagentes e produtos envolvidos em transformações químicas, estabelecendo a proporção entre as suas massas.', 'reacoes'],
  ['EF09CI03', '9º ano · Ciências', 'Identificar modelos que descrevem a estrutura da matéria (constituição do átomo e composição de moléculas simples) e reconhecer sua evolução histórica.', 'atomo'],
  ['EM13CNT101', 'Ensino Médio · Ciências da Natureza', 'Analisar e representar, com ou sem o uso de dispositivos e de aplicativos digitais específicos, as transformações e conservações em sistemas que envolvam quantidade de matéria, de energia e de movimento para realizar previsões sobre seus comportamentos em situações cotidianas e em processos produtivos que priorizem o desenvolvimento sustentável, o uso consciente dos recursos naturais e a preservação da vida em todas as suas formas.', 'reacoes'],
  ['EM13CNT307', 'Ensino Médio · Ciências da Natureza', 'Analisar as propriedades dos materiais para avaliar a adequação de seu uso em diferentes aplicações (industriais, cotidianas, arquitetônicas ou tecnológicas) e/ou propor soluções seguras e sustentáveis considerando seu contexto local e cotidiano.', 'moleculas'],
];

export const GLOSSARIO = [
  ['Átomo', 'Menor partícula de um elemento químico que mantém suas características. Tem um núcleo (prótons e nêutrons) e elétrons ao redor.'],
  ['Alotropia', 'Um mesmo elemento formando substâncias simples diferentes, como diamante e grafite (carbono) ou O₂ e O₃ (oxigênio).'],
  ['Coeficiente', 'Número antes da fórmula numa equação química. Indica a proporção entre as quantidades das substâncias.'],
  ['Eletronegatividade', 'Tendência de um átomo de atrair os elétrons de uma ligação. O flúor é o mais eletronegativo (3,98 na escala de Pauling).'],
  ['Elemento químico', 'Conjunto de átomos com o mesmo número de prótons (o mesmo número atômico, Z).'],
  ['Energia de ionização', 'Energia necessária para retirar um elétron de um átomo isolado, no estado gasoso.'],
  ['Íon', 'Átomo ou grupo de átomos com carga elétrica, por ter perdido (cátion, +) ou ganhado (ânion, −) elétrons.'],
  ['Isótopos', 'Átomos do mesmo elemento (mesmo número de prótons) com números diferentes de nêutrons, e portanto massas diferentes.'],
  ['Lei de Lavoisier', 'Em um sistema fechado, a massa total dos reagentes é igual à massa total dos produtos: os átomos se rearranjam, não somem nem surgem.'],
  ['Ligação covalente', 'Ligação formada pelo compartilhamento de pares de elétrons entre átomos, típica entre não metais.'],
  ['Ligação iônica', 'Atração entre íons de cargas opostas, típica entre metais e não metais (como no NaCl).'],
  ['Massa molar', 'Massa de 1 mol de uma substância, em g/mol. Numericamente igual à soma das massas atômicas da fórmula.'],
  ['Molécula', 'Grupo de átomos unidos por ligações covalentes, como H₂O ou CO₂.'],
  ['Número atômico (Z)', 'Número de prótons no núcleo. Define o elemento.'],
  ['Número de massa (A)', 'Soma de prótons e nêutrons do núcleo.'],
  ['Polaridade', 'Distribuição desigual de cargas numa molécula. Depende da diferença de eletronegatividade e da geometria.'],
  ['Sublimação', 'Passagem direta do estado sólido para o gasoso.'],
  ['Transformação química', 'Processo em que substâncias novas são formadas. Evidências: liberação de gás, mudança de cor, formação de sólido, liberação ou absorção de energia.'],
];

export const FONTES = {
  pubchem: ['PubChem — Periodic Table of Elements (NIH/NCBI)', 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/'],
  ciaaw: ['IUPAC/CIAAW — Standard Atomic Weights', 'https://www.ciaaw.org/atomic-weights.htm'],
  nist: ['NIST — Atomic Weights and Isotopic Compositions', 'https://www.nist.gov/pml/atomic-weights-and-isotopic-compositions-relative-atomic-masses'],
  cccbdb: ['NIST — Computational Chemistry Comparison and Benchmark Database (geometrias experimentais)', 'https://cccbdb.nist.gov/'],
  crc: ['CRC Handbook of Chemistry and Physics (pontos de fusão e ebulição de compostos; calores latentes da água)', ''],
  iupacPT: ['IUPAC — Periodic Table of the Elements (posição de Lu e Lr no grupo 3)', 'https://iupac.org/what-we-do/periodic-table-of-elements/'],
  bncc: ['Ministério da Educação — Base Nacional Comum Curricular', 'http://basenacionalcomum.mec.gov.br/'],
};
export const CREDITOS = [
  ['Propriedades dos elementos', 'PubChem (NIH/NCBI), domínio público', 'https://pubchem.ncbi.nlm.nih.gov/periodic-table/'],
  ['Isótopos estáveis e abundâncias', 'pacote chemical-elements (MIT), com dados do NIST', 'https://github.com/cheminfo/mass-tools'],
  ['Cores dos átomos', 'esquema CPK/Jmol, como publicado no PubChem', 'https://jmol.sourceforge.net/jscolors/'],
  ['Motor 3D', 'three.js (MIT)', 'https://threejs.org/'],
];

export const QUIZ = [
  { n: 1, p: 'Qual destas é uma transformação química?', o: ['Queimar um papel', 'Derreter gelo', 'Rasgar uma folha', 'Dissolver açúcar na água'], c: 0, e: 'Ao queimar, o papel vira substâncias novas (gás carbônico, água, cinzas). As outras mudam a forma ou o estado, mas a substância continua a mesma.' },
  { n: 1, p: 'Como se chama a passagem do estado sólido para o líquido?', o: ['Fusão', 'Ebulição', 'Condensação', 'Solidificação'], c: 0, e: 'Fusão: o gelo derretendo, por exemplo. Ebulição é de líquido para gás; condensação, de gás para líquido.' },
  { n: 1, p: 'Ao nível do mar, a água pura ferve a…', o: ['100 °C', '0 °C', '50 °C', '200 °C'], c: 0, e: 'A 1 atm, a água pura ferve a 100 °C e congela a 0 °C. Em lugares altos, onde a pressão é menor, ela ferve abaixo de 100 °C.' },
  { n: 1, p: 'Misturar vinagre com bicarbonato faz bolhas. Isso indica que…', o: ['Formou-se uma substância nova (um gás)', 'A água evaporou', 'Nada mudou', 'O vinagre congelou'], c: 0, e: 'As bolhas são de gás carbônico (CO₂), um produto que não existia antes: é uma evidência de transformação química.' },
  { n: 1, p: 'Qual é o símbolo químico do oxigênio?', o: ['O', 'Ox', 'Og', 'Oi'], c: 0, e: 'O. Cuidado: Og é o oganessônio, o elemento 118.' },
  { n: 2, p: 'Quais partículas ficam no núcleo do átomo?', o: ['Prótons e nêutrons', 'Elétrons e prótons', 'Só elétrons', 'Nêutrons e elétrons'], c: 0, e: 'O núcleo reúne prótons (carga +) e nêutrons (sem carga). Os elétrons (carga −) ficam ao redor.' },
  { n: 2, p: 'O número atômico (Z) indica o número de…', o: ['prótons', 'nêutrons', 'camadas', 'moléculas'], c: 0, e: 'É o número de prótons que define o elemento: todo átomo com 6 prótons é carbono.' },
  { n: 2, p: 'Isótopos de um mesmo elemento diferem no número de…', o: ['nêutrons', 'prótons', 'elétrons de valência obrigatoriamente', 'núcleos'], c: 0, e: 'Ex.: carbono-12 tem 6 nêutrons; carbono-13 tem 7. Os dois têm 6 prótons.' },
  { n: 2, p: 'Em 2 H₂ + O₂ → 2 H₂O, quantos átomos de hidrogênio há nos reagentes?', o: ['4', '2', '1', '6'], c: 0, e: '2 moléculas de H₂ × 2 átomos = 4 átomos de H. Nos produtos também há 4 (2 × H₂O).' },
  { n: 2, p: 'O que diz a Lei de Lavoisier?', o: ['Num sistema fechado, a massa dos reagentes é igual à dos produtos', 'A massa sempre aumenta numa reação', 'Os átomos são destruídos na queima', 'Gases não têm massa'], c: 0, e: 'Os átomos apenas se rearranjam. Por isso uma equação química precisa estar balanceada.' },
  { n: 2, p: 'Qual metal é líquido à temperatura ambiente (25 °C)?', o: ['Mercúrio', 'Ferro', 'Ouro', 'Alumínio'], c: 0, e: 'O mercúrio funde a −38,8 °C. Gálio (29,8 °C) e césio (28,4 °C) derretem pouco acima da temperatura ambiente.' },
  { n: 2, p: 'Os gases nobres ficam em qual grupo da tabela periódica?', o: ['Grupo 18', 'Grupo 1', 'Grupo 2', 'Grupo 17'], c: 0, e: 'O grupo 18 tem He, Ne, Ar, Kr, Xe, Rn e Og. São muito pouco reativos.' },
  { n: 2, p: 'Num átomo neutro, o número de elétrons é igual ao número de…', o: ['prótons', 'nêutrons', 'camadas', 'isótopos'], c: 0, e: 'Cargas positivas (prótons) e negativas (elétrons) se equilibram. Se o número de elétrons mudar, o átomo vira um íon.' },
  { n: 2, p: 'Diamante e grafite são formados pelo mesmo elemento. Isso é um exemplo de…', o: ['Alotropia', 'Isotopia', 'Ionização', 'Fusão'], c: 0, e: 'Ambos são só carbono; muda o arranjo dos átomos e, com ele, as propriedades.' },
  { n: 3, p: 'Qual é aproximadamente o ângulo H–O–H na molécula de água?', o: ['104,5°', '180°', '120°', '90°'], c: 0, e: 'O valor experimental é 104,45°. Os pares não ligantes do oxigênio "empurram" as ligações O–H.' },
  { n: 3, p: 'Por que o CO₂ é apolar, se as ligações C=O são polares?', o: ['Porque é linear e os efeitos das ligações se cancelam', 'Porque o carbono não tem elétrons', 'Porque é um gás', 'Porque o oxigênio é pouco eletronegativo'], c: 0, e: 'Na geometria linear (180°), os dois dipolos têm a mesma intensidade e sentidos opostos.' },
  { n: 3, p: 'Usando H = 1,008 e O = 15,999, a massa molar da água é…', o: ['≈ 18,02 g/mol', '≈ 17,01 g/mol', '≈ 16,00 g/mol', '≈ 34,01 g/mol'], c: 0, e: '2 × 1,008 + 15,999 = 18,015 g/mol.' },
  { n: 3, p: 'Qual elemento tem a maior eletronegatividade?', o: ['Flúor', 'Oxigênio', 'Cloro', 'Césio'], c: 0, e: 'Flúor: 3,98 na escala de Pauling. O césio está entre os menores (0,79).' },
  { n: 3, p: 'A configuração do sódio é [Ne] 3s¹. Sua distribuição por camadas é…', o: ['2, 8, 1', '2, 9', '2, 8, 2', '1, 8, 2'], c: 0, e: 'O núcleo de neônio tem 2 + 8 elétrons; o 3s¹ é o único elétron da 3ª camada.' },
  { n: 3, p: 'Qual elemento tem a maior 1ª energia de ionização?', o: ['Hélio', 'Hidrogênio', 'Flúor', 'Frâncio'], c: 0, e: 'Hélio: 24,59 eV. Os dois elétrons estão muito presos a um núcleo pequeno.' },
];
