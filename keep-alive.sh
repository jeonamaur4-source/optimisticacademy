#!/bin/bash
# Check if server is running, if not start it
if ! curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/ 2>/dev/null | grep -q "200"; then
  pkill -9 -f "next" 2>/dev/null
  sleep 1
  cd /home/z/my-project
  nohup /home/z/my-project/node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
  echo "[$(date)] Server restarted" >> /tmp/server-restarts.log
fi
