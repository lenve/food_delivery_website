#!/bin/bash
# 外卖平台启动脚本
# 在两个独立终端窗口中分别运行：
#   ./start-server.sh   （后端）
#   ./start-client.sh   （前端）

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "启动前端开发服务器（端口 5173）..."
cd "$PROJECT_DIR/client"
npx vite --port 5173
