"use strict";

(() => {
  const archive = "https://github.com/ysyisyourbrother/SYSU_Notebook/tree/master/课程资料/最优化方法";
  const sources = {
    c1: { name: "第 1 章 · 2026", kind: "课件", file: "opt_chapter1_mac_20261116(1).pdf", slides: true },
    c1old: { name: "第 1 章 · 2024", kind: "课件", file: "opt_chapter1.pdf", slides: true },
    c2: { name: "第 2 章 · 2026", kind: "课件", file: "opt_chapter2_mac_20261125.pdf", slides: true },
    c2old: { name: "第 2 章 · 2024", kind: "课件", file: "opt_chapter2.pdf", slides: true },
    c3: { name: "第 3 章 · 2026", kind: "课件", file: "opt_chapter3_mac_20261207(1).pdf", slides: true },
    c3old: { name: "第 3 章 · 2024", kind: "课件", file: "opt_chapter3.pdf", slides: true },
    c4: { name: "第 4 章", kind: "课件", file: "opt_chapter4.pdf", slides: true },
    c5: { name: "第 5 章", kind: "课件", file: "opt_chapter5.pdf", slides: true },
    cd: { name: "坐标下降补充讲义", kind: "课件", file: "Example_GDvsCDvsPGvsAPG.pdf", slides: true },
    neuro: { name: "神经动力学专题", kind: "课件", file: "neurodynamics_lwb_2026.pdf" },
    summary: { name: "课程总结", kind: "课件", file: "最优化理论课程总结.pdf" },
    hw26a: { name: "2026 作业一", kind: "作业", file: "2026秋本科生-最优化理论第一次作业.pdf" },
    hw26b: { name: "2026 作业二", kind: "作业", file: "2026秋本科生-最优化理论第二次作业.pdf" },
    hw24a: { name: "旧版作业一", kind: "作业", file: "homework1.pdf" },
    hw24b: { name: "旧版作业二", kind: "作业", file: "homework2.pdf" },
    project: { name: "课程大作业", kind: "作业", file: "opt_project.pdf" },
    e19: { name: "2019 秋 · 历年题", kind: "往年题", url: archive.replace("/tree/", "/blob/") + "/2019%20秋最优化方法期末考试.pdf" },
    e22: { name: "22 级 · 期末回忆", kind: "往年题", file: "22级最优化期末回忆.pdf", url: archive.replace("/tree/", "/blob/") + "/24最优化期末回忆.pdf" },
    classic: { name: "经典补充", kind: "经典" },
    mock: { name: "原创模拟卷", kind: "模拟卷" },
    boyd: { name: "Boyd & Vandenberghe · Convex Optimization", url: "https://web.stanford.edu/~boyd/cvxbook/" },
    admm: { name: "Boyd 等 · Distributed Optimization and ADMM", url: "https://web.stanford.edu/~boyd/papers/admm_distr_stats.html" },
    ot: { name: "Cuturi · Sinkhorn Distances", url: "https://proceedings.neurips.cc/paper/2013/hash/af21d0c97db2e27e13572cbf59eb343d-Abstract.html" },
    fista: { name: "Beck 与 Teboulle · FISTA", url: "https://doi.org/10.1137/080716542" },
    saga: { name: "Defazio、Bach 与 Lacoste-Julien · SAGA", url: "https://proceedings.neurips.cc/paper_files/paper/2014/hash/937964195d6fb3a55cd7cc578165f058-Abstract.html" },
    spring: { name: "OpenStax · Hooke 定律", url: "https://openstax.org/books/university-physics-volume-1/pages/5-6-common-forces" },
    kinematics: { name: "Lynch 与 Park · Modern Robotics 数值逆运动学", url: "https://modernrobotics.northwestern.edu/nu-gm-book-resource/6-2-numerical-inverse-kinematics-part-2-of-2/" },
    network: { name: "Olfati-Saber、Fax 与 Murray · 网络共识", url: "https://www.clear.rice.edu/comp551/papers/OlfatiSaber-Consensus-PIEEE.pdf" },
    learning: { name: "Bottou、Curtis 与 Nocedal · 大规模机器学习优化", url: "https://doi.org/10.1137/16M1080173" },
  };

  const chapters = [];
  const question = (id, title, type, refs, prompt, hint, solution, figure = "") =>
    ({ id, title, type, refs, prompt, hint, solution, figure });
  const lesson = (id, title, refs, body, derivation = "", figure = "") =>
    ({ id, title, refs, body, derivation, figure });
  const application = (field, title, body, challenge, answer, figure = "") =>
    ({ field, title, body, challenge, answer, figure });

  window.Opti = { sources, chapters, question, lesson, application, exams: [] };
})();
