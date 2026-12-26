#!/bin/sh
# 1 = 开启防休眠(屏幕常亮、电源键不锁屏), 0 = 恢复自动锁屏(电源键可锁屏)
# 选择会被记住：1 时写入 bin/nosleep.flag，0 时删掉；
# 每次打开宝宝乐园(launch_waf.sh / launch_browser.sh)和重启 Kindle 后都按它生效。
EXT_DIR=/mnt/us/extensions/baby-playground
FLAG="$EXT_DIR/bin/nosleep.flag"
VAL="${1:-1}"
if [ "$VAL" = "1" ]; then
  touch "$FLAG" 2>/dev/null || true
else
  rm -f "$FLAG" 2>/dev/null || true
fi
lipc-set-prop com.lab126.powerd preventScreenSaver "$VAL" >/dev/null 2>&1 || true
