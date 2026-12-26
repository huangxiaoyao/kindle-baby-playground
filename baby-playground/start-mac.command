#!/bin/bash
cd "$(dirname "$0")" || exit 1
echo "正在启动宝宝乐园局域网服务（Mac 需已安装 python3）..."
exec python3 "./bin/serve.py" --port 8080 --dir "./app"
