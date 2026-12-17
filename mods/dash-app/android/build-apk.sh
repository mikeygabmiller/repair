#!/usr/bin/env bash
# Build the signed Accord Dash APK: ./build-apk.sh  ->  dist/accord-dash-<version>.apk
# Needs JDK 17+ and the Android SDK (ANDROID_HOME, or sdk.dir in local.properties). See ../README.md.
set -euo pipefail
cd "$(dirname "$0")"
python3 ../build.py
./gradlew --no-daemon -q assembleRelease
v=$(grep -m1 "versionName" app/build.gradle | sed "s/.*'\(.*\)'.*/\1/")
mkdir -p dist
cp app/build/outputs/apk/release/app-release.apk "dist/accord-dash-$v.apk"
echo "dist/accord-dash-$v.apk"
