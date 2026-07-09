#!/bin/bash
pgrep -f "next-server" > /dev/null 2>&1 || {
  cd /home/z/my-project
  nohup /home/z/my-project/node_modules/.bin/next dev -p 3000 > /home/z/my-project/dev.log 2>&1 &
  disown
}
