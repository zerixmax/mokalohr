#!/bin/bash

# Configuration
SERVER="wifikorc@49.12.134.211"
PORT="3497"
DEST="/home/wifikorc/mokalo/"

echo "🚀 Building Astro..."
npm run build

echo "📦 Transferring files to server..."
scp -P $PORT -r dist package.json package-lock.json $SERVER:$DEST

echo "🔄 Restarting server (Manual step)..."
echo "Spoji se na server i pokreni:"
echo "cd $DEST && npm install --production && pm2 restart mokalo" # Primjer za PM2
