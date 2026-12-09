# 异托邦 · 新版配音 — 施工说明与变更清单

对照基线：**最初版（未加新版配音、未接新立绘的那一版引擎）**。
本仓库没有 git 历史，所以这份清单按「模块 + 实际行为」写，不按提交对比；每条都能在代码或素材里指到落脚点。

- 工程根：`heterotopia-main/`
- 桌面交付：`C:\Users\24085\Desktop\异托邦·新版配音\异托邦.html`（离线单文件，双击即玩）
- 技术栈：React 19 + Vite 6 + TypeScript，无视频文件，游戏本体就是这个页面

---

## 〇、2026-12-09 补充：线上「立绘和配音还是卡」的原因与改法

本地预览是把文件从磁盘里读出来，一次图片请求十几毫秒；线上是 GitHub Pages，从国内访问实测**单张立绘 50 KB 要 753–1427 ms、单句配音 40 KB 要 842 ms**——时间几乎全花在等第一个字节，而不是带宽。所以「本地很流畅、线上很卡」不是渲染问题，是**每个还没落地的请求都要读者干等一秒**。同一批六张立绘串行约 6 s，并行只要 1.5 s，这就是唯一有效的杠杆：**提前、并且并发地把东西搬到本地**。

改法三处：

1. **预取队列从「一次一张」改成「四路并发、按阅读顺序」**（`src/preload.ts` 的 `prefetchOrdered`，替换原 `prefetchWhenIdle`）。原来每张图都要等一次 `requestIdleCallback`（超时上限 4 s）才开始下一张，读者点过三句之后立绘还在队尾；现在当前场景里**接下来三个 beat 的背景与立绘排在最前**，其余按顺序跟在后头，最多四个请求同时飞。
2. **配音预热**（`src/audio.ts` 的 `warmDialogue` + `src/App.tsx` 的一句 `useEffect`）：读者还在看当前这句时，就先 `fetch + decodeAudioData` 后面三句。原来配音一律等到翻页那一刻才发请求，1 s 的等待直接体现在「声音晚半拍」。
3. **美术与音频单独一份缓存，不再跟着构建版本走**（`public/sw.js` 的 `MEDIA_CACHE` + `scripts/write-sw-manifest.mjs` 里新算的 `MEDIA_VERSION`）。以前每次部署都会把 `art/`、`audio/` 的缓存一起作废，回访读者要重下一遍两百多张图；现在只要媒体文件本身没变，代码怎么改都不影响这份缓存，回访直接命中。`MEDIA_VERSION` 是对 `art/`、`art-original/`、`audio/` 的文件名与大小取的哈希，媒体一改立刻换版本，不会出现旧图不更新的情况。

顺带回答「两个 html 是不是卡顿原因」：不是。仓库只跟踪一个 `index.html`（Vite 入口模板），根目录的 `异托邦.html`、`dist/index.html`、`artifacts/portable/异托邦-单文件.html` 都是本地打包产物、已 gitignore，不进线上，也不参与页面加载。

### 全解锁快捷键（本地版与线上版都有）

按 **Ctrl + Shift + U**（macOS 上是 ⌘ + Shift + U），三卷（原作、海外现代卷、沈辞新版）的**章节、人物志、浮生绘卷、结局、听水集曲目**一次性全部解锁，写入的就是正常存档里的 `profile`，右下角会提示「已全部解锁」。实现见 `src/unlock.ts`（把每卷的场景、已有美术、CG、角色与结局取全集写进 profile）与 `src/App.tsx` 里的一段快捷键监听。桌面版 `异托邦·新版配音\异托邦.html` 已用它重出（69 MiB + `离线资源/` 124.3 MB）。

---

## 一、配音：从「一条原声」变成「多语种配音包」

### 1. 新增开场选择场景

`src/data/shenci-opening.json` 里加了 `shenci-d-0-0`「开场·两副声音」：

- 两个选项 `dialect`（方言版）/ `new`（新版），都指向 `shenci-d-0-1`
- 选择写进 `choices['voice-pack']`；`engine.choose()` 里对 `VOICE_PACK_SCENE` 做了特判
- 该场景只有「背景 + 选择」两块，没有旁白（加旁白会牵动三语覆盖测试）

### 2. 取声入口收敛

| 文件 | 作用 |
| --- | --- |
| `src/voicePack.ts` | 新建。合并中文池与英文池，模块级 `active`(dialect/new) 与 `language` 状态；`packedVoiceFor()` 按语种严格分流 |
| `src/motherVoice.ts` | 收敛成唯一取声入口 `spokenVoiceFor()`：方言版沈辞线只给母亲原录音，其余走逐句新配 |
| `src/score.ts` | 第 612 行改用 `spokenVoiceFor()` 设置 `frame.cue` 与 dialogue 事件 |
| `src/App.tsx` | 渲染时 `setVoiceLanguage(settings.language)` + `setVoicePack(voicePackOf(game?.choices))`；重听按钮 aria-label 按配音包区分 |
| `src/shenci.ts` | 新增 `shenciStart()`：中文→`shenci-d-0-0`，其他语种→`shenci-d-0-1`（英文版没有方言/新版岔口） |

**语种隔离规则（硬约束）**

- `en`：只查英文池，按 beatId 取，不校验文本
- `zh`：只查中文池，严格比对 `beat.text`
- `ja` / `de`：一律返回 `undefined`，静音
- 英文配音不会出现在中文界面，中文配音也不会出现在英文界面

### 3. 配音内容

| 批次 | 条数 | 落盘目录 | 登记表 |
| --- | --- | --- | --- |
| 沈辞线中文 | 96（角色台词，旁白不配） | `public/audio/voice-new/` | `src/data/shenci-new-voices.json` |
| 海外线中文（问字摊 01） | 36 | `public/audio/voice-zh-modern/` | `src/data/modern-voices-zh.json` |
| 海外线英文（01–02 穿越前，含旁白） | 63 | `public/audio/voice-en-modern/` | `src/data/voices-en.json` |
| 沈辞线英文（0-1–0-11，角色台词） | 90 | `public/audio/voice-en-shenci/` | `src/data/voices-en.json`（英文池共 153） |
| 母亲原录音（方言版专用） | 8 | — | `src/data/shenci-mother-voices.json` |

音色：沈辞、唐瑾、母亲、周老师、宋嘉树、道士、老巫者、梦中少年、林越、算命师各有独立英文底样，均用英文样音延伸，不从中文音色迁移。

### 4. 音频生产管线（可复用）

- `scripts/build-voice-assets.py <jobs.json>`：下载 → ffmpeg 转 mono 24k 64k mp3 → 写登记表（键 beatId）。已存在文件跳过，可断点续跑
- `scripts/job-shenci-en*.py`、`job-modern-en.py`、`job-modern-zh.py`：把 beat id 尾号映射到短链 code，生成 job
- `scripts/export-shenci-en.ts`、`export-modern-lines.ts`：从剧情数据导出待配台词（剔除旁白/纯舞台指示）
- `scripts/check-voice-language.ts`：语言隔离自检，直接调 `scoreFrame` 断言取声结果

---

## 二、美术：九张立绘 + 四十九张补缺背景

### 1. 已交付立绘

| 文件（`public/art/`） | 人物 | 姿态 |
| --- | --- | --- |
| `portrait-shuibian` | 水边的人 / 屈原 / 文人 | 回首应名（默认图） |
| `portrait-shuibian-stand` | 同上 | 侧身停步 |
| `portrait-shuibian-walk` | 同上 | 背身行走 |
| `portrait-king` | 王（当朝楚王） | 坐姿剥橘 |
| `portrait-king-raise` | 王 | 抬眼 |
| `portrait-lingyin` | 令尹 | 半身，拢袖含笑 |
| `portrait-taizhu` | 太祝 | 半身，捧蓍草龟甲 |
| `portrait-general` | 老将 | 半身，旧甲横捧剑 |
| `portrait-clear` | 老臣 | 半身，素陶冷茶 |

规格：768×1152 RGBA 透明底，另有 `.avif` 与 `-m` 移动版；PNG 母版在 `resources/art-src/portraits/`，已登记进 `src/data/art-manifest.json`。

### 2. 接入方式

- `src/data/extras.ts`：新增 6 个可上台角色（`shuibian` / `king` / `lingyin` / `taizhu` / `general` / `clear`），`AVAILABLE_EXTRAS` 自动收录
- `extraFor()` 支持别名与舞台指示：`屈原`、`文人` → `shuibian`；`当朝王` → `王`；`王·骤怒` 这类带 `·` 的标签会剥掉后缀再匹配
- `src/data/actorVariants.ts`：新增姿态 `walk` / `stand` / `raise`；`SHUIBIAN_STAGED` 白名单决定他「能不能被看见」
- `src/actors.ts`：去掉「水边的人一律不生成舞台人物」的一刀切，改为**按场景放行**——`1-10、1-11、1-12a、1-12z、K-E-11、modern-o-2-5` 出现实体，其余场次只有声音；名牌保留剧本原本的称呼（水边的人 / 文人 / 屈原）

### 3. 已核验

- `npx tsx scripts/probe-new-sprites.mjs` 实机截图：1-11 出 `portrait-shuibian-walk`、1-12z 出 `portrait-shuibian`、C-1a 出 `portrait-lingyin`，名牌与台词正常
- `npm run test:sprites` 17 项全过；`npm test` 161 项全过

### 4. 补缺背景 49 张

按《立绘与背景制作清单》的 17 组，用本地 ComfyUI（FLUX.1-dev GGUF）+ 局部重绘出图，全部 1344×768。

| 组 | 张数 | 代表文件 |
| --- | --- | --- |
| 河畔七夜（同一河湾六态） | 6 | `river-night-empty/mist/moon/flood/rain`、`river-dawn-almost` |
| 村祠朔夜 / 陆祭日间 | 3 | `shrine-night-fire`、`shrine-night-embers`、`shrine-day-altar` |
| 古镇（街、鱼摊、陶摊、盐摊） | 4 | `town-street`、`town-fish-stall`、`town-pottery-stall`、`town-salt-stall` |
| 巫班夜宿与粮棚 | 2 | `shed-night-inn`、`grain-shed` |
| 宫廷（幕、台前、席间） | 3 | `palace-stage-curtain`、`palace-stage-front`、`palace-banquet-side` |
| 渡头、地宫、土井村校 | 8 | `ferry-*`、`tomb-*`、`well-yard`、`village-school` |
| 破船、青米滩、宅院三处 | 8 | `boat-cabin-*`、`boat-windsock`、`greenrice-shore`、`minister-yard-*` |
| 当代四景、国殇五镜、遗物、昆仑 | 15 | `school-gate-umbrella`、`shop-*`、`prop-*`、`relic-*` |

接入方式：

- 母版进 `resources/art-src/backgrounds/v3/`，`scripts/bg-import.py` 登记 `art-manifest.json` 的 `masters`
- `scripts/build-images.py --only <ids>` 出 `webp` + `avif`（背景不出移动版，与现有素材一致）
- `scripts/bg-bind.py` 写场景绑定：55 个场景、48 张图。单景直接换 `scene.background`；同一场里换地点/换火候的（1-5 陶摊→盐摊、1-9 火熄、k-D-4 皮囊近景、k-D-7 空舱、r-G-0 五镜、m-4-1 陶器铺→琴行→修伞摊）在具体块上切图
- 海外线四个场景（`modern-k-B-8/B-12`、`modern-o-0-6`、`modern-r-B-6`）写进 `scripts/import_modern.py` 的 `BACKGROUND_OVERRIDES`，保证重新导入后仍然一致（手改 `modern-story.json` 会被 determinism 测试拦住）

---

## 三、工程与打包

| 改动 | 说明 |
| --- | --- |
| `scripts/build-portable.mjs` | 改为递归收录 `dist/audio`（原来只扫根目录，子目录新配音会被漏掉） |
| 单文件打包 | `npm run portable` 产出 `异托邦.html`，音频与图片内嵌/分片进 `离线资源/`，可离线双击运行 |
| 当前包体 | 574 张轻量图 + 227 份原画 + 357 条音频，70 MB |

---

## 四、验证方式

```powershell
cd heterotopia-main
npx tsc -b          # 类型
npm test            # 161 项单元测试
npx tsx scripts/check-voice-language.ts   # 配音语种隔离
npm run build       # 剧情编译 + 打包
npm run portable    # 单文件离线版
```

交付前会把 `异托邦.html` 与 `离线资源/` 用 robocopy 镜像到桌面副本，并核对 SHA256 一致。

---

## 五、未完成

**立绘（P1）**

- 列臣后四位：外戚、主战武将、骑墙文臣、主和臣（先做腰上/物件半身）
- 捞尸人、罗与盖双人、林越导师、问字摊老太太分离母版
- 傩面老巫、太后帘影、林薇、陈野

**其他**

- 屈原在 K-E-11 的逆光差分（复用同一轮廓，仅换光河逆光）
- 楚王「祷告背姿」第三态
- 沈辞线中文旁白 81 条至今无声；英文海外线连旁白一起配，两条线口径仍不一致
- 背景里还有几处模型残留：`school-gate-umbrella` 门额伪字、`town-street` / `town-pottery-stall` 瓦顶、`town-fish-stall` 的刀偏现代

---

## 六、目录与素材管线

```
heterotopia-main/
├─ src/
│  ├─ data/
│  │  ├─ shenci-story.json      沈辞线 297 场（剧情源，改背景只走 bg-bind.py）
│  │  ├─ modern-story.json      海外线 281 场（由 import_modern.py 生成，不要手改）
│  │  ├─ shenci-opening.json    序章 0-0 ~ 0-11
│  │  ├─ art-manifest.json      素材总表：masters / avif / mobile / originals
│  │  ├─ extras.ts              不上人物志、但能上台的配角
│  │  └─ actorVariants.ts       姿态变体与「哪些场次允许露脸」
│  ├─ voicePack.ts              中/英配音池分流
│  ├─ motherVoice.ts            spokenVoiceFor() 唯一取声口
│  ├─ actors.ts                 谁上台、叫什么名字
│  └─ score.ts                  分镜与音频调度
├─ public/
│  ├─ art/                      <id>.webp + <id>.avif（+ 立绘 -m）
│  ├─ audio/                    voice-new / voice-zh-modern / voice-en-shenci / voice-en-modern
│  └─ art-original/             227 张原画（桌面高清模式用）
├─ resources/art-src/
│  ├─ portraits/                立绘 PNG 母版（768×1152 透明）
│  ├─ backgrounds/v3/           本批 49 张背景母版（1344×768）
│  └─ cgs/ props/ ...           其余母版
├─ scripts/                     导入、出图、打包、核验脚本
└─ artifacts/                   截图与性能报告（非交付物）
```

三条流水线：

1. **加一张立绘**：PNG 放 `resources/art-src/portraits/` → `bg-import` 同款登记（手工写 `masters`）→ `python scripts/build-images.py --only portrait-xxx` → 需要在台上出现就改 `extras.ts` / `actorVariants.ts`
2. **加一张背景**：PNG 放 `resources/art-src/backgrounds/v3/` → `python scripts/bg-import.py`（登记）→ `python scripts/build-images.py --only <id>` → 在 `scripts/bg-bind.py` 的 `BINDINGS` 里写「场景 + 块号」→ `python scripts/bg-bind.py`
3. **加一条配音**：短链 code 写进 `scripts/job-*.py` → 生成 job → `python scripts/build-voice-assets.py <job.json>` → `npx tsx scripts/check-voice-language.ts` 自检

常用核验：

```powershell
npx tsx scripts/probe-new-sprites.mjs   # 立绘实机截图
node --import tsx scripts/with-preview.mjs scripts/probe-bg.mjs   # 背景实机截图
npm run test:sprites                    # 立绘渲染 17 项
```

---

## 七、版本记录

**2026-12-09**
- 九张立绘接入舞台（屈原三态、楚王两态、令尹、太祝、老将、老臣），透明底 + 移动版
- 立绘从「水边的人一律不上台」改为按场景白名单上台，名牌随剧本变化
- 补 49 张背景（17 组），绑进 55 个场景、47 张图；其中 9 张重出或局部重绘
- 轻量图 525 → 574
- 新增 `README-CHANGES.md`（本文件）
- 加载优化：原画从无损改高质量有损（q92，PSNR ≥ 40 dB），227 张 201.5 MB → 50.1 MB，单场原画 1.0 MB → 150 KB 左右；配乐 192 → 128 kbps（36.5 → 24.3 MB），环境声 128 → 96 kbps（4.4 → 3.3 MB）；音频清单 `bytes` 同步重算
- 包体：分片版 HTML 70 → 69 MB，数据分片 344 → 124 MB；`离线资源/` 不再进版本库（由 `npm run portable` 生成，已加忽略），仓库工作区从约 942 MB 降到 599 MB
- CI 的 sharded 离线任务长期红：根因是仓库里跟踪着上一版 `离线资源/`，其中还留着两份同名 15 号分片，构建后残留文件与清单不符；现在改为构建前清空、打包时按 `resources-\d+-[a-f0-9]{12}.js` 清理旧分片，并给任务加了内存与超时上限
- 六张道具（笛、骨、旧笛、断笛、鸟、地图）透明区原本是洋红，按邻近实色重填 RGB，去掉粉色描边
- 配音旁「重听」按钮不再先显示「正在载入配音…」，载入期间只占位不显示，音轨就绪后原样出现


**2026-12-08 及之前**
- 沈辞线中文配音 96 条、海外线中文 36 条
- 海外线英文 63 条、沈辞线英文 90 条，语种严格隔离
- 开场加「方言版 / 新版」岔口；母亲原录音只保留在方言版

---

## 八、快速对照：这一版和最初版的差别

1. **开场多了一个岔口**：方言版 / 新版（仅中文；英日德直接进剧情）
2. **所有台词有了第二套声音**：沈辞线 96 中文 + 90 英文，海外线 36 中文 + 63 英文
3. **语种不串台**：中配只在中文界面，英配只在英文界面，日德静音
4. **母亲的声音可选**：方言版保留原录音，新版全部重配
5. **舞台上多了九个人**：屈原三态、楚王两态、令尹、太祝、老将、老臣，全部透明底、带移动版
6. **河湾有了七个夜晚**：同一河湾六态 + 雨夜，雾、月、水位、天光各是一张，不是一张图反复用
7. **补了 49 张背景**：镇街、鱼摊、陶摊、盐摊、村祠、粮棚、偏屋、地宫、渡头、破船、宅院、校门、遗物，都绑到了具体场次
8. **打包更可靠**：子目录音频不再被漏收

---

---

## 附录 A：场景 ↔ 背景 对照表

「场景」= 进这一场就换的默认背景；「块」= 同一场里某句开始切图。共 55 个场景。

| 场景 | 标题 | 背景 | 位置 |
| --- | --- | --- | --- |
| `modern-k-B-12` | 那张要饭的纸条 | `village-school` | 进场景 |
| `modern-k-B-8` | 井水的病 | `well-yard` | 进场景 |
| `modern-o-0-6` | 镇上·话是怎么活的 | `town-street` | 进场景 |
| `modern-r-B-6` | 影戏《章华台》 | `palace-stage-curtain` | 进场景 |
| `shenci-d-0-6` | 校门外·第一次遇道士 | `school-gate-umbrella` | 进场景 |
| `shenci-d-1-11` | 只有他听得见 | `river-night-rain` | 进场景 |
| `shenci-d-1-11` | 只有他听得见 | `river-night-rain` | 块 1：「河岸。雨夜。天上只有星，星被云盖了大…」 |
| `shenci-d-1-12a` | 第一夜·问天 | `river-night-empty` | 进场景 |
| `shenci-d-1-12a` | 第一夜·问天 | `river-night-empty` | 块 0：「河岸。无雨。水面黑，反着星光。…」 |
| `shenci-d-1-12b` | 第二夜·问九重 | `river-night-mist` | 进场景 |
| `shenci-d-1-12b` | 第二夜·问九重 | `river-night-mist` | 块 0：「河岸。夜。水面起了一层薄雾，只到脚踝…」 |
| `shenci-d-1-12c` | 第三夜·问月亮 | `river-night-moon` | 进场景 |
| `shenci-d-1-12c` | 第三夜·问月亮 | `river-night-moon` | 块 0：「河岸。有月，很细，一弯，挂在河对岸的…」 |
| `shenci-d-1-12d` | 第四夜·问水 | `river-night-flood` | 进场景 |
| `shenci-d-1-12d` | 第四夜·问水 | `river-night-flood` | 块 0：「河岸。夜。水涨了一点，淹到最下面那块…」 |
| `shenci-d-1-12g` | 第七夜·那句没问完的话 | `river-dawn-almost` | 进场景 |
| `shenci-d-1-12g` | 第七夜·那句没问完的话 | `river-dawn-almost` | 块 0：「河岸。天将明未明。水面灰白，没有风。…」 |
| `shenci-d-1-12z` | 河边 · 未完的问句 | `river-dawn-almost` | 块 78：「（到了河边。）…」 |
| `shenci-d-1-5` | 镇上·市井 | `town-street` | 进场景 |
| `shenci-d-1-5` | 镇上·市井 | `town-street` | 块 5：「（石板街从堤下一直铺到镇里。石头被踩…」 |
| `shenci-d-1-5` | 镇上·市井 | `town-pottery-stall` | 块 19：「（再往里是陶摊。三排陶罐，按大小排，…」 |
| `shenci-d-1-5` | 镇上·市井 | `town-salt-stall` | 块 58：「（再往前是盐摊。）…」 |
| `shenci-d-1-6` | 闲话·河畔有个亡魂 | `town-fish-stall` | 进场景 |
| `shenci-d-1-6` | 闲话·河畔有个亡魂 | `town-street` | 块 45：「（路过布摊的时候，那个妇人正低着头写…」 |
| `shenci-d-1-8` | 陆祭·老觋与木匣 | `shrine-day-altar` | 进场景 |
| `shenci-d-1-9` | 第一次去 | `shrine-night-fire` | 进场景 |
| `shenci-d-1-9` | 第一次去 | `shrine-night-embers` | 块 104：「（火小下去了。）…」 |
| `shenci-k-A-0` | 巫班 · 第六个孩子 | `shed-night-inn` | 进场景 |
| `shenci-k-A-1` | 抢被窝 | `shed-night-inn` | 进场景 |
| `shenci-k-B-12` | 那张要饭的纸条 | `village-school` | 进场景 |
| `shenci-k-B-4` | 排队 | `grain-shed` | 进场景 |
| `shenci-k-B-5` | "他会有饭吃吗" | `grain-shed` | 进场景 |
| `shenci-k-B-8` | 井水的病 | `well-yard` | 进场景 |
| `shenci-k-D-11` | 青米 | `greenrice-shore` | 进场景 |
| `shenci-k-D-12` | 水底的歌 | `greenrice-shore` | 进场景 |
| `shenci-k-D-4` | 风囊 | `boat-cabin-full` | 进场景 |
| `shenci-k-D-4` | 风囊 | `boat-windsock` | 块 2：「（舱底有一只皮囊。扎得紧。上面压着一…」 |
| `shenci-k-D-5` | 风起 | `boat-cabin-full` | 进场景 |
| `shenci-k-D-7` | 风停之后 | `boat-cabin-empty` | 进场景 |
| `shenci-k-D-7` | 风停之后 | `boat-cabin-empty` | 块 1：「（六个人坐在空舱里。谁也不看谁。）…」 |
| `shenci-k-D-8` | 头一个饿肚子 | `boat-cabin-empty` | 进场景 |
| `shenci-k-J-2` | 回来的村 | `prop-nine-rivers` | 进场景 |
| `shenci-k-N-1` | 小衣服 | `prop-oar` | 进场景 |
| `shenci-k-X-1` | 屋檐下 | `prop-cloth` | 进场景 |
| `shenci-m-4-1` | 归来·一样的脸 | `shop-pottery` | 块 5：「（学校旁边新开了一家陶器铺。店主是个…」 |
| `shenci-m-4-1` | 归来·一样的脸 | `shop-music` | 块 11：「（有一家琴行，调音的女孩眼睛睁着，却…」 |
| `shenci-m-4-1` | 归来·一样的脸 | `school-gate-umbrella` | 块 16：「（巷子口，修伞摊的铁盒还在。矮凳上积…」 |
| `shenci-r-A-6` | 大祭前三夜·宗庙地宫 | `tomb-namewall` | 进场景 |
| `shenci-r-B-1` | 密室·多出来的一个 | `tomb-namewall` | 进场景 |
| `shenci-r-B-2` | 认尸·屈衡的手 | `tomb-lamp-room` | 进场景 |
| `shenci-r-B-6` | 影戏《章华台》 | `palace-stage-curtain` | 进场景 |
| `shenci-r-B-8` | 地宫独白·活下去，还是走 | `tomb-lamp-room` | 进场景 |
| `shenci-r-C-1a` | 走访·看清这满朝的人 | `minister-yard-sword` | 块 55：「老将府。城外，一处偏僻的小院。院墙矮…」 |
| `shenci-r-C-1a` | 走访·看清这满朝的人 | `minister-yard-abacus` | 块 114：「外戚府。城中，最气派的一条街上。门前…」 |
| `shenci-r-C-1a` | 走访·看清这满朝的人 | `minister-yard-leaf` | 块 184：「主和派府。城中，一处清冷的小宅。门可…」 |
| `shenci-r-C-6` | 招魂·喊出的名字 | `palace-stage-front` | 进场景 |
| `shenci-r-C-7` | 指认·当众 | `palace-banquet-side` | 进场景 |
| `shenci-r-D-13` | 西渡口 · 走或留 | `ferry-bank-close` | 进场景 |
| `shenci-r-D-6` | 河滩·捞尸人 | `ferry-mist` | 进场景 |
| `shenci-r-D-9` | 媭的药檐 | `hut-leaking` | 进场景 |
| `shenci-r-E1-3` | 最后的名册 | `relic-roster` | 进场景 |
| `shenci-r-E1-7` | 尾声·木牌 | `relic-plates` | 进场景 |
| `shenci-r-E2-2` | 管粮 | `relic-banner` | 进场景 |
| `shenci-r-F-2` | 捞尸人的话 | `ferry-mist` | 进场景 |
| `shenci-r-G-0` | 19:37 · 国殇过场 | `prop-clock` | 块 1：「19:37。高一七班的电子钟。…」 |
| `shenci-r-G-0` | 19:37 · 国殇过场 | `prop-phone` | 块 2：「手机。母亲发来的语音。红色感叹号，没…」 |
| `shenci-r-G-0` | 19:37 · 国殇过场 | `prop-oldmap` | 块 3：「古图。摊在课桌上。…」 |
| `shenci-r-G-0` | 19:37 · 国殇过场 | `prop-subject-form` | 块 4：「分科表。两栏还是空的。…」 |
| `shenci-r-G1-8` | 尾声·鬼雄 | `relic-banner` | 进场景 |
| `shenci-r-H-8` | 尾声·石头上的字 | `relic-riverstone` | 进场景 |
| `shenci-r-O-1` | 往西渡口 | `ferry-dusk` | 进场景 |
| `shenci-r-O-10` | 相拥二眠 | `hut-herbs` | 进场景 |
| `shenci-r-O-2` | 棠在等 | `ferry-dusk` | 进场景 |
| `shenci-r-O-5` | 一间屋 | `hut-leaking` | 进场景 |
| `shenci-r-O-6` | 挂药 | `hut-herbs` | 进场景 |
