#!/bin/bash
# 安装 git hooks（使 commit 自动部署、提交前跑门禁；hook 本体被 git 跟踪，可复现）
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(dirname "$DIR")"
mkdir -p "$ROOT/.git/hooks"

for H in post-commit pre-commit commit-msg; do
  if [ -f "$DIR/git-hooks/$H" ]; then
    cp "$DIR/git-hooks/$H" "$ROOT/.git/hooks/$H"
    chmod +x "$ROOT/.git/hooks/$H"
    echo "✓ $H hook 已安装（来自 scripts/git-hooks/）"
  fi
done
