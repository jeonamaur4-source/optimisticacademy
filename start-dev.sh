#!/bin/bash
# Watchdog script that keeps the dev server running
cd /home/z/my-project
while true; do
  # Check if next-server is running
  if ! pgrep -f "next-server" > /dev/null 2>&1; then
    echo "[$(date)] Starting dev server..."
    pkill -9 -f "next dev" 2>/dev/null
    sleep 1
    nohup /home/z/my-project/node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
    echo "[$(date)] Dev server started with PID $!"
  fi
  sleep 5
done
