"use strict";

(() => {
  const { chapters, lesson: l, question: q, application: a } = Opti;
  const t = String.raw;

  chapters.push({
    id: "constrained",
    number: "04",
    title: "约束优化算法",
    short: "约束算法",
    description: "把约束误差放进目标，再用乘子和分裂结构处理大规模子问题。",
    lab: "admm",
    lessons: [
      l("penalty", "二次罚函数法及其病态性", ["c4:2–7", "summary:6"], t`
对等式 $h(x)=0$，二次罚函数法解一系列无约束问题 $\min_x f(x)+\frac{\sigma_k}{2}\|h(x)\|^2$。罚系数逐渐增大，逼着解接近等式面。对不等式可惩罚 $\frac{\sigma_k}{2}\|\max(g(x),0)\|^2$。可行余量本身无需罚。

若残差为零，罚项的梯度也为零。一般最优点却需要非零乘子平衡目标梯度，所以有限罚系数通常不能给精确可行的解。在线性等式情况下 Hessian 加上 $\sigma A^\top A$，法向曲率随罚系数增大，切向曲率可能维持原样，导致病态。`, t`
罚函数驻点满足 $\nabla f(x_\sigma)+Dh(x_\sigma)^\top[\sigma h(x_\sigma)]=0$。括号是乘子估计量。若 $h(x_\sigma)\to0$ 同时该估计趋向非零乘子，就需要 $\sigma$ 无界。例 $f=\tfrac12(x-2)^2$ 且 $x=0$ 时 $x_\sigma=2/(1+\sigma)$，它随 $\sigma$ 下降但始终为正。`, "penalty"),
      l("alm", "增广拉格朗日法与基追踪", ["c4:8–14"], t`
ALM 叠加一阶乘子和二次罚项，
$$L_\sigma(x,y)=f(x)+y^\top h(x)+\frac{\sigma}{2}\|h(x)\|^2.$$
更新 $x_{k+1}\in\arg\min_x L_{\sigma_k}(x,y_k)$，再令 $y_{k+1}=y_k+\sigma_k h(x_{k+1})$。残差大可增加 $\sigma_k$，残差稳定下降时可保持。适当的收敛条件下固定正罚系数也可行，非凸课件结论依赖局部极小点和相应正则条件。

基追踪 $\min\|x\|_1$、$Ax=b$ 的外层子问题是 $\|x\|_1+\frac{\sigma_k}{2}\|Ax-b+y_k/\sigma_k\|^2$。令内层迭代为 $w^{(j)}$，则以 Lipschitz 常数 $\sigma_k\|A^\top A\|_2$ 来选择步长，用软阈值求解。外层用最终的近似解更新乘子。非精确 ALM 的收敛需要控制内层误差。`, t`
在精确子问题解处 $0\in\partial f(x_{k+1})+A^\top[y_k+\sigma(Ax_{k+1}-b)]$。乘子更新后恰为 $0\in\partial f(x_{k+1})+A^\top y_{k+1}$。因此在子问题精确求解时，驻点条件由更新直接满足，剩下使 $Ax_{k+1}-b$ 消失。`),
      l("alm-extensions", "一般不等式与对偶邻近点", ["c4:15–24", "admm"], t`
在 $g(x)\le0$ 中引入 $s\ge0$ 并令 $g(x)+s=0$。极小化增广子问题的 $s$ 块，得 $s_i^\star=\max(0,-g_i(x)-y_i/\sigma)$。消去后对函数值的附加项为 $(\|[y+\sigma g(x)]_+\|^2-\|y\|^2)/(2\sigma)$。相应乘子更新为 $y_{k+1}=[y_k+\sigma g(x_{k+1})]_+$。普通等式乘子仍自由更新。

线性等式、凸目标的精确 ALM 等价于在凹对偶 $d(y)$ 上做邻近极大化，即
$$y_{k+1}\in\arg\max_y\left[d(y)-\frac{\|y-y_k\|^2}{2\sigma}\right].$$
这个连接解释了沿对偶更新怎样控制原残差。`, t`
$y_{k+1}=y_k+\sigma(Ax_{k+1}-b)$，且子问题驻点使 $x_{k+1}$ 最小化 $f(x)+y_{k+1}^\top(Ax-b)$。因此 $Ax_{k+1}-b$ 是凹 $d$ 在 $y_{k+1}$ 的超梯度。它恰等于近端二次项的梯度，于是满足对偶邻近极大化最优性。`),
      l("splitting", "两块 ADMM、缩放乘子与残差", ["c4:25–30", "admm"], t`
ADMM 适合 $f(x)+g(z)$ 且 $Ax+Bz=c$ 的两块耦合问题。令 $u=y/\rho$，标准对偶步长取 1。先最小化 $f(x)+(\rho/2)\|Ax+Bz_k-c+u_k\|^2$，再最小化 $g(z)+(\rho/2)\|Ax_{k+1}+Bz-c+u_k\|^2$，最后 $u_{k+1}=u_k+r_{k+1}$。

原始残差 $r=Ax+Bz-c$ 衡量一致性，对偶残差可取 $s=\rho A^\top B(z_{k+1}-z_k)$（符号约定不影响范数）。二者都小才停止。课件的两块结论要求适当闭凸、KKT 解存在及子问题强凸，并给出对偶步长 $0<\tau<(1+\sqrt5)/2$ 的一种收敛设置。直接地依次更新三块不必收敛。`, t`
从本轮 $x$ 子问题的驻点减去更新后的乘子表达，可得 $s$ 衡量 $x$ 块相对最终乘子的驻点偏差。若改变 $\rho$，存储缩放乘子时需要再缩放 $u$ 以保持同一个未缩放乘子 $y$。`, "admm"),
      l("lasso", "LASSO 原始与对偶 ADMM", ["c4:31–40"], t`
对 $\min \frac12\|Ax-b\|^2+\lambda\|x\|_1$，复制变量 $z$，加 $x=z$。标准缩放更新为
$$\begin{aligned}
(A^\top A+\rho I)x^+&=A^\top b+\rho(z-u),\\
z^+&=S_{\lambda/\rho}(x^++u),\\
u^+&=u+x^+-z^+.
\end{aligned}$$
当参数固定可复用矩阵分解。对偶可写成 $\min_v\tfrac12\|v\|^2+b^\top v$，约束 $\|A^\top v\|_\infty\le\lambda$，在最优时 $v=Ax-b$。拆 $A^\top v=s$ 后，$v$ 块解线性系统 $(I+\rho AA^\top)v=\cdots$，$s$ 块为盒投影。在 $A$ 很宽时，对偶系统维数通常更小。`, "", "admm"),
      l("consensus", "分布式共识与课程实验", ["c4:41–45", "project"], t`
同一个参数 $z$ 解释各节点的数据。复制 $x_i$，写作 $\min\sum_i f_i(x_i)+g(z)$、$x_i=z$。所有本地节点并行做 $x_i$ 子问题。中心收集 $x_i^++u_i$ 并取均值，再算 $z^+=\operatorname{prox}_{g/(N\rho)}(\operatorname{avg}_i(x_i^++u_i))$。最后更新 $u_i^+=u_i+x_i^+-z^+$。本地变量虽然有多个，联合视为 ADMM 的一块。

课件大作业是 10 个节点、每个 5 条测量、未知量维数 200、真值稀疏度 5，比较邻近梯度、ADMM、次梯度。目标是验证算法如何恢复信号，及 $\lambda$ 如何改变稀疏性与估计误差。浏览器实验用固定种子生成数据，取标准两块 LASSO ADMM，用 FISTA 计算可核查对偶间隙的参考解。题库的项目题另给出共识更新和分布式通信步骤。`),
      l("interior-point", "线性规划原始–对偶内点法", ["c4:46–54", "boyd"], t`
标准 LP $\min c^\top x$、$Ax=b,x\ge0$ 的对偶用 $A^\top y+s=c,s\ge0$。KKT 的互补为 $x_i s_i=0$。内点法改成 $x_i s_i=\mu>0$，从 $x,s>0$ 的内点追踪中心路径，渐减 $\mu$。原对偶都可行时，其目标差为 $x^\top s=n\mu$。单纯形法沿多面体顶点移动，这里的算法在正域内走牛顿方向。

记 $r_p=b-Ax,r_d=c-A^\top y-s,r_c=\mu\mathbf1-x\odot s$。线性化得到 $A\Delta x=r_p$，$A^\top\Delta y+\Delta s=r_d$，$\operatorname{diag}(s)\Delta x+\operatorname{diag}(x)\Delta s=r_c$。为满足严格正性，以分量首次碰零的步长为上界并乘小于 1 的折扣。`, t`
消去 $\Delta s=r_d-A^\top\Delta y$，再消去 $\Delta x=S^{-1}(r_c-Xr_d+XA^\top\Delta y)$。令 $X=\operatorname{diag}(x),S=\operatorname{diag}(s)$，可得 $AS^{-1}XA^\top\Delta y=r_p+AS^{-1}(Xr_d-r_c)$。若 $A$ 满行秩，且 $x,s>0$，系数矩阵正定。`),
      l("transport", "最优传输、熵正则与 Sinkhorn", ["c4:55–61", "ot"], t`
离散 OT 最小化 $\langle C,\Pi\rangle$，要求行和 $a$、列和 $b$、矩阵非负。加 $\varepsilon\sum_{ij}\Pi_{ij}(\log\Pi_{ij}-1)$ 会让传输方案更平滑。对正边缘和有限成本，$K_{ij}=e^{-C_{ij}/\varepsilon}$ 为正，最优方案形为 $\Pi=\operatorname{diag}(u)K\operatorname{diag}(v)$。

交替匹配边缘得到 $u\leftarrow a/(Kv)$、$v\leftarrow b/(K^\top u)$（逐元素除）。这是对偶变量指数化后的坐标更新。$\varepsilon$ 大时分配更分散。小 $\varepsilon$ 更接近原 OT，但需注意指数下溢并可转到对数域。`, t`
用 $f,g$ 作为行列约束的乘子，并选使驻点为 $C_{ij}+\varepsilon\log\Pi_{ij}-f_i-g_j=0$ 的符号。于是 $u=e^{f/\varepsilon}$、$v=e^{g/\varepsilon}$。固定 $v$ 令行和等于 $a$，就解出 $u$。固定 $u$ 同理。监控两组边缘误差验证收敛。`, "sinkhorn"),
    ],
    applications: [
      a("传感 · 分布式重建", "多台传感器如何共享同一个稀疏信号", t`每台设备有自己的观测算子 $A_i$，都只测到潜在信号的少数方向。局部数据留在节点，本地二次项用共识 ADMM 更新，中心只对共同估计做软阈值。误差应分别对真值和优化参考解测量。`, t`为什么求得目标值较小的迭代点却可能离真值更远？`, t`带噪模型的正则化最优解本身可以偏离真值。训练目标用于权衡残差与稀疏，真值误差衡量恢复质量。$\lambda$ 的选择会让这两种指标的趋势不同。`, "project"),
      a("图像 · 直方图迁移", "让颜色分布按代价移动", t`将两张图的颜色量化为直方图，令 $C_{ij}$ 表示颜色间距离。运输矩阵的行列边缘控制各颜色桶出入总质量。用 Sinkhorn 可计算软匹配，也可用于词分布、空间点云与资源调拨。`, t`若两种颜色距离很远却用了很大的 $\varepsilon$，传输表会怎样？`, t`熵项权重变大，矩阵趋于广泛分配，跨远距离的反差减弱。需要结合下游任务在平滑、接近 OT 与数值稳定之间选参数。`, "sinkhorn"),
    ],
    questions: [
      q("lasso-exam", "为 LASSO 写出三步 ADMM", "算法", ["e22:四·1", "c4:31–38"], t`用交替方向乘子法求解 $\min_x \tfrac12\|Ax-b\|^2+\lambda\|x\|_1$。写出拆分、增广函数和显式迭代。`, t`让二次项和 $\ell_1$ 项位于两个变量，用 $x-z=0$ 关联。`, t`复制 $z=x$，$L=\tfrac12\|Ax-b\|^2+\lambda\|z\|_1+y^\top(x-z)+(\rho/2)\|x-z\|^2$。置 $u=y/\rho$ 后，$x^+$ 由 $(A^\top A+\rho I)x^+=A^\top b+\rho(z-u)$ 求解。$z^+=S_{\lambda/\rho}(x^++u)$。$u^+=u+x^+-z^+$。先写残差符号再写乘子，以免正负混用。检查 $x-z$ 与 $\rho(z^+-z)$ 两个残差。`, "admm"),
      q("basis-exam", "基追踪的 ALM 外层与邻近梯度内层", "算法", ["e22:四·2", "c4:14"], t`对 $\min\|x\|_1$、$Ax=b$ 写 ALM 外层步骤，再推导每个子问题的邻近梯度步。`, t`把乘子线性项配入平方，内层的光滑 Lipschitz 常数要乘罚系数。`, t`外层对 $F_k(x)=\|x\|_1+\frac{\rho_k}{2}\|Ax-b+y_k/\rho_k\|^2$ 求极小，更新 $y_{k+1}=y_k+\rho_k(Ax_{k+1}-b)$。内层对当前 $w$ 更新
$$w^+=S_\alpha\big(w-\alpha\rho_k A^\top(Aw-b+y_k/\rho_k)\big),\quad
0<\alpha\le1/(\rho_k\|A^\top A\|_2).$$
若 $A=0$，光滑梯度为零，可直接取近端的最小点。区分 $k$（外层）和 $j$（内层）。`),
      q("penalty-one", "有限罚系数为什么有偏差", "计算", ["c4:4–7", "classic"], t`对 $\min\tfrac12(x-2)^2$、$x=0$，求二次罚子问题解和乘子估计，比较原 KKT 乘子。再添加一个自由坐标 $z^2/2$，看条件数。`, t`$\sigma x_\sigma$ 是罚方法给出的乘子估计。`, t`$x_\sigma=2/(1+\sigma)$，$\sigma x_\sigma\to2$。原 KKT 在 $x=0$ 时给 $x-2+y=0$，$y^\star=2$。加入 $z$ 后 Hessian 是 $\operatorname{diag}(1+\sigma,1)$，条件数 $1+\sigma$。精度提高会带来更难求解的子问题。`, "penalty"),
      q("alm-factor", "固定罚系数的 ALM 收敛因子", "计算", ["c4:8–13", "classic"], t`沿用 $\min\tfrac12(x-2)^2$、$x=0$，用固定 $\sigma>0$ 写出 $x_{k+1},y_{k+1}$ 并找出乘子误差的缩减因子。`, t`$x$ 子问题的导数是 $(1+\sigma)x-2+y_k$。`, t`$x_{k+1}=(2-y_k)/(1+\sigma)$，$y_{k+1}=y_k+\sigma x_{k+1}$。因此 $y_{k+1}-2=(y_k-2)/(1+\sigma)$，固定 $\sigma$ 也线性收敛。$x_{k+1}$ 与乘子误差成正比，趋于 0。`, "penalty"),
      q("ineq-alm", "不等式 ALM 中如何消去松弛", "证明", ["c4:15–20"], t`对 $g(x)\le0$ 通过 $g(x)+s=0,\ s\ge0$ 推导非负乘子更新。`, t`对 $s$ 的子问题先配方再投影到非负半直线。`, t`$y(g+s)+\frac{\rho}{2}(g+s)^2=\frac{\rho}{2}(g+s+y/\rho)^2-y^2/(2\rho)$，故 $s^+=\max(0,-g-y/\rho)$。乘子更新 $y^+=y+\rho(g+s^+)=\max(0,y+\rho g)$。每个不等式可独立应用。`),
      q("dual-ppa", "ALM 为什么等价于对偶的 PPA", "证明", ["c4:21–24"], t`在 $Ax=b$、$f$ 闭凸等正规假设下，从 ALM 驻点推导 $y$ 的邻近极大化形式。`, t`$Ax^+-b$ 是哪个凹函数的超梯度？`, t`令 $d(y)=\inf_x[f(x)+y^\top(Ax-b)]$。精确 ALM 驻点给 $0\in\partial f(x^+)+A^\top y^+$，所以 $d(y)\le d(y^+)+(Ax^+-b)^\top(y-y^+)$。而 $Ax^+-b=(y^+-y)/\sigma$（此处右端的 $y$ 为旧乘子），正是邻近二次罚项在 $y^+$ 的梯度。因此 $y^+$ 最大化 $d(v)-\|v-y\|^2/(2\sigma)$。`),
      q("split-models", "三类模型怎样拆成 ADMM 形式", "建模", ["c4:25–28"], t`分别改写 $f(x)+g(x)$、$f(x)+g(Ax)$、$\min_{x\in C}f(x)$，使目标各项在两块上可分。`, t`每个待拆的项都用一个新变量代替其输入。`, t`第一题写 $f(x)+g(z)$ 且 $x-z=0$。第二题同样写目标但约束 $Ax-z=0$。第三题写 $f(x)+\delta_C(z)$ 且 $x-z=0$，$z$ 块更新为投影到 $C$。两块结构比变量名更重要。`),
      q("admm-numerical", "标量 LASSO 的前两轮", "计算", ["c4:34–38", "classic"], t`对 $\tfrac12(x-3)^2+|x|$，令 $\rho=1,z_0=u_0=0$，手算 ADMM 的两轮 $x,z,u$，并给出最优值对应的 $x$。`, t`$x^+=(3+z-u)/2$，$z^+=S_1(x^++u)$。`, t`第一轮 $x_1=1.5,z_1=0.5,u_1=1$。第二轮 $x_2=1.25,z_2=1.25,u_2=1$（此时原残差为 0，但 $z$ 仍改变）。最优解 $x^\star=S_1(3)=2$。说明只检查原残差可能过早停止。`, "admm"),
      q("dual-lasso", "对偶 LASSO 的拆分与更新", "算法", ["c4:36–40"], t`从残差变量 $r=Ax-b$ 推出 LASSO 对偶，写为最小化形式，再对 $A^\top v-s=0$ 写缩放 ADMM。`, t`对 $r$ 做平方配方，对 $x$ 用 $\ell_1$ 共轭。$s$ 的可行域是盒。`, t`$L=\frac12\|r\|^2+\lambda\|x\|_1+v^\top(Ax-b-r)$，对 $r$ 取 inf 得 $-\frac12\|v\|^2$，对 $x$ 有限要求 $\|A^\top v\|_\infty\le\lambda$。写最小化 $b^\top v+\frac12\|v\|^2$。更新 $(I+\rho AA^\top)v^+=\rho A(s-u)-b$，$s^+=P_{[-\lambda,\lambda]^n}(A^\top v^++u)$，$u^+=u+A^\top v^+-s^+$。`),
      q("compare-residuals", "识别 ALM 和 ADMM 的不同残差", "分析", ["c4:8–13,25–30", "admm"], t`某轮 $x-z$ 已很小但 $z$ 改变很大。为什么 ADMM 一般不应停止？写出标准残差，说明和 ALM 的迭代差异。`, t`在 $x$ 更新时使用的是旧 $z$。`, t`对于 $x-z=0$，原始残差 $r=x-z$，对偶残差的范数为 $\rho\|z^+-z\|$。第二个量大表示更新后的乘子和 $x$ 的驻点条件还不匹配。ALM 每轮联合最小化所有原变量。ADMM 先后各最小化一次，并仅对标准两块形式使用相应收敛定理。`),
      q("consensus-update", "共识 ADMM 的中心更新", "算法", ["c4:41–45", "project"], t`$N$ 个二次损失节点、中心正则 $\lambda\|z\|_1$。推导中心软阈值与节点线性系统，说明每轮传什么。`, t`中心将平方和配成 $N$ 倍对均值的平方。`, t`局部 $(A_i^\top A_i+\rho I)x_i^+=A_i^\top b_i+\rho(z-u_i)$。中心 $z^+=S_{\lambda/(N\rho)}(\frac1N\sum_i(x_i^++u_i))$。最后 $u_i^+=u_i+x_i^+-z^+$。广播旧 $z$ 后，节点向中心发 $x_i^++u_i$，中心广播新 $z$。节点块可并行，各节点用自己的数据，中心只需要收到当前向量。`),
      q("interior-step", "内点迭代的互补方程", "算法", ["c4:48–54"], t`给出 LP 原对偶内点法的三组残差和牛顿线性系统，说明 $x_i,s_i$ 必须保持正如何检查。`, t`线性化 $x\odot s=\mu\mathbf1$。两组变量分别找首次撞到 0 的步长。`, t`$r_p=b-Ax$，$r_d=c-A^\top y-s$，$r_c=\mu\mathbf1-x\odot s$。解 $A\Delta x=r_p,A^\top\Delta y+\Delta s=r_d,S\Delta x+X\Delta s=r_c$。对每个 $\Delta x_i<0$ 算 $-x_i/\Delta x_i$，对 $\Delta s_i<0$ 类似。把最小上限乘折扣并截到 1。若方向没有负分量，可用全步处理对应变量。`),
      q("sinkhorn-steps", "二乘二的 Sinkhorn 缩放", "计算", ["c4:55–61", "ot"], t`$K=\begin{bmatrix}1&1/2\\1/2&1\end{bmatrix}$，$a=b=(1/2,1/2)$，从 $v=(1,1)$ 做一次行列缩放。求传输矩阵并核查边缘。`, t`两行和相同，适合同一个缩放因子。`, t`$Kv=(3/2,3/2)$，故 $u=(1/3,1/3)$。$K^\top u=(1/2,1/2)$，所以 $v^+=(1,1)$。$\Pi=\begin{bmatrix}1/3&1/6\\1/6&1/3\end{bmatrix}$，每行每列均为 $1/2$。`, "sinkhorn"),
      q("project-setup", "大作业 · 生成数据与三个更新式", "算法", ["project", "c4:41–45"], t`10 个节点各有 $A_i\in\mathbb R^{5\times200}$ 与 $b_i=A_ix_{\rm true}+e_i$。真值只有 5 个非零项。$A_i$ 元素和真值的非零项独立取标准正态，$e_i$ 取方差 0.1 的零均值独立高斯。写数据生成与 LASSO 的三种算法。`, t`堆叠成 $A,b$。次梯度选零坐标的次梯度为 0。PG 的阈值含步长。ADMM 可以用中心共识。`, t`固定随机种子，无放回抽 5 个坐标，噪声标准差用 $\sqrt{0.1}$。公共目标 $F(x)=\frac12\|Ax-b\|^2+\lambda\|x\|_1$。
1. 邻近梯度 $x^+=S_{\alpha\lambda}(x-\alpha A^\top(Ax-b))$，$\alpha\le1/\|A^\top A\|_2$。分布式实现先求节点梯度和。
2. ADMM 可使用题库中两块 LASSO 更新，或用 $x_i=z$ 做共识，中心阈值 $\lambda/(10\rho)$。
3. 次梯度用 $A^\top(Ax-b)+\lambda\operatorname{sign}(x)$，在 $x_i=0$ 选符号 0。比较时记录步长，使用可控的递减计划，例如足够小的 $\alpha_0/(k+1)^{3/4}$。`),
      q("project-metrics", "大作业 · 对真值与参考最优解画误差", "分析", ["project"], t`怎样记录每次迭代距真值、距最优解的距离，验证参考解，并设计 $\lambda$ 对结果的影响实验？`, t`区分优化误差与统计误差。最大使零解最优的临界量能够给出合理扫参尺度。`, t`先用高精度求解器或 FISTA 求 $x_{\rm ref}$，报告近端残差或原对偶间隙。$\lambda_{\max}=\|A^\top b\|_\infty$ 满足 $0\in\partial F(0)$，可扫 $0.01,0.03,0.1,0.3,1$ 倍此值。每轮记录 $\|x_k-x_{\rm true}\|_2$、$\|x_k-x_{\rm ref}\|_2$、$F(x_k)$ 和时间。共识 ADMM 用中心 $z_k$ 作共同估计，同时记录两个残差。若解不唯一，至某参考解的距离不等于到最优集合的距离，应同时提供目标间隙和残差。预期大 $\lambda$ 可能过度收缩，小 $\lambda$ 可能拟合噪声，实际趋势由数据检验。`),
    ],
  });
})();
