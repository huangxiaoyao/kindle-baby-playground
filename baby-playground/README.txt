宝宝墨纸乐园 / 宝宝乐园（V1.9.1 开源版）
========================================

适用：18～36 月龄亲子共读共玩；针对 600×800 Kindle 墨水屏优化，纯离线运行。

一、电脑先试玩
  直接双击 app/index.html，或双击 start-windows.bat（Windows）/ start-mac.command（Mac）。

二、免越狱：Kindle 浏览器局域网打开
  1. 电脑与 Kindle 连同一个 Wi-Fi。
  2. 双击 start-windows.bat，按窗口提示在 Kindle「体验版浏览器」输入 http://电脑IP:8080/ 。
     本服务已强制返回正确的 JavaScript MIME，老 Kindle WebKit 可正常执行脚本。

三、已越狱 + KUAL：全屏离线运行（推荐）
  方式 A（一键安装，Windows）：双击本目录里的 install-windows.bat，脚本会自动寻找 Kindle U 盘。
  方式 B（手动复制）：把整个 baby-playground 文件夹复制到 Kindle 根目录 extensions/ 下
    （最终路径：Kindle盘符\extensions\baby-playground\config.xml）。

  安装后：安全弹出 USB → Kindle 打开 KUAL → 点「宝宝乐园」。
  「宝宝乐园 · 设置」里可切换：
    - 用系统浏览器打开（备用）
    - 开启防休眠 / 恢复自动锁屏（默认恢复自动锁屏，电源键可正常锁屏）
    - 清理系统注册（删除扩展前点此）

四、开源与素材说明
  - 代码：MIT License
  - 原创线稿、程序绘制小猫绘本、AI 小熊插画：CC BY 4.0
  - 部分图标及衍生剪影基于 OpenMoji 改编：CC BY-SA 4.0
  - 完整源码、安装脚本、素材清单与问题反馈：
    https://github.com/huangxiaoyao/kindle-baby-playground
