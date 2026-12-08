#!/bin/bash
# 用法: DEEPSEEK_API_KEY=sk-xxx ADMIN_KEY=你的管理密码 bash start.sh
# 休眠唤醒后重新运行本脚本即可；数据在 data/db.json，不会丢
cd "$(dirname "$0")"
pkill -f "node server.js" 2>/dev/null
nohup node server.js >> app.log 2>&1 &
echo "已启动 http://localhost:${PORT:-3000}"
