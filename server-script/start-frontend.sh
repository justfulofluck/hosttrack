#!/bin/bash

# Create log directory if it doesn't exist
mkdir -p frontend-log

cd hosttrack-frontend

# Check for daemon mode flag
if [ "$1" == "--daemon" ]; then
    echo "Starting frontend in daemon mode on port 5001..."
    nohup npm run dev -- --port 5001 > ../frontend-log/frontend.log 2>&1 &
    echo $! > ../frontend-log/frontend.pid
    echo "Frontend started with PID: $(cat ../frontend-log/frontend.pid)"
else
    echo "Starting frontend on port 5001..."
    npm run dev -- --port 5001
fi