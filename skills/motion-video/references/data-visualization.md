# 数据可视化

数据视频的主角是数字、图表和它们之间的关系。先确定一个主结论，再用一种图表关系表达；不要在一屏里同时放多个同等重量的图表。

## 图表类型与做法

- **数字滚动**：`value = from + (to - from) * easeOutExpo(p)`，按 `t` 直接算，不累加；格式化在最后一步做（千分位、百分号、小数位）。最终值必须精确停在目标值。
- **柱状 / 条形**：高度或宽度用缓动插值，最后 1s 静止展示；柱间留白，坐标轴与网格弱化。一屏只强调一个主数字或一条结论，其余做陪衬。
- **折线**：用 SVG `stroke-dasharray` / `stroke-dashoffset` 或 Canvas 按 `t` 截取折线点；描边宽度 ≥ 4px（1080 宽）。
- **环形 / 进度条**：`arc` 半径用 `Math.max(0, r)` 保护；进度角 `Math.PI * 2 * p`。
- **条形竞赛 / 排名切换**：按 `t` 计算每项位置（类似 FLIP），标签用翻牌或滚轮切换，见 [transitions.md](transitions.md)。
- **地图飞入**：预计算目标点坐标，按 `t` 插值位置与缩放；不要用在线地图瓦片或网络请求。
- **2.5D 等距场景**：Canvas 2D 投影或 CSS `rotateX(60deg) rotateZ(-45deg)`，文字仍用 DOM 叠加。
- **粒子聚散**：固定步长预计算轨迹，`seek(t)` 查表插值；实现见 [motion-graphics.md](motion-graphics.md)，结尾前收束。

## VizKit

`assets/viz-kit.js` 提供确定性 Canvas 绘制函数（`window.VizKit`），全部由 `progress` 和 `t` 驱动：

```html
<script src="../../assets/viz-kit.js"></script>
<script>
  function seek(t) {
    var p = Math.min(1, t / 1.6);
    ctx.clearRect(0, 0, 1080, 1920);
    VizKit.drawBars(ctx, { x: 80, y: 300, w: 920, h: 500 }, data, p, { labelWidth: 160, valueWidth: 100, format: (v) => v + '%' });
    VizKit.drawLine(ctx, { x: 80, y: 900, w: 920, h: 320 }, series, p, { grid: true });
    VizKit.drawDonut(ctx, 300, 1500, 120, 0.42, p, { color: '#C6FF4A' });
    VizKit.drawNetwork(ctx, { x: 520, y: 1350, w: 460, h: 320 }, nodes, edges, p);
  }
</script>
```

- `drawBars(ctx, box, [{label,value,color}], p, opts)`：横向/纵向条形，`opts.vertical` 切换；横向条形的标签区与数值区会按实际文字宽度自动补 `labelGap` / `valueGap`，避免标签压条形、数值贴边。
- `drawLine(ctx, box, [{points,color}], p, opts)`：折线按 `p` 从左到右揭示，可开网格/圆点。
- `drawDonut(ctx, cx, cy, r, value, p, opts)`：环形进度。
- `drawNetwork(ctx, box, nodes, edges, p, opts)`：节点/连线图，`x/y` 为 0..1 归一化坐标；标签按字号与 `labelGap` 放在节点外侧，底部节点自动放到上方；传 `labelBackground` 可给标签加底色避让边线。

## 数据与可读性

- 数据必须来自真实输入，不编造精度；单位、时间范围、来源放在画面内或页脚。
- 每个图形单元必须有指代；无标签重复方块不是图表；删掉图形只留数字/标题不损失信息，就删掉图形。
- 数字和单位放在 title-safe 内；图表动画结束后至少停留 1s。
- 一屏只强调一个主数字或一条结论；辅助信息降级为注释、标签或页脚。
- 数字用等宽字体或等宽数字特性，避免滚动时宽度跳动；最终值格式固定小数位。
- 颜色只用来编码数据关系（高低、增减、分组），不超过 4 色；不要用颜色表达没有数据含义的装饰。

## 示例

- `examples/dataviz/dataviz.html`：9:16 数据卡（主数字 + 环形进度 + 条形图）
- `examples/openrouter-report/openrouter-report.html`：16:9 英文真实数据简报（三节拍 Canvas 图表）
- `examples/openrouter/openrouter.html`：9:16 数据卡（数字滚动 + 进度条）
- `examples/data-story/data-story.html`：16:9 数据叙事（2.5D 等距柱状 + 条形竞赛 + 枢纽网络飞入）

## 检查清单

- [ ] 一屏只有一个主数字或一条主结论
- [ ] 数据来自真实输入，单位、时间范围、来源完整
- [ ] 数字最终值精确，图表与数字同步到达
- [ ] 图表结束后停留 ≥1s，数字和单位在 title-safe 内
- [ ] 图表有标签/数值/刻度，能独立说明关系；没有无标签重复方块充当图表
- [ ] Canvas 标签不压节点/边线，数值不贴边；按每个节拍和转场前后抽帧检查
- [ ] 颜色只编码数据关系，不超过 4 色
