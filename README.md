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

在「阅读设置」选择 **English**。双卷正文均有对应页码的英文译文，本轮进一步校对了分页错位、人物指代、拍照动作及剧中排演编号，并补全首尾与行迹文案。译文仍可继续做文学润色。英文是阅读文本，方言对白仍使用中文原声。沈辞起床与早餐的八句母亲对白可手动重听、跟随音效音量调节，也可关闭。各卷存档互不影响。

## 开始游玩

双击根目录的 **开始游戏.cmd**，或者直接用 Chrome、Edge 打开 **异托邦.html**。请将它与同目录的 **离线资源/** 文件夹一起保留。全部画面、字体、剧情和声音均可断网使用，无需安装依赖或启动[README-CHANGES.md](https://github.com/user-attachments/files/36089073/README-CHANGES.md)
 ComfyUI。需要复制一个文件带走时，执行 `npm run portable:single`，生成 `artifacts/portable/异托邦-单文件.html`。单文件把完整图片和音频嵌入页面，用到哪一份再读取那一份。

进度自动保存在当前浏览器中。另有六个手动存档位；在“阅读设置”里可导出、导入 JSON 存档。换浏览器或设备前，请先导出存档。同一份游戏通过不同网址或文件位置打开时，浏览器可能使用不同的存储空间。

## 阅读操作

点击画面、按空格或 Enter 继续。文字尚未显示完时，先显示全文。长段落可在正文区内滚动。按左方向键、点「回看」或在正文区外向上滚动可打开历史记录，再点亮起的句子回到最近一次选择之后重读。A 切换自动阅读，按住 Ctrl 跳过已读，数字 1–6 选择纸签。H 隐藏界面，F 全屏，S 存档，L 读档，Esc 打开菜单或逐层返回。删除或覆盖书签需要第二次确认。首次阅读时可以关闭操作提示，完整快捷键可在阅读设置中查看。支持字号与速度调整、静音及减弱动态。

“行迹”只允许回到已经到达的场景；人物志、绘卷与结局页随实际阅读解锁。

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

默认原画采用与母版像素一致的无损 WebP，浏览器在用到时下载与缓存。阅读设置里的轻量模式提供 AVIF/WebP 变体。山顶递笔记、冷粥木牌、沈辞登山新镜头和林越合影均有手机竖屏构图，竖屏原画缺失时可回退到同一镜头的横版原画。两种离线版都收录原画、轻量图和全部 72 个音频文件。仓库版用同目录的数据分片适配 GitHub 的单文件大小限制，完整单文件保存在构建产物中。[海外美术来源](docs/art/overseas-round-20261125.json) · [登山与合影素材记录](docs/art/summit-art-source.json)

`npm run art:compress` 用 Pillow 从已登记的原画生成轻量变体。`npm run art:originals` 将原画转为像素一致的无损 WebP 并更新清单。`npm run fonts:prepare` 从相同母版生成首页、场景标题与正文的字形子集，还会生成英语、德语衬线体和离线日文字体。字体来源、OFL 授权及文件校验值见 `public/fonts/locales-manifest.json`。CI 使用已提交的编码产物。

网站使用 44.1 kHz 立体声 MP3，配乐为 192 kbps，目标约 -18 LUFS；技术数据与来源见 `public/audio/manifest.json`。游玩和重听均不需要启动 ComfyUI。音频按场景加载，解码缓存设有容量上限，避免一次加载整张原声。

中文与拉丁文字体 Noto Serif SC 遵循 SIL Open Font License；日文 Noto Serif CJK 亦遵循 SIL Open Font License。完整授权见 `字体授权-OFL.txt`、`public/fonts/NotoSerifJP-OFL.txt`。原著剧本由用户提供，保存在 `public/原著剧本-V6.txt`。源稿 SHA-256 记录于 `src/data/story.json`。

## 开发与重新构建

已安装 Node.js 时：`npm install`，然后 `npm run dev`。生产构建：`npm run build`；仓库离线版打包：`npm run portable`；完整单文件打包：`npm run portable:single`。发布工作流会验证两种离线版，并在回归附件中保留完整单文件。

`npm test` 验证分支、四个王裔结局、两种路线顺序、条件记忆、物件重置、安全重读、借身立绘和书签地点。先执行 `npm run build`，再执行 `npm run test:browser` 可检查桌面、窄屏、存读档与设置；`npm run test:interactions` 检查弹窗、焦点、删除确认、回看、翻页、章节卡、快进、选择及 320px 至横屏布局。`npm run test:sprites` 检查解码后出场、旁白保留、换人、慢图与缺图、手机按钮对齐及梦船书签。浏览器测试自动启动、关闭预览服务，使用独立的临时进度。

`npm run test:audio` 同样自动启动预览，检查首次手势、场景音效去重、闹钟切断、三个音量通道、试听暂停继续、下载、慢请求取消、快进抑制与播放器窄屏布局。`npm run test:perf -- <标签>` 以 Chromium 测量无限速、4G、Fast3G 的首屏和立绘，结果与对比截图保存在 `artifacts/perf/`。使用 `VN_TEST_URL` 时连接已有服务器。

`test:sprites` 默认在本机 Chromium 检查 250ms 人物恢复、300ms 缓存换人门限。共享 CI 设置 `VN_TEST_TIMINGS=record` 记录实际帧时，并继续检查过渡时长和全部功能，避免共享机器负载影响验收。

`npm run assets:check` 审计动态和静态资源引用、原画、表情、配角和 CG；`npm run test:assets` 检查手机图、透明边缘、缺失 AVIF 的 WebP 回退及剧情下载失败。`npm run test:ui-polish` 检查人物志、书签、回看、绘卷沉浸浏览与六个结局的桌面/手机排版；可用 `VN_TEST_BROWSER=firefox` 或 `webkit` 重复检查。普通浏览器回归阻止 Service Worker，独立的 `npm run test:cache` 用真实 `/heterotopia/` 子路径与临时持久化浏览器，验证 HTTP 缓存过期后的重开、断网续读、音频 Range、版本更新和紧急注销。

生成离线包后，运行 `npm run test:portable` 可在断网浏览器中检查本地数据文件的哈希、缺失资源提示、全部美术与字体、音频清单里的全部文件能否解码、存档导入导出、立绘、窄屏选项及终章入口。指定 `VN_PORTABLE_FILE=artifacts/portable/异托邦-单文件.html` 可验证完整单文件。`npm run test:scene-direction` 验证时段边界、关键表情、原画回退和自动/手动停留，支持 Chromium 与 WebKit。测试使用独立浏览器环境与临时模拟进度，验证截图位于 `artifacts/`。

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

开发改动在独立分支上完成，改动前后各保留一组 tag 与 `backup/` 分支。通过测试后提交 PR；用户明确确认合并后才进入 `main` 并触发上线。
[Uploading README-CHANGES.md…]()
# 异托邦 · 新版配音 — 施工说明与变更清单

对照基线：**最初版（未加新版配音、未接新立绘的那一版引擎）**。
本仓库没有 git 历史，所以这份清单按「模块 + 实际行为」写，不按提交对比；每条都能在代码或素材里指到落脚点。

- 工程根：`heterotopia-main/`
- 桌面交付：`C:\Users\24085\Desktop\异托邦·新版配音\异托邦.html`（离线单文件，双击即玩）
- 技术栈：React 19 + Vite 6 + TypeScript，无视频文件，游戏本体就是这个页面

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
- 单文件包体积 65.8 MB → 70 MB，轻量图 525 → 574
- 新增 `README-CHANGES.md`（本文件）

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
