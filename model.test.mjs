import test from 'node:test'
import assert from 'node:assert/strict'
import { fit, threshold, calibrate, shuffle } from './model.mjs'

test('finite sample correction and insufficient calibration data', () => {
  assert.equal(threshold([1, 3, 2, 4], 0.4), 3)
  assert.equal(threshold([1, 2], 0.1), Infinity)
})
test('ties included and unseen class retained', () => {
  const sets = calibrate(() => [0.5, 0.5, 0], [[1], [2]], 0.5, true)
  assert.deepEqual(sets([]), [1, 2, 3])
})
test('constant features and changes in measurement units', () => {
  const classify = scale => fit([[1, 0, 1, 4], [2, scale, 0, 4]], 1)([0.2 * scale, 0.6, 4])
  assert.deepEqual(classify(1), [1, 0, 0])
  assert.deepEqual(classify(100), classify(1))
})
test('split preserves each sample once', () => {
  const rows = [1, 2, 3, 4, 5]
  assert.deepEqual(shuffle(rows, 42).sort(), rows)
})
