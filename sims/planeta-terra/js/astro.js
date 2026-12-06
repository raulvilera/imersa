/* =========================================================================
   PLANETA TERRA 3D — Astronomia de posição
   Algoritmo de baixa precisão do Astronomical Almanac (U.S. Naval Observatory),
   o mesmo usado pela calculadora solar da NOAA em sua versão simplificada.
   Precisão: cerca de 0,01° na posição do Sol entre 1950 e 2050, suficiente
   para o terminador dia/noite, a duração do dia e a sombra do gnômon.
   ========================================================================= */
export const RAD = Math.PI / 180;
export const DEG = 180 / Math.PI;

/* Dia juliano a partir de um Date (UTC). */
export function diaJuliano(data) { return data.getTime() / 86400000 + 2440587.5; }

/* Posição do Sol para um instante.
   Retorna: declinação δ (graus), longitude do ponto subsolar (graus, -180..180),
   equação do tempo (minutos), distância Terra–Sol (UA), obliquidade ε (graus),
   longitude eclíptica do Sol λ (graus). */
export function sol(data) {
  const n = diaJuliano(data) - 2451545.0;
  const L = norm360(280.460 + 0.9856474 * n);
  const g = norm360(357.528 + 0.9856003 * n) * RAD;
  const lambda = norm360(L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g));
  const eps = 23.439 - 0.0000004 * n;
  const lr = lambda * RAD, er = eps * RAD;
  const dec = Math.asin(Math.sin(er) * Math.sin(lr)) * DEG;
  const ra = norm360(Math.atan2(Math.cos(er) * Math.sin(lr), Math.cos(lr)) * DEG);
  let eqt = (L - ra); if (eqt > 180) eqt -= 360; if (eqt < -180) eqt += 360;
  eqt *= 4; // minutos de tempo
  const dist = 1.00014 - 0.01671 * Math.cos(g) - 0.00014 * Math.cos(2 * g);
  const minUTC = data.getUTCHours() * 60 + data.getUTCMinutes() + data.getUTCSeconds() / 60;
  let lonSub = -(minUTC - 720 + eqt) / 4;
  lonSub = ((lonSub + 540) % 360) - 180;
  return { dec, lonSub, eqt, dist, eps, lambda };
}

/* Altura (elevação) e azimute do Sol para um observador.
   Azimute contado a partir do norte, no sentido horário (N=0°, L=90°, S=180°, O=270°). */
export function altAz(lat, lon, s) {
  const H = norm180(lon - s.lonSub) * RAD;           // ângulo horário
  const f = lat * RAD, d = s.dec * RAD;
  const sinAlt = Math.sin(f) * Math.sin(d) + Math.cos(f) * Math.cos(d) * Math.cos(H);
  const alt = Math.asin(clamp(sinAlt, -1, 1));
  const az = Math.atan2(-Math.sin(H) * Math.cos(d), Math.cos(f) * Math.sin(d) - Math.sin(f) * Math.cos(d) * Math.cos(H));
  return { alt: alt * DEG, az: norm360(az * DEG) };
}

/* Duração do dia claro (horas) na latitude, com a convenção usual de nascer/pôr:
   centro do Sol 0,833° abaixo do horizonte (refração + raio do disco solar). */
export function duracaoDia(lat, dec) {
  const f = lat * RAD, d = dec * RAD;
  const c = (Math.sin(-0.833 * RAD) - Math.sin(f) * Math.sin(d)) / (Math.cos(f) * Math.cos(d));
  if (c <= -1) return 24;  // Sol da meia-noite
  if (c >= 1) return 0;    // noite polar
  return 2 * Math.acos(c) * DEG / 15;
}

/* Altura do Sol ao meio-dia solar (graus). */
export function alturaMeioDia(lat, dec) { return 90 - Math.abs(lat - dec); }

/* Hora solar local (horas 0..24) em uma longitude. */
export function horaSolar(lon, s) { return ((norm180(lon - s.lonSub) / 15) + 12 + 24) % 24; }

/* Equinócios e solstícios de um ano (UTC), por busca numérica sobre a
   longitude eclíptica do Sol (0°, 90°, 180°, 270°). Erro típico < 15 min. */
export function marcosDoAno(ano) {
  const alvo = [[0, 'Equinócio de março'], [90, 'Solstício de junho'], [180, 'Equinócio de setembro'], [270, 'Solstício de dezembro']];
  const inicio = [Date.UTC(ano, 2, 15), Date.UTC(ano, 5, 15), Date.UTC(ano, 8, 15), Date.UTC(ano, 11, 15)];
  return alvo.map(([a, nome], i) => {
    let t0 = inicio[i], t1 = t0 + 15 * 86400000;
    const f = t => { let x = sol(new Date(t)).lambda - a; if (x > 180) x -= 360; if (x < -180) x += 360; return x; };
    for (let k = 0; k < 50; k++) { const m = (t0 + t1) / 2; if (f(m) < 0) t0 = m; else t1 = m; }
    return { nome, data: new Date((t0 + t1) / 2), lambda: a };
  });
}

/* Periélio e afélio aproximados do ano (mínimo e máximo da distância). */
export function periAfelio(ano) {
  let min = { d: 9 }, max = { d: 0 };
  for (let t = Date.UTC(ano, 0, 1); t < Date.UTC(ano + 1, 0, 1); t += 3600000 * 6) {
    const d = sol(new Date(t)).dist;
    if (d < min.d) min = { d, t }; if (d > max.d) max = { d, t };
  }
  return { periElio: { data: new Date(min.t), dist: min.d }, afelio: { data: new Date(max.t), dist: max.d } };
}

export const UA_KM = 149597870.7;
export function norm360(x) { return ((x % 360) + 360) % 360; }
export function norm180(x) { return ((x + 540) % 360) - 180; }
export function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
