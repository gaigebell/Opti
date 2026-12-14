"use strict";

(() => {
  const { chapters, lesson: l, question: q, application: a } = Opti;
  const t = String.raw;

  chapters.push({
    id: "duality",
    number: "02",
    title: "对偶理论",
    short: "对偶理论",
    description: "用乘子构造最优值的下界，掌握强对偶、KKT 和约束的影子价格。",
    lab: "water",
    lessons: [
      l("lagrangian", "拉格朗日函数与下界", ["c2:2–12", "summary:5"], t`
对 $\min f_0(x)$、$f_i(x)\le0$、$h(x)=0$，在公共定义域 $D$ 上定义
$$L(x,\lambda,\nu)=f_0(x)+\sum_i\lambda_i f_i(x)+\nu^\top h(x),\qquad
g(\lambda,\nu)=\inf_{x\in D}L(x,\lambda,\nu).$$
当 $\lambda\ge0$ 且 $x$ 原可行，$g(\lambda,\nu)\le L(x,\lambda,\nu)\le f_0(x)$。这个顺序是弱对偶，并提供任何原可行、对偶可行对的误差上界 $f_0(x)-g(\lambda,\nu)$。固定 $x$ 时，$L$ 对乘子仿射。其下包络 $g$ 凹，即使原问题非凸。

计算 $\inf$ 时，要先问它何时有限。含自由变量的线性项若系数非零，$\inf=-\infty$。正定二次型可通过配方求最小值。半正定时线性项还必须位于二次型的值域。有约束留在 $D$ 中时，只在 $D$ 上取下确界。`, t`
若约束 $Gx-h\le0$、$Ax-b=0$ 均仿射，且记 $f_0$ 为扩展值函数，则
$$g=-f_0^*(-G^\top\lambda-A^\top\nu)-h^\top\lambda-b^\top\nu.$$
把 $L$ 收集成 $f_0(x)-y^\top x-\lambda^\top h-\nu^\top b$，根据共轭定义，对 $x$ 的下确界就是 $-f_0^*(y)$。`, "dual"),
      l("dual-problem", "对偶问题与强弱对偶", ["c2:13–18", "boyd"], t`
对偶问题最大化 $g(\lambda,\nu)$，只要求 $\lambda\ge0$，等式乘子 $\nu$ 自由。将 $g=-\infty$ 的情形整理成显式约束。任意问题都有 $d^\star\le p^\star$，差 $p^\star-d^\star$ 是对偶间隙。同值称强对偶。若要用 $g$ 的最大点写 KKT，还要确认极大值取得。

标准 LP $\min c^\top x$、$Ax=b,\ x\ge0$，使用 $\nu^\top(b-Ax)$ 时得到 $\max b^\top\nu$、$A^\top\nu\le c$。改变等式残差方向会同时改变乘子符号。线性等式约束下的最小范数问题则产生凹二次对偶目标。`),
      l("slater", "相对内部、Slater 条件和边界例外", ["c2:19–28"], t`
$\operatorname{ri}D$ 是在 $\operatorname{aff}D$ 中的内部。线段的开线段是其相对内部。在平面中，线段的普通内部为空。凸问题若存在 $\bar x\in\operatorname{ri}D$ 满足仿射等式，并对每个**非仿射**不等式有 $f_i(\bar x)<0$，对仿射不等式有 $f_i(\bar x)\le0$，且 $p^\star$ 有限，则强对偶且对偶最优乘子存在。用普通 Slater 将所有不等式都要求严格也是充分的。

例如最大熵的公共域为 $\mathbb R_+^n$，应找各分量正的相对内点。QP、QCQP 则在其自然域中找满足相应约束的点。约束不严格可行时，仍可单独算出原对偶值或寻找 KKT 证书。`, t`
考虑 $\min x$ 且 $x^2\le0$ 的问题，原最优值为 0。$g(\lambda)=-1/(4\lambda)$ 对 $\lambda>0$，在 $\lambda=0$ 为 $-\infty$。$\sup_{\lambda\ge0}g=0$，但任何有限乘子都达不到这个值。约束处梯度为零，KKT 方程 $1+2\lambda x=0$ 在 $x=0$ 无解。`),
      l("interpretations", "几何、经济与鞍点解释", ["c2:29–44"], t`
设只有 $u=f_1(x)\le0$，并记 $z=f_0(x)$。对偶下界是所有斜率 $-\lambda$ 的下支撑线中最高的竖轴截距，即 $\inf_x(z+\lambda u)$，再对 $\lambda\ge0$ 最大化。原问题在 $u\le0$ 中找最低的 $z$。资源分配中，$\lambda$ 可读成资源价格。最小化固定价格下的拉格朗日函数相当于在目标和约束余量之间以乘子做标量化。

对偶与原问题的顺序分别为 $\sup_{\lambda\ge0,\nu}\inf_x L$、$\inf_x\sup_{\lambda\ge0,\nu}L$。约束有违背时，对乘子取 $\sup$ 会给出 $+\infty$。当 $\left(x^\star,\lambda^\star,\nu^\star\right)$ 是鞍点，固定乘子应最小化 $x$，固定原变量应最大化乘子，两种顺序取到同一个值。`, t`
鞍点不等式是 $L(x^\star,\lambda,\nu)\le L(x^\star,\lambda^\star,\nu^\star)\le L(x,\lambda^\star,\nu^\star)$。左半使 $x^\star$ 可行（否则左边可以任意大），右半使乘子处的对偶下界取到。反过来，若原与对偶最优都取得且零间隙，则 $g^\star\le L(x^\star,\lambda^\star,\nu^\star)\le f_0(x^\star)$ 两端相同，两个不等式同时取等，推出鞍点。`),
      l("kkt", "KKT 与活动约束", ["c2:45–53", "summary:5"], t`
答卷按四组写。原可行 $f_i(x)\le0,\ h(x)=0$，对偶可行 $\lambda\ge0$，互补 $\lambda_i f_i(x)=0$，驻点 $\nabla f_0(x)+\sum_i\lambda_i\nabla f_i(x)+Dh(x)^\top\nu=0$。若有不可微凸项，用次梯度条件，并保留定义域或写入示性函数。

当 $f_i(x^\star)<0$ 时，对应 $\lambda_i=0$。当 $\lambda_i>0$ 时约束必活动。活动约束可能有零乘子。光滑、全空间定义的凸问题找到 KKT 即可证明原对偶最优。Slater 常用于保证最优点存在匹配乘子。非凸时需约束资格才有局部必要性，且仍需要进一步检验最优性。`, t`
凸问题中 $\lambda\ge0$ 意味着 $L(\cdot,\lambda,\nu)$ 凸。驻点给全局极小，原可行加互补使 $L(x,\lambda,\nu)=f_0(x)$。于是 $g=f_0(x)$，这就是原对偶同最优值的证书。反方向需要原对偶均取得且同值，或用适用的约束资格条件保证乘子。`),
      l("water-filling", "注水、投影与最小范数", ["c2:8–9,16,53–56"], t`
在 $x_i\ge0$、$\sum_i x_i=P>0$ 下最大化 $\sum_i\log(\alpha_i+x_i)$（$\alpha_i>0$），驻点给出
$$x_i^\star=\max(0,\eta-\alpha_i),\qquad \sum_i x_i^\star=P,\qquad \eta=1/\nu.$$
水位 $\eta$ 用总预算决定，低于水位的底部才分到正功率。先猜活动集，再验证每个通道的符号。也可以对水位二分。相似形状也出现在单纯形投影 $x_i=\max(0,y_i-\tau)$。

$\min\tfrac12\|x\|^2$、$Ax=b$ 在相容时给最小范数解 $A^\top(AA^\top)^\dagger b$，满行秩时可用普通逆。这个解处于 $\operatorname{range}A^\top$，与所有不改变 $Ax$ 的方向正交。`, "", "water"),
      l("sensitivity", "扰动值函数与影子价格", ["c2:57–63", "boyd"], t`
将约束右边放宽为 $f_i(x)\le u_i$、$h_j(x)=v_j$，记最优值 $p(u,v)$。它关于每个 $u_i$ 非增。对凸问题，合并任意两个扰动的近似最优解可证 $p$ 凸。强对偶且有最优乘子时
$$p(u,v)\ge p(0,0)-\lambda^{\star\top}u-\nu^{\star\top}v.$$
$p$ 可微时，$\partial p/\partial u_i=-\lambda_i^\star$。这是局部边际变化。当活动集合变化，影子价格会改变。`, t`
固定原最优乘子，则扰动对偶函数整体平移 $-\lambda^{\star\top}u-\nu^{\star\top}v$。由弱对偶将它作为扰动原问题的下界，并以 $g^\star=p(0,0)$ 替换原下界，就得到上述不等式。`),
      l("relaxation", "非凸对偶与 0–1 松弛", ["c2:10,64–70"], t`
离散约束 $x_i\in\{0,1\}$ 可直接松弛为 $0\le x_i\le1$，LP 给整数最小值下界。也能写成等价等式 $x_i^2-x_i=0$ 再对偶化。二次函数系数 $\nu_i=0$ 时应单独求下确界，避免除零。

对 $x_i\in\{\pm1\}$ 的二划分 $\min x^\top Wx$，对偶为最大化 $-\mathbf1^\top\nu$ 且 $W+\operatorname{diag}\nu\succeq0$。它给非凸问题下界，可和一个候选划分的上界编成证书。`, t`
令 $r_i=c_i+a_i^\top\lambda$。如果把二元域保留在 $\inf$ 里，单坐标 $\min_{x_i\in\{0,1\}}r_ix_i=\min(0,r_i)$。在 $[0,1]$ 上最小化同一线性式值也相同。若用二次等式对偶化，对 $\nu_i>0$ 配方得到 $-(r_i-\nu_i)^2/(4\nu_i)$，最大值在 $\nu_i=|r_i|$（$r_i=0$ 时选 0），仍为 $\min(0,r_i)$。`),
    ],
    applications: [
      a("通信 · 多信道功率控制", "从桶里的水读出 KKT", t`$\alpha_i$ 表示噪声与增益形成的等效底高。预算的最优分配使有功率的通道边际速率 $1/(\alpha_i+x_i)$ 一样。没有被激活的通道起始边际速率更低。把实验里的总预算移过临界值，会看到新通道加入。`, t`若底高 $(1,2,5)$，预算 $P=2$，哪些通道工作？`, t`先假设前两个活动，水位 $(2+1+2)/2=2.5$，满足 $2<2.5<5$，所以分配 $(1.5,0.5,0)$。若预算继续增至超过 7，第三通道才得到正功率。`, "water"),
      a("经济 · 资源定价", "多一单位资源值多少钱", t`若生产成本目标为最小负利润，增加原料右端 $u_i$ 后成本的一阶变化是 $-\lambda_i^\star$。在连续可调的系统中，这可帮助比较扩容方案的边际价值。`, t`两个最优方案都有充足的同一种原料，为什么该原料的乘子为零？若供给降低到边界呢？`, t`只要最优点严格松弛，互补就迫使乘子为零。紧约束可以有正乘子，也可能因退化仍为零，需查其他约束和驻点方程。`),
    ],
    questions: [
      q("exam-quadratic", "等式二次题的原值、对偶与强对偶", "计算", ["e22:二·1–4", "c2:8–9,16"], t`最小化 $2x_1^2+2x_2^2$，约束 $x_1+x_2=2$。依次求原问题最优解和值、$L$、对偶问题和对偶最优值，判断强对偶。`, t`用 $x_1=x_2$ 求原解。写 $\nu(x_1+x_2-2)$ 后分别消去两坐标。`, t`由对称性或代入得 $x^\star=(1,1)$，$p^\star=4$。
$$L=2x_1^2+2x_2^2+\nu(x_1+x_2-2),\qquad
x_1(\nu)=x_2(\nu)=-\nu/4.$$
代回得 $\max_{\nu\in\mathbb R}g(\nu)=-\nu^2/4-2\nu$。驻点 $\nu^\star=-4$，由凹性为最大点，$d^\star=4$。因此强对偶。写全四问并标明等式乘子自由。`, "dual"),
      q("exam-minimum-norm", "等式约束下的最小范数解", "计算", ["e22:三·3", "c2:8–9,16"], t`用 KKT 求 $\min\tfrac12\|x\|^2$、$Ax=b$ 的 $x^\star$，讨论 $A$ 不满行秩的情形。`, t`消去 $x$ 得 $AA^\top\nu=-b$。`, t`使用 $L=\tfrac12\|x\|^2+\nu^\top(Ax-b)$，驻点 $x=-A^\top\nu$。若 $A$ 满行秩，$x^\star=A^\top(AA^\top)^{-1}b$。相容但秩亏时改用 $(AA^\top)^\dagger$。任意不同乘子相差 $\ker A^\top$，给出同一个 $x$。不相容时原问题无可行解。`),
      q("lp-homework", "混合约束 LP 的对偶和 KKT", "计算", ["hw26b:1", "hw24b:1", "c2:6–7,14–15"], t`对自由变量 LP $\min c^\top x$，$Gx\le h,Ax=b$ 推导对偶和完整 KKT。`, t`消去自由变量前，先求一次项系数必须为零的条件。`, t`$L=(c+G^\top\lambda+A^\top\nu)^\top x-h^\top\lambda-b^\top\nu$。对偶为最大化 $-h^\top\lambda-b^\top\nu$，约束 $\lambda\ge0$ 与 $c+G^\top\lambda+A^\top\nu=0$，$\nu$ 自由。KKT 还需 $Gx\le h,Ax=b$、$\lambda_i((Gx)_i-h_i)=0$。系数不为零的乘子给 $g=-\infty$。`),
      q("bp-dual", "基追踪的对偶", "计算", ["hw26b:2(1)", "c4:14"], t`推导 $\min_x\|x\|_1$、$Ax=b$ 的对偶，并说明等号的逐坐标含义。`, t`令乘子作用于 $b-Ax$，使用 $\ell_1$ 的共轭。`, t`$L=\|x\|_1+y^\top(b-Ax)$。若 $\|A^\top y\|_\infty\le1$，对 $x$ 的下确界在 0 取到，值 $b^\top y$。否则沿相应坐标令值趋向 $-\infty$。故对偶 $\max b^\top y$，$\|A^\top y\|_\infty\le1$。最优证书满足 $A^\top y\in\partial\|x^\star\|_1$，非零坐标等于它的符号。`),
      q("euclid-dual", "平方距离加欧氏残差的对偶", "计算", ["hw26b:2(2)"], t`推导 $\min_x\tfrac12\|x-x_0\|_2^2+\|Ax-b\|_2$ 的对偶。残差项只有范数，没有二次方。`, t`引入 $y=Ax-b$，乘子乘 $Ax-b-y$。`, t`$\inf_y(\|y\|_2-v^\top y)=0$ 当 $\|v\|_2\le1$，否则 $-\infty$。$\nabla_x L= x-x_0+A^\top v=0$ 给 $x=x_0-A^\top v$。代回得到
$$\max_{\|v\|_2\le1}\ (Ax_0-b)^\top v-\tfrac12\|A^\top v\|_2^2.$$
拆分后的等式可行，且两个范数项定义域允许相对内部，强对偶成立。`),
      q("lad-dual", "最小绝对偏差的对偶", "计算", ["hw26b:2(3)"], t`推导 $\min_x\|Ax-b\|_1$ 的对偶。`, t`仍设 $y=Ax-b$，注意这次 $x$ 项为线性。`, t`$L=\|y\|_1+v^\top(Ax-b-y)$。对 $x$ 有限要求 $A^\top v=0$，对 $y$ 有限要求 $\|v\|_\infty\le1$。因此 $\max_{A^\top v=0,\ \|v\|_\infty\le1}-b^\top v$。也可用 $u=-v$ 写 $\max b^\top u$，约束相同。`),
      q("sum-of-norms-dual", "多个欧氏残差的对偶", "计算", ["hw24b:2"], t`求 $\min_x\tfrac12\|x-x_0\|^2+\sum_i\|A_ix+b_i\|_2$ 的对偶。`, t`每一个残差块单独引入一个变量和一个乘子。`, t`引入 $y_i=A_ix+b_i$，乘子取 $v_i^\top(A_ix+b_i-y_i)$。每块 inf 有限当且仅当 $\|v_i\|_2\le1$。令 $s=\sum_i A_i^\top v_i$，最小化 $x$ 得 $x=x_0-s$。对偶为
$$\max_{\|v_i\|_2\le1}\ \sum_i v_i^\top(A_ix_0+b_i)-\tfrac12\left\|\sum_i A_i^\top v_i\right\|_2^2.$$
块约束分别作用，不应把各个 $v_i$ 合并成一个共同单位球。`),
      q("standard-lp", "用标准型 LP 构造最优证书", "计算", ["c2:6–7,14–15,23"], t`先求 $\min_{x\ge0} c^\top x$、$Ax=b$ 的对偶，再取 $A=(1,1),b=1,c=(1,3)$ 手算一组同值解。`, t`用 $\nu(b-Ax)$，将非负限制保留在取 inf 的域中。`, t`$\inf_{x\ge0}(c-A^\top\nu)^\top x$ 在 $c-A^\top\nu\ge0$ 时为 0，否则为 $-\infty$。对偶为 $\max_\nu b^\top\nu$、$A^\top\nu\le c$。在给定数据，$\nu\le1$，最优 $\nu=1$ 值为 1。原解 $(1,0)$ 同值，非负松弛 $c-A^\top\nu=(0,2)$，逐项互补成立。`),
      q("least-norm-dual", "课件版等式最小二乘的对偶", "计算", ["c2:8–9,16,22"], t`对 $\min_x x^\top x$、$Ax=b$ 求对偶函数，指出原目标若乘 $1/2$ 会怎样改变其二次项。`, t`驻点 $2x+A^\top\nu=0$。`, t`$x(\nu)=-A^\top\nu/2$，$g(\nu)=-\nu^\top AA^\top\nu/4-b^\top\nu$。对偶最大化该凹二次函数，$\nu$ 无符号限制。乘 $1/2$ 后有 $x(\nu)=-A^\top\nu$，二次项前系数 $-1/2$。`),
      q("binary-partition", "双向划分的半正定对偶", "计算", ["c2:10"], t`求 $\min x^\top Wx$、$x_i^2=1$ 的拉格朗日对偶，其中 $W$ 对称。检查为什么 PSD 可取等号。`, t`无任何线性项，最小化齐次二次型。`, t`$L=x^\top(W+\operatorname{diag}\nu)x-\mathbf1^\top\nu$。矩阵 PSD 时最小值在 $x=0$ 取得（零空间也可），否则沿负特征向量无界。对偶 $\max-\mathbf1^\top\nu$、$W+\operatorname{diag}\nu\succeq0$。原始等式非仿射，不能由凸问题 Slater 推出同值。`),
      q("max-entropy", "最大熵对偶与指数族", "计算", ["c2:12,24"], t`对 $\min_{x\ge0}\sum_i x_i\log x_i$、$Ax\le b,\mathbf1^\top x=1$ 求对偶函数。令 $a_i$ 是 $A$ 的第 $i$ 列。`, t`先分别极小化 $x_i\log x_i+\beta_i x_i$。`, t`$\beta_i=a_i^\top\lambda+\nu$，极小点 $x_i=e^{-1-\beta_i}$，单项值 $-e^{-1-\beta_i}$。因此 $g=-b^\top\lambda-\nu-\sum_i e^{-1-a_i^\top\lambda-\nu}$，对偶在 $\lambda\ge0$、$\nu$ 自由下最大化。若有各分量正的可行点，可使用仿射不等式的 Slater 放宽形式。`),
      q("qcqp-dual", "正定目标的 QCQP", "计算", ["c2:25–26"], t`令目标和各约束为 $q_i(x)=\tfrac12x^\top P_ix+a_i^\top x+r_i$，$P_0\succ0,P_i\succeq0$。推导 $\min q_0(x)$、$q_i(x)\le0$ 的对偶。`, t`把矩阵、线性项、常数分别收集为乘子的函数。`, t`$P_\lambda=P_0+\sum_i\lambda_iP_i$，$a_\lambda,r_\lambda$ 同理。$\lambda\ge0$ 时 $P_\lambda\succ0$，$x(\lambda)=-P_\lambda^{-1}a_\lambda$。对偶最大化 $r_\lambda-\tfrac12a_\lambda^\top P_\lambda^{-1}a_\lambda$，约束 $\lambda\ge0$。有严格可行点且原值有限时可用 Slater 得强对偶。`),
      q("water-numbers", "注水法的活动集计算", "计算", ["c2:54–56", "classic"], t`底高 $(1,3,4)$、总功率 5。求最优分配及总预算乘子。`, t`分别测试激活两个和三个通道所需水位。`, t`假设前两个激活，水位 $(5+1+3)/2=4.5$ 会激活第三个。三个活动时 $\eta=(5+1+3+4)/3=13/3$，分配 $(10/3,4/3,1/3)$，$\nu=3/13$ 对应最小化负速率、等式残差 $\sum_i x_i-5$。水位大于 4，活动集一致。`, "water"),
      q("slater-counter", "强对偶但没有有限 KKT 乘子", "分析", ["c2:19–28", "classic"], t`对 $\min x$、$x^2\le0$ 分别判断 Slater、强对偶、对偶可取性与 KKT 是否可解。`, t`$x$ 只能取 0。分别求 $\lambda>0$、$\lambda=0$ 的 inf。`, t`Slater 失败，原值 $0$。当 $\lambda>0$，$x=-1/(2\lambda)$ 得 $g=-1/(4\lambda)$。$\lambda=0$ 时 $g=-\infty$。上确界 $0$，故强对偶，但未取得。$x=0$ 时代入 KKT 引出 $1=0$，没有乘子。`),
      q("strong-dual-exceptions", "Slater 失败和非凸情形的强对偶", "分析", ["c2:27–28"], t`先求 $\min x^2$、$x^2\le0$ 的对偶。再取课件非凸信赖域例的标量情形 $\min -x^2$、$x^2\le1$，比较原对偶值。`, t`两题的拉格朗日函数都是标量二次函数。若关于 $x$ 的二次系数为负，取 inf 会怎样？`, t`第一题原值 0，$L=(1+\lambda)x^2$，每个 $\lambda\ge0$ 都给 $g=0$。它没有严格可行点，但强对偶且乘子可取。第二题最优点 $\pm1$，值 $-1$，$L=(\lambda-1)x^2-\lambda$，只有 $\lambda\ge1$ 时下确界有限且为 $-\lambda$。对偶选 $\lambda=1$ 取 $-1$。凸性是许多充分条件的假设，这两个例子也可以直接用值证强对偶。`),
      q("duality-gap", "构造正的对偶间隙", "计算", ["c2:29–31", "classic"], t`在三点域上，$(f_1,f_0)$ 分别为 $(-1,1),(0,1),(1,-1)$。求约束 $f_1\le0$ 的原值与对偶值，用下包络解释。`, t`对偶函数是三条直线的最小值。`, t`前两点可行，$p^\star=1$。$g(\lambda)=\min(1-\lambda,1,-1+\lambda)$。前、末两线在 $\lambda=1$ 交于 0，左边 $-1+\lambda<0$、右边 $1-\lambda<0$，故 $d^\star=0$，间隙 1。支持线截距到不了原值。`),
      q("saddle-proof", "从鞍点得到原对偶最优", "证明", ["c2:36–44"], t`证明拉格朗日鞍点给出零间隙的原对偶最优解，再说明逆命题需要什么条件。`, t`固定原变量让所有允许的乘子变化，反过来固定乘子让原变量变化。`, t`鞍点左不等式使 $\sup_{\lambda,\nu}L(x^\star,\lambda,\nu)$ 有限，因此 $x^\star$ 可行且该上确界就是 $f_0(x^\star)$。右不等式说明 $g(\lambda^\star,\nu^\star)=L(x^\star,\lambda^\star,\nu^\star)=f_0(x^\star)$。由弱对偶得双方最优。逆向要求原对偶各自最优都取到，且两个最优值相同。`),
      q("price-diff", "价格、右端扰动与活动集", "计算", ["c2:57–63", "classic"], t`设 $p(u)=\min\{(x-3)^2:x\le1+u\}$。求 $p(u)$，给出 $u=0$ 处的乘子和导数。`, t`约束上界越过 3 时，解从边界切换到内部。`, t`$x^\star(u)=\min(3,1+u)$，$p(u)=[\max(2-u,0)]^2$。$u=0$ 驻点 $2(1-3)+\lambda=0$，$\lambda=4$。$p'(0)=-4$，与扰动下界 $p(u)\ge p(0)-4u$ 一致。`),
      q("integer-relax", "0–1 松弛的下界与差距", "分析", ["c2:64–70"], t`先写 $\min -x$、$0\le x\le1/2,\ x\in\{0,1\}$ 的整数值和 LP 松弛值。再用保留二元域、只松弛 $x\le1/2$ 的对偶解释。`, t`对偶里面仅比较 $x=0$、$x=1$ 的值。`, t`整数只有 $x=0$，值 0。LP 取 $x=1/2$，值 $-1/2$。对偶下界 $g(\lambda)=-\lambda/2+\min(0,\lambda-1)$，在 $\lambda=1$ 取最大 $-1/2$，正是 LP 松弛值。返回的分数解不能当成原整数问题的可行解。`),
      q("active-cases", "不等式 QP 的活动集手算", "计算", ["classic"], t`求 $\min \tfrac12[(x_1-3)^2+(x_2-2)^2]$，$x\ge0,\ x_1+x_2\le2$ 的解与全部乘子。`, t`先令预算活动、非负约束不活动，再验证候选分量。`, t`对预算乘子 $\nu\ge0$ 与非负乘子 $\lambda\ge0$，驻点 $x-(3,2)^\top+\nu\mathbf1-\lambda=0$。令 $\lambda=0$，用和为 2 得 $\nu=3/2$、$x=(3/2,1/2)$。各分量为正，预算正好饱和，全部条件成立，唯一最优。`),
    ],
  });
})();
