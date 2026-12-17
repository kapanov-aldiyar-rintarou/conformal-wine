import { observations } from './data.mjs'
import { fit, shuffle, calibrate } from './model.mjs'

const data = await observations()
console.log('Method | Coverage % | Class 1 % | Class 2 % | Class 3 % | Mean size | Empty %')
console.log('---|---:|---:|---:|---:|---:|---:')
for (const method of ['Top vote', 'Pooled', 'Per class']) {
  const hits = [0, 0, 0, 0], totals = hits.slice()
  let size = 0, empty = 0
  for (let seed = 1; seed <= 100; seed++) {
    const rows = shuffle(data, seed)
    const predict = fit(rows.slice(0, 90))
    const sets = calibrate(predict, rows.slice(90, 134), 0.1, method === 'Per class')
    for (const [y, ...x] of rows.slice(134)) {
      const votes = predict(x)
      const labels = method === 'Top vote' ? [votes.indexOf(Math.max(...votes)) + 1] : sets(x)
      size += labels.length
      if (!labels.length) empty++
      for (const i of [0, y]) {
        totals[i]++
        if (labels.includes(y)) hits[i]++
      }
    }
  }
  console.log([method, ...hits.map((n, i) => (100 * n / totals[i]).toFixed(2)),
    (size / totals[0]).toFixed(3), (100 * empty / totals[0]).toFixed(2)].join(' | '))
}
