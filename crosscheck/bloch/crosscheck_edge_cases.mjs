/**
 * Verifica di casi limite specifici per Parte 4 (revisore-fisica):
 * 1) Riproduzione esatta della logica di blochRatioTest1D su:
 *    - griglia con un solo punto valido (validCount === 1);
 *    - funzione con zeri del solo numeratore f(x+a) = 0 dove f(x) != 0.
 * 2) Gap del secondo ordine in k = 0 tra bande 2 e 3 con V_G = -0,05 eV, V_2G = 0 (caso bloch-ring).
 * 3) Onda viaggiante e^{±iGx} con V = 0, k = 0, banda 2 (verifica nota degenere bloch-form).
 */

const HBAR2_OVER_2M0 = 3.80998

// Replica della logica di blochRatioTest1D (physics/bloch.ts r. 361-451) per verificarne il comportamento
function blochRatioTestCopy(f, period, xs, tolerance = 1e-9) {
  const n = xs.length
  const ratioRe = new Float64Array(n)
  const ratioIm = new Float64Array(n)
  const fxVals = new Array(n)
  const fxpVals = new Array(n)
  let maxAmp = 0
  for (let i = 0; i < n; i++) {
    const x = xs[i]
    const v0 = f(x)
    const v1 = f(x + period)
    fxVals[i] = v0
    fxpVals[i] = v1
    maxAmp = Math.max(maxAmp, Math.hypot(v0[0], v0[1]), Math.hypot(v1[0], v1[1]))
  }
  const cutoff = 1e-6 * maxAmp
  let sumRe = 0, sumIm = 0, validCount = 0
  for (let i = 0; i < n; i++) {
    const [r0, i0] = fxVals[i]
    const [r1, i1] = fxpVals[i]
    const a0 = Math.hypot(r0, i0)
    const a1 = Math.hypot(r1, i1)
    if (!(maxAmp > 0) || !Number.isFinite(a0) || !Number.isFinite(a1) || a0 < cutoff || a1 < cutoff) {
      ratioRe[i] = Number.NaN
      ratioIm[i] = Number.NaN
      continue
    }
    const denom = r0 * r0 + i0 * i0
    const rr = (r1 * r0 + i1 * i0) / denom
    const ri = (i1 * r0 - r1 * i0) / denom
    ratioRe[i] = rr
    ratioIm[i] = ri
    sumRe += rr
    sumIm += ri
    validCount++
  }
  if (validCount === 0) return { isBloch: false, validCount }
  const meanRe = sumRe / validCount
  const meanIm = sumIm / validCount
  const meanMag = Math.hypot(meanRe, meanIm)
  let maxSpread = 0
  for (let i = 0; i < n; i++) {
    if (Number.isNaN(ratioRe[i])) continue
    maxSpread = Math.max(maxSpread, Math.hypot(ratioRe[i] - meanRe, ratioIm[i] - meanIm))
  }
  const unitError = Math.abs(meanMag - 1)
  const relSpread = maxSpread / Math.max(1, meanMag)
  return { isBloch: relSpread <= tolerance && unitError <= tolerance, validCount, meanRe, meanIm, maxSpread, unitError }
}

console.log('=== 1. CASI LIMITE blochRatioTest1D ===')
// Caso A: un solo x nella griglia su una funzione NON di Bloch (exp(i pi x^2 / a^2))
const fQuad = (x) => [Math.cos(Math.PI * x * x), Math.sin(Math.PI * x * x)]
console.log('  exp(i pi x^2) con 1 solo punto xs=[0.3]:', blochRatioTestCopy(fQuad, 1, [0.3]))

// Caso B: funzione a supporto compatto (non di Bloch!) su griglia con 10 punti,
// dove solo in x = 0.2 vale f(0.2)=1 e f(1.2)=1, altrove f(x)=1 ma f(x+1)=0 (o viceversa)
const fBump = (x) => (x >= 0 && x <= 1.3 ? [1, 0] : [0, 0])
const xsBump = [0.2, 0.5, 0.7, 0.9, 1.1, 1.5, 2.0, 2.5]
console.log('  funzione rettangolare [0, 1.3] (NON di Bloch) su 8 punti:', blochRatioTestCopy(fBump, 1, xsBump))

// Caso C: funzione con 2 punti dove f(x)=f(x+1)=1 ma f(x+1)=0 in tutti gli altri punti dove f(x)=1
const xsBump2 = [0.1, 0.2, 0.5, 0.7, 0.9, 1.1, 1.5]
console.log('  funzione rettangolare [0, 1.3] su 7 punti (2 validi, 4 con numeratore=0 scartati!):', blochRatioTestCopy(fBump, 1, xsBump2))

console.log('\n=== 2. GAP 2° ORDINE A k=0 IN bloch-ring (V_G=-0.05 eV, V_2G=0, a=3 A) ===')
const a = 3
const G = (2 * Math.PI) / a
const E_G = HBAR2_OVER_2M0 * G * G
const vG = -0.05
// Perturbazione 2° ordine: stato simmetrico cos(Gx) si accoppia a k=0 con sqrt(2)*V_G -> shift 2*V_G^2 / E_G
const gap2nd = (2 * vG * vG) / E_G
console.log(`  E_G = ${E_G.toFixed(4)} eV, gap 2° ordine ~ 2*V_G^2/E_G = ${(gap2nd * 1000).toFixed(4)} meV (< 1 meV -> isDegenerate=true anche con V_G != 0!)`)

console.log('\n=== 3. INTEGRALE z = int psi^2 / int |psi|^2 PER ONDA VIAGGIANTE e^{iGx} ===')
// Per psi(x) = e^{iGx}, psi^2 = e^{2iGx}, integrale su [-a/2, a/2] = sin(2pi)/(2pi/a) = 0
const N = 4000
let sr = 0, si = 0, d = 0
for (let i = 0; i < N; i++) {
  const x = -a / 2 + (a * (i + 0.5)) / N
  const re = Math.cos(G * x)
  const im = Math.sin(G * x)
  sr += re * re - im * im
  si += 2 * re * im
  d += re * re + im * im
}
console.log(`  z = ${(sr / d).toExponential(2)} + ${(si / d).toExponential(2)}i -> |z| = 0 -> realGaugePhase1D lascia onda viaggiante e^{iGx} con Im != 0!`)
