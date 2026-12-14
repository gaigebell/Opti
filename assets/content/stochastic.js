"use strict";

(() => {
  const { chapters, lesson: l, question: q, application: a } = Opti;
  const t = String.raw;

  chapters.push({
    id: "stochastic",
    number: "05",
    title: "随机梯度法及其变形",
    short: "随机梯度",
    description: "从抽样估计理解步长、噪声、动量、自适应更新与方差减小。",
    lab: "sgd",
    lessons: [
      l("finite-sum", "有限和、抽样和 mini-batch", ["c5:2–6", "summary:6"], t`
数据驱动目标常写成 $F(x)=\frac1N\sum_i f_i(x)$。梯度下降每步需要所有样本。SGD 随机取 $i_k$，用 $g_k=\nabla f_{i_k}(x_k)$ 并更新 $x^+=x-\alpha_k g_k$。给定历史与 $x_k$ 且当前独立均匀抽样时，$\mathbb E[g_k\mid x_k]=\nabla F(x_k)$。有放回抽 $B$ 个样本取平均，条件方差为单样本方差的 $1/B$。

若以概率 $p_i>0$ 取样，可用 $\nabla f_i(x)/(Np_i)$ 恢复无偏。训练按 epoch 时需说明一个 epoch 访问的数据量。一次全梯度与一次随机梯度的计算量不同。`, t`
$\mathbb E[\nabla f_i(x)/(Np_i)\mid x]=\sum_i\nabla f_i(x)/N$。若 $g_j$ 条件独立，中心化梯度间交叉项的期望为零，因此 $\mathbb E\|\frac1B\sum_j(g_j-\nabla F)\|^2=\mathbb E\|g_1-\nabla F\|^2/B$。无放回的方差还要乘有限总体修正因子 $(N-B)/(N-1)$。`, "sgd"),
      l("momentum", "动量与随机 Nesterov", ["c5:7–9", "c3:70–75"], t`
动量的一种等价记法为 $v_{k+1}=\beta v_k-\alpha g_k,\ x_{k+1}=x_k+v_{k+1}$。长期一致的梯度方向累积，噪声方向可能抵消。若把 $v$ 定义成梯度滑动平均，需要调整 $(1-\beta)$ 与步长的相对缩放。

随机 Nesterov 先外推 $y_k=x_k+\beta_k(x_k-x_{k-1})$，再用 $\nabla f_{i_k}(y_k)$ 更新。用于凸光滑全梯度的 $O(1/k^2)$ 定理依赖其假设。随机替换后应结合噪声和步长重新判断收敛。大动量可改善长期推进，也可能越过最优域造成振荡。`),
      l("adaptive", "AdaGrad、RMSProp、AdaDelta、Adam", ["c5:10–14"], t`
所有乘方、开方和除法均按元素。AdaGrad 维护 $v_k=v_{k-1}+g_k^2$，更新 $\Delta x_k=-\alpha g_k/(\sqrt{v_k}+\varepsilon)$。累计梯度较少的坐标有效步长较大。RMSProp 用 $v_k=\beta v_{k-1}+(1-\beta)g_k^2$ 增加近期权重。

AdaDelta 再维护更新平方的滑动平均 $s_k=\beta s_{k-1}+(1-\beta)(\Delta x_k)^2$，用 $\Delta x_k=-\sqrt{s_{k-1}+\varepsilon}\,g_k/\sqrt{v_k+\varepsilon}$。Adam 同时追踪一阶矩 $m_k=\beta_1m_{k-1}+(1-\beta_1)g_k$ 和二阶原点矩 $v_k=\beta_2v_{k-1}+(1-\beta_2)g_k^2$，全零初始化时用 $\hat m_k=m_k/(1-\beta_1^k)$、$\hat v_k=v_k/(1-\beta_2^k)$，再更新 $x_k=x_{k-1}-\alpha\hat m_k/(\sqrt{\hat v_k}+\varepsilon)$。

逐坐标步长与人工学习率共同决定尺度。优化器之间的实验比较可同时报告终点目标、全梯度范数、测试指标和用时。`),
      l("regression", "线性回归与逻辑回归的随机更新", ["c5:15–17"], t`
线性回归单样本平方损失取 $f_i(x)=\tfrac12(a_i^\top x-b_i)^2$，梯度为 $(a_i^\top x-b_i)a_i$。如果课件的目标写成无 $1/2$ 的平方和，梯度整体乘 2。可把正则以相同系数加入每个 $f_i$，总体平均仍只出现一次。

二分类取 $b_i\in\{-1,1\}$，$f_i(x)=\log(1+e^{-b_i a_i^\top x})+\lambda\|x\|^2$，梯度为 $-b_i a_i/(1+e^{b_i a_i^\top x})+2\lambda x$。用稳定的 softplus 技巧避免直接求超大指数。若 $\lambda>0$，该正则为总目标提供 $2\lambda$ 的强凸下界。`),
      l("convergence", "一般凸与强凸的随机收敛", ["c5:18–27"], t`
对无偏的随机次梯度，若条件二阶矩 $\mathbb E[\|g_k\|^2\mid x_k]\le M^2$，有加权平均 $\bar x=\sum_k\alpha_k x_k/\sum_k\alpha_k$ 的期望上界
$$\mathbb E[F(\bar x)-F^\star]\le
\frac{\|x_0-x^\star\|^2+M^2\sum_k\alpha_k^2}{2\sum_k\alpha_k}.$$
固定步长留下 $O(\alpha)$ 误差层。按预算取 $\alpha\propto1/\sqrt K$ 给 $O(1/\sqrt K)$ 界。课件也用有界性与合适步长推平均迭代界与概率界。目标间隙非负时，Markov 给 $\Pr(F(\bar x)-F^\star\ge\epsilon)\le \mathbb E[F(\bar x)-F^\star]/\epsilon$。

强凸情形可得距离递推 $\mathbb E\|x_{k+1}-x^\star\|^2\le(1-2\mu\alpha_k)\mathbb E\|x_k-x^\star\|^2+\alpha_k^2M^2$（适用课件中的有界二阶矩条件和步长范围）。固定小步长初期几何下降，随后受噪声限制。$\alpha_k=\beta/(k+\gamma)$、$2\mu\beta>1$ 和合适 $\gamma$ 可给 $O(1/k)$。这些上界针对指定的指标和抽样假设。

用样本梯度评估次数比较。一般凸次梯度的精度 $\epsilon$ 界对应随机法 $O(\epsilon^{-2})$、每轮全量时 $O(N\epsilon^{-2})$。光滑强凸问题中，典型 SGD 界为 $O(\epsilon^{-1})$，全梯度法利用几何收敛可达 $O(N\log(1/\epsilon))$。随数据规模或目标精度变化，优势可能改变。`, t`
展开 $\|x_{k+1}-x^\star\|^2$ 并取条件期望，交叉项变成 $\nabla F(x_k)^\top(x_k-x^\star)$，由凸性下界 $F(x_k)-F^\star$。再对迭代累加，用 Jensen 得平均界。强凸且 $\nabla F(x^\star)=0$ 时，交叉项至少为 $\mu\|x_k-x^\star\|^2$。对于固定步长的误差递推 $D_{k+1}\le(1-2\mu\alpha)D_k+\alpha^2M^2$，几何项之外的极限上界为 $\alpha M^2/(2\mu)$。`),
      l("variance-reduction", "SAG、SAGA、SVRG 方差减小", ["c5:27–34", "saga"], t`
普通 SGD 在全局最优处仍可能有单样本梯度噪声。SAG 为每个样本维护最新的梯度 $h_i$，更新抽中的一项后，使用新全表平均作为方向，该方向一般有偏。SAGA 使用
$$g=\nabla f_i(x)-h_i+\tfrac1N\sum_j h_j,$$
取旧表计算 $g$，再写入 $h_i=\nabla f_i(x)$。差分项加回旧表平均使估计无偏。

SVRG 每隔若干内循环设快照 $\tilde x$ 并计算 $\nabla F(\tilde x)$，内循环用 $\nabla f_i(x)-\nabla f_i(\tilde x)+\nabla F(\tilde x)$。快照和当前点接近时方差变小。标准强凸光滑条件与合适参数下，三者可实现线性型期望收敛。SAG/SAGA 用梯度表换取重用，SVRG 周期性付出全梯度计算。分析复杂度时把全梯度算作 $N$ 次样本访问。`, t`
固定当前点和历史表，对均匀 $i$ 取条件期望，$\mathbb E[h_i]=N^{-1}\sum h_j$，SAGA 旧表项抵消。SAG 用更新后表平均，条件期望为 $(1-1/N)\bar h+(1/N)\nabla F(x)$，因此通常不同于真梯度。SVRG 中两项关于快照的期望也抵消。假如 $x=\tilde x$，对任何 $i$，SVRG 方向都等于全梯度。`, "svrg"),
    ],
    applications: [
      a("机器学习 · 在线标定", "小批量为什么会让曲线更平滑", t`设备持续产生带噪观测。在线系统每次只处理一小批数据，比全量重扫响应更快。若样本近似独立，增大批量可减小梯度估计方差，但每步要读更多数据。比较需在同一数据预算下观察结果。`, t`一次小批估计的标准差为 8，希望降到 2。若独立同分布，需要将批量扩大多少倍？`, t`标准差按 $1/\sqrt B$ 缩小，扩大 16 倍。重复读取高度相关的记录达不到同样效果。随机实验使用固定种子，改变批量、步长即可看到轨迹差别。`, "sgd"),
      a("推荐系统 · 稀疏特征", "低频特征怎样获得足够的更新", t`一个只偶尔出现的特征，累计平方梯度可能很小。AdaGrad 给该坐标更大的有效尺度，而频繁出现的特征更新较小。对漂移数据，RMSProp 的滑动平均更关注近期统计。`, t`为什么参数频繁更新后再遇到分布漂移，AdaGrad 可能适应缓慢？`, t`平方和长期增加，较早的数据仍被等权累积，使有效步长很小。滑动平均丢弃过老信息后能更快适应新梯度尺度。`),
    ],
    questions: [
      q("sampling-unbiased", "均匀与非均匀抽样的无偏性", "证明", ["c5:2–6", "classic"], t`证明独立均匀抽样梯度条件无偏。若两样本概率为 $(1/4,3/4)$，应怎样重新加权？`, t`补偿概率 $p_i$ 与均匀权 $1/N$ 的差。`, t`均匀时 $\mathbb E[g|x]=N^{-1}\sum_i\nabla f_i(x)$。非均匀时取 $g_i=\nabla f_i/(Np_i)$，对应两个权重为 $2$ 和 $2/3$，于是 $\frac14\,2\nabla f_1+\frac34\,\frac23\nabla f_2=(\nabla f_1+\nabla f_2)/2$。`),
      q("batch-variance", "批量估计的方差", "计算", ["c5:5–6", "classic"], t`一维单样本梯度取 $3$、$-1$ 的机会相同。从中有放回抽取，求 $B=1$ 和 $B=4$ 时小批梯度的均值、方差。`, t`先求单次估计偏离均值的平方。`, t`均值为 1，单次方差为 $((3-1)^2+(-1-1)^2)/2=4$。四次独立抽样均值的方差为 $4/4=1$。与总方差相比，标准差只缩小 2 倍。`, "sgd"),
      q("sgd-linear", "最小二乘的单样本更新", "计算", ["c5:15–16"], t`$a_i=(2,-1)$，$b_i=3$，$x=(1,1)$，$\alpha=0.1$。按 $f_i=\tfrac12(a_i^\top x-b_i)^2$ 求一次 SGD。`, t`残差为 $1-3=-2$。`, t`梯度 $(-4,2)$，更新 $x^+=(1.4,0.8)$。若用不带 $1/2$ 的定义，梯度需翻倍，答案会变成 $(1.8,0.6)$。`),
      q("sgd-logistic", "带正则逻辑回归的 SGD", "计算", ["c5:17"], t`写 $b_i\in\{\pm1\}$ 时的梯度。令 $x=0$、$b_i=-1$、$a_i=(4,2)$，$\lambda=0.2,\alpha=0.1$，走一步。`, t`在零点 sigmoid 值为 $1/2$，正则梯度为零。`, t`梯度 $-b_i a_i/(1+e^{b_i a_i^\top x})+2\lambda x=(2,1)$，得到 $x^+=(-0.2,-0.1)$。若样本标签为 $0/1$，应使用对应的损失写法。`),
      q("momentum-two", "两步动量更新", "计算", ["c5:7–9"], t`使用 $v^+=0.9v-0.1g$、$x^+=x+v^+$，从 $x_0=v_0=0$ 开始，依次收到梯度 $2,-1$。计算 $v_1,v_2,x_2$。`, t`第二步同时保留前一步方向和叠加当前梯度。`, t`$v_1=-0.2,x_1=-0.2$。$v_2=0.9(-0.2)+0.1=-0.08$，$x_2=-0.28$。虽然第二个梯度指向相反方向，历史项使两次位移同号。`),
      q("adaptive-state", "AdaGrad 与 RMSProp 的状态量", "计算", ["c5:10–12"], t`忽略 $\varepsilon$，从 $v=0$ 开始，二维梯度依次为 $(3,1),(4,0)$。算 AdaGrad 与 $\beta=1/2$ 的 RMSProp 第二步平方累积量，并比较第一坐标的步长倍数。`, t`AdaGrad 累加，RMSProp 指数平均。`, t`AdaGrad 第二步 $v=(25,1)$，第一坐标有效步长是 $\alpha/5$。RMSProp 的 $v_1=(4.5,0.5)$、$v_2=(10.25,0.25)$，第一坐标有效步长 $\alpha/\sqrt{10.25}$。第二坐标当前梯度为零，所以两法第二步均不移动该坐标。`),
      q("adam-first", "Adam 首步与偏差校正", "计算", ["c5:14", "classic"], t`从 $m_0=v_0=0$ 开始，第一步梯度 $g_1=(-3,2)$，写出校正后的 $\hat m_1,\hat v_1$，给出 $\varepsilon$ 很小时位移。`, t`首步各矩正好有一个因子 $1-\beta$。`, t`$\hat m_1=g_1=(-3,2)$，$\hat v_1=g_1^2=(9,4)$。$\Delta x\approx(\alpha,-\alpha)$。校正消除由零初值引起的权重和小于 1 的效应。$\hat v$ 是平方梯度的二阶原点矩估计。`),
      q("expectation-bound", "推导随机次梯度平均界", "证明", ["c5:18–22"], t`在无偏与有界二阶矩假设下推导加权平均的期望误差界。固定步长和按预算选步长有何区别？`, t`平方展开、条件期望、累加、Jensen 共四步。`, t`令 $D_k=\mathbb E\|x_k-x^\star\|^2$，经展开与次梯度不等式，$2\alpha_k\mathbb E[F(x_k)-F^\star]\le D_k-D_{k+1}+\alpha_k^2M^2$。累加并 Jensen 后得到 $(D_0+M^2\sum\alpha_k^2)/(2\sum\alpha_k)$。固定 $\alpha$ 的第二项 $\alpha M^2/2$ 不随轮数下降，若从一开始按 $K$ 选 $\alpha=\sqrt{D_0}/(M\sqrt K)$，两项都为 $O(K^{-1/2})$。`),
      q("strong-recurrence", "递推中的误差层与递减步长", "分析", ["c5:23–26"], t`给定 $D_{k+1}\le(1-2\mu\alpha)D_k+\alpha^2M^2$ 且 $0<2\mu\alpha<1$，展开递推，说明为何取固定 $\alpha$ 时看见平台。`, t`终点来自无穷几何级数。`, t`$D_k\le(1-2\mu\alpha)^kD_0+\frac{\alpha M^2}{2\mu}[1-(1-2\mu\alpha)^k]$。平台高度的界为 $\alpha M^2/(2\mu)$。降低 $\alpha$ 能降低该界，但初期因子也更接近 1。合适 $\alpha_k=\beta/(k+\gamma)$ 可在课件条件下给 $O(1/k)$。`),
      q("noise-floor", "构造真实的 SGD 误差平台", "计算", ["c5:20,24,27", "classic"], t`$f_1(x)=\tfrac12(x-1)^2$、$f_2(x)=\tfrac12(x+1)^2$。均匀独立取样，固定 $0<\alpha<2$。计算 $\lim_k\mathbb E[x_k^2]$。`, t`更新是 $(1-\alpha)x_k+\alpha\xi_k$，$\xi_k=\pm1$ 对称且独立。`, t`$D_{k+1}=(1-\alpha)^2D_k+\alpha^2$。交叉项的期望为 0，几何递推的极限为 $\alpha^2/[1-(1-\alpha)^2]=\alpha/(2-\alpha)$。真最优 $x^\star=0$ 处样本梯度仍为 $\pm1$，故步长不减就有噪声。`, "sgd"),
      q("saga-control", "手算 SAG 和 SAGA 的方向", "计算", ["c5:28–32"], t`旧表 $(h_1,h_2,h_3)=(2,-1,5)$。抽到 $i=2$，当前梯度为 4。求 SAG 与 SAGA 方向。任意表值都无偏的是哪一个？`, t`SAGA 使用旧表平均，SAG 使用新表平均。`, t`旧平均为 2，新平均为 $(2+4+5)/3=11/3$。SAG 方向为 $11/3$。SAGA 方向为 $4-(-1)+2=7$，使用均匀抽样时对 $i$ 取条件期望会抵消旧表项，所以 SAGA 无偏。`),
      q("svrg-snapshot", "SVRG 快照如何减小方差", "证明", ["c5:33–34"], t`证明 SVRG 方向的条件无偏，并验证 $x=\tilde x$ 时估计方差为零。`, t`对抽中的 $i$ 均匀求期望，留意快照全梯度已计算。`, t`$\mathbb E[\nabla f_i(x)-\nabla f_i(\tilde x)+\nabla F(\tilde x)]=\nabla F(x)$。当 $x=\tilde x$，前两项逐样本抵消，所以每次都等于同一个常向量 $\nabla F(\tilde x)$。离开快照后误差取决于梯度差和快照距离。`, "svrg"),
      q("budget", "按梯度评估次数比较方法", "分析", ["c5:26–34", "classic"], t`$N=10^5$，一个 SVRG 外循环用全梯度后做 $m=2N$ 次内迭代，每内步新算两个样本梯度。与 SGD 各能在同预算做多少步？`, t`将全梯度也折算进样本梯度次数。`, t`SVRG 一个外循环成本 $N+2m=5N=500000$ 次样本梯度，进行 $200000$ 个内步。SGD 同预算可进行 $500000$ 个单样本步。要比较目标精度必须同时考虑方差减小与每步开销。`),
      q("probability", "从期望界到概率界", "计算", ["c5:22"], t`若输出目标间隙非负且期望至多 $0.003$，只用 Markov 不等式估算间隙至少 $0.03$ 的概率上界。`, t`用 $\mathbb P(Z\ge a)\le\mathbb E[Z]/a$。`, t`上界为 $0.003/0.03=0.1$。因此至少 90% 的概率下间隙严格小于 0.03。得到的是保证而不是实际概率值。`),
    ],
  });
})();
