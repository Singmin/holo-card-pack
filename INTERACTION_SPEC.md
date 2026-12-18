# Study Card Pack 交互与动效实现细节文档

本文档整理自 `study-card-pack` 项目的核心实现（主要位于 [`src/HoloPack.ts`](src/HoloPack.ts) 与 [`src/styles/pack.css`](src/styles/pack.css)），面向需要复刻或迁移「**3D 卡包撕开 → 卡牌弹出扇形展开 → 360° 聚焦与 180° 正反翻转 → 切卡/移动端横向翻页**」整套交互体验的参考项目。

---

## 1. 概览与全局状态机（State Machine & 3D Layering）

整个卡包生命周期由四个主状态（`PackState`）和两个展开阶段（`data-phase`）驱动，全部挂载在根容器 `.stage` 的 `dataset` 属性上，CSS 根据这些属性自动触发对应的 3D 关键帧与过渡动画：

```text
sealed (封印态：待机悬浮、悬停倾斜、可拖拽 360° 旋转、顶部可撕)
  │
  ▼  (拖拽顶部热区 / 轻点卡包 / 键盘 Enter|Space)
tearing (撕扯态：18 片链式卷曲 + 锯齿银边 + 彩虹漏光 + 预览牌顶露头)
  │
  ├── progress < 0.55 且松手 ──▶ 回弹动画 (240ms) ──▶ 回到 sealed
  │
  ▼  (progress >= 0.85 或松手时 >= 0.55 / 轻点触发自动补全)
burst + data-phase="rise" (爆发上升态：礼花粒子 + 震动 + 包装袋下坠 + 卡牌紧簇垂直弹出)
  │
  ▼  (revealDelay = revealDuration * 0.78 后)
revealed + data-phase="fan" (展开态：扇形抛物线铺开 → 逐张 180° 翻面 → 支持聚焦/切卡/翻背面)
```

### 时间变量与缓动曲线 Token

在 [`.stage`](src/styles/pack.css#L22-L40) 中定义了全部动画节拍变量，默认 `revealDuration = 1050ms`、`flipDuration = 1250ms`：

| CSS 变量 | 计算公式（默认值） | 用途 |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | 通用平滑减速 |
| `--spring` | `cubic-bezier(0.22, 1.28, 0.36, 1)` | 弹出、扇形展开、单卡悬停的弹性过冲 |
| `--pack-drop-dur` | `revealDuration * 0.82`（`860ms`） | 撕开后铝箔袋向下退出舞台的时长 |
| `--rise-dur` | `revealDuration * 0.9`（`945ms`） | 卡牌从袋口垂直升起成叠的时长 |
| `--rise-step` | `revealDuration * 0.055`（`58ms`） | Beat 1 每张牌的错峰延迟 |
| `--fan-dur` | `revealDuration`（`1050ms`） | Beat 2 卡牌从叠态扇形散开的时长 |
| `--fan-step` | `revealDuration * 0.085`（`89ms`） | Beat 2 扇形展开每张牌的错峰延迟 |
| `--flip-dur` | `flipDuration`（`1250ms`） | 开包后卡牌从背面翻至正面的时长 |
| `--spin-dur` | `flipDuration * 1.2`（`1500ms`） | 点击聚焦时的 360° 旋转时长 |

### 关键细节：`scene.flat` 与 `position: fixed` 降维

`sealed` / `tearing` / `burst` 阶段中，`.scene` 需要 `transform-style: preserve-3d` 以呈现 3D 卡包厚度；但当进入 `revealed` 阶段时，**必须切换为 `.scene.flat`（`transform-style: flat`）**。原因是浏览器规范中，`transform-style: preserve-3d` 会建立包含块与 3D 扁平化隔离，导致后续聚焦态卡牌使用 `position: fixed` 时无法相对于视口居中（且会被层级遮挡）。

### 关键代码（状态切换与节奏变量）

```ts
// src/HoloPack.ts
private setState(next: PackState): void {
  this.state = next;
  if (this.stageEl) {
    this.stageEl.dataset.state = next;
  }
  if (this.sceneEl) {
    // 进入 revealed 后关闭 preserve-3d，避免阻碍 .card.is-focused 的 position: fixed 视口定位
    this.sceneEl.classList.toggle('flat', next === 'revealed');
  }
  this.options.onStateChange?.(next);
}

private applyRevealVars(): void {
  if (!this.stageEl) return;
  this.stageEl.style.setProperty('--pack-drop-dur', `${Math.round(this.revealDuration * 0.82)}ms`);
  this.stageEl.style.setProperty('--rise-dur', `${Math.round(this.revealDuration * 0.9)}ms`);
  this.stageEl.style.setProperty('--rise-step', `${Math.round(this.revealDuration * 0.055)}ms`);
  this.stageEl.style.setProperty('--fan-dur', `${this.revealDuration}ms`);
  this.stageEl.style.setProperty('--fan-step', `${Math.round(this.revealDuration * 0.085)}ms`);
}
```

```css
/* src/styles/pack.css */
.stage {
  perspective: 1400px;
  perspective-origin: 50% 40%;
}

.scene {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  transform-style: preserve-3d;
}

.scene.flat {
  transform-style: flat;
  perspective: 1400px;
  perspective-origin: 50% 40%;
}
```

---

## 2. 怎么撕卡（Tear Mechanics）

撕卡交互由「**热区隔离 + 随机锯齿轮廓 + 双向进度映射 + 18 片链式卷曲 + 阈值提交/回弹**」组成。

### 2.1 热区隔离（撕开区 vs 旋转区）

卡包表面被划分为严格互斥的两个区域：
1. **顶部撕拉区（Top 36% + 外延热区）**：
   - `.hit` 按钮覆盖卡包顶部 `height: calc(var(--ph) * 0.36)`，并向左右上各外延 `28px`（`left: -28px; right: -28px; top: -28px`），确保手指/鼠标在封口附近起手不会落空。
   - 同时监听 `stageEl` 的 `pointerdown`：只要落点在卡包左右外延 `80px`、顶部外延 `40px` 至顶部 `36%` 高度范围内，也直接进入 `dragMode = 'tear'`，方便用户在卡包外侧「一刀划过」。
   - `.hit` 支持键盘聚焦后按 `Enter` / `Space` 直接触发 `animateAutoTear()`。
2. **下半部旋转区（Bottom 64%）**：
   - 按下 `.pack` 下半部分（`clientY > rect.top + rect.height * 0.36`）进入 `dragMode = 'spin'`，拖拽只会 3D 旋转检视卡包，**永远不会误触发撕开**。
   - 但如果用户只是**轻点（Tap）**下半部（`!dragMoved || (elapsed < 220 && dist < 28)`），松手时自动转为 `animateAutoTear()`，降低移动端上手门槛。

### 2.2 锯齿撕裂轮廓与双向进度计算

- 每次初始化/重置时，[`generateTearContour()`](src/HoloPack.ts#L366-L379) 生成 `SLICE_COUNT * SUB_STEPS + 1 = 55` 个轮廓点（`SLICE_COUNT = 18`、`SUB_STEPS = 3`）：
  - 以 `y = 10.95%` 为基准，叠加宏观正弦波（`±0.72%`）与微观纤维抖动（`±0.475% ± 0.22%`），最终钳位在 `y ∈ [9.6%, 12.4%]`。
- 拖拽过程中：
  - 当横向位移 `|dx| > 4` 时动态判断撕拉方向：`dx >= 0` 为 `'ltr'`（从左向右撕），否则为 `'rtl'`（从右向左撕）。
  - 有效撕拉跨度：`effectiveSpan = Math.max(Math.abs(dx), dist * 0.85)`（既支持纯横划，也兼容斜向撕扯）。
  - 进度归一化：`progress = clamp(0, 1, effectiveSpan / (packWidth * 0.92))`。

### 2.3 四层同步视觉反馈（`updateTearVisuals`）

每一帧根据 `progress`（`0..1`）同步更新 4 个图层：
1. **卡包正面裁剪（`.skin.front`）**：动态拼接 `clip-path: polygon(...)`，沿撕裂轮廓把已撕开的左上角/右上角裁掉，露出内部空间。
2. **金属纤维毛边（`.lip`）**：沿同一组 `tearPoints` 生成一条极细（`0.28%..0.61%` 厚度）的银白拉丝条带，X 轴钳位在 `[1.8%, 98.2%]` 以贴合卡包腰线。
3. **18 片链式运动学卷曲（`#flap > .ply`）**：
   - 将撕下来的顶部条带预先切成 18 个 `.ply` 切片（相邻切片横向重叠 `0.45%` 消除亚像素接缝），每片正面是 `.skin.front`，背面（`rotateY(180deg)`）是银箔底面 `.skin.foil`。
   - 对每一片已撕开的切片，从当前撕裂铰链点 `hingeX` 到该片之间做**链式矩阵叠加**（`translateX(hingeX%) rotateY(±10.5deg) rotateZ(±0.95deg) translateX(-hingeX%)`），实现真实铝箔连续卷曲而不是单块硬板翻折；同时通过正弦函数调节内侧 `.foil .tone` 阴影透明度制造高光滚落感。
4. **内部彩虹漏光（`.flow`）与牌顶露头（`.peek-stack`）**：
   - `.flow` 通过水平方向渐隐遮罩（`mask-image`）随 `cutX` 逐步解锁光束与闪烁微粒。
   - `.peek-stack` 按稀有度排序取前 3 张牌顶，在 `progress > 0.08` 后从 `--peek-y: 18px` 平滑上浮到 `-12px`，并同步用水平遮罩裁剪未撕开一侧。

### 2.4 提交阈值、自动补全与回弹

- **拖拽中直接爆发**：`progress >= TEAR_COMMIT_THRESHOLD (0.85)` 时立即结束拖拽，调用 `completeTearAndBurst()`。
- **松手判定（`pointerup`）**：
  - 若 `!dragMoved`（纯点击顶部）或 `tearProgress >= 0.55`：调用 `animateAutoTear()`，以二次缓动（ease-in-out quad）在 `max(220, 520 * (1 - startProgress))` ms 内撕完并爆发。
  - 若 `tearProgress < 0.55`：调用 `animateTearSpringBack()`，在 `240ms` 内线性退回 `0` 并恢复 `sealed` 状态。

### 关键代码（撕卡热区、物理卷曲与阈值控制）

```ts
// src/HoloPack.ts
private generateTearContour(): TearPoint[] {
  const totalPts = SLICE_COUNT * SUB_STEPS; // 18 * 3 = 54 段 (55 点)
  const pts: TearPoint[] = [];
  const phase = Math.random() * Math.PI * 2;
  for (let i = 0; i <= totalPts; i++) {
    const t = i / totalPts;
    const x = Number((t * 100).toFixed(2));
    const macroWave = Math.sin(t * Math.PI * 3.4 + phase) * 0.72;
    const microFiber = (Math.random() - 0.5) * 0.95 + (i % 2 === 0 ? 0.22 : -0.22);
    const y = Number(Math.max(9.6, Math.min(12.4, 10.95 + macroWave + microFiber)).toFixed(2));
    pts.push({ x, y });
  }
  return pts;
}

// handleWindowPointerMove 中计算进度并判定提交
if (this.dragMode === 'tear') {
  const dx = e.clientX - this.dragStartX;
  const dy = e.clientY - this.dragStartY;
  const dist = Math.hypot(dx, dy);
  if (dist >= 16) this.dragMoved = true;
  if (Math.abs(dx) > 4) this.tearDirection = dx >= 0 ? 'ltr' : 'rtl';

  const packWidth = this.packEl.getBoundingClientRect().width || 290;
  const effectiveSpan = Math.max(Math.abs(dx), dist * 0.85);
  const progress = Math.max(0, Math.min(1, effectiveSpan / (packWidth * 0.92)));
  this.updateTearVisuals(progress);

  if (progress > 0.05) this.sound.playTear(progress, false);

  if (progress >= TEAR_COMMIT_THRESHOLD) { // 0.85
    this.dragMode = 'none';
    this.activePointerId = null;
    this.completeTearAndBurst();
  }
  return;
}

// handleWindowPointerUp 中判定自动撕完或回弹
if (this.dragMode === 'tear') {
  this.dragMode = 'none';
  this.activePointerId = null;
  if (!this.dragMoved || this.tearProgress >= 0.55) {
    this.animateAutoTear();
    return;
  }
  this.packEl.classList.remove('held', 'hurt');
  this.animateTearSpringBack();
  return;
}
```

```ts
// src/HoloPack.ts - updateTearVisuals 中的 18 片链式卷曲核心算法（以 LTR 为例）
this.flapEl.classList.add('on');
this.flapEl.style.transformOrigin = `${cutX.toFixed(2)}% ${cutY.toFixed(2)}%`;
this.flapEl.style.transform = `rotateZ(${(progress * 15).toFixed(2)}deg) rotateX(${(-progress * 19).toFixed(2)}deg)`;

this.plyEls.forEach((ply, i) => {
  if (i >= tornSlices) {
    ply.style.opacity = '0';
    return;
  }
  ply.style.opacity = '1';
  const parts: string[] = [];
  for (let k = tornSlices - 1; k >= i; k--) {
    const hingeX = this.tearPoints[(k + 1) * SUB_STEPS].x;
    const dist = Math.max(0, Math.min(1, activeFloat - k));
    const rotY = (dist * 10.5).toFixed(2);
    const rotZ = (dist * 0.95).toFixed(2);
    parts.push(`translateX(${hingeX}%) rotateY(${rotY}deg) rotateZ(${rotZ}deg) translateX(-${hingeX}%)`);
  }
  ply.style.transform = parts.join(' ');
});
```

```css
/* src/styles/pack.css */
.hit {
  position: absolute;
  left: -28px;
  right: -28px;
  top: -28px;
  height: calc(var(--ph) * 0.36);
  cursor: ew-resize;
  touch-action: none;
  transform: translateZ(calc(var(--d) / 2 + 4px));
}
```

---

## 3. 怎么旋转检视卡包（3D Spin & Hover Tilt）

卡包在 `sealed` 状态支持两种角度驱动，统一通过 `requestAnimationFrame` 阻尼插值循环写入 `--rx` / `--ry`：

1. **悬停微倾 + 高光与吉祥物眼球追踪**：
   - 在 `stageEl` 上移动指针且 `dragMode === 'none'` 时，计算相对于卡包中心的归一化坐标 `nx, ny ∈ [-1.4, 1.4]`。
   - 目标倾角：`targetRx = -ny * 10`、`targetRy = nx * 16`；同时更新高光 CSS 变量（`--gx`, `--gl`, `--gm`, `--gt`, `--sh`）和正面星形吉祥物瞳孔位移 `translate(nx * 3.8px, ny * 2.8px)`。
2. **下半身拖拽 360° 旋转检视**：
   - `dragMode === 'spin'` 时，`targetRy = clamp(-185, 185, dx * 0.72)`，可转到背面查看竖向热封鳍边与条形码；垂直俯仰限制为 `targetRx = clamp(-22, 22, -dy * 0.25)`。
   - `ensureSpinLoop()` 在拖拽中使用较跟手的 `ease = 0.26`，松手回正时使用 `ease = 0.14`，当偏差小于 `0.08deg` 自动吸附并停止 rAF；地面投影 `.ground` 的水平偏移 `--gsx` 随 `sin(spinRy) * 18px` 联动。

### 关键代码

```ts
// src/HoloPack.ts
private ensureSpinLoop(): void {
  if (this.spinRafId !== null) return;
  const tick = () => {
    const ease = this.dragMode === 'spin' ? 0.26 : 0.14;
    this.spinRx += (this.targetRx - this.spinRx) * ease;
    this.spinRy += (this.targetRy - this.spinRy) * ease;

    this.packEl.style.setProperty('--rx', `${this.spinRx.toFixed(2)}deg`);
    this.packEl.style.setProperty('--ry', `${this.spinRy.toFixed(2)}deg`);

    const shadowShift = Math.sin((this.spinRy * Math.PI) / 180) * 18;
    this.groundEl.style.setProperty('--gsx', `${shadowShift.toFixed(1)}px`);

    if (
      this.dragMode !== 'spin' &&
      Math.abs(this.targetRx - this.spinRx) < 0.08 &&
      Math.abs(this.targetRy - this.spinRy) < 0.08
    ) {
      this.spinRx = this.targetRx;
      this.spinRy = this.targetRy;
      this.packEl.style.setProperty('--rx', `${this.spinRx.toFixed(2)}deg`);
      this.packEl.style.setProperty('--ry', `${this.spinRy.toFixed(2)}deg`);
      this.spinRafId = null;
      return;
    }

    this.spinRafId = requestAnimationFrame(tick);
  };
  this.spinRafId = requestAnimationFrame(tick);
}
```

---

## 4. 怎么弹出与扇形展开（Burst → Rise → Fan-out Choreography）

当撕卡提交后，`completeTearAndBurst()` 编排了一套两拍式的发牌舞蹈（默认总耗时 `revealDuration = 1050ms`）：

### 时间线拆解

1. **`t = 0ms`：爆发 + Beat 1 垂直升起（`data-state="burst"`, `data-phase="rise"`）**
   - 触发音效 `playBurst()`、手机短震 `navigator.vibrate(18)`、Canvas 礼花在包装顶部撕口坐标爆发。
   - **包装退出**：`.pack` 下坠 `translateY(460px) scale(0.88)` 并渐隐（时长 `--pack-drop-dur`）；`.flap` 撕下的铝箔条向右上方飞出 `translate3d(42px, -84px, 34px) rotateZ(24deg) rotateX(48deg)`。
   - **Beat 1 卡牌出袋**：所有 `.card` 从初始隐藏位置 `translateY(110px) translateZ(-6px) scale(0.68)` 弹起，按 `--pop-order * --rise-step`（每张错峰 `58ms`）升为中央紧簇叠牌（`scale(0.82)`，每张有细微 Z 轴前后错层与 `±1.4deg` 夹角）。
2. **`t = revealDelay`（`revealDuration * 0.78 ≈ 819ms`）：Beat 2 扇形展开（`data-state="revealed"`, `data-phase="fan"`）**
   - 桌面端按 `--fan-offset = index - (total - 1) / 2` 对每张牌进行对称抛物线分布：
     - 水平间距 `--fan-step-x` 与缩放 `--fan-scale` 随总卡数自适应：`<=5` 张用 `0.69 / 0.74`，`6~7` 张用 `0.50 / 0.67`，`>7` 张用 `0.44 / 0.64`。
     - 垂直抛物线弧度：`translateY(calc(var(--fan-offset) * var(--fan-offset) * 7px - 10px))`（中间高、两侧微垂）。
     - 扇形倾角：`rotateZ(calc(var(--fan-offset) * 1.9deg))`，逐张延迟 `popOrder * fanStep`（每张 `89ms`）。
3. **`t = revealDelay + flipDelay`（`flipDelay = revealDuration * 0.38 ≈ 399ms`）：开始逐张翻面**（详见第 5 节）。

### 关键代码（编排定时器与两拍 CSS）

```ts
// src/HoloPack.ts - completeTearAndBurst()
this.stageEl.dataset.phase = 'rise';
this.setState('burst');
this.sound.playBurst();
this.confetti.burst(rect.left + rect.width / 2, rect.top + rect.height * 0.12, [/* colors */]);

const revealDelay = Math.round(this.revealDuration * 0.78);
const flipDelay = Math.round(this.revealDuration * 0.38);

const revealTimer = window.setTimeout(() => {
  this.stageEl.dataset.phase = 'fan';
  this.setState('revealed');

  const flipTimer = window.setTimeout(() => {
    const flipStep = Math.round(this.flipDuration * 0.14);
    const cardEls = this.cardsFanEl.querySelectorAll<HTMLElement>('.card');
    cardEls.forEach((el) => el.classList.add('is-flipped'));

    this.cardOrder.forEach((card, idx) => {
      const popTimer = window.setTimeout(() => {
        this.sound.playCardPop(idx, card.rarity);
      }, idx * flipStep);
      this.timers.push(popTimer);
    });

    const flipDoneTimer = window.setTimeout(() => {
      cardEls.forEach((el) => el.classList.add('flip-done'));
    }, this.cardOrder.length * flipStep + this.flipDuration + 60);
    this.timers.push(flipDoneTimer);
  }, flipDelay);
  this.timers.push(flipTimer);
}, revealDelay);
```

```css
/* src/styles/pack.css */
/* 初始藏在袋内 */
.card {
  opacity: 0;
  transform: translateY(110px) translateZ(-6px) scale(0.68);
}

/* Beat 1: 紧簇升起 */
.stage[data-phase='rise'] .card {
  opacity: 1;
  transform:
    translateX(calc(var(--fan-offset) * 5px))
    translateY(calc(-18px + var(--card-i) * -2.5px))
    translateZ(calc(24px - var(--card-i) * 2px))
    rotateZ(calc(var(--fan-offset) * 1.4deg))
    scale(0.82);
  transition:
    transform var(--rise-dur) var(--spring),
    opacity calc(var(--rise-dur) * 0.5) ease;
  transition-delay: calc(var(--pop-order) * var(--rise-step));
}

/* Beat 2: 抛物线扇形展开 */
.stage[data-state='revealed'] .card {
  opacity: 1;
  transform:
    translateX(calc(var(--fan-offset) * (var(--cw) * var(--fan-step-x, 0.69))))
    translateY(calc(var(--fan-offset) * var(--fan-offset) * 7px - 10px))
    rotateZ(calc(var(--fan-offset) * 1.9deg))
    scale(var(--fan-scale, 0.74));
  transition:
    transform var(--fan-dur) var(--spring),
    opacity 0.36s ease,
    z-index 0s;
  transition-delay: calc(var(--pop-order) * var(--fan-step));
}
```

---

## 5. 怎么翻转（3-Stage Card Flip & Study Back）

### 5.1 容器解耦与三层物理厚度

为了避免「位置平移动画」与「3D 旋转翻面动画」相互打架，每张卡采用 **外层定位 + 内层旋转** 的双层结构：
- **外层 `.card`**：负责展开坐标、悬浮放大（`translateZ(50px)`）、聚焦居中（`position: fixed; left: 50%; top: 50%; translate(-50%, -50%) translateZ(110px) scale(1.18)`）。
- **内层 `.card-rotator`**：`transform-style: preserve-3d`，统一执行 `transform: rotateY(var(--flip-y)) rotateX(var(--rx)) rotateY(var(--ry))`。
- **内部 3-Slab 厚度结构**：
  - `.slab.s1` / `.s2` / `.s3` 分别位于 `translateZ(-1.5px / -3px / -4.5px)`，模拟实体卡纸切边厚度；
  - `.back` 背面位于 `rotateY(180deg) translateZ(4.5px)`（`backface-visibility: hidden`）；
  - `.face` 正面位于 `translateZ(0.1px)`（`backface-visibility: hidden`）。

### 5.2 `--flip-y` 三阶段旋转状态机

卡牌的所有翻面动作都由单一 CSS 变量 `--flip-y` 控制，确保每次转向方向一致且无万向节翻转跳变：

| 阶段 | CSS 类组合 | `--flip-y` | 动画细节 |
|---|---|---|---|
| 1. 初始盖牌 | `.card`（默认） | `180deg` | 卡背朝向用户 |
| 2. 开包翻正 | `.card.is-flipped` | `0deg` | 延迟 `index * (flipDuration * 0.14)` 逐张翻正；立绘/浮雕字 `.pop` 同步弹出至 `translateZ(calc(var(--cw) * 0.12))`。全部翻完后打上 `.flip-done` 将 `transition-delay` 清零 |
| 3. 点击聚焦 | `.card.is-focused` | `360deg` | 飞向屏幕正中放大检视的同时完成一次 **360° 优雅转圈**；期间临时添加 `.is-focus-spinning` 使用 `--spin-dur`（`flipDuration * 1.2`）过冲曲线 |
| 4. 翻看学习背面 | `.card.is-focused.is-back-shown` | `540deg` | 仅当卡牌包含 `.has-study-back`（双语例句/助记/近义词）时，**再次点击已聚焦的卡**在正面与背面之间 `360deg ↔ 540deg` 180° 翻转；背面从纹章 `.back-crest-wrap` 切换显示 `.back-study` |

### 关键代码（聚焦与 180° 翻背面控制）

```ts
// src/HoloPack.ts
const activateCard = () => {
  this.sound.playCardFocus();
  // 已聚焦且带有学习背面数据时，再次点击切换正/背面 180° 翻转
  if (this.focusedCardId === card.id && cardEl.classList.contains('has-study-back')) {
    this.toggleFocusedCardBack(card.id);
    return;
  }
  const nextId = this.focusedCardId === card.id ? null : card.id;
  this.setFocusedCard(nextId);
};

private setFocusedCard(cardId: string | null): void {
  const prevId = this.focusedCardId;
  this.focusedCardId = cardId;
  this.flippedBackCardId = null; // 切换焦点时总是先复位背面状态
  const cardEls = this.cardsFanEl.querySelectorAll<HTMLElement>('.card');
  cardEls.forEach((el) => {
    const id = el.dataset.cardId ?? '';
    const isMatch = cardId !== null && id === cardId;
    const wasMatch = prevId !== null && id === prevId;
    el.classList.remove('is-back-shown');
    el.classList.toggle('is-focused', isMatch);
    if (isMatch || wasMatch) {
      el.classList.remove('is-tilting');
      el.classList.add('is-focus-spinning');
      const spinMs = Math.round(this.flipDuration * 1.2) + 40;
      const spinTimer = window.setTimeout(() => {
        el.classList.remove('is-focus-spinning');
      }, spinMs);
      this.timers.push(spinTimer);
    }
  });
  this.focusBackdropEl.classList.toggle('is-active', cardId !== null);
  this.cardsFanEl.classList.toggle('has-focus', cardId !== null);
  this.options.onCardSelect?.(cardId ? this.cardOrder.find((c) => c.id === cardId) ?? null : null);
}

private toggleFocusedCardBack(cardId: string): void {
  const nextBack = this.flippedBackCardId === cardId ? null : cardId;
  this.flippedBackCardId = nextBack;
  const el = this.cardsFanEl.querySelector<HTMLElement>(`.card[data-card-id="${cardId}"]`);
  if (!el) return;
  el.classList.remove('is-tilting');
  el.classList.add('is-focus-spinning');
  el.classList.toggle('is-back-shown', nextBack !== null);
  const spinMs = Math.round(this.flipDuration * 0.9) + 40;
  const spinTimer = window.setTimeout(() => {
    el.classList.remove('is-focus-spinning');
  }, spinMs);
  this.timers.push(spinTimer);
}
```

```css
/* src/styles/pack.css */
.card-rotator {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  transform-style: preserve-3d;
  transform: rotateY(var(--flip-y)) rotateX(var(--rx)) rotateY(var(--ry));
  transition: transform var(--flip-dur) cubic-bezier(0.22, 1.14, 0.36, 1);
  transition-delay: var(--flip-delay);
}

.card.is-flipped { --flip-y: 0deg; }
.card.flip-done .card-rotator { transition-delay: 0ms; }
.card.is-tilting .card-rotator { transition: transform 0.08s ease-out; transition-delay: 0ms; }
.card.is-focused { --flip-y: 360deg; }
.card.is-focused.is-back-shown { --flip-y: 540deg; }
.card.is-focus-spinning .card-rotator {
  transition: transform var(--spin-dur) cubic-bezier(0.18, 1.12, 0.32, 1);
  transition-delay: 0ms;
}

/* 背面默认显示纹章，聚焦且有学习背面数据时切换为双语学习卡背 */
.card.is-focused.has-study-back .back-crest-wrap { display: none; }
.card.is-focused.has-study-back .back-study { display: flex; }
```

---

## 6. 怎么切换与翻页（Card Switching, Tilt & Mobile Paging）

### 6.1 聚焦态切卡与退出（Keyboard & Backdrop）

- **左右切卡**：当 `state === 'revealed'` 且存在 `focusedCardId` 时，按键盘 `ArrowRight` / `ArrowLeft` 按 `(currentIdx + delta + len) % len` 循环切换到下一张或上一张，并调用 `setFocusedCard(...)`（同时重置背面翻转状态，确保新聚焦的卡片以正面示人）。
- **退出聚焦**：按 `Escape`、点击全屏磨砂遮罩 `.focus-backdrop`，或对无学习背面的卡牌再次点击自身，均调用 `setFocusedCard(null)` 将卡牌退回扇形队列。

### 6.2 移动端横向翻页（Responsive Scroll-Snap Carousel）

在 `@media (max-width: 820px)` 下，桌面端的扇形叠放会自动切换为移动端横向翻页轮播：
- `.cards-fan` 改为左对齐横向滚动容器：`overflow-x: auto; scroll-snap-type: x mandatory; -webkit-overflow-scrolling: touch; gap: 16px; padding: 0 24px`。
- `.card` 由绝对定位改为流式块：`position: relative; flex: 0 0 auto; scroll-snap-align: center; transform: scale(0.86)`，滑动时自动吸附居中翻页。
- 点击某张卡聚焦时，依然切回 `position: fixed; left: 50%; top: 50%; transform: translate(-50%, -50%) translateZ(110px) scale(1.06)`。
- 在触屏设备（`@media (pointer: coarse)`）下自动隐藏 `.slab.s1` 和 `.slab.s2` 两层边缘厚度，降低移动端合成层压力。

### 6.3 单卡 3D 悬停倾斜与全息光学联动

在 `revealed` 状态下，每张卡监听 `pointermove` 实时更新 5 个光学变量：
- `--px`, `--py`（`0..100`）：指针在卡面内的百分比位置，驱动放射光斑 `.glare`、斜向双窗反光 `.glaze::before` 与彩虹箔片 `.holo` 纹理位置。
- `--hyp`（`0..1`）：指针距中心距离，控制全息箔片和星芒 `.sunburst` 的显隐强度，整体受 `--shine-power`（`shineIntensity`）缩放。
- `--rx`, `--ry`：3D 倾斜角，聚焦态幅度较小（`tiltScale = 13`），扇形态幅度较大（`tiltScale = 17`），并加上 `.glad`（触发插画开心表情切换）和 `.is-tilting`（将旋转过渡压缩至 `0.08s ease-out` 保证跟手）。

### 6.4 卡片内部按钮防冒泡 & 外部切换 API

- 卡片背面的发音按钮（`.study-speak-btn`）与熟练度按钮（`.study-master-btn`）必须在 `pointerdown`、`keydown`（`Enter`/`Space`）和 `click` 上全部调用 `e.stopPropagation()`，防止点击按钮时冒泡到 `.card` 意外把卡片翻回正面。
- 对外提供的切换能力包括：`setPreset()` / `setCustomPack()`（切换卡组并重置）、`setTheme()` / `setCustomTheme()`（热切换包装配色）、`setCardLayout()`（`embossed` / `editorial` / `plaque` 在已开包状态下无需重开即可实时切换版式）、`reset(cycleTheme)`（重置并可顺延配色）。

### 关键代码（键盘切卡、单卡倾斜与移动端翻页 CSS）

```ts
// src/HoloPack.ts - 键盘切卡
this.onKeyDownBound = (e: KeyboardEvent) => {
  if (this.state !== 'revealed' || !this.focusedCardId) return;
  if (e.key === 'Escape') {
    this.setFocusedCard(null);
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    const currentIdx = this.cardOrder.findIndex((c) => c.id === this.focusedCardId);
    if (currentIdx === -1) return;
    const delta = e.key === 'ArrowRight' ? 1 : -1;
    const nextIdx = (currentIdx + delta + this.cardOrder.length) % this.cardOrder.length;
    this.sound.playCardFocus();
    this.setFocusedCard(this.cardOrder[nextIdx].id);
  }
};

// src/HoloPack.ts - 单卡 pointermove 倾斜与内部按钮防冒泡
cardEl.addEventListener('pointermove', (e: PointerEvent) => {
  if (this.state !== 'revealed') return;
  const rect = cardEl.getBoundingClientRect();
  const xPct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
  const yPct = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
  const nx = (xPct - 50) / 50;
  const ny = (yPct - 50) / 50;
  const hyp = Math.min(1, Math.hypot(nx, ny));
  const tiltScale = cardEl.classList.contains('is-focused') ? 13 : 17;

  cardEl.style.setProperty('--px', xPct.toFixed(1));
  cardEl.style.setProperty('--py', yPct.toFixed(1));
  cardEl.style.setProperty('--rx', `${(-ny * tiltScale).toFixed(2)}deg`);
  cardEl.style.setProperty('--ry', `${(nx * tiltScale).toFixed(2)}deg`);
  cardEl.style.setProperty('--hyp', hyp.toFixed(3));
  cardEl.classList.add('glad', 'is-tilting');
});

// 背面交互按钮防冒泡
speakBtn.addEventListener('pointerdown', (e) => e.stopPropagation());
speakBtn.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
});
speakBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  this.speakWord(phrase);
});
```

```css
/* src/styles/pack.css - 移动端横向翻页与性能降级 */
@media (max-width: 820px) {
  .stage[data-state='revealed'] .cards-fan {
    justify-content: flex-start;
    gap: 16px;
    padding: 0 24px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    -webkit-overflow-scrolling: touch;
  }

  .stage[data-state='revealed'] .card {
    position: relative;
    flex: 0 0 auto;
    scroll-snap-align: center;
    transform: scale(0.86);
  }

  .stage[data-state='revealed'] .card.is-focused {
    position: fixed;
    left: 50%;
    top: 50%;
    transform: translate(-50%, -50%) translateZ(110px) scale(1.06);
  }
}

@media (pointer: coarse) {
  .slab.s1,
  .slab.s2 {
    display: none;
  }
}
```

---

## 7. 怎么反光与全息光学系统（Reflections, Holo Foil & Glaze）

整个项目的反光效果分为两套系统：**封印态卡包表面的圆柱高光**，以及 **卡牌正面的四层光学叠层 + 7 档稀有度差异化材质配方**。全部反光强度均由 `.stage` 上的 `--shine-power`（`0..1`，通过 `setShineIntensity()` 实时调节）统一缩放。

### 7.1 卡包表面的立体高光（Pack Specular Glint）

在 `sealed` 状态下，`stageEl` 的 `pointermove` 计算指针相对卡包中心的归一化坐标 `nx, ny ∈ [-1.4, 1.4]`，并实时写入卡包的 5 个高光变量：
- `--gx = nx * 14px`（左侧圆柱高光的横向位移）
- `--gl = 0.45 + max(0, -nx) * 0.5`（左侧迎光强度）
- `--gm = 50 + nx * 32`（顶部鼓包竖向反光条纹的水平遮罩偏移百分比）
- `--gt = 0.45 + (1 - |ny| * 0.4) * 0.5`（顶部反光强度）
- `--sh = round(nx * 28 + ny * 14)`

```ts
// src/HoloPack.ts - 卡包高光变量更新
this.packEl.style.setProperty('--gx', `${(nx * 14).toFixed(1)}px`);
this.packEl.style.setProperty('--gl', `${(0.45 + Math.max(0, -nx) * 0.5).toFixed(2)}`);
this.packEl.style.setProperty('--gm', `${(50 + nx * 32).toFixed(1)}`);
this.packEl.style.setProperty('--gt', `${(0.45 + (1 - Math.abs(ny) * 0.4) * 0.5).toFixed(2)}`);
this.packEl.style.setProperty('--sh', `${Math.round(nx * 28 + ny * 14)}`);
```

```css
/* src/styles/pack.css - 卡包左侧圆柱高光 & 顶部纵向拉丝反光 */
.skin::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 1.6%,
    rgb(255 255 255 / 0.56) 3.4%,
    rgb(255 255 255 / 0.22) 6.2%,
    transparent 11.5%
  );
  -webkit-mask-image: linear-gradient(transparent 7%, #000 13% 62%, transparent 90%);
  mask-image: linear-gradient(transparent 7%, #000 13% 62%, transparent 90%);
  transform: translateX(var(--gx));
  opacity: calc(var(--gl) * var(--shine-power));
  pointer-events: none;
}

.skin::after {
  content: '';
  position: absolute;
  inset: 0;
  background: var(--shine, none) 0 0 / 100% 100% no-repeat;
  -webkit-mask-image: linear-gradient(90deg, rgb(0 0 0 / 0.45), #000 40% 60%, rgb(0 0 0 / 0.45));
  -webkit-mask-size: 250% 100%;
  -webkit-mask-position: calc(var(--gm) * 1%) 0;
  mask-image: linear-gradient(90deg, rgb(0 0 0 / 0.45), #000 40% 60%, rgb(0 0 0 / 0.45));
  mask-size: 250% 100%;
  mask-position: calc(var(--gm) * 1%) 0;
  opacity: calc(var(--gt) * var(--shine-power));
  pointer-events: none;
}
```

### 7.2 卡牌四层光学反光叠层（4-Layer Optical Stack）

每张卡 `.face`（需设置 `isolation: isolate` 隔离混合模式）内部按 `z-index` 从低到高铺设 4 个 `pointer-events: none` 光学层，均由卡面指针百分比 `--px`、`--py` 与中心距 `--hyp` 联动驱动：

1. **`.sunburst`（`z-index: 1`）**：以 `(50%, 40%)` 为圆心的放射状光束（`repeating-conic-gradient`），起始角度 `from calc(var(--px) * 1deg)` 随鼠标横向扫动，`mix-blend-mode: overlay`。
2. **`.holo`（`z-index: 2`）**：`118deg` 彩虹全息渐变（`background-size: 320% 320%`，位置随 `var(--px)% var(--py)%` 移动，`mix-blend-mode: screen`）；高稀有度下额外启用 `.holo::after` 双层 SVG 星尘微粒（`79px` 与 `53px` 两组网点做**反向视差位移**：`px * 0.45%` 对 `100% - px * 0.35%`，并用跟随指针的径向遮罩突出手电筒局部闪粉效果）。
3. **`.glare`（`z-index: 2`）**：以 `(var(--px)%, var(--py)%)` 为中心的柔和白色点光源高光，`mix-blend-mode: soft-light`。
4. **`.glaze`（`z-index: 3`）**：外圈内倒角高光（`inset box-shadow`）+ `.glaze::before` **双条斜向影棚窗框反光**（`112deg` 两道宽窄不一的白色斜带，用 `calc((100 - var(--px)) * 1%)` 做反向扫光，并由垂直遮罩在底部柔化消失）。

```css
/* src/styles/pack.css - 卡牌四层光学反光核心样式 */
.sunburst,
.holo,
.glare,
.glaze {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}

.sunburst {
  display: none;
  z-index: 1;
  background: repeating-conic-gradient(
    from calc(var(--px) * 1deg) at 50% 40%,
    rgb(255 255 255 / 0.24) 0deg 6deg,
    transparent 6deg 18deg
  );
  mix-blend-mode: overlay;
  opacity: calc((0.2 + var(--hyp) * 0.42) * var(--shine-power));
}

.holo {
  z-index: 2;
  background-image: linear-gradient(
    118deg,
    transparent 16%,
    rgb(255 158 196 / 0.55) 28%,
    rgb(254 226 142 / 0.55) 39%,
    rgb(167 243 208 / 0.55) 50%,
    rgb(147 197 253 / 0.55) 61%,
    rgb(196 181 253 / 0.55) 72%,
    transparent 84%
  );
  background-size: 320% 320%;
  background-position: calc(var(--px) * 1%) calc(var(--py) * 1%);
  mix-blend-mode: screen;
  filter: brightness(0.96) contrast(1.12) saturate(1.08);
  opacity: 0;
}

/* 星尘微粒双层反向视差 */
.holo::after {
  content: '';
  display: none;
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background-image:
    url("data:image/svg+xml,..."), /* 79x79 白星点 SVG */
    url("data:image/svg+xml,..."); /* 53x53 暖金星点 SVG */
  background-size: 79px 79px, 53px 53px;
  background-position:
    calc(var(--px) * 0.45%) calc(var(--py) * 0.45%),
    calc(100% - var(--px) * 0.35%) calc(var(--py) * 0.3%);
  -webkit-mask-image: radial-gradient(
    farthest-corner circle at calc(var(--px) * 1%) calc(var(--py) * 1%),
    rgb(0 0 0 / 0.95) 0%,
    rgb(0 0 0 / 0.45) 44%,
    rgb(0 0 0 / 0.14) 80%
  );
  mask-image: radial-gradient(
    farthest-corner circle at calc(var(--px) * 1%) calc(var(--py) * 1%),
    rgb(0 0 0 / 0.95) 0%,
    rgb(0 0 0 / 0.45) 44%,
    rgb(0 0 0 / 0.14) 80%
  );
  opacity: 0.9;
}

:is(.rarity-holo, .rarity-ultra, .rarity-sr, .rarity-ssr, .rarity-gr, .rarity-fa, .rarity-ur) .holo::after {
  display: block;
}

.glare {
  z-index: 2;
  background: radial-gradient(
    farthest-corner circle at calc(var(--px) * 1%) calc(var(--py) * 1%),
    rgb(255 255 255 / 0.56) 0%,
    rgb(255 255 255 / 0.14) 36%,
    transparent 68%
  );
  mix-blend-mode: soft-light;
  opacity: calc((0.28 + var(--hyp) * 0.45) * var(--shine-power));
}

.glaze {
  z-index: 3;
  box-shadow:
    inset 0 0 0 1px rgb(255 255 255 / 0.28),
    inset 0 2px 1.5px rgb(255 255 255 / 0.76),
    inset 0 -2px 4px rgb(0 0 0 / 0.12);
  overflow: hidden;
}

.glaze::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(
    112deg,
    transparent 42%,
    rgb(255 255 255 / 0.32) 44% 52%,
    transparent 52.5% 54%,
    rgb(255 255 255 / 0.2) 54% 56.4%,
    transparent 58%
  );
  background-size: 220% 100%;
  background-position: calc((100 - var(--px)) * 1%) 0;
  -webkit-mask-image: linear-gradient(#000 30%, #0000 88%);
  mask-image: linear-gradient(#000 30%, #0000 88%);
  opacity: calc((0.26 + var(--hyp) * 0.48) * var(--shine-power));
}
```

### 7.3 7 档稀有度差异化反光配方（Rarity Material Overrides）

词卡与 7 档稀有度通过覆盖 `.holo`、`.sunburst`、`.face::after` 和内发光实现阶梯式质感区分（插画卡 `common`/`rare`/`holo`/`ultra` 另有独立基础规则，`common` 仅在画窗 `.win` 内保留弱全息）：

| 稀有度 | 材质定位 | 核心反光差异 |
|---|---|---|
| `N` / `common` | 哑光棉纸 | 非插画版式关闭 `.holo`，大幅压低 `.glare`（`0.14 + hyp*0.18`）与 `.glaze::before`（`0.08 + hyp*0.14`） |
| `R` / `rare` | 冰银缎面 | 取消彩虹色相，改用纯白 + 冰蓝（`rgb(186 224 255)`）单色丝缎光扫 |
| `SR` | 蓝紫星箔 | 启用双层星尘 `.holo::after`，全息带改为冰蓝 → 紫罗兰 → 粉紫 |
| `SSR` | 玫瑰金传说 | 启用 `.sunburst`（`0.14 + hyp*0.28`）、暖橙内发光，全息带转为香槟金与玫瑰粉 |
| `GR` | 24K 拉丝金卡 | `.face::after` 叠加纵向 `1px/3px` 金属拉丝纹（`overlay`），全息与 `.sunburst` 全走纯香槟金 |
| `FA` | 全画幅珍珠丝 | 珍珠白镶边内发光，保留柔和蛋白石全息光泽 |
| `UR` | 黑曜石神话 | `.face::after` 绘制随 `--px` 旋转的 `2px` 彩虹棱镜边框（`conic-gradient` + `mask-composite: exclude`），配合全彩宇宙棱镜 `.holo` 与 `.sunburst` |

```css
/* src/styles/pack.css - 关键稀有度差异化材质片段 */
/* N: 哑光棉纸，关闭全息 */
:is(.card-editorial, .card-embossed, .card-plaque):is(.rarity-common, .rarity-n) .holo {
  display: none;
}

/* R: 冰银缎面单色反光 */
:is(.card-editorial, .card-embossed, .card-plaque):is(.rarity-rare, .rarity-r) .holo {
  background-image: linear-gradient(
    115deg,
    transparent 22%,
    rgb(255 255 255 / 0.55) 45%,
    rgb(186 224 255 / 0.45) 52%,
    transparent 72%
  );
  background-size: 260% 260%;
  opacity: calc((0.14 + var(--hyp) * 0.34) * var(--shine-power));
}

/* GR: 24K 金卡纵向拉丝金属纹理 */
.card.rarity-gr .face::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  background-image: repeating-linear-gradient(
    90deg,
    rgb(255 255 255 / 0.08) 0 1px,
    transparent 1px 3px
  );
  mix-blend-mode: overlay;
  opacity: 0.45;
}

/* UR: 随鼠标角度旋转的 2px 全息彩虹边框 */
.card.rarity-ur .face::after {
  content: '';
  position: absolute;
  inset: 0;
  padding: 2px;
  border-radius: inherit;
  pointer-events: none;
  z-index: 4;
  background: conic-gradient(
    from calc(var(--px) * 3.6deg),
    #ff7aa8,
    #fde047,
    #86efac,
    #67e8f9,
    #a78bfa,
    #ff7aa8
  );
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: calc(0.65 + var(--hyp) * 0.35);
}
```

---

## 8. 迁移到其他项目的关键避坑清单（Checklist）

1. **必须做 `.scene.flat` 切换**：`preserve-3d` 父容器内不能长期承载 `position: fixed` 子元素，务必在进入 `revealed` 时切回 `transform-style: flat`。
2. **位移与翻面分离**：`.card` 管位移/缩放/扇形角度，`.card-rotator` 管 `rotateY(--flip-y)` + `rotateX(--rx)` + `rotateY(--ry)`，否则 hover 倾斜和翻面过渡会互相覆盖。
3. **翻正后清零 `transition-delay`**：开包翻牌有错峰 `--flip-delay`，必须在动画完成后加 `.flip-done`（`transition-delay: 0ms`），否则后续悬停/聚焦都会卡顿几百毫秒。
4. **`is-focus-spinning` 与 `is-tilting` 互斥**：在触发 360°/180° 旋转前先移除 `is-tilting` 并加上 `is-focus-spinning`，否则 `0.08s` 倾斜过渡会吃掉缓慢华丽的转圈手感。
5. **内部按钮防事件穿透**：卡背或卡面有可点击按钮时，务必在 `pointerdown`、`keydown`（`Enter`/`Space`）、`click` 三处都做 `stopPropagation()`。
6. **移动端双层优化**：`<820px` 自动退化为 `scroll-snap-type: x mandatory` 轮播，并在 `pointer: coarse` 下隐藏多余 `.slab` 厚度层以保持高帧率。
7. **卡面必须加 `isolation: isolate`**：`.face` 内部的 `.sunburst`（`overlay`）、`.holo`（`screen`）和 `.glare`（`soft-light`）依赖混合模式，若不在 `.face` 上设置 `isolation: isolate`，混合效果会穿透到外部舞台背景上产生色偏。
