"use strict";

(() => {
  const observations = 50;
  const dimension = 200;
  const iterations = 320;
  const dot = (left, right) => left.reduce((sum, value, i) => sum + value * right[i], 0);
  const length = vector => Math.sqrt(dot(vector, vector));
  const maxAbs = vector => vector.reduce((max, value) => Math.max(max, Math.abs(value)), 0);
  const distance = (left, right) => length(left.map((value, i) => value - right[i]));
  const soft = (value, cutoff) => Math.sign(value) * Math.max(0, Math.abs(value) - cutoff);

  function gaussianGenerator(seed) {
    function uniform() {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return (seed + 0.5) / 4294967296;
    }
    return {
      uniform,
      normal: () => Math.sqrt(-2 * Math.log(uniform())) * Math.cos(2 * Math.PI * uniform()),
    };
  }

  function generate(seed) {
    const sample = gaussianGenerator(seed);
    const active = new Set();
    while (active.size < 5) active.add(Math.floor(sample.uniform() * dimension));
    const truth = Float64Array.from({ length: dimension }, (_, i) => active.has(i) ? sample.normal() : 0);
    const matrix = Array.from({ length: observations }, () => Float64Array.from({ length: dimension }, sample.normal));
    const measurements = Float64Array.from(matrix, row => dot(row, truth) + Math.sqrt(0.1) * sample.normal());
    return { matrix, measurements, truth };
  }

  function transposeProduct(matrix, vector) {
    const product = new Float64Array(dimension);
    for (let row = 0; row < matrix.length; row++) {
      const entry = vector[row];
      const coefficients = matrix[row];
      for (let col = 0; col < dimension; col++) product[col] += coefficients[col] * entry;
    }
    return product;
  }

  function product(matrix, vector) {
    const result = new Float64Array(matrix.length);
    for (let i = 0; i < matrix.length; i++) {
      let total = 0;
      for (let j = 0; j < dimension; j++) total += matrix[i][j] * vector[j];
      result[i] = total;
    }
    return result;
  }

  function choleskySolver(gram, diagonal) {
    const factor = gram.map(() => new Float64Array(gram.length));
    for (let i = 0; i < gram.length; i++) {
      for (let j = 0; j <= i; j++) {
        let value = gram[i][j] + (i === j ? diagonal : 0);
        for (let k = 0; k < j; k++) value -= factor[i][k] * factor[j][k];
        factor[i][j] = i === j ? Math.sqrt(value) : value / factor[j][j];
      }
    }
    return vector => {
      const solution = vector.slice();
      for (let i = 0; i < factor.length; i++) {
        for (let j = 0; j < i; j++) solution[i] -= factor[i][j] * solution[j];
        solution[i] /= factor[i][i];
      }
      for (let i = factor.length - 1; i >= 0; i--) {
        for (let j = i + 1; j < factor.length; j++) solution[i] -= factor[j][i] * solution[j];
        solution[i] /= factor[i][i];
      }
      return solution;
    };
  }

  function approximateReference(proximal, certificate) {
    let x = new Float64Array(dimension);
    let y = x;
    let momentum = 1;
    let gap = Infinity;
    for (let i = 1; i <= 3500; i++) {
      const next = proximal(y);
      if (i % 25 === 0) {
        gap = certificate(next);
        if (gap <= 1e-6) return { x: next, gap };
      }
      const nextMomentum = (1 + Math.sqrt(1 + 4 * momentum ** 2)) / 2;
      y = next.map((value, j) => value + (momentum - 1) / nextMomentum * (value - x[j]));
      momentum = nextMomentum;
      x = next;
    }
    return { x, gap };
  }

  function simulate(lambdaScale, rhoScale, seed = 440) {
    const { matrix, measurements, truth } = generate(seed);
    const atr = transposeProduct(matrix, measurements);
    const lambda = lambdaScale * maxAbs(atr);
    const gram = matrix.map(row => Float64Array.from(matrix, column => dot(row, column)));
    const lipschitzBound = Math.max(...gram.map(row => row.reduce((sum, value) => sum + Math.abs(value), 0)));
    const rho = rhoScale * lipschitzBound;
    const step = 1 / lipschitzBound;
    const solve = choleskySolver(gram, rho);
    const residual = x => product(matrix, x).map((value, i) => value - measurements[i]);
    const gradient = x => transposeProduct(matrix, residual(x));
    const objective = (x, r = residual(x)) => 0.5 * dot(r, r) + lambda * x.reduce((sum, v) => sum + Math.abs(v), 0);
    const proximal = x => {
      const grad = gradient(x);
      return x.map((value, i) => soft(value - step * grad[i], step * lambda));
    };
    const certificate = x => {
      const r = residual(x);
      const scale = Math.min(1, lambda / maxAbs(transposeProduct(matrix, r)));
      const v = r.map(value => scale * value);
      const dual = -0.5 * dot(v, v) - dot(measurements, v);
      return Math.max(0, objective(x, r) - dual);
    };

    const reference = approximateReference(proximal, certificate);
    const referenceValue = objective(reference.x);
    const curves = Array.from({ length: 3 }, () => ({ truth: [], reference: [], objective: [] }));

    function measure(series, x) {
      series.truth.push(distance(x, truth));
      series.reference.push(distance(x, reference.x));
      series.objective.push(Math.max(0, objective(x) - referenceValue));
    }

    let pg = new Float64Array(dimension);
    let z = new Float64Array(dimension);
    let u = new Float64Array(dimension);
    let sub = new Float64Array(dimension);
    for (let k = 0; k <= iterations; k++) {
      measure(curves[0], pg);
      measure(curves[1], z);
      measure(curves[2], sub);
      if (k === iterations) break;
      pg = proximal(pg);
      const rhs = atr.map((value, i) => value + rho * (z[i] - u[i]));
      const correction = transposeProduct(matrix, solve(product(matrix, rhs)));
      const x = rhs.map((value, i) => (value - correction[i]) / rho);
      z = x.map((value, i) => soft(value + u[i], lambda / rho));
      u = u.map((value, i) => value + x[i] - z[i]);
      const grad = gradient(sub);
      const alpha = step / (1 + k / 40) ** 0.75;
      sub = sub.map((value, i) => value - alpha * (grad[i] + lambda * Math.sign(value)));
    }
    return { lambda, referenceGap: reference.gap, curves };
  }

  window.OptiSparseRecovery = { simulate, iterations };
})();
