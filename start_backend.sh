#!/bin/bash

# Create log directory if it doesn't exist
mkdir -p backend-log

cd hosttrack-backend
source hosttrack/bin/activate

# Check for daemon mode flag
if [ "$1" == "--daemon" ]; then
    echo "Starting backend in daemon mode on port 3001..."
    nohup python3 app.py --port 3001 > ../backend-log/backend.log 2>&1 &
    echo $! > ../backend-log/backend.pid
    echo "Backend started with PID: $(cat ../backend-log/backend.pid)"
else
    echo "Starting backend on port 3001..."
    python3 app.py --port 3001
fi