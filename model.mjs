export function shuffle(rows, seed) {
  const copy = rows.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const j = Math.floor((i + 1) * seed / 2 ** 32)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

const mean = xs => xs.reduce((a, b) => a + b, 0) / xs.length
export function fit(rows, k = 9) {
  if (!Number.isInteger(k) || k < 1 || k > rows.length) throw new RangeError()
  const scales = rows[0].slice(1).map((_, i) => {
    const column = rows.map(r => r[i + 1])
    const center = mean(column)
    return mean(column.map(v => (v - center) ** 2)) || 1
  })
  return features => {
    const nearest = rows.map(([label, ...x]) => ({
      label, distance: x.reduce((s, v, i) => s + (v - features[i]) ** 2 / scales[i], 0)
    })).sort((a, b) => a.distance - b.distance).slice(0, k)
    return [1, 2, 3].map(label => nearest.filter(n => n.label === label).length / k)
  }
}

export function threshold(scores, alpha) {
  if (!(alpha > 0 && alpha < 1)) throw new RangeError()
  const rank = Math.ceil((scores.length + 1) * (1 - alpha))
  return scores.slice().sort((a, b) => a - b)[rank - 1] ?? Infinity
}

export function calibrate(predict, rows, alpha, byClass = false) {
  const scores = rows.map(([y, ...x]) => [y, 1 - predict(x)[y - 1]])
  const limits = [1, 2, 3].map(label => threshold(scores
    .filter(([y]) => !byClass || y === label).map(([, score]) => score), alpha))
  return x => predict(x).flatMap((p, i) => 1 - p <= limits[i] ? [i + 1] : [])
}
