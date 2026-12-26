#!/bin/sh
# 宝宝墨纸乐园 - 系统浏览器离线启动脚本（备用方案）
APP_URL="file:///mnt/us/extensions/baby-playground/app/index.html"

# 防休眠开关：默认 0 = 自动锁屏；在 KUAL「开启防休眠」后有 nosleep.flag 记住，保持常亮
if [ -f "/mnt/us/extensions/baby-playground/bin/nosleep.flag" ]; then
  lipc-set-prop com.lab126.powerd preventScreenSaver 1 >/dev/null 2>&1 || true
else
  lipc-set-prop com.lab126.powerd preventScreenSaver 0 >/dev/null 2>&1 || true
fi
lipc-set-prop com.lab126.appmgrd start app://com.lab126.browser >/dev/null 2>&1 || true
sleep 1
lipc-set-prop com.lab126.browser gotoURL "$APP_URL" >/dev/null 2>&1 || true
