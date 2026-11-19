---
title: "Linux 内核编码风格与补丁提交指南"
date: "2026-11-19"
desc: "把 coding-style 与 submitting-patches 两份官方文档归纳为一句话：代码要容易读，补丁要容易审，提交历史要经得起几年后回看。按实际工作流程整理，不是逐段翻译。"
column: "journal"
tags:
  - "教程"
blocks:
  - type: "hook"
    text: >-
      这两份文档可以归纳成一句话：**代码要容易读，补丁要容易审，提交历史要经得起几年后回看。**
      本文按实际工作流程整理，不是逐段翻译——读完你就清楚：代码怎么写、补丁怎么拆、
      提交信息怎么写、邮件怎么发、评审怎么跟。

  - type: "divider"
    label: "一、代码风格：coding-style.rst"
    kind: "primary"

  - type: "paragraph"
    text: >-
      排版规则的全貌可以用一句话概括：<strong>Tab 缩进、80 列、不留行尾空白</strong>。
      剩下的都是例外条款。

  - type: "toc"
    items:
      - label: "缩进与宽度"
        text: "Tab 缩进、Tab 宽度按 8 字符；不要用空格缩进（Kconfig 的 help 文本等特殊情况除外）。一行优先控制在 80 列以内——超过不是绝对错误，如果换行反而降低可读性，可以保留长行。"
      - label: "用户可见字符串"
        text: "不要拆开 printk 等用户可见字符串——拆了就无法直接 grep 完整消息。"
      - label: "switch / case"
        text: "case 与 switch 对齐，不给 case 额外缩进。"
      - label: "单行规则"
        text: "一行只放一个语句或赋值，不要用逗号表达式规避大括号。"
      - label: "行尾"
        text: "不留行尾空白。"

  - type: "paragraph"
    text: "大括号的基本形式是：语句块的左大括号放同一行，函数的左大括号单独占一行："

  - type: "code"
    lang: "c"
    text: |-
      if (condition) {
      	do_this();
      } else {
      	do_that();
      }

      int function(int x)
      {
      	return x;
      }

  - type: "toc"
    items:
      - label: "语句块"
        text: "if、for、while 等语句块的左大括号放在同一行。"
      - label: "函数"
        text: "函数的左大括号单独放在下一行。"
      - label: "单条语句"
        text: "通常不加多余大括号；但如果 if/else 的某个分支需要大括号，其他分支也统一加上。"

  - type: "paragraph"
    text: "空格的规则比大括号细碎，但可一句话记：关键字后加空格，sizeof/typeof 按函数形式不加；指针的星号靠近变量名；二元运算符两侧加，成员访问不加："

  - type: "code"
    lang: "c"
    text: |-
      if (condition)
      s = sizeof(struct file);
      char *ptr;
      a = b + c;

  - type: "toc"
    items:
      - label: "关键字"
        text: "if、for、while 等关键字后加空格。"
      - label: "sizeof / typeof"
        text: "按函数形式使用，后面不加空格。"
      - label: "指针"
        text: "星号靠近变量名：char *ptr。"
      - label: "运算符"
        text: "大多数二元运算符两侧加空格；.、-> 两侧不加。"

  - type: "divider"
    label: "命名、类型和函数"
    kind: "section"

  - type: "toc"
    items:
      - label: "命名尺度"
        text: "局部变量可以短（i、tmp 没问题）；全局变量和全局函数必须有描述性名称。"
      - label: "禁用的命名法"
        text: "不使用匈牙利命名法；不新增 master/slave、blacklist/whitelist 等术语（维护 ABI 或遵循既有硬件规范等情况除外）。"
      - label: "typedef"
        text: "不要随意给结构体或指针定义 typedef。只有不透明类型、明确的整数抽象、sparse 类型检查、内核定宽类型、用户空间共享类型等情况适合。"
      - label: "函数长度"
        text: "函数应当短小、只做一件事；复杂或嵌套很深的函数应拆成有描述性名称的辅助函数。"
      - label: "函数原型"
        text: "原型中保留参数名，不加多余的 extern。"
      - label: "排版细节"
        text: "源文件中的函数之间空一行；EXPORT_SYMBOL*() 紧跟函数定义。"

  - type: "divider"
    label: "错误处理和注释"
    kind: "section"

  - type: "toc"
    items:
      - label: "goto 的合法用途"
        text: "多个出口需要共同清理资源时，可以使用 goto；不需要清理就直接返回。标签名应说明用途（out_free_buffer:），不要 err1:、err2:。"
      - label: "清理标签"
        text: "必须与资源初始化阶段一一对应，避免对尚未初始化的指针执行释放。"
      - label: "注释写意图"
        text: "注释解释代码的意图、约束和原因，不要逐行复述实现。"
      - label: "注释密度信号"
        text: "函数体中需要大量注释，往往说明函数应该拆分。"
      - label: "kernel-doc"
        text: "对外 API 使用 kernel-doc，但不要写只是重复函数签名的模板注释。"
      - label: "声明排版"
        text: "每个数据声明单独占一行，便于说明用途。"

  - type: "divider"
    label: "常用实现约定"
    kind: "section"

  - type: "toc"
    items:
      - label: "引用计数 vs 锁"
        text: "共享数据结构通常需要引用计数；锁保证数据一致性，引用计数管理生命周期，二者不能互相替代。"
      - label: "enum 与宏"
        text: "一组相关常量优先用 enum；函数式宏通常优先改成 static inline。"
      - label: "多语句宏"
        text: "用 do { ... } while (0)，避免宏改变调用者控制流、依赖隐藏局部变量或产生命名冲突。"
      - label: "驱动消息"
        text: "优先用 dev_err()、dev_warn() 等；普通调试信息用 dev_dbg() 或 pr_debug()——正常工作的驱动不应刷屏。"
      - label: "分配内存"
        text: "优先让大小表达式从目标对象推导，如 kmalloc_obj(*p, ...)；不要强制转换分配器返回的 void *。"
      - label: "inline"
        text: "不要滥用——编译器通常能自行处理只调用一次的静态函数。"
      - label: "返回约定"
        text: "动作型函数返回 0 表示成功、-Exxx 表示失败；判断型函数返回布尔值；返回指针的函数用 NULL 或 ERR_PTR() 表示失败。"
      - label: "布尔值"
        text: "用 true/false；但结构体布局、缓存行和大小敏感时，不要盲目使用 bool。"
      - label: "现有工具"
        text: "使用已有的 ARRAY_SIZE()、sizeof_field()、min()、max()，不要重复造轮子。"
      - label: "编辑器 modeline"
        text: "源文件中不要加入 Vim/Emacs 的编辑器 modeline。"
      - label: "#ifdef"
        text: "尽量不在 .c 文件中使用；优先用头文件中的 stub、整函数条件编译或 IS_ENABLED()。"
      - label: "BUG() 与 WARN_ON"
        text: "不新增一般性的 BUG()/BUG_ON()；异常情况优先考虑 WARN_ON_ONCE() 加恢复逻辑——但 WARN*() 只用于真正不应发生的情况。"

  - type: "divider"
    label: "二、补丁准备：submitting-patches.rst"
    kind: "primary"

  - type: "paragraph"
    text: >-
      提交前的第一件事是<strong>选对基础代码树</strong>：很多子系统希望补丁基于维护者自己的树，
      而不一定是 Linus 的 mainline。查 MAINTAINERS 对应条目的 T: 字段；没有说明时直接问维护者。
      提交时提供 base 信息，且 base commit 必须存在于公开树中（不能只是本地才有的提交）：

  - type: "code"
    lang: "bash"
    text: |-
      git format-patch --base=auto --cover-letter -o outgoing/ master

  - type: "divider"
    label: "一个补丁只做一个逻辑修改"
    kind: "section"

  - type: "toc"
    items:
      - label: "拆开"
        text: "bug 修复和性能优化分开；API 修改和使用该 API 的新驱动可以分开。"
      - label: "不拆"
        text: "同一个逻辑修改即使跨多个文件，也应放在同一个补丁中。"
      - label: "可独立审查"
        text: "每个补丁都应能独立解释和审查；补丁之间可以有依赖，但要明确说明。"
      - label: "可二分"
        text: "应用系列中的任意一个补丁后，内核都应能正常构建和运行——不能破坏 git bisect。"
      - label: "移动与修改分开"
        text: "移动代码和修改代码不要混在同一个补丁中。"
      - label: "系列长度"
        text: "一次先发大约 15 个补丁，而不是一次抛出几十上百个。"

  - type: "divider"
    label: "提交信息回答三个问题"
    kind: "section"

  - type: "toc"
    items:
      - label: "为什么要改？"
        text: "说明问题、触发条件、崩溃日志、性能回退或其他用户可见影响。"
      - label: "改了什么？"
        text: "用技术语言说明实现方式，让 reviewer 能核对代码是否符合意图。"
      - label: "代价和证据是什么？"
        text: "性能、内存、栈或体积优化要给出数据，同时说明不明显的权衡和副作用。"

  - type: "toc"
    items:
      - label: "版本完整"
        text: "每个版本都包含完整描述，不能只写「v2，已按意见修改」。"
      - label: "祈使句"
        text: "使用祈使句，例如 make xyzzy do frotz，不写 This patch makes ...。"
      - label: "引用提交"
        text: "至少用 12 位 SHA-1 加单行标题。"
      - label: "Link 与 Fixes"
        text: "相关讨论可以加 Link:（优先 lore 链接），但正文离开链接也必须能读懂；修复已提交引入的问题用 Fixes:；修复公开报告的 bug 可加 Closes: URL。"
      - label: "折行"
        text: "正文通常按 75 列折行，但 Fixes: 等 trailer 不拆行。"
      - label: "崩溃回溯"
        text: "只保留相关调用链，不要原样塞进整段 dmesg、时间戳和寄存器转储。"

  - type: "paragraph"
    text: "引用提交和 Fixes: 的格式各有一个固定模板："

  - type: "code"
    lang: "text"
    text: |-
      Commit e21d2170f366 ("video: remove unnecessary ...") ...

      Fixes: 54a4f0239f2e ("KVM: MMU: ...")

  - type: "divider"
    label: "提交格式"
    kind: "section"

  - type: "paragraph"
    text: "一封典型的补丁邮件长这样——「---」之前的内容会进入永久提交历史，之后的是给 reviewer 看的临时信息："

  - type: "code"
    lang: "text"
    text: |-
      Subject: [PATCH v2 1/4] subsystem: concise summary

      完整的问题背景和修改说明。

      Signed-off-by: Author <author@example.com>
      ---
      v1 -> v2: addressed review comments

      实际 diff

  - type: "toc"
    items:
      - label: "标题"
        text: "包含子系统名和具体摘要，不要只写文件名；系列中不要给每个补丁用完全相同的摘要；摘要一般不超过 70–75 字符，尽量同时表达改了什么以及为什么。"
      - label: "系列顺序"
        text: "多补丁系列标明 1/4、2/4 等顺序。"
      - label: "提交历史边界"
        text: "Signed-off-by: 之前的内容进永久历史；--- 后放版本变化、旧版本链接、临时说明，不会被 git am 纳入。"
      - label: "系列线程"
        text: "多补丁系列通常不要通过 In-Reply-To: 挂到旧系列下面；可在 cover letter 中提供旧版本 lore 链接。"

  - type: "divider"
    label: "Sign-off 和常见标签"
    kind: "section"

  - type: "paragraph"
    text: >-
      Signed-off-by: 表示你依据 <strong>Developer's Certificate of Origin 1.1</strong>，
      确认自己有权以对应开源许可证提交该修改，并接受贡献及署名信息公开保存。使用真实、
      可识别的身份。加签只需：

  - type: "code"
    lang: "bash"
    text: |-
      git commit -s

  - type: "toc"
    items:
      - label: "Signed-off-by:"
        text: "参与开发或处于补丁传递路径中，并确认 DCO。"
      - label: "Co-developed-by:"
        text: "共同作者；后面必须紧跟该作者的 Signed-off-by:。"
      - label: "Acked-by:"
        text: "相关维护者或利益相关者接受该修改，不一定做过完整技术审查。"
      - label: "Reviewed-by:"
        text: "已完成技术审查，认为补丁适合合入且没有已知严重问题。"
      - label: "Tested-by:"
        text: "指明的人实际测试成功。"
      - label: "Reported-by:"
        text: "指明的人报告了该 bug——不用于普通功能请求。"
      - label: "Suggested-by:"
        text: "修改思路由该人提出。"
      - label: "Fixes:"
        text: "修复哪个已有提交引入的问题。"
      - label: "Cc:"
        text: "记录某人已被纳入讨论。"

  - type: "paragraph"
    text: >-
      三条容易踩的线：除 Cc:、Reported-by:、Suggested-by: 在满足文档条件时可依据隐式许可外，
      <strong>给他人添加标签通常需要明确许可</strong>；收到 Reviewed-by:、Tested-by: 后，
      下一版应保留，改动很大导致原评价不再适用时才移除并解释；修复 released kernel 的严重问题时，
      如需进 stable，在 sign-off 区域加 Cc: stable@vger.kernel.org（这不是邮件收件人地址）。

  - type: "divider"
    label: "三、发送和跟进"
    kind: "primary"

  - type: "paragraph"
    text: "发送前两步工具："

  - type: "code"
    lang: "bash"
    text: |-
      scripts/checkpatch.pl your-patch.patch
      scripts/get_maintainer.pl your-patch.patch

  - type: "toc"
    items:
      - label: "checkpatch.pl"
        text: "是辅助工具，不代替人的判断；保留的每项警告都应能解释。"
      - label: "收件人"
        text: "抄送对应子系统维护者和邮件列表，不要群发无关人员；一般不要直接把普通补丁发给 Linus。"
      - label: "安全漏洞"
        text: "可被利用的安全漏洞不要直接发公开列表，按 security-bugs.rst 的流程处理。"
      - label: "ABI 变更"
        text: "修改用户空间 ABI/API 时，还要考虑 linux-api@vger.kernel.org 和 man-pages 维护者。"

  - type: "toc"
    items:
      - label: "邮件形式"
        text: "纯文本、正文内嵌补丁；不使用 HTML、MIME 附件、压缩包或网盘链接；推荐 git send-email，可避免客户端折行破坏补丁。"
      - label: "收到评审意见"
        text: "回应意见，不要静默忽略；接受的落实到代码，不同意的说明技术理由；没有导致代码变化的问题，往往也值得补充到代码注释或提交信息中；下一版说明相对上一版的变化，并抄送之前参与评论的人。"
      - label: "回复方式"
        text: "采用删减引用后的交错回复，不要整封引用后置顶回复。"
      - label: "没有回应时"
        text: "通常在几周内会有反馈，典型时间是 2–3 周；至少等待一周再提醒或重发，merge window 等繁忙时期应等更久；完全未修改的重发可加 RESEND，只要修改过就不要标 RESEND。"

  - type: "divider"
    label: "四、最小检查清单"
    kind: "primary"

  - type: "toc"
    items:
      - label: "基础树"
        text: "基于正确的公开代码树。"
      - label: "逻辑单一"
        text: "每个补丁只有一个逻辑修改。"
      - label: "可构建可运行"
        text: "系列中每一步都能构建、运行。"
      - label: "提交信息完整"
        text: "说明问题、方案、影响和验证依据。"
      - label: "标题与引用"
        text: "标题具体，提交引用和 trailer 格式正确。"
      - label: "checkpatch"
        text: "已运行 checkpatch.pl，剩余警告有理由。"
      - label: "收件人"
        text: "已用 get_maintainer.pl 找到收件人。"
      - label: "Sign-off"
        text: "有合法的 Signed-off-by:，他人标签已获许可。"
      - label: "发送方式"
        text: "通过纯文本邮件内嵌发送。"
      - label: "后续版本"
        text: "后续版本包含变更说明，并妥善保留或移除已有评审标签。"

  - type: "closing"
    tagline: "代码要容易读，补丁要容易审，历史要经得起回看。"
    source: "归纳自 Linux 内核官方文档：Documentation/process/coding-style.rst 与 submitting-patches.rst"
---
