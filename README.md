# 宝宝墨纸乐园 · 宝宝乐园（Kindle 幼儿启蒙插件）

给 **18～36 月龄**宝宝和家长一起玩的 Kindle 墨水屏启蒙应用：大人读出声、宝宝点屏幕，**纯离线、无广告、无付费、无需注册**。

[![Validate](https://github.com/huangxiaoyao/kindle-baby-playground/actions/workflows/validate.yml/badge.svg)](https://github.com/huangxiaoyao/kindle-baby-playground/actions/workflows/validate.yml)

- **仓库地址**：https://github.com/huangxiaoyao/kindle-baby-playground
- **一键安装包下载**：https://github.com/huangxiaoyao/kindle-baby-playground/releases/latest
- **在线试玩（开启 GitHub Pages 后）**：https://huangxiaoyao.github.io/kindle-baby-playground/
- **超详细图文式步骤、排错与转发模板**：[docs/安装与分享指南.md](docs/安装与分享指南.md)

## 适合谁、有什么

- **25 个互动入口**：小熊跳跳、数一数、找影子、孵动物蛋、认一认、找谁呀、点点变魔法（随机 50 种印章）、两步小指令、情绪小帮手、小熊请客等。
- **4 本绘本、35 页全互动**：每页带家长可直接照念的 PEER 共读台词（问一句 → 等 3 秒 → 扩一句），有「玩一玩」2 选 1 小问，读完最后一页可进入「演一演」。
- **墨水屏友好**：一屏一任务、固定底栏、不连续闪动、严格 ES5 与固定 px 样式适配老 Kindle WebKit，提供「刷新清屏」去残影。
- **三种运行方式**：在线网页、电脑局域网离线网页、越狱后 KUAL 全屏离线插件。开发验证机为 **Kindle 8（600×800，固件 5.16.2.1.1，越狱 + KUAL）**。

| 首页 25 个入口 | 绘本阅读与页内互动 | 对话式小问答 |
|---|---|---|
| ![首页](docs/screenshots/home.png) | ![绘本](docs/screenshots/story_cat.png) | ![绘本互动](docs/screenshots/story_quiz.png) |

## 30 秒选择安装方式

| 方式 | 要越狱吗 | 要电脑一直开着吗 | 适合谁 | 入口 |
|---|---|---|---|---|
| **A. 在线网页版** | 否 | 否（首次联网加载，连 Wi-Fi 使用） | 想马上试玩、转发链接给别人 | [查看步骤](#a-在线网页版免越狱最省事) |
| **B. 电脑局域网版** | 否 | 是（电脑与 Kindle 同 Wi-Fi） | 不想越狱、家里随手玩 | [查看步骤](#b-电脑局域网版免越狱离线局域网) |
| **C. KUAL 离线全屏版** | **是** | 否（装进 Kindle 离线运行） | 已越狱、想藏掉浏览器顶栏、长期离线玩 | [查看步骤](#c-kual-离线全屏版已越狱推荐) |

> **关于越狱**：本项目**不提供越狱工具、固件或破解服务**。越狱有变砖、失去保修和 OTA 升级冲突等风险，请先确认自己的 Kindle 型号和固件版本，自行阅读可靠社区教程。

---

## A. 在线网页版（免越狱，最省事）

1. 确认 Kindle 已连上 Wi-Fi。
2. 在 Kindle 主界面点右上角 **`···`** → **「体验版浏览器 / 网络浏览器」**。
3. 地址栏输入（或让家长先在电脑打开，确认 Pages 已启用后转发）：
   ```
   https://huangxiaoyao.github.io/kindle-baby-playground/
   ```
4. 打开后点浏览器右上角 **`···`** → **「为此页添加书签」**，以后从书签一键进入。

**优点**：不用数据线、不用装插件、分享一个链接就能让别人玩。
**限制**：首次加载需要网络；顶部有 Kindle 浏览器工具栏；部分老固件证书链不兼容 GitHub 的 HTTPS（打不开时改用方式 B 或 C）。

---

## B. 电脑局域网版（免越狱，离线局域网）

电脑和 Kindle 连**同一个 Wi-Fi**，用电脑做本地服务器：

### Windows

1. 从 [Releases](https://github.com/huangxiaoyao/kindle-baby-playground/releases/latest) 下载 `baby-playground-v1.9.1-KUAL-USB.zip` 并**完整解压**（不要直接在压缩包预览窗口里双击）。
2. 进入解压后的 `baby-playground` 文件夹，双击 **`start-windows.bat`**。
3. 如果弹出 Windows 防火墙提示，勾选**「专用网络」**并允许访问。
4. 窗口里会直接列出类似 `http://192.168.x.x:8080/` 的网址。
5. 在 Kindle「体验版浏览器」地址栏输入这个网址，打开后按 `···` →「为此页添加书签」。

### macOS / Linux

```bash
cd baby-playground
python3 bin/serve.py --port 8080
# 然后看终端打印的 http://<电脑IP>:8080/
```

> **为什么不用系统默认 `python -m http.server`？** Windows 上的默认 Python 静态服务器有时把 `.js` 返回成 `text/plain`，老 Kindle WebKit 会直接拒绝执行脚本。本项目自带的 `server.ps1` 和 `serve.py` 已强制返回 `application/javascript`。

玩完在电脑上关闭服务窗口（或按 `Ctrl+C`）即可。

---

## C. KUAL 离线全屏版（已越狱，推荐）

### 前置条件

- Kindle 已完成越狱并安装了 **KUAL**（Kindle Unified Application Launcher）。
- 能保持 U 盘模式连接电脑（Windows / macOS / Linux 均可）。

### 方法 1：Windows 一键安装（最简单）

1. 从 [Releases](https://github.com/huangxiaoyao/kindle-baby-playground/releases/latest) 下载 **`baby-playground-v1.9.1-KUAL-USB.zip`**，完整解压。
2. 用 USB 线把 Kindle 连到电脑，确认「此电脑」里出现 Kindle 磁盘（例如 `E:`）。
3. 进入解压目录的 `baby-playground` 文件夹，双击 **`install-windows.bat`**。
   - 脚本会自动寻找 Kindle U 盘；
   - 自动识别不了的，在解压目录打开终端运行：
     ```bash
     python install_to_kindle.py --drive E:
     ```
     把 `E:` 换成你电脑上的实际盘符。
4. 看到 `SUCCESS!` 后，**在系统托盘“安全弹出”Kindle**，拔掉数据线。
5. 在 Kindle 上打开 **KUAL →「宝宝乐园」**。

### 方法 2：手动复制（全平台通用）

1. 下载并解压 `baby-playground-v1.9.1-KUAL-USB.zip`。
2. 把整个 **`baby-playground` 文件夹**复制到 Kindle 根目录的 `extensions` 文件夹里（没有就新建）。
3. 确认最终路径是这样的（**不要多套一层文件夹**）：
   ```
   Kindle盘符/
   └── extensions/
       └── baby-playground/
           ├── config.xml
           ├── menu.json
           ├── app/
           │   └── index.html
           └── bin/
               └── launch_waf.sh
   ```
4. **安全弹出 USB** 并拔线，打开 **KUAL →「宝宝乐园」**。

### 装好后怎么验证、怎么更新

- **正常标志**：KUAL 里出现「宝宝乐园」，点开后进入 25 宫格首页；点右上角「家长说明」能看到「WAF外壳」「样式」等设备信息。
- **如果点开后还是带顶部工具栏的浏览器**：说明 `launch_waf.sh` 自动回退到了系统浏览器。仍可正常玩；想排查 WAF 注册，见 [安装与分享指南 - 常见问题](docs/安装与分享指南.md#七常见问题排查)。
- **以后升级版本**：直接重复上面的覆盖安装步骤即可（启动时会自动把新版 `app/` 同步到内部应用目录）。旧版会由一键脚本自动备份到电脑临时目录。
- **电源键锁屏**：V1.9.1 起默认保留自动锁屏，按电源键可正常锁屏。若需要宝宝连续玩不熄屏，去 **KUAL →「宝宝乐园 · 设置」→「开启防休眠」**；想恢复就点「恢复自动锁屏」。

### 怎么干净卸载

1. 先点 **KUAL →「宝宝乐园 · 设置」→「清理系统注册 (卸载前点此)」**。
2. 再用 USB 连接电脑，删除 `extensions/baby-playground` 文件夹。
3. 安全弹出并重启一次 Kindle（清理 `appreg.db` 后若桌面图标缓存仍在，重启即可消失）。

---

## 分享给别人（直接复制这段）

> 给家里 1.5～3 岁宝宝做了一个 Kindle 墨水屏启蒙小游戏合集「宝宝墨纸乐园」：25 个互动入口、4 本可互动绘本，大人读、宝宝点，无广告纯离线。不越狱可以浏览器试玩，已越狱可用 KUAL 装离线全屏版。源码和详细安装步骤都在这：
> https://github.com/huangxiaoyao/kindle-baby-playground

更详细的**朋友圈 / 微信群 / 小红书分享模板**、**安装后自检清单**、**15 条常见问题排错**都在：[docs/安装与分享指南.md](docs/安装与分享指南.md)。

## 自己改内容、加卡片

- 核心网页在 `baby-playground/app/`：数据结构在 `data.js`，交互逻辑在 `app.js`，样式在 `ink.css`（现代浏览器）与 `ink.px.css`（老 Kindle 固定像素版）。
- **兼容红线**：老 Kindle WebKit 只支持 **ES5**（不要用 `let/const`、箭头函数、模板字符串），新增样式需同步 `ink.css` 和 `ink.px.css`。
- 开发说明、测试与打包命令见 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。欢迎 fork、提 Issue 或 Pull Request。

## 儿童使用提醒

- 建议定位为**亲子共读共玩的道具**，每次 5～10 分钟、家长陪在身边；不要当作哄娃安抚替代品。
- 墨水屏无背光频闪不等于可以无限看屏幕；白天光线不足时仍需保证环境照明。
- Kindle 物理 HOME 键无法被网页完全屏蔽，宝宝乱按退出属于正常现象。

## 开源协议

- **程序代码与脚本**：MIT License（见 [LICENSE](LICENSE)）。
- **原创线稿、原创小猫绘本、AI 小熊插画**：CC BY 4.0。
- **部分图标与衍生剪影**：基于 OpenMoji 改编，采用 CC BY-SA 4.0（需保留署名并同协议共享这些图标衍生文件）。

完整授权文本与逐文件清单见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) 和 `LICENSES/`。公开发布版不含禁止素材二次分发的第三方插画。
