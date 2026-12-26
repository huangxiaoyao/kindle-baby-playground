# 宝宝墨纸乐园（宝宝乐园）· Kindle 幼儿启蒙互动插件

> **把一台 600×800 的老 Kindle，变成 18～36 月龄宝宝的「墨水屏互动绘本 + 认知玩具」。**
> 家长读出声，宝宝用手指点，屏幕给画面反馈；没有广告、不用买会员、装好后断网也能玩。

[![Validate](https://github.com/huangxiaoyao/kindle-baby-playground/actions/workflows/validate.yml/badge.svg)](https://github.com/huangxiaoyao/kindle-baby-playground/actions/workflows/validate.yml)
![Version](https://img.shields.io/badge/version-v1.9.1-222222)

**快速入口**：
[🌐 在线网页试玩](https://huangxiaoyao.github.io/kindle-baby-playground/) ·
[📦 下载一键安装包（Releases）](https://github.com/huangxiaoyao/kindle-baby-playground/releases/latest) ·
[🖼 查看 25 个功能长相](#features) ·
[🚀 零基础安装](#install) ·
[📤 分享给朋友](#share) ·
[English](README.en.md)

![25 个玩法实拍总览](docs/screenshots/overview-collage.png)

> 上面这张图不是设计效果图，而是**当前公开版代码在 600×800 Kindle 模式下真实运行截出来的 25 个入口**（其中绘本封面和「点点变魔法」画板已换成实拍图）。往下翻可以看每一张的全尺寸图和玩法说明。

---

## 一、先说清楚：这是什么、适合谁、怎么玩

它不是一本「翻页电子书」，也不是给宝宝一个人刷的视频或点读机，而是一套**「大人出声陪玩、宝宝动手点按」的互动题库 + 共读绘本**。

| 你最关心的问题 | 答案 |
|---|---|
| **适合多大的孩子？** | 主推 **18～36 个月**（1.5～3 岁）。18～24 月主要点一点、认东西、跟着做；24～36 月逐步加分类、顺序、两步指令和绘本问答 |
| **宝宝要自己识字吗？** | 不需要。绝大多数题目靠看图和听爸妈念就能玩，文字是给家长看的提示 |
| **Kindle 会发出声音吗？** | 大部分老 Kindle 不外放，所以项目刻意采用**「大人出声」**模式：每页都写好了爸妈可以直接照念的短句和提问 |
| **一次给孩子玩多久？** | 建议**每次 5～10 分钟、家长坐在旁边陪玩**。墨水屏护眼不等于可以长时间单独看屏幕 |
| **支持哪些 Kindle？** | 针对 **600×800 基础版 Kindle** 逐像素优化；开发实测机是 Kindle 8（固件 5.16.2.1.1，LanguageBreak 越狱 + KUAL）。其他大屏 Kindle 也能跑网页版，但边距可能不同 |
| **要花钱、联网、注册吗？** | 代码开源免费。在线网页版首次打开要联网；KUAL 离线版或本地文件装进 Kindle 后**完全离线可用** |

### 它的 5 个设计特点

1. **一屏一个任务**：每屏只放 1 张主图或 2～4 个大选项，底部操作按钮固定在原位，宝宝不容易误触乱翻。
2. **答案温柔，不怕点错**：答错只给温和提示并允许重试，不扣分、不弹吓人红叉；答对给小星星和具体夸奖。
3. **专为墨水屏改动作效**：不用平板式连续闪动动画，小熊跳跳等采用适合墨水屏的换帧与停顿方式，减少拖影；右上角常驻「刷新清屏」一键去残影。
4. **老 Kindle WebKit 兼容**：严格 ES5 代码 + 首屏固定像素样式表，解决老机器不支持 `rem` 或把 JS 当纯文本拒执行的问题。
5. **家长有台词，不用自己想词**：绘本 35 页每一页都写了「问什么 → 等 3 秒 → 怎么夸并扩一句」，新手爸妈照念就能做对话式共读。

---

<a id="features"></a>
## 二、功能全图鉴：25 个入口长什么样、怎么玩

先看真实总量，不玩虚的：

| 内容池 | 实际数量 | 覆盖范围 |
|---|---|---|
| 认一认 / 找一找词库 | **68 种身边物** | 动物 14、水果 12、蔬菜 8、肉蛋主食 8、车辆 12、厨房日用品 14 |
| 启蒙卡册 | **10 个主题 / 57 张卡** | 情绪脸谱 10、好习惯 5、安全小卫士 10、礼貌用语 4、认识形状 5、反义词 5、成长顺序 4、生活小本领 3、天气 3、我的身体 8 |
| 认知子集 | **14 跳跳动物 · 32 组影子 · 32 张亲子任务卡** | 12 种车辆工程车 · 9 组喂食题 · 8 道方位题 · 2 组生活步骤 · 6 种大动作 |
| 创意画板 | **12 固定印章 + 50 随机图案** | 画板 Canvas 矢量绘制，不依赖额外图片加载 |
| 绘本小故事 | **4 本 · 35 页全互动** | 小熊的一天 11 页；小猫的一天、小猫逛超市、雨天在家玩各 8 页 |

**每个页面都长一个统一骨架**（方便宝宝形成肌肉记忆）：
顶部是「← 返回首页｜标题与玩法提示｜刷新清屏」，中间是今天的大图任务区，底部是固定不动的操作栏（换一题 / 上一张 / 下一页等）。下面截图里的随机题目每次刷新可能不同，属于正常随机出题。

### 点一点 · 玩一玩（首页第 1 组，8 个）

这一组最容易上手，宝宝一碰屏幕就有反馈，适合 18 个月以上建立“我点一下，它会动”的因果感。

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/jump.png"><img src="docs/screenshots/modules/jump.png" width="165" alt="小熊跳跳"></a><br>
      <b>小熊跳跳</b> <sub>18m+</sub><br>
      点一下舞台，动物腾空并停约 5 秒再落地；可换 14 种小动物伙伴。<br>
      <sub>练什么：因果感知 · 拟声模仿</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/count.png"><img src="docs/screenshots/modules/count.png" width="165" alt="数一数"></a><br>
      <b>数一数</b> <sub>24m+</sub><br>
      从 1～3 个起步、熟练后数到 1～5；点一个亮一个数字，集满给星。<br>
      <sub>练什么：数物对应 · 手口一致</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/shadow.png"><img src="docs/screenshots/modules/shadow.png" width="165" alt="找影子"></a><br>
      <b>找影子</b> <sub>20m+</sub><br>
      上面给物品大图，下面从剪影里找出它的轮廓；支持 2 选 1 / 3 选 1。<br>
      <sub>练什么：轮廓辨识 · 视觉配对</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/eggs.png"><img src="docs/screenshots/modules/eggs.png" width="165" alt="孵动物蛋"></a><br>
      <b>孵动物蛋</b> <sub>18m+</sub><br>
      同一颗蛋点两下就破壳，蹦出小动物、叫声和一句提示。<br>
      <sub>练什么：客体永久 · 期待惊喜</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/cards.png"><img src="docs/screenshots/modules/cards.png" width="165" alt="认一认"></a><br>
      <b>认一认</b> <sub>18m+</sub><br>
      68 张身边物大图卡、6 大类（动物/果蔬/肉蛋主食/车辆/日用品等），带叠词与家长提示。<br>
      <sub>练什么：词汇输入 · 指认命名</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/find.png"><img src="docs/screenshots/modules/find.png" width="165" alt="找谁呀"></a><br>
      <b>找谁呀</b> <sub>20m+</sub><br>
      屏幕给出目标口令（大人读给宝宝听），让宝宝在一组图里把指定的那个点出来。<br>
      <sub>练什么：听懂指令 · 词汇提取</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/vehicles.png"><img src="docs/screenshots/modules/vehicles.png" width="165" alt="嘀嘀出发"></a><br>
      <b>嘀嘀出发</b> <sub>20m+</sub><br>
      点一下车往前走一步，分几步开到终点；12 种车与工程车图可换。<br>
      <sub>练什么：空间移动 · 分步推进</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/stamps.png"><img src="docs/screenshots/modules/stamps.png" width="165" alt="点点变魔法"></a><br>
      <b>点点变魔法</b> <sub>18m+</sub><br>
      12 个固定印章按钮 +「随机」（50 种图案池）；选好图案后在画板上随便戳。<br>
      <sub>练什么：精细动作 · 自由创作</sub>
    </td>
  </tr>
</table>

### 动动小脑筋 · 单屏慢慢看（首页第 2 组，8 个）

把认知往前推一步：配对、记忆、分类、比较和规律。答错不扣星、不出现失败大红叉，鼓励宝宝再试一次。

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/same.png"><img src="docs/screenshots/modules/same.png" width="165" alt="找一样"></a><br>
      <b>找一样</b> <sub>20m+</sub><br>
      看上面的目标图，从下方卡片里找出和它完全相同的一张。<br>
      <sub>练什么：相同配对 · 观察细节</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/memory.png"><img src="docs/screenshots/modules/memory.png" width="165" alt="什么不见了"></a><br>
      <b>什么不见了</b> <sub>24m+</sub><br>
      先记住屏幕上的几张图，再看是谁藏起来了、不见了。<br>
      <sub>练什么：短时记忆 · 专注力</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/compare.png"><img src="docs/screenshots/modules/compare.png" width="165" alt="比一比"></a><br>
      <b>比一比</b> <sub>24m+</sub><br>
      比大小或比多少，根据题目选出「大的」「多的」那一边。<br>
      <sub>练什么：数量概念 · 大小比较</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/pattern.png"><img src="docs/screenshots/modules/pattern.png" width="165" alt="找规律"></a><br>
      <b>找规律</b> <sub>28m+</sub><br>
      观察一排物品的排列规律，从候选图里选出下一个。<br>
      <sub>练什么：规律预测 · 序列思维</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/habitat.png"><img src="docs/screenshots/modules/habitat.png" width="165" alt="动物住哪里"></a><br>
      <b>动物住哪里</b> <sub>24m+</sub><br>
      上面给小动物，下面选它生活的地方（农场 / 森林 / 海洋 / 天空）。<br>
      <sub>练什么：自然常识 · 归属分类</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/odd.png"><img src="docs/screenshots/modules/odd.png" width="165" alt="哪个不是一伙的"></a><br>
      <b>哪个不是一伙的</b> <sub>26m+</sub><br>
      给出的 3 个东西里有 2 个是一类、1 个不是，把它找出来。<br>
      <sub>练什么：分类归纳 · 排除判断</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/deck.png"><img src="docs/screenshots/modules/deck.png" width="165" alt="启蒙卡册"></a><br>
      <b>启蒙卡册</b> <sub>18m+</sub><br>
      10 个主题共 57 张大图卡，一屏一张慢慢看；支持按钮翻页和左右滑动。<br>
      <sub>练什么：社会认知 · 生活概念</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/feed.png"><img src="docs/screenshots/modules/feed.png" width="165" alt="喂一喂"></a><br>
      <b>喂一喂</b> <sub>22m+</sub><br>
      看小动物饿了，从 3 个食物里选出它爱吃的那一份（共 9 题）。<br>
      <sub>练什么：动物食性 · 生活常识</sub>
    </td>
  </tr>
</table>

### 生活小剧场（首页第 3 组，6 个）

把屏幕里的东西和真实生活连起来：自然变化、方位词、洗手刷牙步骤、大动作模仿和亲子共读。

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/cause.png"><img src="docs/screenshots/modules/cause.png" width="165" alt="点点看"></a><br>
      <b>点点看</b> <sub>20m+</sub><br>
      4 个因果场景（浇花发芽开花 / 小鸡出壳 / 蝌蚪变蛙 / 毛毛虫变蝴蝶），点一下推进一步。<br>
      <sub>练什么：因果推理 · 生命成长</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/story.png"><img src="docs/screenshots/modules/story.png" width="165" alt="绘本小故事"></a><br>
      <b>绘本小故事</b> <sub>18m+</sub><br>
      4 本共 35 页原创绘本；一页一图一句，带家长共读台词和页内小问答（详见下方绘本专区）。<br>
      <sub>练什么：前阅读 · 亲子对话</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/where.png"><img src="docs/screenshots/modules/where.png" width="165" alt="它在哪里"></a><br>
      <b>它在哪里</b> <sub>24m+</sub><br>
      看小熊或皮球的位置，选出上面 / 下面 / 里面 / 外面（共 8 题）。<br>
      <sub>练什么：空间方位词汇</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/steps.png"><img src="docs/screenshots/modules/steps.png" width="165" alt="先做什么"></a><br>
      <b>先做什么</b> <sub>28m+</sub><br>
      「洗洗手」4 步、「刷刷牙」3 步，按生活顺序选出下一步该做什么。<br>
      <sub>练什么：生活自理 · 顺序记忆</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/move.png"><img src="docs/screenshots/modules/move.png" width="165" alt="跟着做"></a><br>
      <b>跟着做</b> <sub>18m+</sub><br>
      拍手、跺脚、转圈、抱一抱、跳一跳、伸懒腰 6 个大动作；看完离开屏幕一起做。<br>
      <sub>练什么：大动作模仿 · 动作词</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/tasks.png"><img src="docs/screenshots/modules/tasks.png" width="165" alt="亲子任务卡"></a><br>
      <b>亲子任务卡</b> <sub>18m+</sub><br>
      32 张学说话与做动作卡（嘎嘎、盖盖、抱抱、拿拿等叠词），大人带着边念边做。<br>
      <sub>练什么：口语发音 · 动作指令</sub>
    </td>
  </tr>
</table>

### 2～3 岁进阶 · 说话与动脑（首页第 4 组，3 个）

针对 2～3 岁发展里程碑（CDC 30 月龄两步指令、共情与假装游戏）设计的语言与社交练习，建议家长全程陪说。

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/two_step.png"><img src="docs/screenshots/modules/two_step.png" width="165" alt="两步小指令"></a><br>
      <b>两步小指令</b> <sub>26m+</sub><br>
      屏幕提示「爸爸妈妈念：先点 A，再点 B」，宝宝按顺序连点两下。<br>
      <sub>练什么：执行功能 · 两步指令</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/feel.png"><img src="docs/screenshots/modules/feel.png" width="165" alt="情绪小帮手"></a><br>
      <b>情绪小帮手</b> <sub>24m+</sub><br>
      6 个小伙伴难过的情景（难过/生气/害怕/累了/摔倒/玩具被拿走），选出安慰方式并真实做一次。<br>
      <sub>练什么：共情理解 · 情绪安抚</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/modules/pretend.png"><img src="docs/screenshots/modules/pretend.png" width="165" alt="小熊请客"></a><br>
      <b>小熊请客</b> <sub>26m+</sub><br>
      过家家三步剧：给小主人选食物 → 宝宝给自己选 → 商量谁先吃，练习两词短句与轮流。<br>
      <sub>练什么：假装游戏 · 语言表达</sub>
    </td>
  </tr>
</table>

> **启蒙卡册的 10 个主题**在页面顶部可以横向分 3 行点选，点进「启蒙卡册」后可切换：情绪脸谱、好习惯、安全小卫士、礼貌用语、认识形状、反义词、成长顺序、生活小本领、天气变变变、我的身体。

---

## 三、绘本小故事：4 本书长什么样、怎么共读

绘本模块在首页叫「绘本小故事」。进入后顶部有 4 个书签按钮，可以随时换书；每本书最后一页底部会出现「演一演 →」。

### 4 本书实拍封面 / 第 1 页

<table>
  <tr>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/showcase/story_bear.png"><img src="docs/screenshots/showcase/story_bear.png" width="175" alt="小熊的一天"></a><br>
      <b>《小熊的一天》</b> · 11 页<br>
      原创 AI 绘本插画转灰阶<br>
      从起床、刷牙、穿衣到吃饭、玩耍、洗澡、听故事、睡觉，一条完整的作息线。<br>
      <sub>推荐 18 个月以上</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/showcase/story_cat_day.png"><img src="docs/screenshots/showcase/story_cat_day.png" width="175" alt="小猫的一天"></a><br>
      <b>《小猫的一天》</b> · 8 页<br>
      程序原创粗线插画（可复现）<br>
      穿衣服、呼噜吃面、坐小车、坐飞机、打花伞、搭积木、收礼物、全家抱抱。<br>
      <sub>推荐 18 个月以上</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/showcase/story_cat_shop.png"><img src="docs/screenshots/showcase/story_cat_shop.png" width="175" alt="小猫逛超市"></a><br>
      <b>《小猫逛超市》</b> · 8 页<br>
      程序原创粗线插画<br>
      出门、推购物车挑果果、提袋回家、遇朋友、拆礼物、坐爸爸肩头、妈妈抱、全家欢呼。<br>
      <sub>推荐 20 个月以上</sub>
    </td>
    <td align="center" width="25%" valign="top">
      <a href="docs/screenshots/showcase/story_cat_rain.png"><img src="docs/screenshots/showcase/story_cat_rain.png" width="175" alt="雨天在家玩"></a><br>
      <b>《雨天在家玩》</b> · 8 页<br>
      程序原创粗线插画<br>
      下雨晾衣服、想玩法、开电视、听音乐跳舞、吃便当、卷面条、坐沙发、开心蹦跳。<br>
      <sub>推荐 20 个月以上</sub>
    </td>
  </tr>
</table>

### 不是被动翻页：每页「读一句 → 玩一题 → 演一演」

这 4 本书的 **35 页每一页**都有 `共读台词` 和一个可展开的「🎯 这一页玩一玩」。家长不用研究怎么提问，照着屏幕上那行字念就行。

<table>
  <tr>
    <td align="center" width="33%" valign="top">
      <a href="docs/screenshots/showcase/story_quiz_open.png"><img src="docs/screenshots/showcase/story_quiz_open.png" width="195" alt="展开这一页玩一玩"></a><br>
      <b>① 点「这一页玩一玩」</b><br>
      大图会自动缩小一点，下面出现 2 选 1 小问，仍然一屏放得下。
    </td>
    <td align="center" width="33%" valign="top">
      <a href="docs/screenshots/showcase/story_quiz_right.png"><img src="docs/screenshots/showcase/story_quiz_right.png" width="195" alt="答对后的反馈"></a><br>
      <b>② 宝宝点选项，马上给反馈</b><br>
      选对会出现肯定与扩句台词；选错提示「再看看图，试一次」，不扣星星。
    </td>
    <td align="center" width="33%" valign="top">
      <a href="docs/screenshots/showcase/story_act.png"><img src="docs/screenshots/showcase/story_act.png" width="195" alt="故事演一演"></a><br>
      <b>③ 读完最后一页点「演一演」</b><br>
      从当前这本书抽 3 道题（学动作、说短句、联系自己生活），把屏幕故事带回现实动作。
    </td>
  </tr>
</table>

**一页真实台词示例（《小熊的一天》第 1 页）**：
> 短句：太阳晒到窗户啦，小熊起床了
> 共读台词：问：「太阳出来了，小熊在做什么呀？」→ 等 3 秒 →「对啦，小熊揉揉眼睛起床啦！宝宝也说一遍：起床啦～」

---

<a id="install"></a>
## 四、零基础入门：把画面跑起来的 3 条路

先花 30 秒选一个适合你的方式，不需要三条都试：

| 路线 | 要越狱吗 | 电脑要一直开着吗 | 有没有浏览器顶栏 | 适合谁 | 预计耗时 |
|---|---|---|---|---|---|
| **A. 在线网页版** | 不需要 | 不需要 | 有（Kindle 浏览器栏） | 想马上试、想甩一个链接给朋友 | 2 分钟 |
| **B. 电脑局域网版** | 不需要 | **需要**（电脑和 Kindle 同一 Wi-Fi） | 有（Kindle 浏览器栏） | 不想越狱、想避开 HTTPS 证书问题 | 5 分钟 |
| **C. KUAL 离线全屏版** | **需要**（含 KUAL） | 不需要（装进 Kindle 离线跑） | 正常注册成 WAF 后没有；不满足条件会自动回退浏览器 | 已越狱、想长期离线当「专用早教机」 | 10 分钟 |

<details>
<summary><b>第一次接触这些词？点这里看白话解释（越狱 / KUAL / WAF / 局域网）</b></summary>

- **越狱**：解除 Kindle 系统限制，让第三方程序能安装运行。越狱因型号和固件版本而异，有失败或影响系统更新的风险；**本项目不打包越狱工具和固件**。
- **KUAL**：越狱后常用的第三方应用启动菜单。把扩展放进 `extensions/` 目录后，它会出现菜单项，像手机 App 列表一样点开运行。
- **WAF / Mesquite**：Kindle 自带的全屏网页应用外壳。用它打开我们的网页版时，顶部没有地址栏，看起来就像原生 App。
- **电脑局域网**：电脑和 Kindle 连同一个家用 Wi-Fi，电脑临时充当小网站服务器，Kindle 用浏览器访问电脑的局域网 IP（如 `192.168.x.x:8080`），不消耗互联网流量。

</details>

### 路线 A：在线网页版（免越狱，最快体验）

1. Kindle 连上家里 Wi-Fi。
2. 主界面右上角点 `···` → **「体验版浏览器 / 网络浏览器」**。
3. 地址栏输入并前往：
   ```
   https://huangxiaoyao.github.io/kindle-baby-playground/
   ```
4. 看到「宝宝墨纸乐园 · 25 个乐园随便点」后，点浏览器右上角 `···` → **「为此页添加书签」**。

**你会看到什么算成功**：首页是整齐的 25 张入口卡；点「小熊跳跳」再点画面，小熊跳起来并出现鼓励文字。

> 提示：Kindle 走自家 Wi-Fi、不经过电脑 VPN。此前实测 `github.io` 在国内不挂 VPN 也能直连；若个别老固件提示 HTTPS 证书错误，请改用路线 B 或 C。

### 路线 B：电脑局域网版（免越狱，避开外网证书）

**Windows：**
1. 到 [Releases](https://github.com/huangxiaoyao/kindle-baby-playground/releases/latest) 下载 `baby-playground-v1.9.1-KUAL-USB.zip`，右键**完整解压**。
2. 进入 `baby-playground` 文件夹，双击 **`start-windows.bat`**。
3. 若 Windows 防火墙弹窗，勾选**「专用网络」**并允许访问。
4. 窗口里会直接列出黄色的网址（例如 `http://192.168.31.25:8080/`）。
5. 在 Kindle「体验版浏览器」输入这个完整网址并加书签。玩完关闭电脑上的服务窗口即可。

**macOS / Linux：**
```bash
cd baby-playground
python3 bin/serve.py --port 8080
# 看终端输出的 http://<电脑IP>:8080/ ，在 Kindle 浏览器输入
```

> **为什么不用系统默认 `python -m http.server`？** Windows 下它有时把 `.js` 返回成 `text/plain`，老 Kindle 浏览器会直接拒绝执行脚本。我们自带的 `server.ps1` 与 `serve.py` 已强制使用正确的 `application/javascript` 类型（已实测）。

### 路线 C：KUAL 离线全屏版（已越狱推荐）

**前置条件**：Kindle 已越狱并安装了 KUAL；能用 USB 在电脑上访问 Kindle 磁盘。

**方式 C1：Windows 一键安装（推荐）**
1. 下载并**完整解压** `baby-playground-v1.9.1-KUAL-USB.zip`（不要直接在压缩软件预览窗口里双击）。
2. USB 连接 Kindle，确认「此电脑」里出现 Kindle 磁盘。
3. 进入解压目录的 `baby-playground` 文件夹，双击 **`install-windows.bat`**，按提示确认盘符。
   - 自动识别不到时，在该文件夹打开终端运行：`python install_to_kindle.py --drive E:`（`E:` 换成实际盘符）。
4. 看到 `SUCCESS!` 后，**安全弹出 USB** 并拔线。
5. 在 Kindle 打开 **KUAL →「宝宝乐园」**。

**方式 C2：手动复制（Mac / Windows / Linux 都行）**
把整个 `baby-playground` 文件夹复制到 Kindle 根目录的 `extensions/` 下，核对结构如下：

```text
Kindle盘符/
└── extensions/
    └── baby-playground/
        ├── config.xml          ← 这个文件必须直接在这一层
        ├── menu.json
        ├── app/
        │   └── index.html
        └── bin/
            └── launch_waf.sh
```

安全弹出 USB → Kindle 打开 **KUAL →「宝宝乐园」**。

#### 启动脚本做了什么？安全吗、怎么卸？

- 点「宝宝乐园」时，`bin/launch_waf.sh` 会把最新 `app/` 同步到 `/var/local/mesquite/babyplayground`，并尝试在 `/var/local/appreg.db` 注册全屏 WAF 后拉起（注册前会自动备份原表到 `/mnt/us/appreg.before-baby.bak`）。如果机器缺少 Mesquite 或 `sqlite3` 条件，会自动回退到系统浏览器打开，仍然能玩，只是带顶栏。
- **电源键锁屏**：默认恢复正常自动锁屏。想让宝宝玩时不熄屏，去 KUAL →「宝宝乐园 · 设置」→「开启防休眠」；想恢复点「恢复自动锁屏」（设置会记在 `nosleep.flag`）。
- **彻底卸载**：
  1. KUAL →「宝宝乐园 · 设置」→「清理系统注册 (卸载前点此)」；
  2. USB 连接电脑，删除 `extensions/baby-playground` 文件夹；
  3. 安全弹出并重启一次 Kindle。

---

## 五、怎么带娃玩：月龄路线、5 分钟示范与共读口诀

### 按月龄选入口（首页不隐藏按钮，家长按需带着玩）

| 月龄 | 先玩哪些 | 爸妈在旁边怎么做 |
|---|---|---|
| **18～24 个月** | 认一认、找谁呀、小熊跳跳、孵动物蛋、点点变魔法、跟着做、绘本第 1 页慢慢翻 | 用短句、叠词和拟声词；问「这是什么呀」后**停 3 秒等宝宝**，再笑着替他说出来并扩一句 |
| **24～30 个月** | 两步小指令、情绪小帮手、小熊请客、找影子、找一样、喂一喂、它在哪里、数一数 | 练「先点…再点…」；情绪题选完带宝宝**真的抱一抱或拍拍背**，不只停在屏幕上 |
| **30～36 个月** | 找规律、比一比、什么不见了、哪个不是一伙的、先做什么、绘本「玩一玩」与「演一演」 | 多问「发生了什么」「接下来呢」，鼓励用两词以上短句说出画面里的动作 |

### 第一次带娃玩的 5 分钟示范（照着做就行）

1. **第 1 分钟｜小熊跳跳**：家长说「我们让小熊跳一下好不好？」宝宝点一下，小熊跳起来时说「哇，飞起来啦！」——先让孩子觉得好玩、有掌控感。
2. **第 2～3 分钟｜认一认或找谁呀**：选 2～3 张宝宝熟悉的图，家长说「汪汪汪是哪个呀？」宝宝点到小狗后马上夸「对，小狗汪汪叫！」
3. **第 4～5 分钟｜绘本读 2～3 页**：打开《小熊的一天》，念短句，再照「共读台词」问一句、等 3 秒、扩一句；宝宝有点坐不住就主动收尾：「今天小熊要睡觉啦，我们也休息眼睛吧。」

> **对话式共读口诀（PEER）**：提示（指图/问一句）→ 评价（肯定）→ 扩一句（多给一个词）→ 请宝宝再说一遍。核心就是屏幕上的那行字：**问一下 → 等 3 秒 → 加一句**。

### 护眼与使用边界
- 每天 5～10 分钟高质量陪伴，比宝宝独自抱着屏幕玩 40 分钟更有价值；2～5 岁总屏幕时间建议不超过 1 小时/天且共看。
- 墨水屏无背光频闪不等于可以关灯看，使用时保证房间光线充足。
- Kindle 的物理 HOME 键无法被网页完全屏蔽，宝宝偶尔按出去很正常，家长帮忙切回来即可。

---

<a id="faq"></a>
## 六、新手常见问题（先看这 8 个，更多见完整指南）

| 遇到的问题 | 最快的排查办法 |
|---|---|
| **KUAL 里找不到「宝宝乐园」** | 90% 是路径多套了一层文件夹。确认是 `extensions/baby-playground/config.xml`，不是 `extensions/baby-playground/baby-playground/...`；安全弹出 USB 后重启一次 Kindle |
| **局域网打开后一直「正在加载」/ 提示脚本没执行** | 检查你是不是用了默认 `python -m http.server`。请关掉它，改用本项目自带的 `start-windows.bat` 或 `bin/serve.py`（它们强制正确的 JS MIME） |
| **点开后顶部有浏览器地址栏** | 设备缺少 Mesquite/`sqlite3` 等 WAF 条件时，脚本会自动回退系统浏览器，**不影响玩**。想看原因可进「家长说明」看 `WAF外壳`、`样式(px)` 和 `Kindle识别` 的诊断信息 |
| **按电源键不能锁屏** | 在 KUAL →「宝宝乐园 · 设置」点一次「恢复自动锁屏」，它会清掉旧的防休眠标记 `nosleep.flag` |
| **墨水屏有重影、颜色发灰** | 点右上角「刷新清屏」全刷一次，属墨水屏局部刷新正常现象 |
| **电脑黑窗口显示打不开 / 端口占用** | Windows 默认 8080 端口若被占用，在终端运行 `start-windows.bat 8090`，Kindle 端网址端口也对应改成 `:8090`；同时确认 Kindle 与电脑在同一个 Wi-Fi、路由器未开 AP 隔离 |
| **解压后双击 bat 一闪而过** | 必须先**完整解压整个 zip**再运行，不能直接在压缩软件窗口里双击 |
| **Mac 复制后出现 `._` 文件干扰** | 在 Mac 终端执行 `dot_clean /Volumes/Kindle/extensions/baby-playground` 清理系统元数据文件 |

**想看更细的步骤、截图说明和 15 条排错**：阅读 [docs/安装与分享指南.md](docs/安装与分享指南.md)。

---

<a id="share"></a>
## 七、怎么把这个项目分享给别人

### 方式 1：直接甩两个链接（推荐）
- 项目主页 + 安装教程：`https://github.com/huangxiaoyao/kindle-baby-playground`
- 安装包下载页：`https://github.com/huangxiaoyao/kindle-baby-playground/releases/latest`

### 方式 2：直接把安装包发进群里
下载 Releases 里的 `baby-playground-v1.9.1-KUAL-USB.zip` 转发即可。压缩包内已经放好：
- `baby-playground/`（完整扩展 + 一键安装脚本）；
- `宝宝乐园-安装与分享指南.md`（图文步骤、排错、卸载）；
- `LICENSE` 与 `THIRD_PARTY_NOTICES.md`（授权说明）。

### 方式 3：复制下面这段现成文案
> 给家里 1.5～3 岁娃做了一个 Kindle 墨水屏启蒙合集「宝宝墨纸乐园」：25 个小游戏入口 + 4 本可以点答的互动绘本，没广告、不买会员、装好后离线能玩，特别适合让吃灰的老 Kindle 重新上岗。不越狱可以用浏览器试玩，已越狱用 KUAL 装离线全屏版。作者把真实截图、安装步骤和一键安装包都放在 GitHub 了：
> https://github.com/huangxiaoyao/kindle-baby-playground

> 如果你发小红书或微信群不方便放链接，可以直接发本页顶部的 **25 合一实拍拼图**（`docs/screenshots/overview-collage.png`），并告诉大家去 GitHub 搜索仓库名 **`kindle-baby-playground`**。

---

## 八、自己改内容、参与贡献与授权

### 目录结构与二次开发
- `baby-playground/app/`：离线网页本体（`data.js` 数据、`app.js` 交互、`index.html` 入口、`ink.css` 与 `ink.px.css` 双样式）。
- `baby-playground/bin/`：Kindle 端 WAF 启动、系统浏览器回退、防休眠开关、卸载清理脚本与跨平台局域网服务器。
- `scripts/`：原创小猫插画生成器（`generate_original_cat_art.py`）、发布包打包（`build_release.py`）、README 实拍截图批量采集（`capture_showcase.py`）。
- `tests/`：离线自动测试与全入口浏览器冒烟测试。
- 修改红线：**严格 ES5**（禁 `let/const`、箭头函数、模板字符串），改动样式需同步 `ink.css` 与 `ink.px.css`，保持单屏不遮挡。

开发者完整说明见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。欢迎 Fork、提 Issue 或 Pull Request（例如补充新主题词卡、添加新绘本、适配其他分辨率屏幕）。

### 开源协议与素材来源
- **程序代码、构建/安装/测试脚本**：MIT License（见 [LICENSE](LICENSE)）。
- **项目原创线稿、程序绘制小猫绘本插画、AI 小熊插画**：**CC BY 4.0**。
- **部分认知图标与衍生剪影**：基于 **OpenMoji** 改编，按 **CC BY-SA 4.0** 共享（需保留署名、这些图标衍生文件继续同协议开源）。

逐文件的 OpenMoji 编号映射和完整协议文本见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 与 `LICENSES/`。**本公开版不包含任何禁止素材二次分发的第三方插画**。
