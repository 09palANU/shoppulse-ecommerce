#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
[ -f backend/.env ] || cp backend/.env.example backend/.env
[ -f frontend/.env ] || cp frontend/.env.example frontend/.env
[ -f admin/.env ] || cp admin/.env.example admin/.env
echo "Starting ShopPulse on Backend :5101, Frontend :3101, Admin :4101..."
npm start