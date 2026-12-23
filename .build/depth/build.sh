#!/bin/sh
# From repository root with three@0.170.0 and esbuild available.
set -eu
"${ESBUILD:-esbuild}" .build/depth/main.js --bundle --format=iife --target=es2019 --minify --outfile=hp/depth.js --legal-comments=inline
# The bundled shader strings include indentation at the end of empty GLSL lines.
node -e "const fs=require('node:fs'), file='hp/depth.js'; fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/[ \\t]+$/gm,''))"
