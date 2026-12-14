"use strict";

(() => {
  const ink = "#1b3433";
  const softInk = "#526d68";
  const grid = "#dfe9e3";
  const teal = "#007f70";
  const coral = "#bd5337";
  const blue = "#416f9f";
  const green = "#bce1cc";
  const tau = Math.PI * 2;
  const mounted = new WeakMap();
  const fmt = (value, digits = 2) => Number(value).toFixed(digits);
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const threshold = (value, cutoff) => Math.sign(value) * Math.max(0, Math.abs(value) - cutoff);
  const range = (key, label, min, max, step, value, digits = 2) => ({ key, label, min, max, step, value, digits });
  const select = (key, label, choices, value) => ({ key, label, choices, value });
  const steps = (limit, draw) => Array.from({ length: limit + 1 }, (_, i) => draw(i));

  function surface(canvas) {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 5 || height < 5) return null;
    const scale = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    return { ctx, width, height };
  }

  function graph(view, limits, options = {}) {
    const { ctx, width, height } = view;
    const [x0, x1, y0, y1] = limits;
    const padding = options.small ? 7 : options.dark && width < 540 ? 12 : 30;
    let w = width - 2 * padding;
    let h = height - 2 * padding;
    if (options.square) {
      const scale = Math.min(w / (x1 - x0), h / (y1 - y0));
      w = scale * (x1 - x0);
      h = scale * (y1 - y0);
    }
    const left = (width - w) / 2;
    const bottom = (height + h) / 2;
    const X = value => left + (value - x0) * w / (x1 - x0);
    const Y = value => bottom - (value - y0) * h / (y1 - y0);
    const coords = point => [X(point[0]), Y(point[1])];
    const axisStyle = options.dark ? "#40645e" : "#a6bab1";
    const gridStyle = options.dark ? "#254943" : grid;

    function line(points, color, lineWidth = 1.5, dash = []) {
      if (!points.length) return;
      ctx.beginPath();
      ctx.setLineDash(dash);
      ctx.lineWidth = lineWidth;
      ctx.strokeStyle = color;
      points.forEach((point, index) => {
        const [x, y] = coords(point);
        if (index) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      });
      ctx.stroke();
      ctx.setLineDash([]);
    }

    function fill(points, color) {
      if (!points.length) return;
      ctx.beginPath();
      for (const [i, point] of points.entries()) {
        const [x, y] = coords(point);
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }

    function dot(point, color, radius = 4) {
      const [x, y] = coords(point);
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = options.dark ? "#092822" : "#fff";
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }

    function arrow(start, finish, color, lineWidth = 2, dash = []) {
      const [x0, y0] = coords(start);
      const [x1, y1] = coords(finish);
      const length = Math.hypot(x1 - x0, y1 - y0);
      if (length < 3) return;
      line([start, finish], color, lineWidth, dash);
      const angle = Math.atan2(y1 - y0, x1 - x0);
      const head = Math.min(9, length * 0.6);
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x1 - head * Math.cos(angle - 0.43), y1 - head * Math.sin(angle - 0.43));
      ctx.lineTo(x1 - head * Math.cos(angle + 0.43), y1 - head * Math.sin(angle + 0.43));
      ctx.closePath();
      ctx.fill();
    }

    function label(point, value, color = softInk, offset = [7, -7]) {
      if (options.small) return;
      const [x, y] = coords(point);
      ctx.fillStyle = color;
      ctx.font = '12px "Microsoft YaHei", sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(value, x + offset[0], y + offset[1]);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 1, bottom - h - 1, w + 2, h + 2);
    ctx.clip();
    const xTicks = options.xticks || 8;
    const yTicks = options.yticks || 6;
    for (let i = 0; i <= xTicks; i++) {
      const x = x0 + i * (x1 - x0) / xTicks;
      line([[x, y0], [x, y1]], gridStyle, 0.9);
    }
    for (let i = 0; i <= yTicks; i++) {
      const y = y0 + i * (y1 - y0) / yTicks;
      line([[x0, y], [x1, y]], gridStyle, 0.9);
    }
    line([[x0, clamp(0, y0, y1)], [x1, clamp(0, y0, y1)]], axisStyle, 1.1);
    line([[clamp(0, x0, x1), y0], [clamp(0, x0, x1), y1]], axisStyle, 1.1);

    function end(xLabel, yLabel) {
      ctx.restore();
      const labelColor = options.dark ? "#a4c9bc" : softInk;
      label([x1, clamp(0, y0, y1)], xLabel, labelColor, [-14, 18]);
      label([clamp(0, x0, x1), y1], yLabel, labelColor, [6, 10]);
    }
    return { line, fill, dot, arrow, label, end };
  }

  const curve = (fn, a, b, n = 100) => steps(n, i => {
    const x = a + (b - a) * i / n;
    return [x, fn(x)];
  });
  const ellipse = (a, b) => steps(96, i => [a * Math.cos(tau * i / 96), b * Math.sin(tau * i / 96)]);

  function interpolate(view, values, small) {
    const f = values.shape === "square" ? x => x * x : x => x ** 4 - 2 * x * x;
    const x = 2 * values.mix - 1;
    const height = f(1);
    const axes = graph(view, [-1.8, 1.8, -1.4, 3.5], { small });
    axes.line(curve(f, -1.8, 1.8), teal, 2.5);
    axes.line([[-1, height], [1, height]], coral, 2);
    axes.line([[x, height], [x, f(x)]], blue, 1.8, [4, 4]);
    axes.dot([-1, height], coral);
    axes.dot([1, height], coral);
    axes.dot([x, f(x)], teal, 5);
    axes.end("x", "f(x)");
    return [["弦上的值", fmt(height, 3)], ["函数值", fmt(f(x), 3)], ["弦高 − 函数值", fmt(height - f(x), 3)]];
  }

  function balls(view, values, small, exam = false) {
    const radius = exam ? 2 : 1;
    const p = exam ? Infinity : Number(values.p);
    const t = exam ? 0.5 : values.mix;
    const bound = radius * 1.36;
    const points = steps(128, i => {
      const x = Math.cos(tau * i / 128);
      const y = Math.sin(tau * i / 128);
      const length = p === Infinity ? Math.max(Math.abs(x), Math.abs(y)) : (Math.abs(x) ** p + Math.abs(y) ** p) ** (1 / p);
      return [radius * x / length, radius * y / length];
    });
    const point = [radius * (1 - t), radius * t];
    const norm = p === Infinity ? Math.max(...point) : (point[0] ** p + point[1] ** p) ** (1 / p);
    const axes = graph(view, [-bound, bound, -bound, bound], { square: true, small });
    axes.fill(points, "#d5ebdf");
    axes.line(points, teal, 2.2);
    axes.line([[radius, 0], [0, radius]], coral, 1.9);
    axes.dot(point, coral, 5);
    axes.label([radius, 0], fmt(radius, 0), softInk, [3, 17]);
    axes.label([0, radius], fmt(radius, 0), softInk, [7, -5]);
    axes.end("x₁", "x₂");
    return [["点", `(${fmt(point[0])}, ${fmt(point[1])})`], ["该点的范数", fmt(norm, 3)], ["球半径", fmt(radius, 0)]];
  }

  function disk(view, values, small) {
    const axes = graph(view, [-1.7, 1.7, -1.6, 1.7], { square: true, small });
    const radius = Math.SQRT2;
    const left = (4 - Math.sqrt(6)) / 5;
    const right = (4 + Math.sqrt(6)) / 5;
    const top = x => Math.sqrt(2 - x * x);
    if (values.layer === "disk") axes.fill(ellipse(radius, radius), green);
    if (values.layer === "all") axes.fill([...curve(top, left, right), [1, 0]], green);
    axes.line(ellipse(radius, radius), teal, 2);
    if (values.layer !== "disk") {
      axes.line(curve(x => 2 - 2 * x, -1.7, 1.7), coral, 1.6, [6, 3]);
      axes.line(curve(x => 2 * x - 2, -1.7, 1.7), blue, 1.6, [6, 3]);
      axes.dot([1, 0], ink);
    }
    if (values.layer === "all") {
      axes.dot([left, top(left)], teal);
      axes.dot([right, top(right)], teal);
    }
    axes.end("x₁", "x₂");
    return [["圆半径", "√2"], ["两条直线的交点", "(1, 0)"], ["填色", values.layer === "all" ? "三个约束同时成立" : values.layer === "disk" ? "仅圆盘" : "查看三条边界"]];
  }

  function linear(view, values, small) {
    const vertices = [[0, 0], [4, 0], [4, 1], [2, 3], [0, 3]];
    const slope = values.angle * Math.PI / 180;
    const x = Math.cos(slope);
    const y = Math.sin(slope);
    const support = Math.max(...vertices.map(([a, b]) => a * x + b * y));
    const optimum = vertices.filter(([a, b]) => Math.abs(a * x + b * y - support) < 1e-8);
    const [a, b] = optimum[0];
    const axes = graph(view, [-0.5, 5, -0.5, 4], { small, square: true });
    axes.fill(vertices, "#d5ebdf");
    axes.line([...vertices, vertices[0]], teal, 2.3);
    axes.line([[a - 7 * y, b + 7 * x], [a + 7 * y, b - 7 * x]], coral, 1.6, [5, 4]);
    axes.line([[1, 1], [1 + x, 1 + y]], ink, 2);
    axes.dot([1 + x, 1 + y], ink, 3);
    if (optimum.length > 1) axes.line(optimum, coral, 4);
    for (const vertex of optimum) axes.dot(vertex, coral, 5);
    axes.end("x₁", "x₂");
    return [["原模型", "最大化目标方向的投影"], ["目标值", fmt(support, 3)], ["最优位置", optimum.map(point => `(${point.join(", ")})`).join(" ↔ ")]];
  }

  function dual(view, values, small) {
    const fun = nu => -nu * nu / 4 - 2 * nu;
    const funValue = fun(values.nu);
    const axes = graph(view, [-11, 3, -8.5, 5.5], { small });
    axes.line(curve(fun, -11, 3), teal, 2.6);
    axes.line([[-11, 4], [3, 4]], coral, 1.6, [6, 4]);
    axes.line([[values.nu, funValue], [values.nu, 4]], blue, 1.7, [4, 4]);
    axes.dot([-4, 4], coral, 5);
    axes.dot([values.nu, funValue], teal, 5);
    axes.label([-10.4, 4], "p* = 4", coral);
    axes.label([-4, 4], "ν* = −4", coral, [5, 20]);
    axes.end("ν", "g(ν)");
    return [["对偶下界 g(ν)", fmt(funValue, 3)], ["原最优值", "4"], ["当前间隙", fmt(4 - funValue, 3)]];
  }

  function water(view, values, small) {
    const floors = [0.8, 1.8, 2.4, 3.6, 4.7];
    const budget = values.budget;
    let lo = floors[0];
    let hi = lo + budget;
    for (let i = 0; i < 35; i++) {
      const mid = (lo + hi) / 2;
      if (floors.reduce((sum, floor) => sum + Math.max(0, mid - floor), 0) < budget) lo = mid;
      else hi = mid;
    }
    const level = (lo + hi) / 2;
    const amounts = floors.map(floor => Math.max(0, level - floor));
    const axes = graph(view, [-0.24, 5.24, 0, 6], { small, xticks: 5 });
    for (const [i, floor] of floors.entries()) {
      axes.fill([[i, 0], [i + 0.9, 0], [i + 0.9, floor], [i, floor]], "#d8e3df");
      if (amounts[i] > 1e-6) {
        axes.fill([[i, floor], [i + 0.9, floor], [i + 0.9, level], [i, level]], "#92d8c1");
        axes.label([i + 0.13, (floor + level) / 2], fmt(amounts[i], 1), ink, [0, 4]);
      }
      axes.line([[i, floor], [i + 0.9, floor]], teal, 2);
      axes.label([i + 0.22, 0], `信道${i + 1}`, softInk, [0, 18]);
    }
    axes.line([[-0.15, level], [5.1, level]], coral, 2, [5, 4]);
    axes.end("", "高度");
    return [["水位 η", fmt(level, 3)], ["分配 x", amounts.map(value => fmt(value, 2)).join(" / ")], ["有效信道", String(amounts.filter(value => value > 1e-6).length)]];
  }

  function descentPath(values, count, start = [-3.05, 1.7]) {
    const points = [start];
    const kappa = values.kappa;
    for (let i = 0; i < count; i++) {
      const [x, y] = points.at(-1);
      if (values.method === "newton") {
        points.push([0, 0]);
        continue;
      }
      const gg = x * x + (kappa * y) ** 2;
      const alpha = values.method === "exact"
        ? gg / (x * x + kappa ** 3 * y * y || 1)
        : values.alpha ?? 2 * values.ratio / kappa;
      points.push([x * (1 - alpha), y * (1 - alpha * kappa)]);
    }
    return points;
  }

  function plotDescent(view, path, kappa, { small, dark = false, color, yLimit = 2.7 }) {
    const axes = graph(view, [-4, 4, -yLimit, yLimit], { small, dark, square: true });
    const contours = [0.5, 1.5, 3.5, 6.5, 10, 15, 22, 30];
    for (const height of contours) {
      axes.line(ellipse(Math.sqrt(2 * height), Math.sqrt(2 * height / kappa)), dark ? "#577c64" : "#8db7a2", 1.2);
    }
    axes.line(path, color, dark ? 2.8 : 2.2);
    for (const point of path) axes.dot(point, color, 3.4);
    const point = path.at(-1);
    axes.dot([0, 0], dark ? "#fff" : teal, 5);
    if (Math.abs(point[0]) < 3.95 && Math.abs(point[1]) < yLimit - 0.05) axes.dot(point, color, 5.4);
    axes.label([0, 0], "x*", dark ? "#d9e6d7" : teal);
    axes.end("x₁", "x₂");
  }

  function descent(view, values, small, dark = false) {
    const { kappa, frame } = values;
    const path = descentPath(values, frame);
    plotDescent(view, path, kappa, { small, dark, color: dark ? "#dcf894" : coral });
    const point = path.at(-1);
    return [["迭代", String(values.frame)], ["位置 x", `(${fmt(point[0], 3)}, ${fmt(point[1], 3)})`],
      ["目标值 f(x)", fmt((point[0] ** 2 + kappa * point[1] ** 2) / 2, 4)]];
  }

  function springComparison(view, values, small) {
    const { ctx, width, height } = view;
    const { alphaA, alphaB, y, frame } = values;
    const kappa = 16;
    const yLimit = 3.7;
    const stacked = !small && width < 540;
    const gap = small ? 2 : 10;
    const heading = small ? 0 : 34;
    const panelWidth = stacked ? width : (width - gap) / 2;
    const panelHeight = stacked ? (height - gap) / 2 : height;
    const factors = [];
    const positions = [];
    for (const [index, [name, alpha, color]] of [["A", alphaA, teal], ["B", alphaB, coral]].entries()) {
      const path = descentPath({ kappa, alpha }, frame, [-3.05, y]);
      const point = path.at(-1);
      const factor = 1 - alpha * kappa;
      ctx.save();
      ctx.translate(stacked ? 0 : index * (panelWidth + gap), stacked ? index * (panelHeight + gap) : 0);
      ctx.beginPath();
      ctx.rect(0, 0, panelWidth, panelHeight);
      ctx.clip();
      ctx.fillStyle = index === 0 ? "#eff6ef" : "#fbf4ea";
      ctx.fillRect(0, 0, panelWidth, panelHeight);
      if (!small) {
        ctx.fillStyle = color;
        ctx.font = '600 14px "Microsoft YaHei", sans-serif';
        ctx.textAlign = "center";
        ctx.fillText(`${name}   α = ${fmt(alpha, 3)}`, panelWidth / 2, 23);
      }
      ctx.translate(0, heading);
      plotDescent({ ctx, width: panelWidth, height: panelHeight - heading }, path, kappa, { small, color, yLimit });
      ctx.restore();
      factors.push([`${name} · 纵向倍率 1−16α`, fmt(factor, 3)]);
      positions.push([`${name} · 纵坐标 yₖ`, fmt(point[1], 4) + (Math.abs(point[1]) > yLimit ? "（超出图框）" : "")]);
    }
    return [...factors, ...positions];
  }

  function armijo(view, values, small) {
    const phi = alpha => 2 * (1 - 4 * alpha) ** 2;
    const upper = alpha => 2 - 16 * values.c * alpha;
    const allowed = alpha => phi(alpha) <= upper(alpha) + 1e-10;
    const alpha = values.shrink ** values.frame;
    const axes = graph(view, [-0.04, 1.02, -2.1, 20], { small });
    axes.line(curve(phi, 0, 1), teal, 2.6);
    axes.line(curve(upper, 0, 1), coral, 1.6, [5, 4]);
    axes.line([[alpha, phi(alpha)], [alpha, upper(alpha)]], blue, 1, [3, 3]);
    axes.dot([alpha, phi(alpha)], allowed(alpha) ? teal : coral, 5);
    axes.end("α", "φ(α)");
    return [["试探步长", fmt(alpha, 4)], ["试探值 / 上界", `${fmt(phi(alpha), 3)} / ${fmt(upper(alpha), 3)}`],
      ["测试结果", allowed(alpha) ? "通过充分下降" : "回缩并重试"]];
  }

  function soft(view, values, small) {
    const out = threshold(values.input, values.cutoff);
    const axes = graph(view, [-4, 4, -4, 4], { square: true, small });
    axes.fill([[-values.cutoff, -4], [values.cutoff, -4], [values.cutoff, 4], [-values.cutoff, 4]], "#e1eee7");
    axes.line([[-4, -4], [4, 4]], blue, 1.4, [5, 4]);
    axes.line([[-4, threshold(-4, values.cutoff)], [-values.cutoff, 0],
      [values.cutoff, 0], [4, threshold(4, values.cutoff)]], teal, 2.6);
    axes.line([[values.input, 0], [values.input, out], [0, out]], coral, 1.5, [4, 3]);
    axes.dot([values.input, out], coral, 5);
    axes.end("v", "S(v)");
    return [["输入 v", fmt(values.input)], ["阈值", fmt(values.cutoff)], ["输出", fmt(out, 3)]];
  }

  function trace(view, series, max, small, yLabel, extra = {}) {
    const palette = [teal, coral, blue];
    const high = extra.high ?? Math.max(...series.flat(), 0.5) * 1.13;
    const low = extra.low ?? Math.min(...series.flat(), 0);
    const axes = graph(view, [0, max, low, high], { small, xticks: extra.xticks || 6 });
    if (extra.target !== undefined) axes.line([[0, extra.target], [max, extra.target]], softInk, 1.25, [5, 4]);
    for (const [i, values] of series.entries()) {
      const points = values.map((y, j) => [j, y]);
      axes.line(points, palette[i], 2.3);
      axes.dot(points.at(-1), palette[i], 4.7);
    }
    axes.end(extra.xLabel || "k", yLabel);
  }

  function penalty(view, values, small) {
    const rho = values.rho;
    const n = values.frame;
    const plain = steps(n, i => 2 / (1 + (i + 1) * rho));
    const alm = steps(n, i => 2 / (1 + rho) ** (i + 1));
    trace(view, [plain, alm], 14, small, "残差", { high: 1.7 });
    return [["罚函数残差", fmt(plain.at(-1), 5)], ["ALM 残差", fmt(alm.at(-1), 5)],
      ["ALM 乘子", fmt(2 - 2 / (1 + rho) ** (n + 1), 4)]];
  }

  function admm(view, values, small) {
    const { rho, lambda, frame } = values;
    const xs = [0];
    const zs = [0];
    let u = 0;
    for (let i = 0; i < frame; i++) {
      const x = (3 + rho * (zs.at(-1) - u)) / (1 + rho);
      const z = threshold(x + u, lambda / rho);
      u += x - z;
      xs.push(x);
      zs.push(z);
    }
    const target = threshold(3, lambda);
    trace(view, [xs, zs], 18, small, "x, z", { high: 3.35, target });
    const s = frame ? rho * Math.abs(zs.at(-1) - zs.at(-2)) : 0;
    return [["当前 x / z", `${fmt(xs.at(-1), 3)} / ${fmt(zs.at(-1), 3)}`],
      ["原始残差 |x − z|", fmt(Math.abs(xs.at(-1) - zs.at(-1)), 4)], ["对偶残差", frame ? fmt(s, 4) : "—"]];
  }

  function sinkhorn(view, values, small) {
    const a = [0.38, 0.22, 0.24, 0.16];
    const b = [0.15, 0.26, 0.19, 0.40];
    const kernel = a.map((_, i) => b.map((_, j) => Math.exp(-((i - j) ** 2) / values.epsilon)));
    const sum = vector => vector.reduce((total, v) => total + v, 0);
    let u = a.map(() => 1);
    let v = b.map(() => 1);
    for (let k = 0; k < values.frame; k++) {
      u = a.map((mass, i) => mass / sum(v.map((scale, j) => kernel[i][j] * scale)));
      v = b.map((mass, j) => mass / sum(u.map((scale, i) => kernel[i][j] * scale)));
    }
    const plan = u.map((left, i) => v.map((right, j) => left * kernel[i][j] * right));
    const rows = plan.map(sum);
    const cols = b.map((_, j) => sum(plan.map(row => row[j])));
    const { ctx, width, height } = view;
    const size = Math.min((width - (small ? 10 : 140)) / 4, (height - (small ? 10 : 70)) / 4);
    const left = (width - 4 * size) / 2;
    const top = (height - 4 * size) / 2;
    const peak = Math.max(...plan.flat());
    ctx.textAlign = "center";
    ctx.font = '12px "Microsoft YaHei", sans-serif';
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const intensity = plan[i][j] / peak;
        const x = left + j * size;
        const y = top + i * size;
        ctx.fillStyle = `rgba(0, 127, 112, ${0.06 + 0.9 * intensity})`;
        ctx.fillRect(x + 2, y + 2, Math.max(0, size - 4), Math.max(0, size - 4));
        if (!small) {
          ctx.fillStyle = intensity > 0.58 ? "#fff" : ink;
          ctx.fillText(fmt(plan[i][j], 3), x + size / 2, y + size / 2 + 4);
        }
      }
      if (!small) {
        ctx.fillStyle = softInk;
        ctx.fillText(`a${i + 1} ${fmt(a[i])}`, left - 33, top + (i + 0.5) * size + 4);
        ctx.fillText(`b${i + 1} ${fmt(b[i])}`, left + (i + 0.5) * size, top - 10);
      }
    }
    const error = (observed, desired) => sum(observed.map((mass, i) => Math.abs(mass - desired[i])));
    return [["已缩放轮数", String(values.frame)], ["行边缘 ℓ₁ 误差", fmt(error(rows, a), 5)], ["列边缘 ℓ₁ 误差", fmt(error(cols, b), 5)]];
  }

  function randomSeed(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function stochastic(view, values, small) {
    const sample = randomSeed(42);
    const centers = [-3, -1.5, 1.5, 3];
    const noisy = [3.6];
    const exact = [3.6];
    for (let k = 0; k < values.frame; k++) {
      const rate = values.decay === "fixed" ? values.rate : values.rate / (1 + 0.12 * k);
      const batch = steps(values.batch - 1, () => centers[Math.floor(sample() * centers.length)]);
      const g = noisy.at(-1) - batch.reduce((sum, x) => sum + x, 0) / values.batch;
      noisy.push(noisy.at(-1) - rate * g);
      exact.push(exact.at(-1) * (1 - rate));
    }
    trace(view, [exact, noisy], 100, small, "x(k)", { low: -3.25, high: 4.05, target: 0 });
    return [["样本数 / 步", String(values.batch)], ["SGD 当前误差", fmt(Math.abs(noisy.at(-1)), 4)],
      ["全梯度参考误差", fmt(Math.abs(exact.at(-1)), 4)]];
  }

  function variance(view, values, small) {
    const sample = randomSeed(71);
    const weights = [0.4, 0.9, 1.4, 2.3];
    const centers = [-3, -1, 2, 3];
    const trueGrad = x => weights.reduce((sum, weight, i) => sum + weight * (x - centers[i]), 0) / 4;
    const optimum = weights.reduce((sum, weight, i) => sum + weight * centers[i], 0) / weights.reduce((sum, weight) => sum + weight, 0);
    let snapshot = 4;
    let snapshotGradient = trueGrad(snapshot);
    const sgd = [4];
    const svrg = [4];
    for (let k = 0; k < values.frame; k++) {
      if (k % values.period === 0) {
        snapshot = svrg.at(-1);
        snapshotGradient = trueGrad(snapshot);
      }
      const i = Math.floor(sample() * 4);
      sgd.push(sgd.at(-1) - values.rate * weights[i] * (sgd.at(-1) - centers[i]));
      svrg.push(svrg.at(-1) - values.rate * (weights[i] * (svrg.at(-1) - snapshot) + snapshotGradient));
    }
    const logErrors = series => series.map(x => Math.log10(Math.max(1e-6, Math.abs(x - optimum))));
    trace(view, [logErrors(svrg), logErrors(sgd)], 80, small, "log₁₀ 误差", { low: -6, high: 1 });
    return [["SVRG 距最优解", fmt(Math.abs(svrg.at(-1) - optimum), 6)], ["SGD 距最优解", fmt(Math.abs(sgd.at(-1) - optimum), 6)],
      ["快照 x̃", fmt(snapshot, 3)]];
  }

  function tracking(view, values, small) {
    const target = [0];
    const compensate = [1];
    const naive = [1];
    const dt = 0.05;
    const f = t => Math.sin(t);
    for (let k = 0; k < values.frame; k++) {
      const y = naive.at(-1);
      naive.push(y + dt * values.gamma * (f(k * dt) - y));
      target.push(f((k + 1) * dt));
      compensate.push(target.at(-1) + Math.exp(-values.gamma * (k + 1) * dt));
    }
    trace(view, [compensate, naive, target], 160, small, "状态", { low: -1.25, high: 1.6, xLabel: "采样 k" });
    return [["时间 t", fmt(values.frame * dt)], ["含时变项误差", fmt(Math.abs(compensate.at(-1) - target.at(-1)), 4)],
      ["仅反馈误差", fmt(Math.abs(naive.at(-1) - target.at(-1)), 4)]];
  }

  function commandProjection(view, values, small) {
    const { vx, vy, budget } = values;
    const requested = [vx, vy];
    const magnitude = Math.abs(vx) + Math.abs(vy);
    // In two dimensions the projection has either two active magnitudes or one.
    const cutoff = magnitude <= budget ? 0 : Math.max((magnitude - budget) / 2, Math.max(Math.abs(vx), Math.abs(vy)) - budget);
    const feasible = requested.map(value => threshold(value, cutoff));
    const boundary = [[budget, 0], [0, budget], [-budget, 0], [0, -budget], [budget, 0]];
    const axes = graph(view, [-3.65, 3.65, -3.65, 3.65], { small, square: true });
    axes.fill(boundary, "#d3eadd");
    axes.line(boundary, teal, 2);
    axes.arrow([0, 0], requested, coral, 2, [5, 3]);
    axes.arrow([0, 0], feasible, teal, 2.5);
    axes.line([requested, feasible], blue, 1.5, [3, 3]);
    axes.dot(requested, coral, 4.2);
    axes.dot(feasible, teal, 4.8);
    axes.end("vₓ", "vᵧ");
    return [
      ["最接近期望的指令", `(${feasible.map(value => fmt(value)).join(", ")})`],
      ["已用预算", `${fmt(Math.abs(feasible[0]) + Math.abs(feasible[1]))} / ${fmt(budget)}`],
      ["修改量 ‖u − v‖₂", fmt(Math.hypot(feasible[0] - vx, feasible[1] - vy), 3)],
    ];
  }

  function networkConsensus(view, values, small) {
    const edges = {
      chain: [[0, 1], [1, 2]],
      triangle: [[0, 1], [1, 2], [0, 2]],
      broken: [[0, 1]],
    }[values.topology];
    let state = [2, 4, 9];
    const history = state.map(value => [value]);
    for (let k = 0; k < values.frame; k++) {
      const next = state.slice();
      for (const [a, b] of edges) {
        const delta = values.rate * (state[b] - state[a]);
        next[a] += delta;
        next[b] -= delta;
      }
      state = next;
      state.forEach((value, index) => history[index].push(value));
    }
    const { ctx, width, height } = view;
    const strip = small ? height : height * 0.4;
    const positions = [[0.17 * width, 0.57 * strip], [0.5 * width, 0.27 * strip], [0.83 * width, 0.57 * strip]];
    const colors = [teal, coral, blue];
    ctx.strokeStyle = "#8fb0a3";
    ctx.lineWidth = small ? 1.45 : 3;
    for (const [a, b] of edges) {
      ctx.beginPath();
      ctx.moveTo(...positions[a]);
      ctx.lineTo(...positions[b]);
      ctx.stroke();
    }
    const radius = small ? 6 : clamp(width / 18, 15, 23);
    for (const [i, [x, y]] of positions.entries()) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, tau);
      ctx.fillStyle = colors[i];
      ctx.fill();
      if (!small) {
        ctx.textAlign = "center";
        ctx.font = '600 12px "Cascadia Mono", monospace';
        ctx.fillStyle = "white";
        ctx.fillText(fmt(state[i], 1), x, y + 4);
        ctx.fillStyle = softInk;
        ctx.fillText("ABC"[i], x, y + radius + 17);
      }
    }
    if (!small) {
      ctx.save();
      ctx.translate(0, strip);
      trace({ ctx, width, height: height - strip }, history, 20, false, "节点读数", { low: 0, high: 10, target: 5 });
      ctx.restore();
    }
    const average = state.reduce((total, value) => total + value, 0) / state.length;
    return [
      ["节点 A / B / C", state.map(value => fmt(value, 2)).join(" / ")],
      ["总体平均", fmt(average, 2)],
      ["最大节点差", fmt(Math.max(...state) - Math.min(...state), 3)],
    ];
  }

  function robotArm(view, values, small) {
    const q1 = values.shoulder * Math.PI / 180;
    const q2 = values.elbow * Math.PI / 180;
    const q12 = q1 + q2;
    const first = [Math.cos(q1), Math.sin(q1)];
    const second = [Math.cos(q12), Math.sin(q12)];
    const tip = [first[0] + second[0], first[1] + second[1]];
    const rowX = [-tip[1], -second[1]];
    const rowY = [tip[0], second[0]];
    const desired = values.direction === "right" ? [0.6, 0] : [0, 0.6];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
    const a = dot(rowX, rowX) + values.damping ** 2;
    const b = dot(rowX, rowY);
    const c = dot(rowY, rowY) + values.damping ** 2;
    // Compute Jᵀ(JJᵀ + λ²I)⁻¹v by solving the two-dimensional system.
    const determinant = a * c - b * b;
    const dualX = (c * desired[0] - b * desired[1]) / determinant;
    const dualY = (a * desired[1] - b * desired[0]) / determinant;
    const joints = rowX.map((value, i) => value * dualX + rowY[i] * dualY);
    const realised = [dot(rowX, joints), dot(rowY, joints)];
    const move = velocity => tip.map((value, i) => value + 0.75 * velocity[i]);
    const axes = graph(view, [-2.65, 2.65, -2.65, 2.65], { square: true, small });
    axes.line(ellipse(2, 2), "#94b8a9", 1.25, [3, 4]);
    axes.line([[0, 0], first, tip], teal, small ? 2.9 : 5.2);
    axes.dot([0, 0], ink, 6);
    axes.dot(first, teal, 6);
    axes.dot(tip, teal, 5.5);
    axes.arrow(tip, move(desired), blue, 3, [5, 3]);
    axes.arrow(tip, move(realised), coral, 2.2);
    axes.end("x", "y");
    return [
      ["雅可比 |det J|", fmt(Math.abs(Math.sin(q2)), 3)],
      ["关节速度 ‖u‖₂", fmt(Math.hypot(...joints), 3)],
      ["末端速度误差 ‖Ju − v‖₂", fmt(Math.hypot(desired[0] - realised[0], desired[1] - realised[1]), 3)],
    ];
  }

  let sparseCache;
  function sparseRecovery(view, values, small) {
    if (sparseCache?.lambdaScale !== values.lambdaScale) {
      sparseCache = { lambdaScale: values.lambdaScale, data: OptiSparseRecovery.simulate(Number(values.lambdaScale), 0.3) };
    }
    const { curves, referenceGap, lambda } = sparseCache.data;
    const k = 5 * values.frame;
    const points = curves.map(curve => curve[values.metric]);
    const high = Math.max(...points.flat()) * 1.1 || 1;
    const yLabel = { truth: "真值误差", reference: "参考解误差", objective: "目标差" }[values.metric];
    trace(view, points.map(array => array.slice(0, k + 1)), OptiSparseRecovery.iterations, small, yLabel, { high });
    return [["迭代 / λ", `${k} / ${fmt(lambda, 3)}`], ["PG / ADMM / 次梯度", points.map(array => fmt(array[k], 3)).join(" / ")],
      ["参考解原对偶间隙", referenceGap.toExponential(2)]];
  }

  const catalog = {
    convex: {
      title: "弦何时位于曲线上方",
      description: "拖动凸组合权重，比较沿弦插值和函数值，切换凸函数与反例。",
      chapter: "convex", draw: interpolate, legend: [[teal, "函数"], [coral, "弦"]],
      controls: [select("shape", "函数", [["square", "x²"], ["double", "x⁴ − 2x²"]], "square"), range("mix", "凸组合权重", 0, 1, 0.01, 0.5)],
    },
    balls: {
      title: "范数球与线段",
      description: "切换范数，观察单位球的形状和凸组合的范数。",
      chapter: "convex", draw: balls, legend: [[teal, "球边界"], [coral, "凸组合"]],
      controls: [select("p", "范数", [["1", "ℓ₁"], ["2", "ℓ₂"], ["4", "ℓ₄"], ["Infinity", "ℓ∞"]], "2"), range("mix", "组合权重", 0, 1, 0.01, 0.5)],
    },
    linear: {
      title: "支撑线如何找到 LP 的解",
      description: "旋转目标方向，观察支撑线接触顶点或一整条边。",
      chapter: "convex", draw: linear, legend: [[teal, "可行多面体"], [coral, "最优支撑线"]],
      controls: [range("angle", "目标方向（度）", 0, 90, 1, 35, 0)],
    },
    commands: {
      title: "共享驱动力下的可行指令",
      description: "调整期望速度和总预算，比较期望点与菱形可行域上的最近点。",
      chapter: "convex", draw: commandProjection, legend: [[teal, "可行与执行指令"], [coral, "期望指令"], [blue, "投影距离"]],
      controls: [
        range("budget", "总驱动预算", 0.25, 3.5, 0.05, 2),
        range("vx", "期望东向速度", -3.25, 3.25, 0.05, 2.4),
        range("vy", "期望北向速度", -3.25, 3.25, 0.05, 1.6),
      ],
    },
    "exam-box": {
      title: "22 级回忆题 · 无穷范数球", description: "正方形内任意两点的线段仍在球内。",
      exercise: true, draw: (view, values, small) => balls(view, values, small, true), controls: [],
    },
    "exam-disk": {
      title: "22 级回忆题 · 三个约束取交", description: "切换绘图层，核对圆弧与两条直线围成的可行域。",
      exercise: true, draw: disk, controls: [select("layer", "显示", [["disk", "圆盘"], ["lines", "三条边界"], ["all", "公共区域"]], "all")],
    },
    dual: {
      title: "在凹对偶曲线上找最佳下界",
      description: "以回忆卷的二次问题为例，拖动等式乘子并观察对偶间隙。",
      chapter: "duality", draw: dual, legend: [[teal, "对偶函数"], [coral, "原最优值"]],
      controls: [range("nu", "等式乘子 ν", -10, 2, 0.1, -1, 1)],
    },
    water: {
      title: "注水法的水位与活动信道",
      description: "改变总功率，观察哪些信道获得分配、哪些约束处于活动状态。",
      chapter: "duality", draw: water, legend: [[teal, "信道底高"], [coral, "共同水位"]],
      controls: [range("budget", "总功率预算", 0, 12, 0.05, 4)],
    },
    descent: {
      title: "梯度下降与牛顿法的轨迹",
      description: "改变二次函数的条件数与步长，比较椭圆等高线上三种下降方法。",
      chapter: "unconstrained", draw: descent, frames: 18, initial: 5, legend: [[teal, "极小点"], [coral, "迭代轨迹"]],
      controls: [select("method", "更新方法", [["fixed", "固定步长 GD"], ["exact", "精确线搜索 GD"], ["newton", "全步牛顿"]], "fixed"),
        range("kappa", "条件数 κ", 1, 24, 1, 8, 0), range("ratio", "GD 步长比例 α/(2/L)", 0.12, 1.22, 0.01, 0.86)],
    },
    "spring-comparison": {
      title: "两种步长的弹簧轨迹",
      description: "比较同一起点、同一坐标尺度下的两条梯度下降轨迹。调到 0.125 观察收敛边界。",
      chapter: "unconstrained", draw: springComparison, frames: 16, initial: 3, stageClass: "comparison-stage",
      legend: [[teal, "轨迹 A"], [coral, "轨迹 B"]],
      controls: [range("alphaA", "步长 A", 0.025, 0.18, 0.005, 0.1, 3),
        range("alphaB", "步长 B", 0.025, 0.18, 0.005, 0.14, 3),
        range("y", "纵向初值 y₀", -2, 2, 0.1, 1.7, 1)],
    },
    armijo: {
      title: "Armijo 回溯怎样接受一步",
      description: "沿方向考察一维目标。试探点低于充分下降界时即可接受。",
      chapter: "unconstrained", draw: armijo, frames: 8, interval: 420, legend: [[teal, "φ(α)"], [coral, "充分下降上界"]],
      controls: [range("c", "充分下降系数 c₁", 0.05, 0.8, 0.05, 0.25), range("shrink", "回缩比例 β", 0.2, 0.75, 0.05, 0.5)],
    },
    soft: {
      title: "软阈值如何产生零坐标",
      description: "调整输入与阈值，看哪个区间映为零以及保留分量缩小了多少。",
      chapter: "unconstrained", draw: soft, legend: [[teal, "软阈值"], [blue, "恒等映射"]],
      controls: [range("input", "输入 v", -3.7, 3.7, 0.05, 2.45), range("cutoff", "阈值", 0, 3, 0.05, 1.2)],
    },
    penalty: {
      title: "罚函数和 ALM 的可行性误差",
      description: "求解 x = 0 的受约束标量二次问题，对比逐渐加罚和固定罚系数的乘子法。",
      chapter: "constrained", draw: penalty, frames: 14, initial: 5, legend: [[teal, "二次罚函数"], [coral, "固定罚系数 ALM"]],
      controls: [range("rho", "基准罚系数", 0.25, 6, 0.25, 1)],
    },
    admm: {
      title: "ADMM 如何让两个变量一致",
      description: "逐步求解标量 LASSO，观察二次块 x、稀疏块 z 及两个残差。",
      chapter: "constrained", draw: admm, frames: 18, initial: 5, legend: [[teal, "二次块 x"], [coral, "稀疏块 z"]],
      controls: [range("rho", "罚系数 ρ", 0.25, 4, 0.05, 1), range("lambda", "稀疏权重 λ", 0.2, 2.8, 0.05, 1)],
    },
    sinkhorn: {
      title: "Sinkhorn 的运输矩阵",
      description: "逐轮匹配行和列的边缘，观察熵参数如何改变运输集中程度。",
      chapter: "constrained", draw: sinkhorn, frames: 28, initial: 6, controls: [range("epsilon", "熵正则 ε", 0.45, 5, 0.05, 1.4)],
    },
    project: {
      title: "课程大作业 · 稀疏信号恢复",
      description: "固定随机种子 440。用 10 节点共 50 条测量恢复 200 维的 5 稀疏信号，比较邻近梯度、两块 ADMM 和次梯度。",
      chapter: "constrained", draw: sparseRecovery, frames: OptiSparseRecovery.iterations / 5, initial: 40, interval: 75,
      legend: [[teal, "邻近梯度"], [coral, "ADMM"], [blue, "次梯度"]],
      controls: [
        select("lambdaScale", "λ / λmax", [["0.01", "0.01"], ["0.03", "0.03"], ["0.1", "0.1"], ["0.3", "0.3"], ["1", "1"]], "0.1"),
        select("metric", "纵轴指标", [["truth", "到真值的距离"], ["reference", "到参考最优解的距离"], ["objective", "相对参考解的目标差"]], "truth"),
      ],
    },
    "consensus-network": {
      title: "三节点的平均共识",
      description: "改变通信图和更新强度，观察节点读数、平均值与最大差异。",
      chapter: "constrained", draw: networkConsensus, frames: 20, initial: 1,
      legend: [[teal, "节点 A"], [coral, "节点 B"], [blue, "节点 C"]],
      controls: [
        select("topology", "通信连接", [["chain", "链式 A–B–C"], ["triangle", "三节点全相连"], ["broken", "仅连 A–B"]], "chain"),
        range("rate", "邻居更新强度", 0.05, 0.5, 0.05, 0.2),
      ],
    },
    sgd: {
      title: "随机梯度的噪声与批量",
      description: "在同一有限和问题中比较 SGD 与全梯度，检验固定和递减步长的误差行为。",
      chapter: "stochastic", draw: stochastic, frames: 100, initial: 65, interval: 60,
      legend: [[teal, "全梯度"], [coral, "SGD"]], controls: [
        range("batch", "有放回批量", 1, 24, 1, 1, 0), range("rate", "初始步长", 0.02, 0.8, 0.01, 0.24),
        select("decay", "步长策略", [["fixed", "固定"], ["decay", "递减"]], "fixed"),
      ],
    },
    svrg: {
      title: "SVRG 快照如何战胜噪声",
      description: "让两种方法访问同一随机样本序列，观察以对数刻度呈现的误差。",
      chapter: "stochastic", draw: variance, frames: 80, initial: 55, interval: 70,
      legend: [[teal, "SVRG"], [coral, "SGD"]],
      controls: [range("period", "快照间隔", 2, 24, 1, 10, 0), range("rate", "固定步长", 0.02, 0.5, 0.01, 0.17)],
    },
    tracking: {
      title: "零化动力学跟踪移动解",
      description: "比较保留时间导数项的轨迹与仅反馈误差的轨迹，观察相位滞后。",
      chapter: "neuro", draw: tracking, frames: 160, initial: 105, interval: 50,
      legend: [[teal, "含时间导数"], [coral, "仅反馈"], [blue, "移动解"]],
      controls: [range("gamma", "反馈速率 γ", 0.3, 5, 0.05, 1.4)],
    },
    "robot-arm": {
      title: "二连杆的雅可比与阻尼",
      description: "转动肩和肘，改变目标方向与阻尼，看关节需要怎样运动。",
      chapter: "neuro", draw: robotArm, legend: [[teal, "机械臂"], [blue, "期望末端速度"], [coral, "实现的末端速度"]],
      controls: [
        range("shoulder", "肩关节 q₁（度）", -135, 135, 1, 0, 0),
        range("elbow", "肘关节 q₂（度）", -175, 175, 1, 15, 0),
        select("direction", "期望末端方向", [["right", "向右"], ["up", "向上"]], "right"),
        range("damping", "阻尼 λ", 0.05, 0.7, 0.01, 0.15),
      ],
    },
  };

  function startingValues(lab, frame = lab.initial || 0) {
    return { frame, ...Object.fromEntries(lab.controls.map(control => [control.key, control.value])) };
  }

  function thumbnail(id) {
    return `<canvas class="lab-thumb" data-preview="${id}" aria-hidden="true"></canvas>`;
  }

  function setupCanvas(canvas, draw) {
    const redraw = () => {
      const view = surface(canvas);
      if (view) draw(view);
    };
    const observer = new ResizeObserver(redraw);
    observer.observe(canvas);
    redraw();
    return () => observer.disconnect();
  }

  function controlMarkup(control) {
    if (control.choices) {
      return `<label class="lab-control">${control.label}<select data-control="${control.key}">
        ${control.choices.map(([key, title]) => `<option value="${key}"${key === control.value ? " selected" : ""}>${title}</option>`).join("")}</select></label>`;
    }
    return `<label class="lab-control"><span>${control.label}<output data-value="${control.key}">${fmt(control.value, control.digits)}</output></span>
      <input type="range" data-control="${control.key}" min="${control.min}" max="${control.max}" step="${control.step}" value="${control.value}"></label>`;
  }

  function showLab(host) {
    if (mounted.has(host)) return;
    const lab = catalog[host.dataset.lab];
    if (!lab) return;
    const values = startingValues(lab);
    const standalone = host.classList.contains("standalone-lab");
    host.innerHTML = `<figure class="interactive">
      ${standalone ? "" : `<figcaption><strong>${lab.title}</strong><span>${lab.description}</span></figcaption>`}
      ${lab.controls.length ? `<div class="lab-controls">${lab.controls.map(controlMarkup).join("")}</div>` : ""}
      <div class="lab-stage${lab.stageClass ? " " + lab.stageClass : ""}"><canvas role="img" aria-label="${lab.title}。下方显示当前读数。"></canvas></div>
      ${lab.legend ? `<div class="legend">${lab.legend.map(([color, label]) => `<span><i style="--legend:${color}"></i>${label}</span>`).join("")}</div>` : ""}
      ${lab.frames ? `<div class="timeline">
        <button type="button" class="button primary" data-lab-action="play">播放</button>
        <button type="button" class="button secondary" data-lab-action="step">单步</button>
        <button type="button" class="button secondary" data-lab-action="reset">重置</button>
        <label><span>迭代进度 <output data-frame-label></output></span><input type="range" min="0" max="${lab.frames}" step="1" value="${values.frame}" data-frame></label>
      </div>` : ""}
      <dl class="lab-stats"></dl>
    </figure>`;
    const canvas = host.querySelector("canvas");
    const output = host.querySelector(".lab-stats");
    const scrub = host.querySelector("[data-frame]");
    const frameLabel = host.querySelector("[data-frame-label]");
    const play = host.querySelector("[data-lab-action='play']");
    let timer = 0;

    function draw(view) {
      const readout = lab.draw(view, values, false);
      output.innerHTML = readout.map(([label, value]) => `<div><dt>${label}</dt><dd>${value}</dd></div>`).join("");
      if (scrub) {
        scrub.value = values.frame;
        frameLabel.textContent = values.frame;
      }
    }

    function refresh() {
      const view = surface(canvas);
      if (view) draw(view);
    }

    function stop() {
      window.clearInterval(timer);
      timer = 0;
      if (play) play.textContent = "播放";
    }

    function advance() {
      if (!host.isConnected || values.frame >= lab.frames) {
        stop();
        return;
      }
      values.frame++;
      refresh();
      if (values.frame >= lab.frames) stop();
    }

    for (const control of lab.controls) {
      const input = host.querySelector(`[data-control="${control.key}"]`);
      const value = host.querySelector(`[data-value="${control.key}"]`);
      input.addEventListener("input", () => {
        values[control.key] = value ? Number(input.value) : input.value;
        if (value) value.textContent = fmt(values[control.key], control.digits);
        refresh();
      });
    }
    if (scrub) {
      scrub.addEventListener("input", () => {
        stop();
        values.frame = Number(scrub.value);
        refresh();
      });
      host.addEventListener("click", event => {
        const action = event.target.closest("[data-lab-action]")?.dataset.labAction;
        if (action === "play") {
          if (timer) stop();
          else {
            if (values.frame >= lab.frames) values.frame = 0;
            play.textContent = "暂停";
            timer = window.setInterval(advance, lab.interval || 235);
            refresh();
          }
        } else if (action === "step") {
          stop();
          advance();
        } else if (action === "reset") {
          stop();
          values.frame = 0;
          refresh();
        }
      });
    }
    const disconnect = setupCanvas(canvas, draw);
    mounted.set(host, () => {
      stop();
      disconnect();
    });
  }

  function mountFigure(root) {
    for (const host of root.querySelectorAll("[data-lab]")) showLab(host);
  }

  function disposeFigure(root) {
    for (const host of root.querySelectorAll("[data-lab]")) mounted.get(host)?.();
  }

  function mount(root) {
    const callbacks = [];
    const hero = root.querySelector("#hero-canvas");
    if (hero) {
      callbacks.push(setupCanvas(hero, view => descent(view, { method: "fixed", kappa: 4.6, ratio: 0.91, frame: 7 }, false, true)));
    }
    for (const canvas of root.querySelectorAll("[data-preview]")) {
      const lab = catalog[canvas.dataset.preview];
      callbacks.push(setupCanvas(canvas, view => lab.draw(view, startingValues(lab), true)));
    }
    mountFigure(root);
    return () => {
      callbacks.forEach(cleanup => cleanup());
      disposeFigure(root);
    };
  }

  window.OptiLabs = { catalog, mount, mountFigure, disposeFigure, thumbnail };
})();
