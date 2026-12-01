#!/usr/bin/env bash
# 从 lore git 抓指定列表最新分片，按 message-id 子串匹配导出邮件全文
# 用法: dump-by-mid.sh <list> <mid-substr> <outdir> [depth]
set -euo pipefail
LIST="$1"; KEY="$2"; OUT="$3"; DEPTH="${4:-600}"

TMP="$(mktemp -d)"; cd "$TMP"; git init -q .
MAX=0; miss=0
for i in $(seq 0 60); do
  ok=0
  for t in 1 2 3; do
    if GIT_TERMINAL_PROMPT=0 timeout 20 git ls-remote "https://lore.kernel.org/$LIST/$i/" 2>/dev/null | grep -q 'refs/heads/master'; then ok=1; break; fi
    sleep 1
  done
  if [ "$ok" -eq 1 ]; then MAX=$i; miss=0; else miss=$((miss+1)); [ "$miss" -ge 2 ] && break; fi
done
echo "[$LIST] max shard: $MAX" >&2

ok=0
for try in 1 2 3; do
  if GIT_TERMINAL_PROMPT=0 git -c http.lowSpeedLimit=1000 -c http.lowSpeedTime=60 \
       fetch -q --depth="$DEPTH" "https://lore.kernel.org/$LIST/$MAX/" master 2>/dev/null; then ok=1; break; fi
  sleep 3
done
[ "$ok" -eq 1 ] || { echo "[$LIST] fetch FAILED" >&2; exit 1; }
REF=FETCH_HEAD

mkdir -p "$OUT"
count=0
# 批量提取每个 commit 的 blob 的 Message-Id，匹配则导出
while read -r c; do
  blob="$(git ls-tree "$c" --format='%(objectname)' 2>/dev/null | head -1)"
  [ -n "$blob" ] || continue
  mid="$(git cat-file -p "$blob" 2>/dev/null | sed -n 's/^[Mm]essage-[Ii][Dd]:[[:space:]]*<\([^>]*\)>.*/\1/p' | head -1)"
  case "$mid" in
    *"$KEY"*)
      subj="$(git show -s --format=%s "$c")"
      echo "[$LIST] $mid :: $subj" >&2
      git cat-file -p "$blob" > "$OUT/$mid.txt"
      count=$((count+1));;
  esac
done < <(git log --format=%H "$REF")
echo "[$LIST] exported $count files" >&2
