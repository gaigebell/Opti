"use strict";

(() => {
  const { exams, question: q } = Opti;
  const t = String.raw;

  exams.push({
    id: "2019",
    title: "2019 秋 · 最优化方法",
    description: "公开资料整理。由 ZY（17 级）分享，侧重定义、凸性证明与基本算法描述。",
    source: "e19",
    sections: [
      { title: "一 · 概念与定义", items: ["19-affine", "19-simplex", "affine-image", "19-jensen", "19-standard"] },
      { title: "二 · 证明", items: ["set-sum", "pointwise-max", "first-order", "quadratic-over-linear", "variational"] },
      { title: "三 · 算法", items: ["describe-gd", "describe-newton"] },
    ],
  }, {
    id: "2024",
    title: "22 级 · 期末回忆",
    description: "本地《22级最优化期末回忆》与公开的 2024 秋回忆 PDF 内容一致。保留四大题顺序和所有小问。",
    source: "e22",
    sections: [
      { title: "一 · 凸集与凸函数", items: ["box-exam", "disk-exam", "exp-exam", "pointwise-max", "half-plane-exam"] },
      { title: "二 · 原问题与对偶", items: ["exam-quadratic"] },
      { title: "三 · 线搜索、下降方向与 KKT", items: ["line-search-exam", "directions-exam", "exam-minimum-norm"] },
      { title: "四 · ADMM、ALM 与邻近梯度", items: ["lasso-exam", "basis-exam"] },
    ],
  }, {
    id: "mock",
    title: "五章综合模拟卷",
    description: "原创试题。按 120 分钟、100 分练习。交卷后可展开评分细则并自评。",
    source: "mock",
    minutes: 120,
    sections: [
      { title: "一 · 画图与凸性证明", items: [
        { points: 12, ...q("mock-sets", "画出圆锥截面并证明凸性", "作图", ["mock"], t`画出 $S=\{(x,y):x^2+y^2\le4,\ y\ge|x|\}$，标出边界交点。按凸集保凸运算证明 $S$ 凸，并说明其边界自身的凸性。`, t`将绝对值条件拆成两条半平面。`, t`**作图 5 分**。半径 2 的实心圆内，取两条射线 $y=x$（$x\ge0$）和 $y=-x$（$x\le0$）之间的上侧扇形区域。交点为 $(\pm\sqrt2,\sqrt2)$，边界含两线段与上弧。
**凸性 4 分**。$S$ 为圆盘与 $y\ge x,y\ge-x$ 两个半空间的交。
**反例 3 分**。两弧端点的中点 $(0,\sqrt2)$ 在内部，不在边界，故边界非凸。`) },
        { points: 12, ...q("mock-hessian", "二次分式的定义域和二阶判别", "证明", ["mock"], t`求 $f(x,y)=(x-1)^2/(y+1)$（$y>-1$）的梯度和 Hessian，并判定凸性及严格凸性。`, t`令 $u=x-1,s=y+1$，将方向二次型配平方。`, t`**梯度 3 分**。$(2u/s,-u^2/s^2)$。
**Hessian 4 分**。$\nabla^2 f=(2/s)\begin{bmatrix}1&-u/s\\-u/s&u^2/s^2\end{bmatrix}$。
**结论 5 分**。方向 $(a,b)$ 的二次型为 $(2/s)(a-bu/s)^2\ge0$，域 $s>0$ 凸，因此凸。沿 $x=1$ 且 $y$ 可变的直线目标恒为 0，违反严格凸性。`) },
      ] },
      { title: "二 · 对偶与活动约束", items: [
        { points: 16, ...q("mock-kkt", "从 KKT 给出原对偶同值证书", "计算", ["mock"], t`设 $a=(4,1)^\top$，求 $\min_x\tfrac12\|x-a\|^2$、$x\ge0,\ \mathbf1^\top x\le2$。推导对偶函数及可行域，求一组原对偶 KKT 解并核对间隙。`, t`用 $-\mu^\top x+\nu(\mathbf1^\top x-2)$。若仅假设预算活动，会得到负分量。`, t`**对偶 6 分**。$v=\nu\mathbf1-\mu$，$L=\frac12\|x-a\|^2+v^\top x-2\nu$。极小点 $a-v$，$g=a^\top v-\frac12\|v\|^2-2\nu$，在 $\mu\ge0,\nu\ge0$ 上最大化。
**KKT 7 分**。写出原、对偶可行、驻点 $x-a+v=0$ 及互补 $\mu_i x_i=0,\nu(\mathbf1^\top x-2)=0$。候选 $x=(2,0),\nu=2,\mu=(0,1)$ 满足全部条件。
**证书 3 分**。$p^\star=\frac12(4+1)=2.5$，代 $v=(2,1)$ 得 $g=9-2.5-4=2.5$，零间隙。`) },
      ] },
      { title: "三 · 无约束方向与步长", items: [
        { points: 12, ...q("mock-line", "梯度、牛顿与回溯", "计算", ["mock"], t`$f(x,y)=3x^2+y^2$，从 $(1,2)$ 出发。求负梯度和牛顿方向，判下降性。对负梯度从步长 1 开始，按 $\beta=1/2,c_1=0.1$ 做 Armijo 回溯，给出更新点。`, t`计算 $g^\top d$，然后用同一个线性预测项逐个检查试探点。`, t`**方向与下降 5 分**。$g=(6,4)$，$H=\operatorname{diag}(6,2)$，$d_G=(-6,-4)$、$d_N=(-1,-2)$。梯度内积分别为 $-52,-14$，均下降。
**线搜索 7 分**。要求 $f(x+\alpha d_G)\le7-5.2\alpha$。$\alpha=1$ 试探点 $(-5,-2)$，值 79，失败。$\alpha=1/2$ 试探 $(-2,0)$，值 12，失败。$\alpha=1/4$ 试探 $(-1/2,1)$，值 $1.75\le5.7$，接受。`) },
      ] },
      { title: "四 · 分裂与复合算法", items: [
        { points: 14, ...q("mock-admm", "LASSO 的 ADMM 手算与停止准则", "算法", ["mock"], t`$\min_x\tfrac12(x-4)^2+2|x|$。用复制变量推 ADMM，令 $\rho=2,z_0=u_0=0$，算完整首轮和两个残差的范数。`, t`阈值为 $2/\rho$，乘子使用缩放版。`, t`**拆分及递推 7 分**。加 $x=z$，$x^+=(4+2(z-u))/3$，$z^+=S_1(x^++u)$，$u^+=u+x^+-z^+$。
**计算 5 分**。$x_1=4/3,z_1=1/3,u_1=1$。
**残差 2 分**。原残差为 1，对偶残差大小为 $2|z_1-z_0|=2/3$，还未达到小容差。`) },
        { points: 14, ...q("mock-alm", "基追踪子问题用邻近梯度一步", "算法", ["mock"], t`$\min\|x\|_1$，等式 $x_1+2x_2=3$。外层初值 $y_0=0$、罚系数 $2$。写外层 ALM 和内层 PG。以 $w=0$、步长取 $1/L$，算第一次内层更新。`, t`这里 $A=(1,2)$，所以 $L=2\|A\|^2=10$。`, t`**外层 5 分**。$L_\rho=\|x\|_1+y(Ax-3)+\rho(Ax-3)^2/2$，解子问题后 $y^+=y+\rho(Ax^+-3)$。
**内层 5 分**。$w^+=S_\alpha(w-\alpha\rho A^\top(Aw-3+y/\rho))$，$L=\rho\|A\|^2$。
**计算 4 分**。$\alpha=1/10$，梯度步是 $(0.6,1.2)$，阈值 $0.1$，所以 $w^+=(0.5,1.1)$。这是内层第一步，外层乘子用最终子问题点更新。`) },
      ] },
      { title: "五 · 随机方法与迁移", items: [
        { points: 12, ...q("mock-svrg", "SGD 噪声与 SVRG 的快照", "计算", ["mock"], t`$f_1(x)=\tfrac12(x-2)^2,\ f_2(x)=\tfrac12(x+2)^2$。在 $x=1$ 时求均匀单样本梯度的均值与方差。用 $\tilde x=0$ 作 SVRG 快照，计算抽到任一样本时的方向及方差。`, t`单样本梯度分别为 $-1$ 和 $3$。快照全梯度为 0。`, t`**SGD 6 分**。平均值 $(-1+3)/2=1$，方差 $[(-1-1)^2+(3-1)^2]/2=4$。
**SVRG 6 分**。快照梯度分别为 $-2,2$，全梯度为 0。两个修正方向都为 1，故均值 1、方差 0。此例两个分量的曲率恰好相同。`) },
        { points: 8, ...q("mock-price", "解释用量上限的影子价格", "分析", ["mock"], t`用 $f(x)=(x-5)^2$ 衡量计划偏差，设施容量 $x\le3$。求最优解和值、影子价格，并估计容量从 3 增到 3.01 的最优值变化，计算实际验证值。`, t`用约束 $x-3\le0$。价格是乘子，最优值导数为负。`, t`**最优值与乘子 5 分**。$x^\star=3,p^\star=4$。驻点 $2(3-5)+\lambda=0$ 得 $\lambda=4$。
**变化 3 分**。估计变化 $-4(0.01)=-0.04$。实际新值 $(3.01-5)^2=3.9601$，变化 $-0.0399$。两者的差来自二次项。`) },
      ] },
    ],
  });
})();
