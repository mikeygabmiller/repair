#!/usr/bin/env bash
# Test the math, then build the signed APK into ../dist/. Needs JDK 17+, Node and the Android SDK (ANDROID_HOME).
set -euo pipefail
cd "$(dirname "$0")"
node ../test/run.js
./gradlew --no-daemon -q lintRelease assembleRelease
v=$(grep -m1 "versionName" app/build.gradle | sed "s/.*'\(.*\)'.*/\1/")
mkdir -p ../dist && cp app/build/outputs/apk/release/app-release.apk "../dist/shake-detective-$v.apk"
echo "dist/shake-detective-$v.apk"
