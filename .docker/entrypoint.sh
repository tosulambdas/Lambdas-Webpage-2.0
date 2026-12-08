#!/bin/bash
set -e

cd /usr/src/app

echo "Contents:"
echo ""
ls
echo ""

bundle check || bundle install

exec bundle exec jekyll serve \
  --livereload \
  --force_polling \
  --trace \
  --host=0.0.0.0 \
  --port=4000