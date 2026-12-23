#!/usr/bin/env bash
# Rebuild the data from the notes, test it, then build the signed APK into ../dist/. Needs JDK 17+, Node, Python and the Android SDK (ANDROID_HOME).
set -euo pipefail
cd "$(dirname "$0")"
python3 ../build.py
node ../test/run.js
./gradlew --no-daemon -q lintRelease assembleRelease
v=$(grep -m1 "versionName" app/build.gradle | sed "s/.*'\(.*\)'.*/\1/")
mkdir -p ../dist && cp app/build/outputs/apk/release/app-release.apk "../dist/accord-garage-$v.apk"
echo "dist/accord-garage-$v.apk"
