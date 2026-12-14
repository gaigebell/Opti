"use strict";

(() => {
  const { chapters, lesson: l, question: q, application: a } = Opti;
  const t = String.raw;

  chapters.push({
    id: "neuro",
    number: "专题",
    title: "神经动力学求解凸优化",
    short: "神经动力学",
    description: "把 KKT、投影与时变残差化成连续时间系统，观察解怎样被跟踪。",
    lab: "tracking",
    lessons: [
      l("hopfield", "从能量到连续 Hopfield 网络", ["neuro:p.3–22"], t`
一种连续 Hopfield 模型是 $C_j\dot v_j=-v_j/R_j+\sum_iw_{ji}\phi_i(v_i)+I_j$，其中 $x_i=\phi_i(v_i)$。电容引入连续时间状态，泄漏项和耦合项决定演化。它可把计算变为轨迹逐渐抵达平衡。专题课件从线性回归、ANN 与循环网络入手，再借助 Lyapunov 函数分析稳定性。

标量系统 $\dot x=-x$ 取 $V=x^2/2$，则 $\dot V=-x^2$，解为 $x(t)=x(0)e^{-t}$。一般系统若只知 $\dot V\le0$，还要检查 $\{\dot V=0\}$ 内的最大不变集。唯一极限或全局收敛需要相应的条件。`, t`
对称 $W$ 且激活函数严格单调光滑时，可用能量 $E=-\frac12x^\top W x+\sum_j R_j^{-1}\int_0^{x_j}\phi_j^{-1}(s)\,ds-I^\top x$。对时间求导并代入电路方程，得 $\dot E=-\sum_j C_j\,(\phi_j^{-1})'(x_j)\dot x_j^2\le0$。能量下降需要这些假设，也需要检查所求平衡满足目标模型。`),
      l("qp-kkt", "将凸 QP 的 KKT 写成可计算残差", ["neuro:p.23–29", "c2:49–52"], t`
QP $\min \tfrac12x^\top Qx+p^\top x$、$Ax=b,\ Cx\le d$ 的驻点是 $Qx+p+A^\top\lambda+C^\top\mu=0$。只有等式时，联立 $Ax=b$ 即可解带鞍点结构的块矩阵。对不等式记余量 $s=d-Cx$，逐分量要求 $s\ge0,\mu\ge0,s_i\mu_i=0$。

可用投影等式 $\mu=[\mu-\rho s]_+$（$\rho>0$），或用 Fischer–Burmeister 残差 $\psi(s,\mu)=s+\mu-\sqrt{s^2+\mu^2}$ 逐元素重写互补。课件也比较平方松弛和指数惩罚。平滑版根号增加 $\delta>0$，使乘积接近 0，为数值连续化引入偏差。`, t`
如果 $\mu_i>0$，投影方程迫使 $s_i=0$。如果 $\mu_i=0$，它要求 $-\rho s_i\le0$。投影输出自动非负，故等价。Fischer–Burmeister 等式的左侧根号非负，等式平方后 $2s_i\mu_i=0$，再用 $s_i+\mu_i\ge0$ 推正性。加 $\delta$ 的平滑残差对应 $s_i\mu_i=\delta/2$。`),
      l("projection-network", "消元后的投影神经动力学", ["neuro:p.30–33"], t`
设 $Q\succ0$，$A$ 满行秩。驻点和等式可写成 $x(\mu)=x_0-MC^\top\mu$，$M=Q^{-1}-Q^{-1}A^\top(AQ^{-1}A^\top)^{-1}AQ^{-1}$，$x_0$ 为只含等式约束时的解。将 $x(\mu)$ 代回投影方程，令乘子随残差演化
$$\dot\mu=\gamma\big([\mu+\rho(Cx(\mu)-d)]_+-\mu\big),\quad\gamma>0.$$
每个平衡点满足相应 KKT。用显式 Euler 得 $\mu_{k+1}=\mu_k+\Delta t\,\dot\mu_k$，需另外检查离散步长的稳定性。机器人视觉伺服可以用这类 QP 将末端跟踪和关节上下界同时编码。`),
      l("zeroing", "零化神经动力学与时变问题", ["neuro:p.34–48"], t`
时变问题将 KKT 残差记为 $e(t)=F(y(t),t)$，指定 $\dot e=-\gamma\Psi(e)$。链式法则给
$$F_y(y,t)\dot y=-F_t(y,t)-\gamma\Psi(F(y,t)).$$
含时间导数项的系统可追踪移动解。取 $\Psi(e)=e$ 时，连续时间残差为 $e(0)e^{-\gamma t}$。从残差收敛推到状态跟踪，还需要残差映射在相关分支的局部可逆性或误差界。图像融合与机器人关节轨迹是专题课件给出的应用。

课件的预设时间构造在 $t<t_c$ 令 $\dot e=-\gamma(1-e^{-e})/(t_c-t)$。设 $u=e^e-1$ 后可化为 $\dot u=-\gamma u/(t_c-t)$，所以 $u(t)=u(0)((t_c-t)/t_c)^\gamma$，残差趋于 0。到 $t_c$ 后改用指数衰减型。该连续时间公式接近终点会刚性增大，数值离散需考虑这一点。`, t`
令 $F(y,t)=a(t)y-b(t)$，$a(t)>0$。代入得 $\dot y=(\dot b-\dot a\,y-\gamma(ay-b))/a$。如果忽略 $\partial_tF$，则 $\dot e=-\gamma e+\dot a\,y-\dot b$，移动目标产生持续跟踪偏差。实验把两种轨迹并排比较。`, "tracking"),
    ],
    applications: [
      a("机器人 · 轨迹跟踪", "把关节限制写进每一帧的优化", t`由当前姿态得到雅可比 $J(t)$，令关节速度 $x$ 最小化 $\tfrac12\|J(t)x-v_{\rm ref}(t)\|^2+\tfrac\eta2\|x\|^2$，加入速度边界和下一采样点的位置限制。QP 系数随时间变化，上一时刻的解可作跟踪初值。`, t`$\eta>0$ 如何改变曲率？运动学接近奇异位姿时有什么帮助？`, t`Hessian 为 $J^\top J+\eta I\succeq\eta I$，即使 $J$ 秩不满仍强凸。它限制弱可观测方向的极端速度，同时引入对跟踪误差和关节速度的权衡。`, "tracking"),
    ],
    questions: [
      q("lyapunov", "线性动态系统的稳定性", "证明", ["neuro:p.17–21"], t`对 $\dot z=-Qz$、$Q\succ0$，用 $V=\|z\|^2/2$ 证明指数衰减并给出界。`, t`$\dot V=-z^\top Qz\le-2\lambda_{\min}V$。`, t`积分有 $V(t)\le V(0)e^{-2\lambda_{\min}t}$，所以 $\|z(t)\|\le\|z(0)\|e^{-\lambda_{\min}t}$，原点全局指数稳定。若仅 $Q\succeq0$，零空间分量可能保持不变。`),
      q("qp-system", "解一个等式 QP 的 KKT 系统", "计算", ["neuro:p.23–24", "c2:16"], t`求 $\min\frac12(x_1^2+x_2^2)$、$x_1+2x_2=5$ 的 KKT 变量。`, t`$x=-A^\top\lambda$，代等式。`, t`$A=(1,2)$ 且 $AA^\top=5$。$\lambda=-1$，$x=(1,2)$。鞍点矩阵为 $\begin{bmatrix}1&0&1\\0&1&2\\1&2&0\end{bmatrix}$，右端 $(0,0,5)^\top$。`),
      q("ncp", "互补条件的投影与 NCP 形式", "证明", ["neuro:p.27–29,34"], t`证明 $\mu=[\mu-\rho s]_+$ 等价于非负互补。若把 Fischer–Burmeister 根号内加上 $\delta>0$，等式解的乘积是多少？`, t`先拆 $\mu=0$ 与 $\mu>0$，再平方根号形式。`, t`投影使 $\mu\ge0$。在 $\mu=0$ 时内层须 $\le0$，即 $s\ge0$。在 $\mu>0$ 时投影恒等，须 $s=0$。逆向逐情况代入。平滑方程 $s+\mu=\sqrt{s^2+\mu^2+\delta}$ 平方得 $s\mu=\delta/2$，且根号为正，故两者都正。`),
      q("tracking-law", "一个时变最小点的轨迹", "算法", ["neuro:p.34–43"], t`令 $F(y,t)=y-\sin t$，指定 $\dot F=-2F$。推 $\dot y$ 和从 $y(0)=1$ 出发的解析解。`, t`链式法则中含 $-\cos t$。`, t`$\dot y=\cos t-2(y-\sin t)$。$F(0)=1$，故 $F(t)=e^{-2t}$，$y(t)=\sin t+e^{-2t}$。如果只用 $-2(y-\sin t)$ 更新，仍会产生相位滞后。`, "tracking"),
      q("euler-stability", "连续时间衰减和离散稳定区间", "分析", ["neuro:p.19,42–43", "classic"], t`用显式 Euler 离散 $\dot e=-\gamma e$，求衰减条件。怎样看待提高 $\gamma$？`, t`写出一步后误差被乘多少。`, t`$e_{k+1}=(1-\gamma h)e_k$，要求 $|1-\gamma h|<1$，即 $0<\gamma h<2$。连续时间里增大 $\gamma$ 加速衰减，固定离散步长下可能造成先振荡后发散。`),
    ],
  });
})();
