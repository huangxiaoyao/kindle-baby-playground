#!/bin/sh
# 卸载前清理 appreg.db 中的注册项、删除复制到 /var/local 的应用副本，并恢复自动休眠
APP_ID="com.baby.inkplayground"
DB="/var/local/appreg.db"
DEST_DIR="/var/local/mesquite/babyplayground"

lipc-set-prop com.lab126.powerd preventScreenSaver 0 >/dev/null 2>&1
rm -f /mnt/us/extensions/baby-playground/bin/nosleep.flag 2>/dev/null

mntroot rw >/dev/null 2>&1 || true
if command -v sqlite3 >/dev/null 2>&1 && [ -f "$DB" ]; then
  sqlite3 "$DB" <<SQL
DELETE FROM associations WHERE handlerId='$APP_ID';
DELETE FROM properties WHERE handlerId='$APP_ID';
DELETE FROM handlerIds WHERE handlerId='$APP_ID';
SQL
fi
rm -rf "$DEST_DIR"
sync
