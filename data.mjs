import { readFile, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'

const url = 'https://archive.ics.uci.edu/ml/machine-learning-databases/wine/wine.data'
const cache = new URL('./observations.csv', import.meta.url)

export async function observations() {
  let raw
  try {
    raw = await readFile(cache)
  } catch (error) {
    if (error.code !== 'ENOENT') throw error
    const response = await fetch(url)
    if (!response.ok) throw new Error('Download failed: ' + response.status)
    raw = Buffer.from(await response.arrayBuffer())
  }
  if (createHash('sha256').update(raw).digest('hex') !==
      '6be6b1203f3d51df0b553a70e57b8a723cd405683958204f96d23d7cd6aea659') {
    throw new Error('Dataset changed. Review the upstream snapshot before updating its digest.')
  }
  await writeFile(cache, raw)
  return raw.toString().trim().split(/\r?\n/).map(line => line.split(',').map(Number))
}
