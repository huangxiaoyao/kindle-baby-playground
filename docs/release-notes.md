## 宝宝墨纸乐园（宝宝乐园）{{TAG}}

给 **18～36 月龄**宝宝和家长一起玩的 Kindle 墨水屏启蒙应用：**25 个互动入口 + 4 本绘本 35 页全互动**，纯离线、无广告、无需注册。

---

### 下载哪个包？

| 你的需求 | 下载这个文件 | 拿到后怎么做 |
|---|---|---|
| **已越狱 + KUAL**（推荐离线全屏） | `baby-playground-v1.9.1-KUAL-USB.zip` | 完整解压 → Windows 双击 `baby-playground/install-windows.bat`；或手动把 `baby-playground` 整个文件夹复制到 Kindle 的 `extensions/` 下 → 安全弹出 USB → KUAL 点「宝宝乐园」 |
| **不越狱，电脑局域网玩** | `baby-playground-v1.9.1-KUAL-USB.zip` | 完整解压后双击 `baby-playground/start-windows.bat`，按窗口提示在 Kindle 浏览器输入 `http://电脑IP:8080/`（内置正确 JS MIME） |
| **部署到自己的静态网站** | `baby-playground-v1.9.1-web.zip` | 压缩包根目录直接就是 `index.html`，上传到任意静态 Web 空间即可 |
| **不越狱，直接在线试玩** | 不用下载 | Kindle 连 Wi-Fi 打开「体验版浏览器」，访问 **https://huangxiaoyao.github.io/kindle-baby-playground/** ，添加书签即可 |
| **核对文件完整性** | `SHA256SUMS.txt` | 校验下载的 zip 的 SHA-256 是否一致 |

### 三步快速安装（KUAL 离线全屏版）

1. 下载并**完整解压** `baby-playground-v1.9.1-KUAL-USB.zip`（不要直接在压缩包预览窗口双击）。
2. USB 连接 Kindle：Windows 进入 `baby-playground` 双击 `install-windows.bat`；Mac/Linux 把整个 `baby-playground` 文件夹复制到 `Kindle盘符/extensions/` 下。
3. 安全弹出 USB 并拔线 → Kindle 打开 **KUAL → 宝宝乐园**。

**卸载**：先点 KUAL →「宝宝乐园 · 设置」→「清理系统注册」，再删掉 `extensions/baby-playground` 文件夹并重启 Kindle。

> **电源键锁屏**：本版默认恢复正常自动锁屏（电源键可正常锁屏）。若要连续陪玩不熄屏，可在 KUAL「宝宝乐园 · 设置」里手动开启防休眠。

📖 **完整图文式步骤、月龄推荐、卸载说明与常见问题排查**：见压缩包内的 `宝宝乐园-安装与分享指南.md`，或在线阅读 https://github.com/huangxiaoyao/kindle-baby-playground/blob/main/docs/安装与分享指南.md

### 本版说明

- 修正默认电源键防休眠逻辑并保留防休眠记忆开关。
- Windows 局域网脚本强制使用正确的 JavaScript MIME（避免 Python 默认 `text/plain` 导致老 Kindle 不执行 JS）。
- 公开分发版中 3 本小猫绘本换为项目程序绘制的原创插画，附可复现生成脚本；不捆绑禁止二次分发的第三方素材。
- 授权：代码 MIT；原创插画 CC BY 4.0；OpenMoji 衍生图标/剪影 CC BY-SA 4.0（详见压缩包内 `THIRD_PARTY_NOTICES.md`）。
