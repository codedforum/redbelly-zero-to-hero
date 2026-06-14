#!/usr/bin/env bash
# Regenerate the portal's lesson content from the canonical module READMEs.
# The portal renders these Markdown files; keeping them in sync means the
# website always shows the exact same curriculum that lives in the repo.
set -e
cd "$(dirname "$0")"
mkdir -p content
cp ../module-1-environment-setup/README.md      content/m1.md
cp ../module-2-first-contract/README.md         content/m2.md
cp ../module-3-state-management/README.md       content/m3.md
cp ../module-4-access-control/README.md         content/m4.md
cp ../module-5-real-world-integration/README.md content/m5.md
echo "Synced 5 lessons into portal/content/"
