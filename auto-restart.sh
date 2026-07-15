#!/bin/bash
# Check if server is running, if not restart it
HTTP=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null)
if [ "$HTTP" != "200" ]; then
  pkill -9 -f "next" 2>/dev/null
  sleep 1
  cd /home/z/my-project
  nohup /home/z/my-project/node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
  sleep 5
  echo "[$(date)] Server restarted" >> /tmp/auto-restart.log
fi
