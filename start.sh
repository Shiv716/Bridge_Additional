#!/bin/bash
set -e

echo "🌉 Bridge AI Adviser Assistant"
echo "=============================="

if [ -z "$ANTHROPIC_API_KEY" ]; then
  echo "⚠️  Set your API key: export ANTHROPIC_API_KEY='your-key'"
  exit 1
fi

echo "📦 Installing backend..."
cd backend
pip install -r requirements.txt -q
cd ..

echo "📦 Installing frontend..."
cd frontend
npm install --silent
cd ..

echo "🚀 Starting backend on :8000..."
cd backend && python server.py &
BACKEND_PID=$!
sleep 2

echo "🚀 Starting frontend on :5173..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo ""
echo "✅ Bridge is running at http://localhost:5173"
echo "   Press Ctrl+C to stop"

trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null" EXIT
wait
