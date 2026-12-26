#!/bin/sh
# 宝宝墨纸乐园 - 常驻全屏 WAF 启动脚本（已越狱 + KUAL）
# 做法参考社区实测可行的“正规注册”方案：把 app/ 复制到可写分区 /var/local/mesquite/，
# 再往 /var/local/appreg.db 写注册行，最后由 appmgrd 以全屏 WAF 方式拉起。
# 不碰商店缓存，不依赖 Mesquito/KWebBrew；卸载只需 uninstall_waf.sh。
APP_ID="com.baby.inkplayground"
EXT_DIR="/mnt/us/extensions/baby-playground"
SRC_DIR="$EXT_DIR/app"
DEST_DIR="/var/local/mesquite/babyplayground"
DB="/var/local/appreg.db"

# 防休眠开关：默认 0 = 自动锁屏（电源键正常锁屏/休眠）。
# 在 KUAL → 宝宝乐园 · 设置 → 开启防休眠 后会在 bin/nosleep.flag 记住，之后每次启动都保持常亮；
# 点“恢复自动锁屏”删掉 flag，就回到电源键可锁屏。
if [ -f "$EXT_DIR/bin/nosleep.flag" ]; then
  lipc-set-prop com.lab126.powerd preventScreenSaver 1 >/dev/null 2>&1 || true
else
  lipc-set-prop com.lab126.powerd preventScreenSaver 0 >/dev/null 2>&1 || true
fi

# 如果设备有 mesquite、sqlite3 与 appreg.db，就注册成常驻 WAF 并全屏启动
if [ -x /usr/bin/mesquite ] && command -v sqlite3 >/dev/null 2>&1 && [ -f "$DB" ] && [ -f "$SRC_DIR/index.html" ]; then
  # 先备份一次注册表，卸载/回滚时用
  [ -f /mnt/us/appreg.before-baby.bak ] || cp "$DB" /mnt/us/appreg.before-baby.bak

  # 每次启动都同步最新网页文件（以后更新只需覆盖 extensions 里的 app/ 再点一下本菜单）
  mntroot rw >/dev/null 2>&1 || true
  rm -rf "$DEST_DIR"
  mkdir -p "$DEST_DIR"
  cp -rf "$SRC_DIR"/. "$DEST_DIR"/ || true
  chmod -R a+rX "$DEST_DIR" >/dev/null 2>&1 || true
  sync

  sqlite3 "$DB" <<SQL
INSERT OR IGNORE INTO interfaces(interface) VALUES('application');
INSERT OR IGNORE INTO handlerIds(handlerId) VALUES('$APP_ID');
INSERT OR REPLACE INTO properties(handlerId,name,value) VALUES('$APP_ID','command','/usr/bin/mesquite -l $APP_ID -c file://$DEST_DIR/');
INSERT OR REPLACE INTO properties(handlerId,name,value) VALUES('$APP_ID','framework','');
INSERT OR REPLACE INTO properties(handlerId,name,value) VALUES('$APP_ID','unloadPolicy','unloadOnPause');
INSERT OR REPLACE INTO associations(handlerId,interface,contentId,defaultAssoc) VALUES('$APP_ID','application','none','false');
SQL
  sync

  lipc-set-prop com.lab126.appmgrd start "app://$APP_ID/" >/dev/null 2>&1
  if [ $? -eq 0 ]; then
    exit 0
  fi
fi

# 备用方案：直接调用系统浏览器打开本地离线网页
sh "$EXT_DIR/bin/launch_browser.sh"
