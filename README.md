# 异托邦 · 循着水声，回家

《异托邦》是一部以楚辞、古楚传说与现代日常为底色的视觉小说。首页可切换两个入口：

| 故事入口 | 内容与存档 |
| --- | --- |
| **沈辞 · 新版** | R2，308 个运行场景、4,670 个正文数据页（含分支、非单次阅读量）。从沈辞的校园与古图出发，经过选巫、《天问》七夜、王裔与昆仑、两次现代返场，抵达登山尾声。中文正文及英文初译，使用独立 R2 存档。 |
| **林越 · 现代新卷** | 281 场、2,932 个正文数据页；海外问字摊、古代两线、两次现代返场和山顶落日。独立存档，中文正文及英文初译；选角提供四语，三种外观和四种文化背景分别选择。 |

V6 保留为隐藏归档，原版剧情和存档各自独立。在线打开 [V6 归档](https://wujikei.github.io/heterotopia/?edition=archive-v6)；归档不占用两个新版入口，也不迁移或覆盖新版存档。原始代码仍可从 [回退标签](https://github.com/wujikei/heterotopia/tree/rollback-pre-voice-en-c7d5004) 获取。

R2 的细节、验证口径、旧版回退和接手入口见 [沈辞 R2 工作日志](docs/reviews/shenci-r2.md)。

在线游玩：**[https://wujikei.github.io/heterotopia/](https://wujikei.github.io/heterotopia/)**。手机、平板和电脑均可用现代浏览器直接打开。声音在首次点击后启用；进度保存在当前设备的浏览器里，换设备可通过导出、导入存档继续。

## 开发历程

每批改动在独立分支验证，经确认合并后发布。以下日期为北京时间。

| 日期 | 批次 | 实际交付 |
| --- | --- | --- |
| 2026-11-13 | [#1](https://github.com/wujikei/heterotopia/pull/1)–[#2](https://github.com/wujikei/heterotopia/pull/2) | 确立水墨卷轴、灯火与朱印的界面；重排人物志、行迹、手记、听水集及结局页。 |
| 2026-11-13 | [#3](https://github.com/wujikei/heterotopia/pull/3)–[#4](https://github.com/wujikei/heterotopia/pull/4) | 修复阅读焦点与书签确认，改善手机操作、立绘衔接和移动构图。 |
| 2026-11-13 | [#5](https://github.com/wujikei/heterotopia/pull/5) | 压缩资源，拆分首页字体与剧情，加入版本化离线缓存。 |
| 2026-11-14 | [#6](https://github.com/wujikei/heterotopia/pull/6)–[#7](https://github.com/wujikei/heterotopia/pull/7) | 默认原画与可选轻量模式；表情差分、配角和叙事 CG；手机阅读、自动阅读、沉浸绘卷与声音交互完善。 |
| 2026-11-14 | [#8](https://github.com/wujikei/heterotopia/pull/8) · 美术精修第一批 | 重做关键 CG，增加七张手机专用构图。 |
| 2026-11-14 | [#9](https://github.com/wujikei/heterotopia/pull/9) · 第二批 | 补齐现代与古代场景服装、芈的交流姿态，改善平板演出。 |
| 2026-11-14 | [#10](https://github.com/wujikei/heterotopia/pull/10)–[#11](https://github.com/wujikei/heterotopia/pull/11) · 第三批 | 为旅途旧物制作物笺，接入正文与手记，并修复离线设置刷新检查。 |
| 2026-11-14 | [#12](https://github.com/wujikei/heterotopia/pull/12) · 第四批 | 六张时段背景、三首约 146 秒长配乐、关键段落表情与自动停留；提供分片离线版和完整单文件。已合并并发布。 |
| 2026-11-14 | 四语版本 | 设置内可切换中文、English、日本語、Deutsch；每种译本覆盖 1,603 页剧情与 970 条界面文案，保留已有路线和存档，并支持离线阅读。 |
| 2026-11-23 | 林越海外现代线 | 独立故事卷、两条路线与现代返场、山顶尾声；新增林越立绘与现代场景，接入 Qwen-Image 2.1 素材，支持网页和离线两种版本。 |
| 2026-11-24 | [现代卷精修第一轮](docs/reviews/modern-polish-20261124.md) | 重绘海外旧街、问字摊与寿春夜城墙，增加「何」字玉扣物笺和两首开篇配乐。 |
| 2026-11-24 | [现代卷精修第二轮](docs/reviews/modern-polish-r2-20261124.md) | 补齐两次返场及山顶尾声的四首配乐，接入「不译。」和导师批注，调整矮窗首页和结局布局。 |
| 2026-11-25 | [剧本演出与启动优化](docs/reviews/continuity-startup-20261125.md) | 按原稿场景与页码校正切镜，修正登山服装、河岸尾声及取景顺序。标题按卷预取原画，图片回退与离线缓存支持两卷。 |
| 2026-11-25 | [海外线选角与演出](docs/art/overseas-round-20261125.json) | 接入选角、整绘登山立绘、日夜背景、浅滩六童和两幅竖屏特写。阅读及回看隐藏剧本场号，递面与拍照加入同步音效。 |
| R2 | [沈辞新版 R2](docs/reviews/shenci-r2.md) | 接入最新 Word 国内线；拆分 23 个长场；按剧情编排配乐；接入 11 幅独立参考镜头，保留 V6、R1 与林越旧档。 |
| 2026-11-27 | [登山尾声精修](docs/reviews/shenci-r2.md#登山递水与快门) | 沈辞的递水段新增八张 CG、碰栏音效和专属配乐。林越的快门跟随合影加载，三种外观各有手机构图，阅读中可单独看合影。 |
| 2026-12-01 | 双卷英文、方言配音与阅读界面 | 补齐两卷缺译并修正错位台词。母亲的八句方言对白支持重听，自动阅读会等待语音。修复手机与横屏的正文和按钮布局，以及 V6 归档和新版的切换。 |
| 2026-12-09 | 新配音与弱网阅读 | 收录分语种配音；正文不再等待图片，翻页会取消过期配音。缩小开篇字体与后台预缓存，修复朱印漏声和「全部解锁」漏掉部分绘卷。 |

在「阅读设置」选择 **English**。双卷正文均有对应页码的英文译文，本轮进一步校对了分页错位、人物指代、拍照动作及剧中排演编号，并补全首尾与行迹文案。译文仍可继续做文学润色。中文沈辞卷开场可选方言版（保留母亲的八句原录音）或新版（用新配音）；林越卷中文及两卷英文在已录制的段落播放对应语种的配音，日文和德文不借用其他语种的录音。已有配音可手动重听，在阅读设置里可关闭，音量跟随音效。各卷存档互不影响。

## 弱网与离线

网页先加载首页和当前要读的内容。进正文不必等背景或立绘，图片到达后再切入；配音只少量预取，翻页会停掉上一页尚未播出的声音。若网络较慢，可以在「阅读设置」开启「轻量模式」，使用体积较小的图像。

本地 Chromium 限速对照以此前的网页构建为基准，使用 390×844 手机视口、400 ms RTT、1.4 Mbps 下载速度，各跑 3 次冷启动。点「启程」到开场选择的中位数从 **1.44 秒降到 1.08 秒**；新版首句配音在 5.5 秒观察窗口内由 0/3 次开始播放提升到 3/3 次。后台安装预缓存按压缩后的网页资源计，从约 3.33 MB 降到 0.28 MB。这不是 CDN 或手机真机测速，首页本身的可见时间变化不大。

网页缓存不等于完整离线包：尚未下载的章节、图片或声音仍需要网络。要在断网环境玩完整游戏，请使用下面的离线版；两种格式均收录 357 个音频。

## 开始游玩

双击根目录的 **开始游戏.cmd**，或者直接用 Chrome、Edge 打开 **异托邦.html**（先在本地执行 `npm run portable` 生成，请与同目录的 **离线资源/** 文件夹一起保留）。全部画面、字体、剧情和声音均可断网使用，无需安装依赖或启动 ComfyUI。需要复制一个文件带走时，执行 `npm run portable:single`，生成 `artifacts/portable/异托邦-单文件.html`。单文件把完整图片和音频嵌入页面，用到哪一份再读取那一份。

进度自动保存在当前浏览器中。另有六个手动存档位；在“阅读设置”里可导出、导入 JSON 存档。换浏览器或设备前，请先导出存档。同一份游戏通过不同网址或文件位置打开时，浏览器可能使用不同的存储空间。

## 阅读操作

点击画面、按空格或 Enter 继续。文字尚未显示完时，先显示全文。长段落可在正文区内滚动。按左方向键、点「回看」或在正文区外向上滚动可打开历史记录，再点亮起的句子回到最近一次选择之后重读。A 切换自动阅读，按住 Ctrl 跳过已读，数字 1–6 选择纸签。H 隐藏界面，F 全屏，S 存档，L 读档，Esc 打开菜单或逐层返回。删除或覆盖书签需要第二次确认。首次阅读时可以关闭操作提示，完整快捷键可在阅读设置中查看。支持字号与速度调整、静音及减弱动态。

“行迹”通常只允许回到已经到达的场景；人物志、绘卷与结局页随实际阅读解锁。若只想直接浏览，可按 Ctrl+Shift+U（macOS：⌘+Shift+U）解锁三卷的章节、人物、绘卷、结局与曲目。它会写入当前浏览器的解锁记录，但不会移动正在阅读的页码。

林越线合影出现后，可点「看合影」收起正文，再点「返回阅读」回到同一页。两段登山结局均可点「静看此景」欣赏结局画面。

标题左下角、暂停菜单与阅读设置中的“听水集”可重听已解锁的原声，并下载 MP3。试听可暂停、继续，关闭后恢复当前故事的配乐。配乐、环境声和音效可分别调节；切到其他标签页时声音暂停。

## 原声与演出

原篇有 11 首本机生成的器乐配乐，从《那张未谈完的便签》的日常，到《高台千灯》的祭礼、《未说完的一声笛》的风雪，最后回到《灯下有人等》。琴、箫、低音弦乐与克制的钢琴形成主要音色。

现代卷另有 8 首曲目。《异乡街角》和《何的回声》随旧街问字及宿舍异变登场，入楚地后转入《高台千灯》。河边七夜使用《七夜问河》，昆仑风暴使用《风囊开了》。《留一碗面》和《留白里的「何」》对应两次返场。《从这里上去》贯穿登山，接着由《半规落日》陪伴合照与尾声。走过相应场景后可在该卷「听水集」重听。[开篇生成记录](docs/art/modern-polish-generation.json) · [返场及尾声生成记录](docs/art/modern-polish-r2-generation.json) · [夜河和风暴生成记录](audio-prompts.json)

沈辞新版的登山尾声从山路切到半山观景台，按原文安排递水、滚瓶碰栏和女孩回头。登山配乐在碰栏前退下，留出山风和动作声。当女孩回头时，钢琴曲《回头一笑》接入结局。林越线保留《半规落日》，合影解码后响快门，接下来的短暂停顿结束后恢复配乐音量。两段保留原稿与存档页码。

行舟、雪夜与光河三首主题使用约 146 秒的长段版本，减少慢读时的短循环。开场、阿媪送行、雪夜和告别有逐页表情注释；少量关键句在自动阅读中额外停留 0.35–1.4 秒，手动翻页与已读快进保持即时。白昼教室、晨间卧室、早餐厨房、食堂、傍晚卧室和雪夜洞穴随原文的时段切换；梦醒后的背景和书签地点也相应更新。

配乐经过小节交叠循环和双遍响度处理，相同主题在翻页后继续播放。穿越、风暴骤停和返场等切口会先收住上一段，等新配乐加载时保留该段需要的环境声。游戏共有 12 层环境声与 31 种音效。递面与合照时，配乐短暂收低，给碗沿轻响和快门留出空间。重要告别处逐步撤去配乐，保留静默与远水。读档、章节跳转和已读快进不会重放剧情动作音效。

## 剧本规则

**沈辞新版**在 `1-13` 马车分路，两种顺序均可；第一次返场后回到清晨，只走另一条路。记忆保留，随身物件回到原样，两线均通后才开启国内登山尾声。下列 `1-12` 和三玉规则仅适用于 V6。

回到 1-12 时直接落在选择处。路线经历与“已追问旧队名简”跨轮保留，实物回到这一夜原样；“问名”仍需在本轮取得三玉。完成任一王裔结局与完整昆仑线后才能进入终章。B-12 起名牌显示沈辞，归还身体前立绘仍采用戌。

## 美术、声音与授权

主视觉、场景、人物表情差分与叙事 CG 由本机 ComfyUI / Qwen-Image 2.1 制作；人物采用透明背景 WebP。生成依据、来源元数据、交付和表情覆盖记录见 `docs/art/generation-plan.json`、`docs/art/source-manifest.json`、`docs/art/delivery.md`、`docs/art/expression-usage.md` 与 `art-prompts.json`。20 首器乐配乐由本机 ComfyUI / ACE-Step 1.5 Turbo 生成，提示词、种子与任务记录见 [音频生成记录](audio-prompts.json)。《街角的小岔子》由脚本合成。环境声与音效的制作脚本见 `scripts/produce_audio.py`。

第四批时段背景和长配乐的实际提示、种子、任务 ID、源文件校验和与加工验收记录在 `docs/art/art-direction-4-*.json`，交付说明见 `docs/reviews/art-direction-4.md`。历史短版配乐的生成记录仍保留在 `audio-prompts.json`；本批用相同主题音色、速度和调性重新作曲，没有输入旧曲的音频参考。

默认原画采用高质量有损 WebP（质量 92，透明通道 100，PSNR 不低于 40 dB），单张 1344×768 场景约 150 KB，浏览器在用到时下载与缓存。阅读设置里的轻量模式提供 AVIF/WebP 变体。山顶递笔记、冷粥木牌、沈辞登山新镜头和林越合影均有手机竖屏构图，竖屏原画缺失时可回退到同一镜头的横版原画。两种离线版都收录原画、轻量图和全部音频，含新中配、英配与原方言录音。仓库版用同目录的数据分片适配 GitHub 的单文件大小限制，完整单文件保存在构建产物中。[海外美术来源](docs/art/overseas-round-20261125.json) · [登山与合影素材记录](docs/art/summit-art-source.json)

`npm run art:compress` 用 Pillow 从已登记的原画生成轻量变体。`npm run art:originals` 将原画转为高质量有损 WebP（质量 92）并更新清单，脚本按 PSNR 40 dB 复核。`npm run fonts:prepare` 从相同母版生成首页、场景标题与正文的字形子集，还会生成英语、德语衬线体和离线日文字体。字体来源、OFL 授权及文件校验值见 `public/fonts/locales-manifest.json`。CI 使用已提交的编码产物。

网站使用 MP3；配乐和环境声使用立体声，逐句配音为单声道。编码参数、响度与来源见 `public/audio/manifest.json`。游玩和重听均不需要启动 ComfyUI。音频按场景加载，解码缓存设有容量上限，避免一次加载整张原声。

中文与拉丁文字体 Noto Serif SC 遵循 SIL Open Font License；日文 Noto Serif CJK 亦遵循 SIL Open Font License。完整授权见 `字体授权-OFL.txt`、`public/fonts/NotoSerifJP-OFL.txt`。原著剧本由用户提供，保存在 `public/原著剧本-V6.txt`。源稿 SHA-256 记录于 `src/data/story.json`。

## 开发与重新构建

已安装 Node.js 时：`npm install`，然后 `npm run dev`。生产构建：`npm run build`；仓库离线版打包：`npm run portable`；完整单文件打包：`npm run portable:single`。发布工作流会验证两种离线版，并在回归附件中保留完整单文件。

`npm test` 验证分支、四个王裔结局、两种路线顺序、条件记忆、物件重置、安全重读、借身立绘和书签地点。先执行 `npm run build`，再执行 `npm run test:browser` 可检查桌面、窄屏、存读档与设置；`npm run test:interactions` 检查弹窗、焦点、删除确认、回看、翻页、章节卡、快进、选择及 320px 至横屏布局。`npm run test:sprites` 检查解码后出场、旁白保留、换人、慢图与缺图、手机按钮对齐及梦船书签。浏览器测试自动启动、关闭预览服务，使用独立的临时进度。

`npm run test:audio` 同样自动启动预览，检查首次手势、场景音效去重、闹钟切断、三个音量通道、试听暂停继续、下载、慢请求取消、快进抑制与播放器窄屏布局。`npm run test:perf -- <标签>` 以 Chromium 测量无限速、4G、Fast3G 的首屏和立绘，结果与对比截图保存在 `artifacts/perf/`。使用 `VN_TEST_URL` 时连接已有服务器。

`test:sprites` 默认在本机 Chromium 检查 250ms 人物恢复、300ms 缓存换人门限。共享 CI 设置 `VN_TEST_TIMINGS=record` 记录实际帧时，并继续检查过渡时长和全部功能，避免共享机器负载影响验收。

`npm run assets:check` 审计动态和静态资源引用、原画、表情、配角和 CG；`npm run test:assets` 检查手机图、透明边缘、缺失 AVIF 的 WebP 回退及剧情下载失败。`npm run test:ui-polish` 检查人物志、书签、回看、绘卷沉浸浏览与六个结局的桌面/手机排版；可用 `VN_TEST_BROWSER=firefox` 或 `webkit` 重复检查。普通浏览器回归阻止 Service Worker，独立的 `npm run test:cache` 用真实 `/heterotopia/` 子路径与临时持久化浏览器，验证 HTTP 缓存过期后的重开、断网续读、音频 Range、版本更新和紧急注销。

运行 `npm run test:loading` 可复测冷启动、限速下的首句配音和图片未到时的续读。网页只预缓存首页必需文件；其它内容按需下载，完整断网游玩请使用离线包。

生成离线包后，运行 `npm run test:portable` 可在断网浏览器中检查本地数据文件的哈希、缺失资源提示、全部美术与字体、全部 357 个音频（含配音表登记的文件）能否解码、代表性配音能否断网重听、存档导入导出、立绘、窄屏选项及终章入口。指定 `VN_PORTABLE_FILE=artifacts/portable/异托邦-单文件.html` 可验证完整单文件。`npm run test:scene-direction` 验证时段边界、关键表情、原画回退和自动/手动停留，支持 Chromium 与 WebKit。测试使用独立浏览器环境与临时模拟进度，验证截图位于 `artifacts/`。

运行 `node --import tsx scripts/with-preview.mjs scripts/test-shenci-preview.mjs` 可验证 R2 开篇与两段登山尾声，覆盖递水切镜、合影横竖屏、减弱动态、续读与「静看此景」。

重新处理声音需要 Python、numpy 与 FFmpeg：将 11 首同名 FLAC 母带放入忽略的 `artifacts/audio-masters/`，执行 `python scripts/produce_audio.py`。母带留在本机；Git 只包含处理后的游戏音频、提示记录与可复现的声音设计脚本。

若重新处理历史短版全套声音，随后执行 `python scripts/process-long-score.py` 恢复三首长主题；所需的 `*-long.flac` 母带路径和 SHA-256 在第四批音乐任务记录中。单独重做本批背景使用 `python scripts/process-time-of-day.py`，会校验源图哈希和无损像素一致性。

修改原著后，运行 `python scripts/import_story.py` 重新导入。`scripts/collect_art.py` 只收集此项目已提交的本机生成任务；游玩不会调用生成服务。

沈辞新版用 `python scripts/import_shenci.py` 生成分卷数据与索引。原文在 `public/原著剧本-沈辞新版.txt`，切图、配乐和分节锚点在 `scripts/shenci_polish.py`。R1 书签不自动迁移至重排后的 R2；请在旧版本导出、保留 JSON，或打开上一轮离线包继续。

现代卷使用 `python scripts/import_modern.py` 从 `最新/异托邦_完整剧情_人称标注版.txt` 与 `最新/异托邦_海外版现代线_独立卷.txt` 导入，生成独立的 `modern-story.json` 和 `modern-index.json`，保留 V6 数据。`npm run test:modern` 验证新卷入口、开篇美术、资料页与分卷存档隔离；`npm test` 还会验证两种路线顺序及两次返场到尾声的完整流程。现代卷美术来源及生成参数见 `docs/art/modern-line-assets.json` 和 `docs/art/modern-line-generation.json`。

现代卷的已审校适配位于 `scripts/modern-adaptations.json`：逐场号、段落号保存完整原文锚点与修正理由，不改两份供稿。运行 `npm run import:modern` 可重复生成；原文漂移时会停止并要求重审，不模糊替换。第一轮连续性修复与验收边界见 `docs/reviews/modern-continuity-r1.md`。

## 网站发布

仓库：[wujikei/heterotopia](https://github.com/wujikei/heterotopia)。GitHub Actions 在 PR 和 `main` 上验证剧情、构建、Chromium 阅读交互与立绘；检查通过的 `main` 才发布至 GitHub Pages。也可在仓库的 Actions 页面手动运行发布工作流。

网站使用 GitHub 提供的 HTTPS，不依赖本机服务器。所有画面、字体和声音均随网站提供；部署配置位于 `.github/workflows/pages.yml`。发布状态可在仓库的 Actions 与 Environments 页面查看。

首次打开网页时，标题壁纸按所选故事卷预取，正文与正文字体延后加载。350 毫秒延迟、375 KiB/s 和 4 倍 CPU 降速的 Chromium 冷缓存测试中，现代卷 1366×768 的标题原画解码中位数从 8.14 秒降到 5.85 秒，原篇桌面和竖屏从约 5.55 秒降到约 4.18 秒。图片文件和像素尺寸相同。[测量方法与首屏各项时间](docs/reviews/continuity-startup-20261125.md)

网页在首屏之后安装版本化缓存。HTML 优先联网，程序、图片、字体和完整音频复用缓存。新版本下载完成后显示“刷新 / 稍后”，由玩家决定何时刷新。最近一代旧缓存保留给已打开的页面。缓存故障的恢复步骤见 [站点缓存记录](docs/reviews/perf-1.md)。单文件版不注册 Service Worker。本机遗留的 `public/audio.zip` 不进入发布包。

可通过 `VN_TEST_URL` 指定生产网址，`VN_TEST_BROWSER` 选择 `chromium`、`firefox` 或 `webkit`，再运行 `npm run test:browser` 或 `npm run test:audio`。浏览器未提供 Web Audio 时尝试原生媒体播放；完全不支持音频时仍可静默阅读。


本版的施工说明、场景与背景对照表、验证口径和版本记录见 [README-CHANGES.md](README-CHANGES.md)。
