#!/bin/bash

# 清理旧进程
pkill -f "node dist/index.js" 2>/dev/null || true
pkill -f "vite.*5173" 2>/dev/null || true
sleep 1

cd /Users/javaboy/CodeBuddy/food_delivery_website

echo "[$(date)] 启动后端服务..."
cd server
nohup node dist/index.js > /tmp/backend.log 2>&1 &
BACKEND_PID=$!
echo $BACKEND_PID > /tmp/backend.pid.txt

echo "[$(date)] 启动前端服务..."
cd ../client
nohup npx vite --port 5173 > /tmp/frontend.log 2>&1 &
FRONTEND_PID=$!
echo $FRONTEND_PID > /tmp/frontend.pid.txt

echo "[$(date)] 服务已启动"
echo "后端 PID: $BACKEND_PID"
echo "前端 PID: $FRONTEND_PID"

sleep 6

# 长期监控和自动重启
while true; do
  if ! kill -0 $BACKEND_PID 2>/dev/null; then
    echo "[$(date)] 后端进程已退出，重启..."
    cd /Users/javaboy/CodeBuddy/food_delivery_website/server
    nohup node dist/index.js >> /tmp/backend.log 2>&1 &
    BACKEND_PID=$!
    echo $BACKEND_PID > /tmp/backend.pid.txt
  fi
  
  if ! kill -0 $FRONTEND_PID 2>/dev/null; then
    echo "[$(date)] 前端进程已退出，重启..."
    cd /Users/javaboy/CodeBuddy/food_delivery_website/client
    nohup npx vite --port 5173 >> /tmp/frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo $FRONTEND_PID > /tmp/frontend.pid.txt
  fi
  
  sleep 30
done
