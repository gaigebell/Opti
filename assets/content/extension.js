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

    guide: {
      question: "怎样让一个连续系统找到最优解，还能追上每一时刻都在变化的解？",
      intro: t`先用电容的充放电区分「存在平衡」与「会到平衡」。接着把凸 QP 的 KKT 条件写成残差，让残差的零点定义平衡。最后引入时间导数，让移动的目标也能留下可追踪的误差方程。`,
      goals: [
        ["hopfield", "用 Lyapunov 函数判断连续系统的能量下降"],
        ["qp-kkt", "把 KKT 写成等式残差和互补残差"],
        ["projection-network", "用投影更新保持乘子合法"],
        ["zeroing", "根据残差链式法则推导追踪动力学"],
      ],
      recap: {
        headings: ["考点", "解题动作", "交卷前核对"],
        rows: [
          ["hopfield", "沿轨迹求能量导数并定号", "从能量收敛到状态收敛还需误差界或不变集条件"],
          ["qp-kkt", "写驻点、可行和互补，再选残差形式", "互补的两个分量都要非负"],
          ["projection-network", "先消去原变量，再写乘子反馈", "离散 Euler 要另验步长"],
          ["zeroing", "对时变残差设定衰减，再解链式法则", "保留时间偏导，检验状态方向的可逆性"],
        ],
      },
      practice: [["证明指数衰减", "lyapunov"], ["手算 QP 残差", "qp-system"], ["写出追踪轨迹", "tracking-law"]],
    },
    lessons: [
      l("hopfield", "Hopfield、能量下降与稳定性", ["neuro:p.3–22"], {
        intro: t`电容的电压随时间变动，电阻泄漏和外部输入共同决定最后的平衡。连续 Hopfield 网络把这个思路推广到多个耦合状态，计算过程表现为一条趋向平衡的轨迹。`,
        key: ["判据", t`先令 $\dot x=0$ 找平衡，再选择 $V$ 并计算沿轨迹的 $\dot V$。若能得 $\dot V\le-cV$、$c>0$，可推出指数能量界。要得到状态误差界，还要知道 $V$ 怎样控制那个误差。`],
        sections: [
          ["从单个电路读到循环网络", t`一种模型写成 $C_j\dot v_j=-v_j/R_j+\sum_i w_{ji}\phi_i(v_i)+I_j$，输出 $x_j=\phi_j(v_j)$。电容 $C_j$ 控制响应时间，泄漏项拉回电压，耦合项把其他输出反馈到本节点。课件从回归和前馈网络引到循环网络，后者的输出会再次参与状态演化。`],
          ["从导数定号到动态结论", t`若只得 $\dot V\le0$，就要继续看轨迹是否有界、$\{\dot V=0\}$ 中有哪些最大不变轨迹。梯度流 $\dot z=-\nabla E(z)$ 给 $\dot E=-\|\nabla E(z)\|^2$。正定二次能量使误差范数受到控制，半正定情形可能留下一些永远不变的零空间分量。`],
          ["再问计算机采样是否稳定", t`连续 $\dot e=-\gamma e$ 的误差为 $e(0)e^{-\gamma t}$。显式 Euler 以步长 $h$ 进行，误差倍率为 $1-h\gamma$，要求 $0<h\gamma<2$。它与第 3 章弹簧步长上限来自同一个特征方向的离散方程。`],
        ],
        example: {
          title: "一个电容多久能接近平衡",
          prompt: t`令 $C=3,\ R=2,\ I=1$，满足 $C\dot v=-v/R+I$。计算从 $v(0)=5$ 开始的误差。`,
          steps: [
            ["解平衡并平移坐标", t`$v^\star=RI=2$，误差 $e=v-2$ 满足 $\dot e=-e/6$，所以 $e(t)=3e^{-t/6}$。`],
            ["比较能量界与离散条件", t`$V=e^2/2$ 有 $\dot V=-e^2/6=-V/3$，给同一衰减结论。用 Euler 时 $1-h/6$ 的模要小于 1，因此要求 $h<12$ 且为正。`],
          ],
        },
        pitfall: t`提高反馈增益会加快理想连续指数衰减。采样周期固定时，它也会放大 $h\gamma$，先进入换边振荡，再可能越过稳定区间。`,
        proof: ["对称耦合时的 Hopfield 能量", t`设 $W$ 对称，激活严格递增且有可微逆。对相应激活值域，可取原函数起点 $a_j$，
$$E(x)=-\tfrac12x^\top Wx+\sum_jR_j^{-1}\int_{a_j}^{x_j}\phi_j^{-1}(s)\,ds-I^\top x.$$
对称性使耦合梯度为 $-Wx$。代入电路方程后 $\dot E=-\sum_j C_j(\phi_j^{-1})'(x_j)\dot x_j^2\le0$。要认出是哪一个平衡点，还需相应有界性和唯一性条件。`],
        practice: ["lyapunov", "euler-stability"],
      }),
      l("qp-kkt", "把凸 QP 的 KKT 写成残差", ["neuro:p.23–29", "c2:49–52"], {
        intro: t`机器人每帧都有一个期望速度和一些不能超过的边界。先写三类可以测量的误差，再指定动力学去消掉它们。KKT 提供这组误差的结构。`,
        key: ["建模", t`对 $\min x^\top Qx/2+p^\top x$、$Ax=b,\ Cx\le d$，令 $s=d-Cx$。驻点残差为 $Qx+p+A^\top\lambda+C^\top\mu$，等式残差为 $Ax-b$。还需逐项满足 $s\ge0,\ \mu\ge0,\ s_i\mu_i=0$。`],
        sections: [
          ["等式块矩阵与乘子角色", t`若仅有等式，联立驻点和原等式，
$$\begin{bmatrix}Q&A^\top\\A&0\end{bmatrix}
\begin{bmatrix}x\\\lambda\end{bmatrix}=
\begin{bmatrix}-p\\b\end{bmatrix}.$$
$Q\succ0$ 且 $A$ 满行秩时可唯一求解。等式乘子取任意实值。不等式乘子受非负限制，并只在适合的活动面上提供反作用。`],
          ["用同一个残差表达三条互补关系", t`投影写法为 $\mu-[\mu-\rho s]_+=0$（$\rho>0$）。Fischer–Burmeister 写法为 $\psi(s,\mu)=s+\mu-\sqrt{s^2+\mu^2}=0$。这两种写法都包含两个变量的非负性。用平方松弛可将 $s$ 写成新变量的平方。若为便于数值计算对互补式作平滑或惩罚，要检查由此留下的残差。`],
        ],
        example: {
          title: "一个关节限幅产生一个活动乘子",
          prompt: t`把期望速度 $(1,0.4)$ 投影到 $x_1\le0.2$，目标为 $\|x-(1,0.4)\|^2/2$。写出最优残差。`,
          steps: [
            ["找可行速度", t`第二维不受限制，第一维沿一维平方距离截到 0.2，得到 $x^\star=(0.2,0.4)$。`],
            ["核对驻点与互补", t`梯度为 $(-0.8,0)$，乘子 $\mu=0.8$ 与法向 $(1,0)$ 相乘，驻点残差为零。$s=0$，互补成立。若再加入耦合约束，两维就需联立求解。`],
          ],
        },
        pitfall: t`只算 $s_i\mu_i$ 可能接受一个分量为负的点。使用投影或 NCP 残差时，要能解释它怎样同时约束符号。`,
        proof: ["两种互补等式为什么等价", t`投影式自动给 $\mu_i\ge0$。若 $\mu_i>0$，投影前后相同迫使 $s_i=0$。若 $\mu_i=0$，要求 $-\rho s_i\le0$，即 $s_i\ge0$。反向逐种代入即可。Fischer–Burmeister 形式令 $s_i+\mu_i$ 等于非负根号，平方给 $2s_i\mu_i=0$，结合和非负得到互补。根号内加 $\delta>0$ 则使乘积变为 $\delta/2$，引入可量化的偏差。`],
        practice: ["qp-system", "ncp"],
      }),
      l("projection-network", "消元后的投影神经动力学", ["neuro:p.30–33"], {
        intro: t`若给定乘子就能计算驻点的原变量，只需让乘子沿当前违反程度演化，原变量随之被拉到目标约束上。投影负责把价格关在合法范围里。`,
        key: ["算法", t`先由 $Q\succ0$、$A$ 满行秩下的等式 KKT 消去 $x$，得 $x(\mu)$。令
$$\dot\mu=\gamma\big([\mu+\rho(Cx(\mu)-d)]_+-\mu\big),\qquad \rho,\gamma>0.$$
若达到平衡，投影残差为零，与已满足的等式和驻点合起来就是 KKT。`],
        sections: [
          ["驻点解怎样依赖乘子", t`给定 $\mu$ 后，$C^\top\mu$ 进入驻点式的线性项。消去等式乘子可写 $x(\mu)=x_0-MC^\top\mu$，其中 $x_0$ 只解等式约束问题，
$$M=Q^{-1}-Q^{-1}A^\top(AQ^{-1}A^\top)^{-1}AQ^{-1}.$$
$AM=0$，所以改变 $\mu$ 后 $Ax=b$ 始终成立。实际计算可分别解线性方程来应用这些逆算子。`],
          ["投影反馈怎样接上离散实现", t`$\gamma$ 控制速度。显式 Euler 给 $\mu_{k+1}=\mu_k+h\dot\mu_k$。若 $0<h\gamma\le1$ 且 $\mu_0\ge0$，每一步是两个非负向量的凸组合，乘子保持合法。进一步的步长上限和收敛速度，取决于 $x(\mu)$ 对乘子的响应。`],
        ],
        example: {
          title: "用乘子反馈把命令拉回上限",
          prompt: t`最小化 $(x-2)^2/2$ 且 $x\le1$。给定 $\mu$ 时 $x(\mu)=2-\mu$。更新 $\mu^+=[\mu+(x(\mu)-1)/2]_+$。`,
          steps: [
            ["从零价格启动", t`$\mu_0=0$ 时 $x_0=2$，越界 1，所以 $\mu_1=0.5$。随后 $x_1=1.5$，$\mu_2=0.75$。`],
            ["核对极限", t`该例中投影内值始终非负，递推变为 $\mu^+=(1+\mu)/2$，故 $\mu$ 趋向 1，原变量趋向 1。中间的原始方案仍可能越界。`],
          ],
        },
        pitfall: t`当前乘子非负只保证对偶符号。若系统在物理上要求每一中间步原变量也安全，需另行检验原可行性或加执行投影。`,
        practice: ["ncp", "euler-stability"],
      }),
      l("zeroing", "零化神经动力学与时变解跟踪", ["neuro:p.34–48"], {
        intro: t`如果目标匀速移动，只在落后以后才纠正，反馈需要一个持续误差才能产生速度。知道目标的变化率后，可以先给随动速度，再用反馈消掉剩下的误差。`,
        key: ["公式", t`定义 $e(t)=F(y(t),t)$，先指定 $\dot e=-\gamma\Psi(e)$，再用链式法则求状态律
$$F_y(y,t)\dot y=-F_t(y,t)-\gamma\Psi(F(y,t)).$$
$\Psi(e)=e$ 时，理想连续残差按 $e(0)e^{-\gamma t}$ 衰减。`],
        sections: [
          ["先指定残差，再解状态演化", t`$F$ 可表示时变 KKT、线性系统或目标位移的残差。若 $F(y,t)=A(t)y-b(t)$，则 $A\dot y=\dot b-\dot A y-\gamma(Ay-b)$。要从残差小推出状态靠近正确解分支，还需相关区域内的可逆性或误差界。机器人雅可比跟踪与图像融合都可用这样的残差表示。`],
          ["预设时间与数值行为", t`课件在 $t<t_c$ 对标量误差取 $\dot e=-\gamma(1-\exp(-e))/(t_c-t)$。令 $u=\exp(e)-1$，得到 $\dot u=-\gamma u/(t_c-t)$ 与 $u(t)=u(0)((t_c-t)/t_c)^\gamma$。到 $t_c$ 后可切换到指数型。接近终止时，分母变小，数值离散会对步长更敏感。`],
        ],
        example: {
          title: "匀速目标为什么会留一个固定偏差",
          prompt: t`令目标位置为 $t$，误差 $e=y-t$。比较 $\dot y=-\gamma e$ 与 $\dot y=1-\gamma e$。`,
          steps: [
            ["只靠误差反馈", t`$\dot e=\dot y-1=-\gamma e-1$，误差趋向 $-1/\gamma$。持续的落后提供了跟上匀速目标的反馈速度。`],
            ["加入随动速度", t`给 $\dot y$ 增加目标速度 1 后，$\dot e=-\gamma e$，误差指数趋零。若目标变成 $\sin t$，对应的随动项改为 $\cos t$。`],
          ],
        },
        pitfall: t`求 $F(y(t),t)$ 的全导数时，状态和时间都在变化。漏掉 $F_t$ 会把随目标移动造成的误差留到反馈环里。`,
        figure: "tracking",
        explore: t`移动实验的反馈速率，对照两条曲线过零时的先后顺序。观察随动项怎样改变相位滞后，而提高增益单独改变了多少。`,
        practice: ["tracking-law", "euler-stability"],
      }),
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
