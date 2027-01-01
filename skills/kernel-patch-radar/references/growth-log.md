# Growth Log — kernel-patch-radar 撞到的坑

**规则**：append-only，最新在下。够 3 条考虑升级到 `SKILL.md` 的 Gotchas。

格式：
```
## YYYY-MM-DD — <一句话症状>
**上下文**：
**表现**：
**根因**：
**修复**：
**元教训**（可选）：
```

---

## 2026-08-05 — 脚本 `| head -N` 在 `set -euo pipefail` 下触发 SIGPIPE，整个脚本静默失败
**上下文**：写 fetch-dri-devel.sh，末尾用 `| head -$N` 截断输出，脚本顶部有 `set -euo pipefail`。
**表现**：脚本退出码 141、零输出；手动跑同一条管道（不带 pipefail）却正常。排查时发现连 `latest` 检测那步的 `| head -1` 都会让 `set -e` 掐死脚本。
**根因**：`head` 消费完 N 行就提前退出 → 上游 producer 写管道拿到 SIGPIPE → `pipefail` 让管道退出码变 141 → `set -e` 判定失败直接退出。`| head` 在 `set -euo pipefail` 下是反模式。
**修复**：（1）截断改用 `sed -n "1,${N}p"`（读完整个流，不早退，无 SIGPIPE）；（2）取「第一行」改用变量捕获整份输出 + `${var%%$'\n'*}` 切片，不经过管道截断。
**元教训**：**凡 `set -euo pipefail` 脚本，`head`/`grep -m1` 作为管道消费端都可能把管道退出码带成 141——"明明有输出却报失败"优先查这里。**

---

## 2026-08-05 — 用户反馈首份简报「太笼统、看不懂」：缺来龙去脉 + 结构不清
**上下文**：kernel-patch-radar 首个样张（v0.1）发出后，用户（内核新人）反馈。
**表现**：简报罗列补丁标题 + 层/为什么两行，但没讲清每条补丁的来龙去脉（背景/前情/术语），新人看不懂；格式是 bullet 列表，不像每日报刊那样层级清晰。
**根因**：v0.1 模板只定义了「列什么」，没定义「讲到什么深度」和「怎么组织层级」；假设读者已懂子系统上下文，实际读者是内核新人。
**修复**：输出模板重做——报纸式（📌导读 → 🏆头条 → 📰栏目 → ⚙️机制雷达 → 📖概念速查）；亮点补丁固定「背景/干了什么/为什么重要」三段式（后演化为六步弧线）；术语首次出现给一句话解释；完整模板 + 填充示例移入 `references/output-template.md`。
**元教训**：**面向新人读者的简报，「背景」不是可选项而是必需品——任何补丁都要回答「这是哪一层、之前发生过什么、为什么现在动它」。**

---

## 2026-08-05 — 对抗式 review（r1）抓到：SIGPIPE 坑只修了一半 + 三处「文档声称 > 实际落地」
**上下文**：用 adversarial-review skill 派独立 subagent 冷启动评审 v0.8.0。
**表现**：（1）`grep -im1` 提取 Message-Id 与 `| head` 同属早退消费端，>64KB 大邮件下 git show 可能 SIGPIPE→141 全灭——**同类坑第三次踩**；（2）`daily` 单源失败整体中断，健康源数据被丢弃；（3）description/Gotcha 引用不存在的 `scripts/fetch-*.sh` 与未启用的 freedesktop 通道；（4）weekly workflow 未注册、飞书归档有目录无动作。
**根因**：脚本修复只针对当时抓到的具体用法（`| head`），没提炼成「早退消费端一律禁用」的通用规则；文档随实现演进滞后；「待接入」能力写进了参考区被当成已实现。
**修复**：radar.sh 全量改用 sed-读完流 + 变量切片 + `%x1f` 字段分隔；`_do_daily` 逐源 `if !` 隔离；SKILL.md description/Gotcha 统一为 `radar.sh`、删除 freedesktop 声称、workflow 注明 `scriptPath`、飞书归档标注「待接入」；SIGPIPE 规则升级为 SKILL.md Gotcha。
**元教训**：**「坑修了具体那一处」≠「反模式被消灭」——修完要提炼成一条可复用的通用规则（本条已升级 SKILL.md Gotcha）。文档声称必须≤实际落地，半成品一律标「待接入」。**

## 2026-08-08 — `python3 - <<'PY'` heredoc 静默覆盖管道 stdin，脚本把 474KB JSON 读成了空
**上下文**：写 `mainline-lookup.sh`（mainline 合入状态反查），想用 `printf '%s' "$json" | python3 - <<'PY' ... PY` 管道喂 JSON 给 python 脚本。
**表现**：curl 正常返回 200（474KB JSON，head 可见有效内容），但 python `json.load(sys.stdin)` 报 `JSONDecodeError: Expecting value: line 1 column 1`——stdin 是空的。两个解析步骤（校验 + 提取）全失败，索引 0 条。
**根因**：**heredoc 重定向 (`<<'PY'`) 会替换命令的 stdin，把管道的输入顶掉**——`producer | cmd <<EOF` 里 cmd 读的是 heredoc 内容（空），不是管道数据。命令同时有管道输入和 heredoc 时，heredoc 赢、管道静默丢失，没有任何报错。
**修复**：改回 `python3 -c '...'`（管道读 stdin），并把 f-string 里的 `\"` 转义（f-string 表达式不允许反斜杠，SyntaxError）换成字符串拼接——`-c` 单引号包 python 代码 + 拼接式 print，既无 heredoc 覆盖、也无 f-string 转义坑。
**元教训**：**`cmd <<EOF` 与 `| cmd` 互斥——有管道输入就绝不写 heredoc；python 内嵌用 `-c` + 拼接，别用 f-string 里的 `\"`。**（同类「管道输入被忽略」先查这个。）

---

## 2026-08-08 — 产出物从"扁平简报"升级为"blocks 文章"，与博客渲染体系并轨
**上下文**：正文模板系统上线（博客 Astro 组件 + 公众号 render-wechat.mjs 双端同源），wechat-article v0.7.0 已改产 blocks。
**表现**：本 skill 的 output-template 仍是 emoji+加粗的扁平 markdown 简报，AI 不知 headline/highlight/toc/closing 类型；SKILL.md 仍让 AI 读已废弃的 html-fragments.md/template.html；每日流程没有产出博客文章文件的环节 → 日报成文即"low 感"源头。
**根因**：skill 的内容结构（六步弧线/压缩弧线/速查）本就与 blocks 一一对应，但没做显式映射；排版职责从"wechat-article 手写 HTML"迁移到"脚本渲染"，引用未同步。
**修复**：output-template.md 重写为「内容结构 → block type」映射指南（含 blocks 骨架示例）；SKILL.md 工作流第 4-6 步改为：产出 blocks 文章文件 → render-wechat 出公众号 HTML → 其余平台；wechat-template.md 职责边界与样稿引用同步；description 更新。
**元教训**：**内容结构设计得再对，只要产出物还是松散格式，渲染层再精修也白搭——成文格式必须在产出 skill 里显式固化。**

---

## 2026-08-09 — lore git fetch 全 0：depth=1200 大传输超时，不是"网络连不上"
**上下文**：`radar.sh stats`（13 列表 T24 计数）连续 3 次全 0、首页活跃度拿不到真数据。用户质疑"真是网络问题还是时间太短"。
**表现**：ls-remote 探测能通、TLS/HTTP 正常，但 `git fetch --depth=1200` 全部 `timeout 120` 超时；`--depth=30` 单源实测 4-20s 成功、`--depth=400` 66s 成功、`--depth=1200` >120s 失败。
**根因**：**深度 1200 的传输量在慢带宽下超出 120s 超时预算**——连通性（TCP/TLS/git 协议）与传输吞吐是两回事；13 源并行还抢带宽放大每个源的耗时。被外层 timeout 掐死 → 每源计 0 → 全 0 JSON。
**修复**：probe-net.sh 分层探针（L1 TCP → L2 TLS → L3 ls-remote → L4 小深度 fetch 计时）先定性；stats 按用户指示**去掉 fetch 超时、跑完为止**（靠全局 `http.lowSpeedLimit/lowSpeedTime` 低速快速失败兜底，不会无限挂）；并行保留（总时间≈最慢单源）。
**元教训**：**"探测通"≠"传输能完成"——大深度 fetch 的超时是数据全 0 的头号嫌疑，先量化单源各深度耗时再定方案，别反复重试同样的深度。**

---

## 2026-08-09 — Astro build 后 import.meta.url 指向编译产物，相对路径读数据文件静默回退
**上下文**：首页 `index.astro` frontmatter 用 `new URL('../data/radar-stats.json', import.meta.url)` + fs.existsSync 读板块活跃度数据。
**表现**：radar-stats.json 明明存在且 node 直接测路径解析正确，但 `npm run build` 后产物里仍是模拟数据（「模拟预览」标注不消失）——frontmatter 里 radarStats 读成了 null。
**根因**：**Astro build（Vite 打包）后 `import.meta.url` 指向编译产物而非源码 `src/pages/index.astro`**，`../data/` 相对路径错位 → existsSync false → 走 MOCK fallback。模拟阶段没暴露（当时本来无数据文件）。
**修复**：改用 `path.join(process.cwd(), 'src/data/radar-stats.json')`（build 时 cwd = 项目根）拼绝对路径。
**元教训**：**Astro/打包器里别用 import.meta.url 拼项目内相对路径读运行时文件——用 process.cwd() 绝对路径。症状是"文件明明在却读到 fallback"优先查这个。**

---

## 2026-08-09 — 三镜像补丁反查：stable 祖先≠回移植；name-rev 比 tag --contains 快两个量级
**上下文**：本地三镜像（mainline/next/stable）就位后写 `mirror-lookup.sh` 反查补丁三状态（mainline 命运 / next 队列 / stable 回移植）。
**表现**：（1）`git tag --contains` 对历史 commit 要 28s、`branch -r --contains` 也要 30s，且把 mainline 原始提交误判为"已回移植"；（2）并行 stats 任务外层超时被杀后，git fetch 子进程成孤儿无限重试占 197% CPU。
**根因**：**stable 分支天然包含 mainline 全部祖先历史——"commit 存在于 stable 仓库"≈恒真，祖先关系≠回移植**；tag --contains 全量遍历 tag 图慢；被杀的 bash 不清理子进程。
**修复**：回移植判定改为「回移植提交 message 的 `[ Upstream commit <sha> ]` 标记 / mid 索引命中 + `git name-rev` 落到 `tags/vX.Y.Z`」；版本定位用 name-rev（0.05-0.24s）；清残留用 `kill -9` 具体 PID。
**元教训**：**"包含"（祖先）不能当"回移植"——内核 git 里 stable 分支包含 mainline 全史，必须看版本标签或 Upstream commit 标记。性能对比永远是先量化的：name-rev ≫ tag --contains。**

---

## 2026-08-16 — radar.sh daily 尾部报 `SEEN: bad array subscript`，lkml/linux-rt-devel 节缺失
**上下文**：`bash scripts/radar.sh daily` 正常输出前 11 节（linux-media…linux-arch），但处理到 lkml 前中断：`scripts/radar.sh: line 137: SEEN: bad array subscript`，exit=1；lkml（T24:400，全内核广播源）与 linux-rt-devel 两节没产出，sched/driver-core 信号差点漏掉。
**根因**：daily 函数第 137 行 `SEEN[$mid]=1` 用关联数组去重——`while read <<< "$out"` 的 here-string 总在末尾追加一个空行，空行产生的空 mid 使 `SEEN[""]` 在 `set -u` 下抛 bad array subscript 并整体中断（中断点在 lkml 之前，sched/driver-core 信号差点漏掉）。
**修复**：**2026-08-17 已从根上修脚本**——while 循环开头加 `[ -z "$line" ] && continue` 跳过空行（radar.sh 内联注释已标注）。此前 08-16 的临时绕法（fetch 单独补抓缺失列表）仍可作兜底。
**元教训**：**`while read <<<` 的 here-string 必带尾随空行 → 空 mid → 关联数组下标 set -u 即爆。任何「解析行字段后查关联数组」的 bash 循环，第一行先跳空行。daily 中断时先看 stderr 尾部是否 bad array subscript，若是可 fetch 单独补抓，别重跑 daily 白等。**

---

## 2026-09-14 — 成文时凭印象拼 lore 链接 → 31 条里混进 13 条编造的 message-id
**上下文**：日报成文写 `link:` 与 `<a href>` 时，一部分条目我只扫了雷达的「时间|标题」就让正文先行，链接按补丁名/日期「照着格式编」了一个（如 `<20260913223023.3b0b2b4b@fedora>`），另一部分正确取自雷达第 3 字段。
**表现**：文件写完、YAML 可解析、build 通过——**排版类校验全线绿灯，但 13 条链接指向不存在的邮件**。其中 amdxdna 那条编造的 mid 在后续手工替换时因「href 里用的是 `&lt;` 实体、`link:` 里用的是字面 `<`」而漏改，第二轮校验才揪出来。
**根因**：**lore 链接的 message-id 无法从标题反推**（时间戳、随机后缀、作者邮箱域名都是噪音）。扫数据阶段我用了 `awk -F'|' '{print NR": "$1" "$2}'` 的裁剪视图，第 3 字段（链接）根本没进上下文——写文时手上没有真值，就顺手编了一个。**裁剪视图提高了扫读效率，却把成文必需的字段裁掉了**。
**修复/护栏**：成文后强制跑一次反编造校验——把文中所有 `https://lore.kernel.org/...` 抽出来，逐条在当日雷达原始输出里做子串匹配，不命中即报错：
```bash
python3 - <<'PY'
import io,re
post=io.open('<文章>.md',encoding='utf-8').read()
radar=io.open('/tmp/radar-daily-<日期>.txt',encoding='utf-8').read()
bad=[u for u in set(re.findall(r'https://lore\.kernel\.org/[^\s")\\]*',post)) if u.rstrip('/') not in radar]
print("❌ 疑似编造:",bad if bad else "无 ✅")
PY
```
**元教训**：**扫数据可以裁剪字段，成文前必须把链接字段捞回上下文；「YAML 通得过 + build 通过」完全不能证明链接是真的——排版校验从来不检查事实。凡是「ID/哈希/URL 这类无法从标题反推的字段」，只允许从数据里复制，禁止照着格式生成。**

---

## 2026-09-15 — 同一坑二次踩：14 条编造链接写进初稿（同属「更多动态」区），靠 09-14 的校验脚本拦住
**上下文**：本次成文时，头条与 ★ 亮点的 `link:` 都老老实实取自雷达第 3 字段；但最后写两组 `more`（13 条常规动态）时又凭印象编了 14 条 message-id（如 `<20260914195858.160299-1-benjamin@...>`、`<20260914021006.2245698-1-mattc@...>`），其中几条的 `@` 后域名直接写了 `...`。
**表现**：初稿写完即跑 09-14 沉淀的反编造校验，**14 条全部 MISS**，成文后当场替换为真实 cover-letter 链接（26 条链接最终 0 未命中），未出仓库。
**根因**：**「更多动态」是全文最后写的一块，而此时上下文里只剩裁剪后的扫读视图——精确复现了 09-14 的成因**。另外雷达本次对个别条目（`RE: [PATCH v17 20/22] media: i2c: maxim-serdes…`）输出的第 3 字段是 `<none-7b9f0272…>`（无有效 message-id），这类条目**根本无法引用链接**，只能剔除或改选有 cover letter 的条目。
**修复/护栏**：（1）**扫读阶段就把第 3 字段带上上下文**——用 `awk -F'|' '{print $1" | "$2" | "$3}'` 而非只打 `$1 $2`，写 `more` 时直接复制真值，从「先编后验」变成「全程不编」；（2）**链接选中一律取系列的 cover（`00/N` 或 `0/N`）**，不要取系列中间帖（`-2-`、`-4-`）——读者点进去要能看到设计意图；（3）雷达第 3 字段为 `<none-…>` 的条目视为「无链接」，不得成文；（4）反编造校验**必须覆盖 `more` 区**（本次正是它拦住的），成文后、commit 前各跑一次。
**元教训**：**同一个坑的成因往往不是「记性差」，而是「那一块内容的输入视图缺字段」。修校验脚本只能拦住错误外泄，真正省事的是把字段在扫读时就带全——校验是安全网，不是工作流。**

---

## 2026-09-26 — 同一坑第三次复发（13 条假链接）；护栏终于从「会话里的一次性代码」落成脚本
**上下文**：日报初稿的 `more` 区又出现 13 条凭命名惯例拼出来的 lore 链接，另把一条 `VMA flags v2` 的列表名写错（实际在 dri-devel，写成了 linux-mm）。
**表现**：commit 前临时写的比对脚本全部拦下（37 条链接最终 0 未命中），替换后才提交，**未出仓库**；网站发布不受影响。
**根因（关键）**：09-14 那次踩坑后写的校验脚本**只存在于会话里，没有落盘**。于是 09-15、09-24、09-26 每一次复发，都要重新临场写一遍校验——护栏存在过三次，落盘的次数是零。次要成因同样是 09-15 点过的那条：扫读时 `awk` 只打 `$1 | $2`，第 3 字段（链接）被裁掉，写稿时手里没有真值。
**修复/护栏**：新增 `scripts/check-links.mjs <文章.md> <radar 输出文件>` —— 逐字比对文章内全部 lore URL 与当天 radar 输出，未命中退出码 1 并逐条列出；写进 SKILL.md 的 Gotchas 与参考节，作为**成文后、commit 前**的固定步骤（渲染公众号 HTML 之前也要过）。扫读命令改成 `awk -F'|' '{print $1" | "$2" | "$3"}'`。
**元教训**：**「我这次记得检查」不是护栏，落盘的可执行文件才是。** 同一个坑复发三次，前两次的修复都写在提示词/记忆里——按「改进要落在 Hook/脚本/规则文件上」这条硬规矩，前两次等于没修。判断标准很简单：下次换一个会话、换一个 agent 来跑，这条护栏还在不在？

---

## 2026-09-27 — 分片探测把「瞬时失败」当成「分片不存在」→ 静默选到旧分片，整节数据凭空消失
**上下文**：跑 `bash scripts/radar.sh daily`。前 8 节正常，`linux-security-module` 的 `git fetch` 卡死 20 分钟（连接 ESTAB、`rchar` 三分钟零增长、`bytes_received` 不再变化）；杀掉该 fetch 触发脚本内置重试后恢复。全部 13 节跑完后逐节核对「最新邮件时间」，发现 **netdev 整节为 0 条**并报 `NOTE: netdev 近 24 小时无新邮件（静默期）`——而 netdev 日均 500+ 封，这个「静默期」是假的。
**表现**：单独重抓 netdev 得到 235 条（最新 09-26T23:33Z）。进一步按「最新邮件时间」指纹筛查，**13 个列表里 6 个受影响**：netdev 0→235、linux-block 10→27（最新从 17:39 提前到 23:53）、linux-arch 12→23、rust-for-linux 19→31、linux-fsdevel 71→91、dri-devel 96→110、linux-mm 127→131。**日报会静默丢掉整个最大板块**，而所有 NOTE/ERROR 都显示正常——没有一行报错。
**根因（两层）**：
1. **分片探测的判定过宽**：`for i in $(seq 0 60)` 用 `timeout 15 git ls-remote` 探测分片，**只要 ls-remote 失败就计一次 miss**（`miss >= 2` 即停）。lore 抖动时某次 ls-remote 超时 → 被当成「该分片不存在」→ **提前 break，MAX 停在更老的分片**。随后 `git log --since="24 hours ago"` 在旧分片上过滤出 0 条或很少几条，于是报「静默期」——**失败被伪装成正常**。
2. **radar.sh 注释里声称的保护并不存在**：第 48–50 行写「安全性靠全局 http.lowSpeedLimit/lowSpeedTime（低速 10s 快速失败）」兜底，但 `git config --global --get http.lowSpeedLimit` 实测**为空**（未配置），所以「不设 timeout」的 fetch 会真正无限挂起——LSM 卡 20 分钟即此。
**修复/护栏**：
1. **探测改为「失败重试后才计 miss」**（radar.sh）——单次 ls-remote 失败不再等价于分片不存在；
2. **fetch 显式加 `-c http.lowSpeedLimit=1000 -c http.lowSpeedTime=60`**，让注释声称的保护真正生效，卡死连接会自动失败并进入已有的 3 次重试；
3. **日报流程增加一步「健康度自检」**：跑完 daily 后按节打印各列表「最新邮件时间」，**最新时间明显滞后于窗口末端的节必须单独重抓**（用 `radar.sh fetch <list> T24` 复抓，再按 Message-Id 与原始输出取并集）。
**元教训**：**「没有报错」不等于「数据完整」。** 一个把异常吞掉、转成「静默期」这种正常语义的分支，比直接崩溃危险得多——崩溃会被看见，静默丢数据不会。凡是有「无数据」这条正常路径的抓取，都必须配一个独立的合理性检查（这里是「最新邮件时间 vs 窗口末端」），因为正常路径正是异常最好的藏身处。

---

## 2026-09-28 — 上面 09-27 那条的修复**终于真的落进 radar.sh**
**上下文**：09-28 的日报跑了 `radar.sh daily`，linux-fsdevel 整节为 0 条并报「静默期」，而独立复抓得到 26 条。查 git 发现 09-27 那条记录写明了修复方案，但 `git diff` 里**只有 SKILL.md 与 growth-log.md 被改，`radar.sh` 一行没动**——等于把一个已知 bug 又养了一天。
**修复（这次落到脚本）**：
1. 分片探测改为**重试 3 次确认后才计 miss**（`daily` 与 `shard` 两处都改）；单次 `ls-remote` 失败不再等价于「分片不存在」。
2. `git fetch` **显式传 `-c http.lowSpeedLimit=1000 -c http.lowSpeedTime=60`**——之前只在注释里声称「靠全局配置兜底」，而 `git config --global --get http.lowSpeedLimit` 实测为空。
**验证**：重抓后与各列表独立复抓逐一对账，全部自洽（fsdevel 26-7去重=19、block 12-7=5、arch 2-1=1、rt 1-1=0、rust 48-33=15）。
**元教训（与 09-26 那条同源）**：**「在 growth-log 里写下修复方案」不等于修复。** 判据只有一个——`git diff` 里有没有那个脚本文件。写记录时若把「修复/护栏」写成已完成时态，请同时确认脚本已改；否则应写成「待实施」。

---

## 2026-09-29 — `daily` 逐节条目数 ≠ `radar-stats.json` 计数（差值是跨列表去重，不是丢数据）
**上下文**：跑完 `radar.sh daily` 后想核对数据完整性，把逐节条目数和 `radar-stats.json`（cron 06:23 刷新）对照，发现**低频节差了 2–3 倍**：fs 53 vs 149、Rust 24 vs 88、LSM 13 vs 54、arch 7 vs 37。stderr 里没有任何 ERROR，于是怀疑抓取失败，逐节查时间范围、又单独重抓 `fetch linux-fsdevel T24`（得 148 条），折腾了几轮。
**真正的成因**：`_do_daily` 里的 `SEEN` 去重是**全局的**（覆盖全部 13 个列表），不是只对 lkml 生效。跨投到多个**板块列表**的补丁（如 writeback / truncate 同时投 linux-mm 与 linux-fsdevel）只保留**最先输出**的那个列表的副本。逐节算下来正好自洽：fs 148−97=51、Rust 87−64=23、LSM 54−42=12、arch 37−31=6、PCI 173−36=137、DRM 404−63=341。**数据一条没丢，只是每条只出现在一个 section 下。**
**为什么会被误导**：`radar.sh` 第 116–118 行的注释写的是「板块专属列表先输出先占位、lkml（广播源）放最后——重复副本只保留板块专属版本，**lkml 只补无专属列表的板块**」，读起来像「只有 lkml 会被去重」。实际实现是全局 `SEEN`，板块之间也会互相去重——**注释与代码不符**。（09-28 那条记录里其实已经按去重对过账，但当时没把这一点写进脚本注释，所以今天又踩了一次。）
**修复/护栏**：
1. **对照口径要一致**：要跟 `radar-stats.json` 比数字，就跑 `radar.sh stats`（每列表独立 T24 计数、不去重）；`daily` 的逐节条数是**去重后**的，两者本来就不该相等。
2. **跨列表去重会影响成文归属**：一条补丁可能出现在「不是它主域」的 section 下（今天 `PCI/P2PDMA v8` 落在 `## linux-media` 里）。**写 section 时要按补丁真实归属分域，不能照着它落在哪个 `## ` 标题下**。
3. 建议把 `_do_daily` 的注释改成「全局去重（含板块之间）」，消除误导。
**元教训**：**「数字对不上」先怀疑口径，再怀疑数据。** 两个都叫「24h 计数」的口径（去重 / 不去重）差出一倍是正常的；把口径差异当成抓取失败，会去修一个根本没坏的东西。而**注释与实现不符**比没有注释更贵——它会主动把人带向错误的假设。

---

## 2026-10-09 — 时间戳换算靠手算：同一篇里两条同时踩中「抄 UTC 小时数」与「差一分钟」
**上下文**：2026-10-09 日报成文，radar 第 1 字段是 UTC（`2026-10-08T18:28:34Z`），正文要写北京时间（UTC+8）。
**表现**：23 处时间戳里有 2 处错。zswap 那条直接把 UTC 的小时数抄了下来（写成「10-08 18:28 北京」，实为 **10-09 02:28**，跨了一天）；drm/panel 那条 13:14:53Z 写成了 21:15（应 21:14），差一分钟。**YAML 通得过、validate-blocks 通过、build 通过、32 位图渲染正常**——和 09-14 那批假链接一样，排版类校验全线绿灯，但事实上是错的。错稿已经 cc-connect 发给董事长审阅，是发出去之后自己回头核对才发现，补发了一份订正版。
**根因（与假链接同源）**：`check-links.mjs` 只校验 URL，**时间戳没有任何机械护栏**——而「UTC → 北京」本质是一次算术，算术恰恰是最不该靠眼睛的地方。此外扫读阶段我用的 view 里带的是 UTC 原值，写稿时脑子里做转换，一次转换、两处出错，说明错误率并不低。
**修复/护栏**：新增 `scripts/check-times.mjs`（与 check-links.mjs 完全同构）——把当天 radar 全部 UTC 时间戳换算成 UTC+8 建集合，逐条比对文章里所有 `〔MM-DD HH:MM 北京〕` 与 `more` 条目的 `time:`，未命中退出码 1 并列出。已双向自测：正确稿 23/23 命中 exit 0；把 zswap 那条改回错误值后精确报出那一条 exit 1。写进 SKILL.md 的 Gotcha 与参考节，与 check-links 并列为「成文后必跑」。
**元教训**：**凡是「ID / 哈希 / URL / 时间戳」这类可以从数据机械推导、但眼睛容易出错的事实字段，都该有一道脚本护栏，而不是靠「这次我记得换算」。** 判断标准仍然是 09-26 那条：换一个会话、换一个 agent 来跑，这条护栏还在不在？——现在在了。

---

## 2026-10-12 — 日报 frontmatter 的 `tags` 写了词表外的 `rt`，build 直接失败
**上下文**：2026-10-12 日报成文，正文里开了 rt 相关的条目（`[PATCH v6] softirq: Preserve interrupt context during IRQ exit`、netfilter 例行拉取等），顺手把话题域写进了 `tags`。
**表现**：`npm run build` 抛 `InvalidContentEntryDataError`：
`tags: 标签「rt」不在 daily 栏目受控词表内。可用：media、DRM、mm、PCI、net、fs、virtio、Rust、LSM、block、arch、sched、driver-core`。
**根因**：`src/column.ts` 的 daily 词表是**13 个内核社区板块名**，里面**没有 `rt`**——实时调度在词表里归入 `sched`（面板 key 叫 `rt` 容易让人误以为标签也叫 `rt`；`radar-stats.json` 的 lists key 里确实有 `rt`，两者不是一个命名空间）。**「section 可以叫 rt」不等于「tag 可以写 rt」**：`divider.label` 是自由文本，`tags` 受 schema 强校验。
**修复/护栏**：
1. **写 tags 前先查 `src/column.ts` 的 `COLUMNS[].tags`，不要照搬 `radar-stats.json` 的 lists key**（后者含 `rt`、且不含 `lkml`/`sched`/`driver-core`）。
2. 映射口径：面板 `rt` → 标签 `sched`；面板无 `sched`/`driver-core` → 靠 lkml 跨帖捕获，标签照写 `sched` / `driver-core`。
3. tags 只是**话题索引**，不必覆盖每个开过的 section——漏标比错标好（错标直接 build 失败）。
**元教训**：**同一份数据在不同层有不同命名空间时，别让「读起来一样」替你做映射。** 面板 key 面向图表、tags 面向 schema 校验，两者的合法值集合不同；这类「名字像但不通用」的字段，属于和 URL/时间戳同类的**机械可推导字段**——查表就能定，不该靠记忆。

---

## 2026-10-21 — 封面标题过长，generate-cover.sh 不报错但左右截断
**上下文**：2026-10-21 日报生成封面，`--topic "Linus 拆掉 __get_user，dma_fence 想用锁换掉 RCU"`（约 30 字）。
**表现**：脚本 exit 0、正常写出 PNG，但标题字号是固定值，渲染后左右两端被裁掉（「Linus」与句尾不可见）。截图回读才发现；只看命令输出会以为成功。
**根因**：`generate-cover.sh` 不对 topic 做宽度适配或截断告警，长标题直接溢出画布。
**修复/护栏**：封面 topic 控制在 **≤14 个汉字宽度**（含英文符号按宽度估算），只放钩子、不加第二句；生成后**必须 Read 图片回看**，不能只看「cover written」。
**元教训**：**「脚本成功写出文件」不等于「产物可用」**——凡是生成类产物（封面、图表、视频），都要看一眼最终像素/画面，退出码只说明没崩。

## 2027-01-01 · mirror-lookup 全阴性的假信号：patch.msgid.link 不被索引收录

**上下文**：2026-12 月报命运追踪，53 组头条 mid 经 `mirror-lookup.sh query` 全部返回「未合入」。
**表现**：结果反常（合并窗口已过 10 天，Rust pull 等应已合入）；主题核对发现 dcache 系列等 6 组实际已在 mainline。
**根因**：合入提交的 `Link:` trailer 使用 `patch.msgid.link` 域名（Brauner 等人的 b4 工作流），而 mirror-lookup 的 mid 索引只匹配 `lore.kernel.org` 域名——**阴性结果不等于未合入**。
**修复/护栏**：命运追踪必须两道——mid 查询 + 提交主题核对（b4 系列可从 mid slug 推出 patch-1 变体再查）。镜像脚本侧可在索引时把 `patch.msgid.link/<mid>` 与 `lore.kernel.org/r/<mid>` 归一到同一 mid 键。
**元教训**：**全量同向结果（53/53 未合入）本身就是可疑信号**——反查前先拿一条已知合入的做阳性对照。
