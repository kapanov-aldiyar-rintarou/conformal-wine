# When does a classifier need a second guess?

A split conformal experiment on the [UCI Wine dataset](https://doi.org/10.24432/C5PC7J) (Aeberhard & Forina, CC BY 4.0). Given 13 chemical measurements, return a set of plausible cultivars. An empty set means abstention.

## Does 90% coverage hold for each cultivar?

Method | Coverage % | Class 1 % | Class 2 % | Class 3 % | Mean size | Empty %
---|---:|---:|---:|---:|---:|---:
Top vote | 95.77 | 99.47 | 90.31 | 99.14 | 1.000 | 0.00
Pooled | 92.73 | 97.94 | 84.66 | 98.02 | 0.960 | 5.00
Per class | 95.27 | 94.21 | 95.62 | 96.13 | 1.098 | 2.02

Coverage measures how often the returned set contains the true class. Top vote always gives one answer, so its coverage equals accuracy. Pooled calibration clears 90% overall while missing that target for cultivar 2. Class-specific calibration improves cultivar 2 coverage by 10.96 percentage points at a cost of 0.138 extra labels per sample on average. Always favoring a single guess gives higher overall coverage here, but cannot flag ambiguous cases.

## Protocol

1. Shuffle 178 rows with seeds 1–100. Allocate 90 to training, 44 to calibration and 44 to testing each time.
2. Fit a 9-nearest-neighbor classifier with training-only variance scaling. Top-vote ties favor the smallest class ID.
3. Compute one minus the true-class vote share on calibration rows. Select the score at one-based rank ceil((n + 1) × 0.9), using infinity if the rank exceeds n.
4. Include every candidate whose score is at most the threshold. Compare one shared threshold with thresholds estimated separately within each class. Aggregate counts over test appearances.

The nominal coverage interpretation assumes exchangeability. Small class samples and discrete vote fractions produce conservative thresholds. The splits reuse observations, so the 4,400 test appearances are dependent. These results do not establish performance on new regions or vintages.

## Reproduce

Use Node.js 22 or 24. No package installation or API credentials required.

```sh
node --test model.test.mjs
node run.mjs
```

Tests run offline. The first experiment downloads the CSV and verifies SHA-256 before caching it locally. If the upstream data changes, the loader stops to prevent silent changes in the benchmark. See [data.mjs](data.mjs) for the source URL and digest.
