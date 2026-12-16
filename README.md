# 最优化理论复习实验室

[打开 GitHub Pages 网站](https://gaigebell.github.io/Opti/)

基于 Opti 文件夹中的 DCS440 课程材料，覆盖凸集与凸优化、对偶理论、无约束优化、约束优化和随机梯度五章，以及神经动力学专题。前 3 章对照 2026 课件与 2024 课件整理，第 4、5 章按文件夹中的独立课件编写。

网站有 44 个知识单元、132 道题和 19 个独立交互实验。各章以一个问题和学习目标开篇，每节给出核心定义或判据、分步例题、易错点与对应习题，较长推导可展开。章末用表格对照解题方法，再给代表题的练习顺序。6 个跨学科案例从温室系统的调度、通信、传感与巡检任务出发，提供预测、交互验证、分步建模和学科对照。

章末练习附出处、提示与解答，包含两版作业、2019 秋试题、22 级期末回忆、课件例题与经典变式。22 级回忆与公共资料库里的 2024 秋回忆 PDF 相同。五章模拟卷采用 120 分钟、100 分的练习设置，交卷后可按步骤自评。

全站搜索覆盖讲义、题库、案例和实验，题目摘要显示题干。考前速查从 26 个常见考点进入讲义、代表题和实验。12 道随堂自测即时反馈，另有 17 道题可以逐项核对得分点。自测和自评均可将题目记入待复习清单。

## 本地使用

直接在浏览器打开 `index.html`。也可以在此目录执行 `python -m http.server 8000`，再访问 `http://localhost:8000`。公式、字体与实验计算都随站点提供，练习状态、自测反馈、得分点、模拟卷计时和自评分保存在当前浏览器。

## 编辑与发布

- `assets/content/` 按章节组织学习目标、知识点、分步例题、章末小结和习题。行内公式用 `$…$`，独立公式用 `$$…$$`。
- `assets/content/cases.js` 保存跨学科情境与互动预测。
- `assets/content/review.js` 保存速查考点、即时自测和评分自查条目。
- `assets/catalog.js` 维护课件、作业与试卷出处。课件页码以幻灯片页脚为准，神经动力学专题使用 PDF 页码。
- `assets/labs.js` 绘制图形与动画。课程大作业的浏览器实验使用 `assets/sparse-recovery.js` 生成数据、运行三种方法并核对参考解的原对偶间隙。
- GitHub Pages 发布源为 `main` 分支的根目录。推送更新后由 GitHub 重新发布。[GitHub Pages 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

历年资料来自本地回忆卷和 SYSU_Notebook，旧题在本站按题号重述并配解答。[公开资料目录](https://github.com/ysyisyourbrother/SYSU_Notebook/tree/master/课程资料/最优化方法)

讲义结构参考 db-review 的学习目标、提示框和章末小结。模型直觉、参数实验和逐步解题参考这些教学示例。[3Blue1Brown · 换基](https://www.3blue1brown.com/lessons/change-of-basis/) · [Distill · 动量](https://distill.pub/2017/momentum/) · [Paul’s Online Math Notes · 最优化](https://tutorial.math.lamar.edu/Classes/CalcI/Optimization.aspx)

公式使用本地捆绑的 KaTeX 0.19.1，许可见 [KaTeX LICENSE](assets/vendor/katex/LICENSE)。
