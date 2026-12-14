"use strict";

(() => {
  const { chapters, lesson: l, question: q, application: a } = Opti;
  const t = String.raw;

  chapters.push({
    id: "unconstrained",
    number: "03",
    title: "无约束优化算法",
    short: "无约束算法",
    description: "从下降方向和步长出发，比较梯度、次梯度、邻近、坐标和牛顿方法。",
    lab: "descent",
    lessons: [
      l("stationarity", "驻点、曲率和迭代框架", ["c3:2–16", "summary:6–8"], t`
若 $x^\star$ 是定义域内部的光滑局部极小点，$\nabla f(x^\star)=0$。二阶可微时还要 $\nabla^2 f(x^\star)\succeq0$。反过来，驻点处 Hessian 正定足以得到严格局部极小。Hessian 不定的驻点是鞍点，若有零曲率需看高阶或直接沿方向检查。

当 $\nabla f(x)^\top d<0$，沿着 $d$ 走足够小的一步就下降。线搜索先固定方向再选步长。信赖域在 $\|d\|\le\Delta$ 内尽量降低局部模型，比较实际下降量与预测下降量决定是否接收和扩大半径。典型停止量有 $\|\nabla f(x)\|$、相对步长、目标变化和最大迭代次数。`, t`
沿 $g(t)=f(x^\star+td)$ 做一元 Taylor 展开。局部极小使 $g'(0)=0$，所以梯度与任何 $d$ 正交，故为零。若 $g''(0)<0$，局部值会下降，故 Hessian PSD。若 $\nabla f(x^\star)=0$ 且 Hessian PD，二阶主项下界为 $\frac12\lambda_{\min}\|d\|^2$，当步长足够小时压住高阶余项。`),
      l("line-search", "精确、Armijo、Goldstein 与 Wolfe", ["c3:17–35", "c3old:2–19"], t`
设 $\phi(\alpha)=f(x+\alpha d)$，$\phi'(0)<0$。精确线搜索取 $\arg\min_{\alpha\ge0}\phi(\alpha)$，二分适用于已括住根的导数，黄金分割只用函数值且要求区间内单峰。非精确线搜索寻找一个满足准则的试探步长，减少为一维精确解付出的代价。

**Armijo** 要 $\phi(\alpha)\le\phi(0)+c_1\alpha\phi'(0)$。从 $\alpha_0$ 起不断乘 $\beta\in(0,1)$，直到通过充分下降测试。**Goldstein** 用 $c\in(0,1/2)$ 再加下界 $\phi(0)+(1-c)\alpha\phi'(0)\le\phi(\alpha)$。**Wolfe** 加 $\phi'(\alpha)\ge c_2\phi'(0)$，**强 Wolfe** 改为 $|\phi'(\alpha)|\le c_2|\phi'(0)|$，其中 $0<c_1<c_2<1$。曲率条件让步长离开很小的试探值。`, t`
若 $\nabla f$ 为 $L$-Lipschitz、$f$ 有下界，且下降方向与 Wolfe 步长满足假设，Zoutendijk 给出 $\sum_k\cos^2\theta_k\|\nabla f(x_k)\|^2<\infty$，$\theta_k$ 为 $d_k$ 与负梯度间夹角。Wolfe 曲率条件加 Lipschitz 性给出 $\alpha_k\ge(1-c_2)(-g_k^\top d_k)/(L\|d_k\|^2)$，代入 Armijo 后对下降量求和。若 $\cos\theta_k$ 一致正，则梯度趋零。`, "armijo"),
      l("nonmonotone", "GLL 与 Zhang–Hager 非单调线搜索", ["c3:36–38"], t`
两种方法都把 Armijo 的当前函数值换成参考值 $R_k$，允许某些步骤暂时升高。GLL 用最近至多 $M+1$ 个函数值的最大值。简化的 Zhang–Hager 使用 $C_0=f(x_0)$ 与递推 $C_{k+1}=(1-p_{k+1})C_k+p_{k+1}f(x_{k+1})$，$p_{k+1}$ 有正下界且不超过 1。检验式为 $f(x_k+\alpha d_k)\le R_k+c_1\alpha\nabla f(x_k)^\top d_k$。

非单调性来自参考值与当前值之间的空间。历史权重较大时，可能越过狭长等高线弯折处而不用反复采用很小步长。`),
      l("gradient", "梯度下降、Lipschitz 光滑与条件数", ["c3:39–56", "c3old:20–36"], t`
欧氏几何下，$-\nabla f$ 是负向导数最大的单位方向的缩放。设 $g_k=\nabla f(x_k)$，$x_{k+1}=x_k-\alpha_k g_k$。Lipschitz 梯度意味着
$$f(x+d)\le f(x)+\nabla f(x)^\top d+\frac L2\|d\|^2.$$
固定 $0<\alpha<2/L$ 带来下降保证。凸、光滑且有最优解时，$\alpha=1/L$ 得 $f(x_k)-f^\star\le L\|x_0-x^\star\|^2/(2k)$。对 $\mu$ 强凸、$L$ 光滑的目标，误差可线性递减。

二次函数的主轴坐标误差乘以 $1-\alpha\lambda_i$。$\alpha=2/(L+\mu)$ 使端点的最坏放大系数对称，$\rho=(L-\mu)/(L+\mu)$。条件数 $\kappa=L/\mu$ 大时，椭圆狭长，容易沿陡轴来回跨越。`, t`
沿线积分 $f(x+d)-f(x)=\int_0^1\nabla f(x+td)^\top d\,dt$。从被积式减去 $\nabla f(x)^\top d$，差至多 $Lt\|d\|^2$。代 $d=-\alpha g_k$ 得下降量至少 $\alpha(1-L\alpha/2)\|g_k\|^2$。若 $f$ 还凸，切面下界与下降引理合并后有 $f(x_{k+1})-f^\star\le(\|x_k-x^\star\|^2-\|x_{k+1}-x^\star\|^2)/(2\alpha)$（$\alpha\le1/L$），求和并用单调性得到 $O(1/k)$。`, "descent"),
      l("subgradient", "次梯度、次微分与步长", ["c3:57–63", "c1old:84–90"], t`
凸 $f$ 的 $s\in\partial f(x)$ 意味着 $f(y)\ge f(x)+s^\top(y-x)$ 对所有 $y$ 成立。可微时退化为单点梯度。$|x|$ 在 0 的次微分是 $[-1,1]$。有限个连续凸函数的最大值在共同定义域内可取活动函数次梯度的凸包。$0\in\partial f(x)$ 等价于全局极小。

次梯度迭代 $x_{k+1}=x_k-\alpha_k s_k$ 的目标值可能波动，报告历史最佳。若 $\|s_k\|\le G$，则最佳目标间隙上界为 $(\|x_0-x^\star\|^2+G^2\sum\alpha_k^2)/(2\sum\alpha_k)$。固定步长留下误差层，步长和发散而平方和有限可使该界趋零。有限迭代预算 $K$ 时，选择 $\alpha=R/(G\sqrt K)$ 给 $O(K^{-1/2})$ 最佳值界。`, t`
展开误差平方，使用 $s_k^\top(x_k-x^\star)\ge f(x_k)-f^\star$，得到
$$2\alpha_k(f(x_k)-f^\star)\le \|x_k-x^\star\|^2-\|x_{k+1}-x^\star\|^2+\alpha_k^2G^2.$$
累加后用最小函数值替代加权和值求出界。$\alpha_k=1/(k+1)$ 的和按 $\log k$ 增长，所得速率为 $O(1/\log k)$。`),
      l("proximal", "邻近算子、邻近梯度和投影梯度", ["c3:64–69", "c3old:42–54", "summary:8"], t`
定义 $\operatorname{prox}_{\alpha r}(v)=\arg\min_z[r(z)+\|z-v\|^2/(2\alpha)]$。若 $r=\delta_C$ 就是欧氏投影。盒约束逐坐标截断。$r=\lambda\|\cdot\|_1$ 时是软阈值 $S_{\alpha\lambda}(v)=\operatorname{sign}(v)\max(|v|-\alpha\lambda,0)$。

对 $F=g+r$，在线性化光滑项 $g$ 后保留整个 $r$，得到
$$x_{k+1}=\operatorname{prox}_{\alpha_k r}(x_k-\alpha_k\nabla g(x_k)).$$
LASSO 的光滑部分为 $\frac12\|Ax-b\|^2$，$L=\|A^\top A\|_2$，先对残差梯度走一步再截成稀疏向量。凸与 $L$-光滑假设下、$\alpha\le1/L$ 时有 $O(1/k)$ 的目标间隙。Prox-gradient mapping $(x-\operatorname{prox}_{\alpha r}(x-\alpha\nabla g(x)))/\alpha$ 的范数可用作停止量。`, t`
标量子问题的条件为 $0\in\lambda\partial|z|+(z-v)/\alpha$。若 $z>0$，得 $z=v-\alpha\lambda$ 且 $v>\alpha\lambda$。若 $z<0$，得 $z=v+\alpha\lambda$ 且 $v<-\alpha\lambda$。若 $z=0$，要求 $v/\alpha\in[-\lambda,\lambda]$。三段合成软阈值。`, "soft"),
      l("acceleration", "Nesterov 加速与邻近点算法", ["c3:70–81", "fista"], t`
FISTA 在外推点上做邻近梯度。取 $y_0=x_0,t_0=1$，令 $x_{k+1}=\operatorname{prox}_{r/L}(y_k-\nabla g(y_k)/L)$，
$$t_{k+1}=(1+\sqrt{1+4t_k^2})/2,\qquad
y_{k+1}=x_{k+1}+\frac{t_k-1}{t_{k+1}}(x_{k+1}-x_k).$$
在标准凸复合条件下，目标间隙 $O(1/k^2)$，单步值可以升高。第二类 Nesterov 用两序列 $y=(1-\theta)x+\theta z$，在 $z$ 上求带 Bregman 项的子问题，再混合更新。第三类把历次线性模型做加权累积，求带正则的整体最小值。

邻近点算法 PPA 则直接解整个 $F$ 的邻近子问题 $x_{k+1}=\operatorname{prox}_{\alpha_kF}(x_k)$。精确 PPA 的值误差上界为 $\|x_0-x^\star\|^2/(2\sum_{i<k}\alpha_i)$。大的 $\alpha$ 减弱二次近端保护，子问题通常更难求。`, t`
PPA 最优性给 $(x_k-x_{k+1})/\alpha_k\in\partial F(x_{k+1})$。将其代入次梯度不等式并展开内积，得到 $2\alpha_k(F(x_{k+1})-F^\star)\le\|x_k-x^\star\|^2-\|x_{k+1}-x^\star\|^2$。精确近端目标在 $x_k$ 处是 $F(x_k)$，所以 $F(x_{k+1})\le F(x_k)$。加总后即可得证。`),
      l("coordinate", "坐标下降与逐坐标极小", ["c3:82–89", "cd:1–25"], t`
循环坐标下降每次只沿一个坐标求极小，可用坐标 Lipschitz 常数做低成本一步。数据矩阵的列能单独访问时，可缓存残差 $r=Ax-b$ 并用 $r\leftarrow r+A_i\Delta x_i$ 更新。对最小二乘，$x_i^+=x_i-A_i^\top r/\|A_i\|^2$。对 LASSO，再对这个坐标做阈值为 $\lambda/\|A_i\|^2$ 的软阈值。零列时最小二乘目标与该分量无关，若 $\lambda>0$ 的 LASSO 则将分量置零。

可微凸函数在每个坐标都是极小点意味着各偏导为零，所以全局最优。不可微且坐标耦合时，坐标极小点可以不是全局解。光滑凸项加可分闭凸项时，逐坐标一阶条件可以合并为全局条件。Powell 反例说明在非凸下精确循环坐标搜索也可能不收敛。`, t`
令 $h_i=x_i+\delta$，目标在该坐标依赖 $\tfrac12\|r+\delta A_i\|^2+\lambda|h_i|$，配方后与软阈值完全相同。比较不同算法时记录总梯度计算、坐标扫掠或耗时，而不能把一次坐标更新等同于一次全梯度。`),
      l("newton", "牛顿、阻尼与拟牛顿", ["c3:90–94", "c3old:60–65"], t`
牛顿通过最小化局部二次模型得 $H_kd_k=-g_k$。$H_k\succ0$ 且 $g_k\ne0$ 时 $g_k^\top d_k=-g_k^\top H_k^{-1}g_k<0$。使用线性求解而不是显式求逆。若 Hessian 不正定，可改用修正矩阵或信赖域模型。阻尼牛顿用线搜索选择 $\alpha_k$，接近良态极小点时逐渐接受全步。

在解处 Hessian 正定、邻域 Hessian Lipschitz、初值充分近时，单位步长牛顿法局部 Q-二次收敛。对正定二次函数理想精度下一步到解。拟牛顿用梯度差 $y_k$ 与位移 $s_k$ 更新曲率近似，目标是满足割线条件 $B_{k+1}s_k=y_k$。BFGS/DFP 是典型方案，L-BFGS 保存少数历史向量。`, t`
令 $e=x-x^\star$，$\nabla f(x)=\int_0^1H(x^\star+te)e\,dt$。全步误差
$$e^+=H(x)^{-1}\int_0^1[H(x)-H(x^\star+te)]e\,dt.$$
在邻域内 $\|H^{-1}\|$ 有界，Lipschitz 性给 $\|e^+\|\le C\|e\|^2$。若 $H$ 本身是常矩阵，积分差为零。`),
    ],
    applications: [
      a("信号 · 稀疏去噪", "观察软阈值怎样消去小系数", t`在正交变换域中，观测系数 $v_i$ 可用 $\min_z\frac12\|z-v\|^2+\lambda\|z\|_1$ 恢复。软阈值让微弱系数归零，使得固定噪声水平下的估计更简洁。$\lambda$ 增大也会收缩保留的信号幅度。`, t`输入 $(2.5,-0.8,0.3)$，取阈值 1，输出哪些分量？`, t`输出 $(1.5,0,0)$。第一个幅值减少 1，其余幅值未超过阈值而被置零。阈值选得太大会把弱信号一同消除。`, "soft"),
      a("物理 · 能量最小化", "狭长能谷里为何会来回折返", t`弹性结构的刚性模态和柔性模态形成不同曲率。梯度沿最陡方向降能，稳定步长受高曲率限制，低曲率分量则变化缓慢。用预条件矩阵缩放各模态，可以在不显式计算完整 Hessian 时提高效率。`, t`$Q=\operatorname{diag}(1,20)$ 的二次能量，哪个分量限制梯度步长？用什么对角缩放能让两轴同速？`, t`特征值 20 限制 $\alpha<0.1$。用 $Q^{-1}$ 作为预条件矩阵后，线性误差更新为 $(1-\alpha)I$，理想二次模型取 $\alpha=1$ 一步到达。`, "descent"),
    ],
    questions: [
      q("line-search-exam", "解释非精确线搜索", "概念", ["e22:三·1", "c3:22–29"], t`说明非精确线搜索的基本思想，写出 Armijo 回溯步骤和它的适用条件。`, t`交代目标、充分下降、初值及缩小步长的动作。`, t`给定 $g^\top d<0$，把目标限制成 $\phi(\alpha)=f(x+\alpha d)$。从 $\alpha_0>0$ 开始，用 $\phi(\alpha)\le\phi(0)+c_1\alpha g^\top d$ 检测，失败则乘 $\beta\in(0,1)$ 重试。$0<c_1<1$ 与 $\phi'(0)<0$ 使充分小的正步长一定通过。可补充 Wolfe 要求方向导数有足够回升。`),
      q("directions-exam", "梯度方向与牛顿方向是否下降", "计算", ["e22:三·2", "c3:39,90–92"], t`对 $f(x_1,x_2)=10x_1^2+2x_2^2$，求负梯度与牛顿方向，并按定义判断能否下降。`, t`比较 $g^\top d$，把原点作为特例单独说明。`, t`$g=(20x_1,4x_2)^\top$，$H=\operatorname{diag}(20,4)$。$d_G=(-20x_1,-4x_2)$，$g^\top d_G=-(400x_1^2+16x_2^2)$。$d_N=(-x_1,-x_2)$，$g^\top d_N=-(20x_1^2+4x_2^2)$。非零点两者严格下降，原点已最优，两方向都是零向量。`, "descent"),
      q("describe-gd", "描述梯度下降算法", "算法", ["e19:三·1", "c3:39–56"], t`给出梯度下降法的完整迭代过程，包含方向、步长、停止条件和一个收敛适用场景。`, t`允许用 $1/L$、精确线搜索或 Armijo 说明步长。`, t`从 $x_0$ 开始，算 $g_k=\nabla f(x_k)$。若 $\|g_k\|\le\epsilon$ 结束。否则取 $d_k=-g_k$，用 $1/L$（梯度 $L$-Lipschitz 时）或线搜索择 $\alpha_k>0$，更新 $x_{k+1}=x_k+\alpha_kd_k$。凸光滑问题有最优解时，$\alpha=1/L$ 给 $O(1/k)$ 的函数值界。`),
      q("describe-newton", "写出牛顿法与局部收敛条件", "算法", ["e19:三·2", "c3:90–94"], t`给出无约束牛顿法的步骤、牛顿方向来源和局部二次收敛需要的条件。`, t`将目标用二阶 Taylor 模型近似，再找该模型的极小方向。`, t`求 $H_k d_k=-g_k$，目标二次模型的驻点满足此方程。$H_k\succ0$ 时它是模型最小解，非驻点时又是下降方向。经典牛顿用 $x_{k+1}=x_k+d_k$，阻尼版取线搜索步长。若解处 Hessian PD、邻域 Lipschitz 且初值充分近，经典版局部 Q-二次收敛。`),
      q("critical-points", "驻点分类与二阶条件边界", "分析", ["c3:2–10", "classic"], t`讨论 $x^4$、$-x^4$、$x^2-y^2$ 在原点的驻点分类。给出 Hessian PSD 但原点并非极小点的例子。`, t`零 Hessian 要看高阶，不定 Hessian 可沿特征向量判断。`, t`$x^4$ 原点严格极小，$-x^4$ 严格极大，两者 Hessian 都为 0。$x^2-y^2$ 两轴曲率异号，原点是鞍点。$x^3$ 在原点驻点 Hessian 为零，但沿负半轴目标更小，故不是极小。`),
      q("exact-quadratic", "二次函数的精确线搜索", "计算", ["c3:17–21", "classic"], t`设 $f(x)=\tfrac12x^\top Qx-b^\top x$、$Q\succ0$、$g=\nabla f(x)\ne0$。求梯度方向上的精确步长，并证明连续两步梯度正交。`, t`推 $\phi'(\alpha)$ 或用新梯度正交于旧方向。`, t`$\phi'(\alpha)=-g^\top g+\alpha g^\top Qg$，严格递增且唯一根 $\alpha^\star=g^\top g/(g^\top Qg)$。新梯度 $g^+=g-\alpha^\star Qg$，所以 $(g^+)^\top g=0$。这也解释病态椭圆上常见的锯齿形轨迹。`),
      q("one-dimensional-search", "二分和黄金分割如何缩区间", "算法", ["c3:20–21"], t`对 $\phi(\alpha)=(\alpha-1.3)^2$，从区间 $[0,2]$ 分别执行一次导数二分和一次黄金分割。列出新括区。`, t`中点的导数为负。无导数时比两个内点的函数值。`, t`二分中点 1，$\phi'(1)=-0.6$，根在 $[1,2]$。黄金分割内点约为 $0.764,1.236$，后者值更低，因单峰性丢弃左端 $[0,0.764)$，新括区 $[0.764,2]$。黄金分割在下轮可复用一个内点评估。`),
      q("armijo-step", "手算回溯接受的步长", "计算", ["c3:23–25", "classic"], t`对 $f(x)=2x^2$、$x=1$，采用负梯度，$\alpha_0=1$，$c_1=1/4,\beta=1/2$，求 Armijo 接受的第一个步长。`, t`$d=-4$，右侧为 $2-4\alpha$。`, t`试 $1$ 时 $f(-3)=18$ 对比 $-2$，失败。试 $1/2$ 时 $f(-1)=2$ 对比 0，失败。试 $1/4$ 时 $f(0)=0\le1$，接受 $\alpha=1/4$。`, "armijo"),
      q("wolfe-interval", "Strong Wolfe 的步长区间", "计算", ["c3:26–29", "classic"], t`若沿线 $\phi(\alpha)=(1-\alpha)^2$，取 $c_1=0.1,c_2=0.5$，分别求 Armijo 和强 Wolfe 的可接受正步长区间。`, t`用 $\phi'(0)=-2$ 与 $\phi'(\alpha)=2(\alpha-1)$。`, t`Armijo 即 $(1-\alpha)^2\le1-0.2\alpha$，故 $0<\alpha\le1.8$。强曲率 $|2(\alpha-1)|\le1$ 给 $0.5\le\alpha\le1.5$，与 Armijo 交集仍是 $[0.5,1.5]$。`),
      q("nonmonotone-step", "GLL 和 ZH 会接受同一步吗", "分析", ["c3:36–38"], t`最近函数值依次为 $8,6,4$，当前梯度线性项 $c_1\alpha g^\top d=-0.5$，试探点值 $6$。比较 Armijo、记忆 2 的 GLL 与 $C_k=6.3$ 的 ZH。`, t`候选值分别与 $4-0.5,8-0.5,6.3-0.5$ 对照。`, t`Armijo 拒绝（阈值 3.5），GLL 接受（阈值 7.5），ZH 拒绝（阈值 5.8）。三者使用同样的下降项，区别在参考值。`),
      q("gd-spectrum", "用谱判固定步长的收敛", "计算", ["c3:48–55", "classic"], t`对 $Q=\operatorname{diag}(1,9)$ 的无偏置二次函数，判断 $\alpha=1/9,1/5,1/4$ 下从一般初值的迭代，并求最优最坏线性因子。`, t`写出两轴乘数 $1-\alpha$ 和 $1-9\alpha$。`, t`$\alpha=1/9$ 给 $(8/9,0)$，高曲率分量一步归零。$\alpha=1/5$ 给 $(4/5,-4/5)$，误差因子 $4/5$，为最小最坏因子。$\alpha=1/4$ 给 $(3/4,-5/4)$，第二坐标初始非零则发散，若第二坐标恰为零则仍收敛。`, "descent"),
      q("euclidean-subdiff", "计算欧氏范数的次微分", "证明", ["c3:59–60"], t`求 $\partial\|x\|_2$，重点证明原点的整个单位球恰好都是次梯度。`, t`先用 Cauchy–Schwarz，再将测试向量选成 $s$ 本身。`, t`非零点可微，$\partial\|x\|_2=\{x/\|x\|_2\}$。原点条件是 $\|y\|_2\ge s^\top y$ 对所有 $y$ 成立。$\|s\|\le1$ 时由 Cauchy–Schwarz。若 $\|s\|>1$，取 $y=s$ 得 $\|s\|\ge\|s\|^2$ 矛盾。`),
      q("subgradient-step", "次梯度的振荡与步长", "分析", ["c3:62–63", "classic"], t`对 $f(x)=|x|$、$x_0=0.3$、固定步长 0.5，选非零点的唯一梯度。求前四次迭代。怎样用一般上界解释？`, t`在正半轴减 0.5，在负半轴加 0.5。`, t`$x_1=-0.2,x_2=0.3,x_3=-0.2,x_4=0.3$，永远交替。最佳误差 $0.2$ 小于固定步长理论误差层 $\alpha G^2/2=0.25$。若使用满足 $\sum\alpha=\infty,\sum\alpha^2<\infty$ 的步长，上界便可趋零。`),
      q("prox-cases", "盒投影和 ℓ₁ 邻近算子", "计算", ["c3:67"], t`以 $v=(-3,-0.5,2)$ 为输入，求到 $[-1,1]^3$ 的欧氏投影，再求 $\operatorname{prox}_{\|\cdot\|_1}(v)$。`, t`截断对绝对幅值设上限，软阈值削掉每个幅值的第一单位。`, t`投影逐坐标截断得到 $(-1,-0.5,1)$。软阈值 $S_1$ 得 $(-2,0,1)$。注意两者分别来自可行集示性函数与 $\ell_1$ 惩罚。`, "soft"),
      q("ista-step", "LASSO 的 ISTA 一步与阈值", "算法", ["c3:68–74", "cd:22–25"], t`设 $A=\operatorname{diag}(1,2)$，$b=(2,1)^\top$，$\lambda=1$，从 $x_0=0$ 开始。取 $1/L$ 手算一步 ISTA，写出 FISTA 如何修改。`, t`$L=4$，$A^\top b=(2,2)$。`, t`先得 $v=(0.5,0.5)$，阈值为 $0.25$，所以 $x_1=(0.25,0.25)$。FISTA 首步相同，后续根据动量系数在外推点 $y_k$ 算梯度再做同样的阈值。检查代入的是 $\alpha\lambda$ 而非 $\lambda$。`, "soft"),
      q("fista-lse", "对 log-sum-exp 选安全步长", "分析", ["c3:75", "fista"], t`考虑 $f(x)=\log\sum_i\exp(a_i^\top x+b_i)$，给出一个可作定步长依据的 $L$。用 FISTA 求解时如何作图比较？`, t`Hessian 是向量 $a_i$ 的加权协方差。`, t`$\nabla^2f=\sum_i p_i a_i a_i^\top-(\sum_i p_i a_i)(\sum_i p_i a_i)^\top\preceq \max_i\|a_i\|^2I$，取正的这个上界即可。光滑情形用加速梯度。若要画间隙，用有有限最优值且最优解存在的数据，并给参考最优值。横轴同时可比迭代数和函数/梯度计算量。`),
      q("ppa-implicit", "PPA 与梯度法的差别", "计算", ["c3:78–81", "summary:8"], t`对 $f(x)=5x^2$，$x_0=1$，取同样的 $\alpha=1$，求一次 PPA 和一次 GD 更新。解释稳定性差异。`, t`一个在新点求导，一个在旧点求导。`, t`PPA 解 $10x+(x-1)=0$ 得 $x_1=1/11$。GD 得 $1-10=-9$。PPA 的误差倍率 $1/(1+10\alpha)$ 对正 $\alpha$ 小于 1，但一般每步要解隐式非线性子问题。`),
      q("cd-trap", "坐标极小点的非光滑反例", "证明", ["c3:87–88", "cd:4–12"], t`验证 $(-3,-3)$ 是 $x_1^2+x_2^2+20|x_1-x_2|$ 的坐标极小点，但不是全局最优。课件例 2 的光滑情形为何不同？`, t`固定一维，检查 $x^2+20|x+3|$ 在 $-3$ 的次微分。`, t`$\partial(x^2+20|x+3|)|_{x=-3}=-6+20[-1,1]$ 含 0，两个坐标同理。点值 18，大于 $(0,0)$ 的 0。例 2 目标 $x_1^2+x_2^2+20(x_1-x_2)^2$ 可微凸，各坐标导数为零可合并成梯度为零。`),
      q("powell-cycle", "Powell 反例的首个循环", "分析", ["c3:84–85", "cd:2–3"], t`令 $F(x)=-x_1x_2-x_2x_3-x_3x_1+\sum_i[(x_i-1)_+^2+(-x_i-1)_+^2]$。从 $(-1-\varepsilon,1+\varepsilon/2,-1-\varepsilon/4)$ 依次最小化三个坐标，求第一扫。`, t`固定其他两项，取它们的和 $s$，若 $s\ne0$ 则最优坐标为 $\operatorname{sign}(s)(1+|s|/2)$。`, t`三个 $s$ 依次为 $\varepsilon/4,-\varepsilon/8,\varepsilon/16$，所以一轮后为 $(1+\varepsilon/8,-1-\varepsilon/16,1+\varepsilon/32)$。继续更新符号交替，偏离 $\pm1$ 的量每步减半，极限附近形成六点循环。每次子问题精确求解仍不能避免整体循环。`),
      q("cd-toy", "可分但不可微的坐标下降", "算法", ["cd:13–17"], t`对 $(x_1-x_2)^2+|x_1|+|x_2|$ 推导循环坐标更新。从 $(2,2)$ 给出一轮结果。`, t`每一维都是阈值 $1/2$ 的邻近问题。`, t`先 $x_1^+=S_{1/2}(x_2)=1.5$，再用更新后的 $x_1$ 得 $x_2^+=S_{1/2}(x_1^+)=1$。$\ell_1$ 项可分，逐坐标极小条件合并可用来判全局最优。全局最小点为 $(0,0)$。`),
      q("cd-lasso", "最小二乘、LASSO 的坐标比较", "算法", ["cd:18–25"], t`对同一组 $A,b$ 写出最小二乘和 LASSO 的坐标更新，给出比较 GD/CD 和 ISTA/FISTA/CD 的公平横轴与纵轴。`, t`把全残差缓存起来。比较单坐标一步与一次全梯度时需换算工作量。`, t`令 $r=Ax-b$，$v_i=x_i-A_i^\top r/\|A_i\|^2$（非零列）。最小二乘取 $v_i$，LASSO 取 $S_{\lambda/\|A_i\|^2}(v_i)$。更新后 $r$ 加上 $A_i(x_i^+-x_i)$。横轴可用时间、样本访问数或乘加次数，纵轴用目标间隙、正规方程残差或相同尺度的 KKT/近端残差。`),
      q("newton-indefinite", "不定 Hessian 时牛顿方向", "分析", ["c3:90–94", "classic"], t`令 $f(x,y)=x^2-y^2$，在 $(0,1)$ 计算牛顿方向和 $g^\top d$。用一个正定修正给出下降方向。`, t`$H=\operatorname{diag}(2,-2)$，可取 $H+3I$ 修正。`, t`$g=(0,-2)$，牛顿方向 $(0,-1)$，内积为 2，大于零。改用 $H+3I=\operatorname{diag}(5,1)$，解方向为 $(0,2)$，内积为 $-4$。该非凸例目标无下界，仅用于验证方向的局部性质。`),
      q("trust-radius", "信赖域比率与接受判据", "分析", ["c3:12–16", "classic"], t`局部模型预测下降 4，实际只下降 0.2，计算比率。若接收阈值 0.1，应如何处理？`, t`分子是真实目标的下降量，分母是局部模型的下降量。`, t`$\rho=0.2/4=0.05$，低于 0.1。拒绝该步，缩短信赖域半径，从原点重新解受限模型。模型质量和步长的选择互相反馈。`),
    ],
  });
})();
