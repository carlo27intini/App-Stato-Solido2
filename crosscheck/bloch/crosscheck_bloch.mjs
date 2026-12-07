/**
 * Crosscheck numerico indipendente per il capitolo «Teorema di Bloch» (Parte 4 — incarico 34).
 * Implementazione da zero (nessun import da src/renderer/src/physics/), basata direttamente
 * sulla dispensa Parte 3 (r. 524–896, E4 r. 2449/2484) e verifica_bloch.py.
 */

const HBAR2_OVER_2M0 = 3.80998 // eV * A^2
const HBAR2_OVER_M0 = 2 * HBAR2_OVER_2M0 // eV * A^2
const HBAR_EV_S = 6.582119569e-16 // eV * s
const ANGSTROM_M = 1e-10 // m / A
const VEL_FACTOR = (HBAR2_OVER_M0 / HBAR_EV_S) * ANGSTROM_M // (hbar / m0) in m/s per A^-1

/** Autovalori/autovettori di matrice reale simmetrica N×N (metodo di Jacobi ciclico). */
function jacobiEigh(A) {
  const n = A.length
  const M = A.map((row) => Float64Array.from(row))
  const V = Array.from({ length: n }, (_, i) => {
    const r = new Float64Array(n)
    r[i] = 1
    return r
  })
  for (let sweep = 0; sweep < 100; sweep++) {
    let maxOff = 0
    for (let p = 0; p < n; p++) {
      for (let q = p + 1; q < n; q++) {
        const apq = M[p][q]
        if (Math.abs(apq) > maxOff) maxOff = Math.abs(apq)
        if (Math.abs(apq) < 1e-15) continue
        const tau = (M[q][q] - M[p][p]) / (2 * apq)
        const t = tau >= 0 ? 1 / (tau + Math.hypot(1, tau)) : -1 / (-tau + Math.hypot(1, tau))
        const c = 1 / Math.hypot(1, t)
        const s = t * c
        const app = M[p][p]
        const aqq = M[q][q]
        M[p][p] = app - t * apq
        M[q][q] = aqq + t * apq
        M[p][q] = 0
        M[q][p] = 0
        for (let r = 0; r < n; r++) {
          if (r === p || r === q) continue
          const arp = M[r][p]
          const arq = M[r][q]
          M[r][p] = c * arp - s * arq
          M[p][r] = M[r][p]
          M[r][q] = s * arp + c * arq
          M[q][r] = M[r][q]
        }
        for (let r = 0; r < n; r++) {
          const vrp = V[r][p]
          const vrq = V[r][q]
          V[r][p] = c * vrp - s * vrq
          V[r][q] = s * vrp + c * vrq
        }
      }
    }
    if (maxOff < 1e-14) break
  }
  const order = Array.from({ length: n }, (_, i) => i).sort((i, j) => M[i][i] - M[j][j])
  const values = order.map((i) => M[i][i])
  const vectors = order.map((col) => Array.from({ length: n }, (_, row) => V[row][col]))
  return { values, vectors }
}

/** Costruisce base simmetrica centrata su k come nell'equazione centrale 1D. */
function basis1D(k, a, count = 11) {
  const G = (2 * Math.PI) / a
  const n0 = -Math.round(k / G)
  const cand = []
  for (let n = n0 - count - 1; n <= n0 + count + 1; n++) cand.push(n)
  const tol = 1e-9 * G
  cand.sort((n1, n2) => {
    const d = Math.abs(k + n1 * G) - Math.abs(k + n2 * G)
    if (Math.abs(d) > tol) return d
    if (Math.abs(n1) !== Math.abs(n2)) return Math.abs(n1) - Math.abs(n2)
    return n1 - n2
  })
  return cand.slice(0, count).sort((x, y) => x - y)
}

function solveCentral(a, fourier, k, count = 11, fixedG = null) {
  const G = (2 * Math.PI) / a
  const gs = fixedG ?? basis1D(k, a, count)
  const n = gs.length
  const H = Array.from({ length: n }, () => new Float64Array(n))
  for (let i = 0; i < n; i++) {
    const q = k + gs[i] * G
    H[i][i] = HBAR2_OVER_2M0 * q * q
    for (let j = i + 1; j < n; j++) {
      const m = Math.abs(gs[i] - gs[j])
      const v = m <= fourier.length ? fourier[m - 1] : 0
      H[i][j] = v
      H[j][i] = v
    }
  }
  const { values, vectors } = jacobiEigh(H)
  return { gs, values, vectors, G }
}

function velocityHF(sol, band, k) {
  const c = sol.vectors[band]
  let wq = 0
  for (let j = 0; j < sol.gs.length; j++) {
    wq += c[j] * c[j] * (k + sol.gs[j] * sol.G)
  }
  return VEL_FACTOR * wq
}

function velocityFD(a, fourier, band, k, count = 11, h = 1e-5) {
  const gs = basis1D(k, a, count)
  const ePlus = solveCentral(a, fourier, k + h, count, gs).values[band]
  const eMinus = solveCentral(a, fourier, k - h, count, gs).values[band]
  const dEdk = (ePlus - eMinus) / (2 * h) // eV * A
  return (dEdk / HBAR_EV_S) * ANGSTROM_M
}

function momentumRemainderMax(sol, band, k, a, m, samples = 481) {
  const c = sol.vectors[band]
  const G = sol.G
  let maxVal = 0
  for (let i = 0; i < samples; i++) {
    const x = (-0.5 + (4 * i) / (samples - 1)) * a
    let re = 0
    let im = 0
    for (let j = 0; j < sol.gs.length; j++) {
      const factor = (sol.gs[j] - m) * G
      const arg = (k + sol.gs[j] * G) * x
      re += c[j] * factor * Math.cos(arg)
      im += c[j] * factor * Math.sin(arg)
    }
    const mag = Math.hypot(re, im)
    if (mag > maxVal) maxVal = mag
  }
  return maxVal
}

console.log('=== 1. COSTANTI E RETICOLO VUOTO (a = 3 A, dispensa r. 877–880) ===')
const a = 3.0
const edge = Math.PI / a
const E0 = HBAR2_OVER_2M0 * edge * edge
console.log(`hbar/m0 = ${VEL_FACTOR.toExponential(6)} m/s per A^-1`)
console.log(`E0 = ${E0.toFixed(5)} eV (dispensa: 4.18 eV)`)
console.log(`k = 0: E = 0, ${(4 * E0).toFixed(3)} (x2), ${(16 * E0).toFixed(3)} (x2) eV`)
console.log(`k = pi/a: E = ${E0.toFixed(3)} (x2), ${(9 * E0).toFixed(3)} (x2) eV`)
console.log(`v_free(0.5 pi/a) = ${(VEL_FACTOR * 0.5 * edge / 1e5).toFixed(4)} * 10^5 m/s`)
console.log(`v_free(pi/a)     = ${(VEL_FACTOR * edge / 1e5).toFixed(4)} * 10^5 m/s`)
console.log(`v_free(2 pi/a)   = ${(VEL_FACTOR * 2 * edge / 1e5).toFixed(4)} * 10^5 m/s`)
console.log(`v_free(3 pi/a)   = ${(VEL_FACTOR * 3 * edge / 1e5).toFixed(4)} * 10^5 m/s`)

console.log('\n=== 2. STATO APERTURA bloch-momentum (a=3, VG=-3, V2G=-1.5, k=0.40 pi/a) ===')
const potOpen = [-3, -1.5]
const k04 = 0.4 * edge
const sol04 = solveCentral(a, potOpen, k04, 11)
const vHF04 = velocityHF(sol04, 0, k04)
const vFD04 = velocityFD(a, potOpen, 0, k04, 11)
console.log(`E1(0.40 pi/a) = ${sol04.values[0].toFixed(6)} eV (schermo: -0.74 eV)`)
console.log(`v_HF = ${(vHF04 / 1e5).toFixed(6)} * 10^5 m/s, v_FD = ${(vFD04 / 1e5).toFixed(6)} * 10^5 m/s, diff = ${Math.abs(vHF04 - vFD04).toExponential(3)} m/s`)
for (const gm of [-2, -1, 0, 1, 2]) {
  const idx = sol04.gs.indexOf(gm)
  const w = sol04.vectors[0][idx] ** 2
  console.log(`  peso g=${gm} (k+G=${(0.4 + 2 * gm).toFixed(1)} pi/a): ${(w * 100).toFixed(3)}%`)
}
for (const m of [-2, -1, 0, 1, 2]) {
  console.log(`  resto max (m=${m}): ${momentumRemainderMax(sol04, 0, k04, a, m).toFixed(4)} A^-1`)
}

console.log('\n=== 3. CONFRONTO HELLMANN-FEYNMAN vs dE/dk SU PIU k E BANDE ===')
for (const kFrac of [0.1, 0.4, 0.62, 0.85, 0.99]) {
  const k = kFrac * edge
  const sol = solveCentral(a, potOpen, k, 11)
  for (let b = 0; b < 3; b++) {
    const vH = velocityHF(sol, b, k)
    const vF = velocityFD(a, potOpen, b, k, 11)
    const rel = Math.abs(vH - vF) / Math.max(1, Math.abs(vF))
    if (b === 0 || kFrac === 0.4) {
      console.log(`  k=${kFrac.toFixed(2)} pi/a, banda ${b + 1}: E=${sol.values[b].toFixed(4)} eV, v_HF=${(vH / 1e5).toFixed(4)}e5, v_FD=${(vF / 1e5).toFixed(4)}e5, relErr=${rel.toExponential(2)}`)
    }
  }
}

console.log('\n=== 4. BORDO DI ZONA k = pi/a (potenziale apertura) ===')
const solEdgeOpen = solveCentral(a, potOpen, edge, 11)
for (let b = 0; b < 3; b++) {
  console.log(`  banda ${b + 1}: E = ${solEdgeOpen.values[b].toFixed(4)} eV, v_HF = ${(velocityHF(solEdgeOpen, b, edge) / 1e5).toFixed(6)}e5 m/s, resto(m=0) = ${momentumRemainderMax(solEdgeOpen, b, edge, a, 0).toFixed(4)} A^-1`)
}

console.log('\n=== 5. VELOCITA AGLI INCROCI CON V=0 E V_G PICCOLO NON NULLO ===')
for (const vG of [0, -1e-6, -1e-3, -0.05]) {
  for (const dkFrac of [0, 1e-5, 1e-3, 1e-2]) {
    const k = (1 - dkFrac) * edge
    const sol = solveCentral(a, [vG, 0], k, 11)
    const v0 = velocityHF(sol, 0, k) / 1e5
    const v1 = velocityHF(sol, 1, k) / 1e5
    const vFD0 = velocityFD(a, [vG, 0], 0, k, 11, 1e-7) / 1e5
    console.log(`  V_G=${String(vG).padStart(7)} eV, k=(1-${dkFrac})pi/a: v_HF(b1)=${v0.toFixed(4)}e5, v_FD(b1)=${vFD0.toFixed(4)}e5, v_HF(b2)=${v1.toFixed(4)}e5`)
  }
}

console.log('\n=== 6. VERIFICA E4 (a), (b), (c) + PASSO 2a + CONTROESEMPIO ===')
const fns = {
  'cos(pi x/a)': (x) => [Math.cos((Math.PI * x) / a), 0],
  'exp(3i pi x/a)': (x) => [Math.cos((3 * Math.PI * x) / a), Math.sin((3 * Math.PI * x) / a)],
  'cos(pi x/2a)': (x) => [Math.cos((Math.PI * x) / (2 * a)), 0],
  'sin(2pi x/a)': (x) => [Math.sin((2 * Math.PI * x) / a), 0],
  'bloch-mix': (x) => {
    const a1 = (0.3 * Math.PI * x) / a
    const a2 = (2.3 * Math.PI * x) / a
    return [Math.cos(a1) + Math.cos(a2), Math.sin(a1) + Math.sin(a2)]
  },
  'exp(i pi x^2/a^2)': (x) => {
    const arg = Math.PI * (x / a) * (x / a)
    return [Math.cos(arg), Math.sin(arg)]
  }
}
const xsTest = Array.from({ length: 17 }, (_, i) => (0.013 + ((0.97 - 0.013) * i) / 16) * a)
for (const [name, fn] of Object.entries(fns)) {
  for (const mult of [1, 2]) {
    const p = mult * a
    const ratios = xsTest.map((x) => {
      const [r0, i0] = fn(x)
      const [r1, i1] = fn(x + p)
      const d = r0 * r0 + i0 * i0
      return [(r1 * r0 + i1 * i0) / d, (i1 * r0 - r1 * i0) / d]
    })
    const [mr, mi] = ratios[0]
    const maxDev = Math.max(...ratios.map(([r, im]) => Math.hypot(r - mr, im - mi)))
    const isB = maxDev < 1e-8 && Math.abs(Math.hypot(mr, mi) - 1) < 1e-8
    let theta = Math.atan2(mi, mr)
    if (theta <= -Math.PI + 1e-12) theta = Math.PI
    const kFrac = (theta / p) / edge
    console.log(`  ${name.padEnd(18)} passo=${mult}a: isBloch=${String(isB).padEnd(5)} ratio=${isB ? `${mr.toFixed(2)}+${mi.toFixed(2)}i` : 'varia'} k_rid=${isB ? `${kFrac.toFixed(2)} pi/a` : '-'}`)
  }
}

console.log('\n=== 7. FLESSO BANDA 1 (a=3, VG=-3, V2G=-1.5) ===')
let bestK = 0
let bestV = 0
for (let i = 0; i <= 1000; i++) {
  const k = (edge * i) / 1000
  const v = Math.abs(velocityHF(solveCentral(a, potOpen, k, 11), 0, k))
  if (v > bestV) {
    bestV = v
    bestK = k
  }
}
const solFlex = solveCentral(a, potOpen, bestK, 11)
console.log(`  k_flesso = ${(bestK / edge).toFixed(4)} pi/a (${bestK.toFixed(4)} A^-1), E = ${solFlex.values[0].toFixed(4)} eV, v_max = ${(bestV / 1e5).toFixed(4)} * 10^5 m/s`)
