#!/bin/bash
cd /home/z/my-project

# Start dev server if not running
start_dev() {
  if ! pgrep -f "next-server" > /dev/null 2>&1; then
    /home/z/my-project/node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
    echo "[$(date)] Dev server started (PID $!)"
  fi
}

# Start live session service if not running
start_live() {
  if ! pgrep -f "live-session-service" > /dev/null 2>&1; then
    cd /home/z/my-project/mini-services/live-session-service
    bun run dev > /tmp/live-service.log 2>&1 &
    echo "[$(date)] Live service started (PID $!)"
    cd /home/z/my-project
  fi
}

start_dev
start_live

# Keep running - check every 10 seconds
while true; do
  sleep 10
  start_dev
  start_live
done
