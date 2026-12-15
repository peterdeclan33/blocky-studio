#!/bin/sh
# Browser for renders without a GPU: the preinstalled headless shell with Chrome's GPU watchdog turned off. On a busy
# CPU one software-drawn frame can outlast the watchdog, which then restarts the GPU process; the WebGL context is
# lost and every later frame comes out black or white without an error. Pass this file as --browser-executable.
exec /opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell "$@" --disable-gpu-watchdog
