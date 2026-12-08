/**
 * Modello fisico della sezione «Regimi in temperatura e legge di azione di massa»:
 * calcola l'equilibrio alla temperatura corrente T e le curve continue lungo
 * tutto l'intervallo di temperature (Arrhenius 1000/T e scala lineare T).
 */
import { useMemo } from 'react'
import {
  solveDopedEquilibrium,
  type DopantKind,
  type DopedEquilibriumResult
} from '../../physics'
import { NUMERICS, type Params } from './manifest'

export interface RegimesModel {
  readonly current: DopedEquilibriumResult
  readonly ndCm3: number
  readonly naCm3: number
  readonly dopCm3: number
  /** Curve su asse 1000/T ∈ [invTMin, invTMax]. */
  readonly arrhenius: {
    readonly invT: Float64Array
    readonly tempK: Float64Array
    readonly logN: Float64Array
    readonly logP: Float64Array
    readonly logNi: Float64Array
    readonly muEv: Float64Array
    readonly logMin: number
    readonly logMax: number
  }
  /** Curve su asse lineare T ∈ [tLinMin, tLinMax]. */
  readonly linear: {
    readonly tempK: Float64Array
    readonly majOverDop: Float64Array
    readonly niOverDop: Float64Array
    readonly muEv: Float64Array
  }
}

export function useRegimesModel(
  params: Params,
  kind: DopantKind,
  me: number,
  mh: number
): RegimesModel {
  const { tempK, logDop, eg, epsIonMev } = params
  const dopCm3 = Math.pow(10, logDop)
  const ndCm3 = kind === 'donor' ? dopCm3 : 0
  const naCm3 = kind === 'acceptor' ? dopCm3 : 0
  const epsEv = epsIonMev * 1e-3

  const current = useMemo(
    () =>
      solveDopedEquilibrium({
        temperatureK: tempK,
        eg,
        meRatio: me,
        mhRatio: mh,
        ndCm3,
        naCm3,
        edBindingEv: epsEv,
        eaBindingEv: epsEv
      }),
    [tempK, eg, me, mh, ndCm3, naCm3, epsEv]
  )

  const arrhenius = useMemo(() => {
    const N = NUMERICS.curvePoints
    const invT = new Float64Array(N)
    const tArr = new Float64Array(N)
    const logN = new Float64Array(N)
    const logP = new Float64Array(N)
    const logNi = new Float64Array(N)
    const muEv = new Float64Array(N)

    let logMax = logDop + 1.5
    const logMin = Math.max(4, Math.floor(logDop - 6))

    for (let i = 0; i < N; i++) {
      const x = NUMERICS.invTMin + ((NUMERICS.invTMax - NUMERICS.invTMin) * i) / (N - 1)
      const t = 1000 / x
      const eq = solveDopedEquilibrium({
        temperatureK: t,
        eg,
        meRatio: me,
        mhRatio: mh,
        ndCm3,
        naCm3,
        edBindingEv: epsEv,
        eaBindingEv: epsEv
      })
      invT[i] = x
      tArr[i] = t
      logN[i] = Math.log10(Math.max(1e-20, eq.nCm3))
      logP[i] = Math.log10(Math.max(1e-20, eq.pCm3))
      logNi[i] = Math.log10(Math.max(1e-20, eq.niCm3))
      muEv[i] = eq.muEv
      if (i === 0) logMax = Math.max(logMax, Math.ceil(Math.max(logN[0], logP[0]) + 0.6))
    }

    return { invT, tempK: tArr, logN, logP, logNi, muEv, logMin, logMax }
  }, [eg, me, mh, ndCm3, naCm3, epsEv, logDop])

  const linear = useMemo(() => {
    const N = NUMERICS.curvePoints
    const tArr = new Float64Array(N)
    const majOverDop = new Float64Array(N)
    const niOverDop = new Float64Array(N)
    const muEv = new Float64Array(N)

    for (let i = 0; i < N; i++) {
      const t = NUMERICS.tLinMin + ((NUMERICS.tLinMax - NUMERICS.tLinMin) * i) / (N - 1)
      const eq = solveDopedEquilibrium({
        temperatureK: t,
        eg,
        meRatio: me,
        mhRatio: mh,
        ndCm3,
        naCm3,
        edBindingEv: epsEv,
        eaBindingEv: epsEv
      })
      const maj = kind === 'donor' ? eq.nCm3 : eq.pCm3
      tArr[i] = t
      majOverDop[i] = maj / dopCm3
      niOverDop[i] = eq.niCm3 / dopCm3
      muEv[i] = eq.muEv
    }

    return { tempK: tArr, majOverDop, niOverDop, muEv }
  }, [eg, me, mh, ndCm3, naCm3, epsEv, dopCm3, kind])

  return { current, ndCm3, naCm3, dopCm3, arrhenius, linear }
}
