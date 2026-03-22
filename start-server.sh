#!/bin/bash
# 外卖平台启动脚本
# 在两个独立终端窗口中分别运行：
#   ./start-server.sh   （后端）
#   ./start-client.sh   （前端）

PROJECT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "启动后端服务（端口 3001）..."
cd "$PROJECT_DIR/server"
npx ts-node src/index.ts
