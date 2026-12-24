#!/bin/bash
# Programas que vão dentro do Zeus para Windows (x64): ffmpeg, yt-dlp e Whisper. Corre em Linux (Ubuntu), no GitHub ou aqui.
# Precisa de: g++-mingw-w64-x86-64-posix cmake
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p vendor/ffmpeg-win32-x64/ffmpeg vendor/whisper-win32-x64/whisper vendor/yt-dlp-win32/yt-dlp
T=$(mktemp -d)
curl -sSL --fail -o "$T/ff.gz" https://github.com/eugeneware/ffmpeg-static/releases/download/b6.1.1/ffmpeg-win32-x64.gz
echo "8883a3dffbd0a16cf4ef95206ea05283f78908dbfb118f73c83f4951dcc06d77  $T/ff.gz" | sha256sum -c
gunzip -c "$T/ff.gz" > vendor/ffmpeg-win32-x64/ffmpeg/ffmpeg.exe
curl -sSL --fail -o vendor/yt-dlp-win32/yt-dlp/yt-dlp.exe https://github.com/yt-dlp/yt-dlp/releases/download/2026.10.26/yt-dlp.exe
echo "f5389d3698ecde4ef06f4e6b1ce0294fe9ac1396228c8990b8d3416d6d177a7d  vendor/yt-dlp-win32/yt-dlp/yt-dlp.exe" | sha256sum -c
W=${WHISPER_SRC:-$T/whisper.cpp}
[ -d "$W" ] || git clone --quiet --depth 1 --branch v1.9.5 https://github.com/ggml-org/whisper.cpp "$W"
R="$PWD/scripts/win"
cmake -S "$W" -B "$T/wb" -DCMAKE_TOOLCHAIN_FILE="$R/mingw.cmake" -DCMAKE_BUILD_TYPE=Release -DBUILD_SHARED_LIBS=OFF \
  -DWHISPER_BUILD_TESTS=OFF -DWHISPER_BUILD_SERVER=OFF -DGGML_NATIVE=OFF -DGGML_OPENMP=OFF \
  -DGGML_AVX=ON -DGGML_AVX2=ON -DGGML_FMA=ON -DGGML_F16C=ON -DCMAKE_EXE_LINKER_FLAGS=-static -DCMAKE_C_FLAGS="-include $R/compat.h" > "$T/cmake.log"
cmake --build "$T/wb" -j "$(nproc)" --target whisper-cli > "$T/build.log" 2>&1 || { grep -m5 -i error "$T/build.log"; exit 1; }
x86_64-w64-mingw32-strip -o vendor/whisper-win32-x64/whisper/whisper-cli.exe "$T/wb/bin/whisper-cli.exe"
rm -rf "$T"
ls -la vendor/*win32*/*/
