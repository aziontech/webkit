#!/usr/bin/env bash
set -u
log="${EMULATOR_LOG:-/tmp/emulator.log}"
adb start-server >/dev/null 2>&1
emulator -avd pixel -no-window -no-audio -no-boot-anim -no-snapshot -no-metrics -memory "${EMULATOR_MEMORY:-4096}" \
  -gpu "${EMULATOR_GPU:-lavapipe}" >"$log" 2>&1 &
emulator_pid=$!
booted() { [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; }
until booted; do
  if ! kill -0 "$emulator_pid" 2>/dev/null || [ "$SECONDS" -gt 420 ]; then
    echo "The emulator did not start (${SECONDS} s):"
    tail -20 "$log"
    exit 1
  fi
  sleep 1
done
echo "The emulator is ready after ${SECONDS} s."
"$@"
code=$?
adb emu kill >/dev/null 2>&1
exit "$code"
