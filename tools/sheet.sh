#!/bin/zsh
# sheet.sh project comp out.jpg cols f1 f2 …   contact sheet of frames (quarter size), two at a time
P=$1 C=$2 O=$3 N=$4; shift 4; D=$(mktemp -d); i=0
for f in "$@"; do "$BAE_BIN" render -c "$C" --frame $f --resolution ${RES:-quarter} --alpha background -o $D/$(printf %03d $i).png "$P" >/dev/null 2>$D/$i.err & i=$((i+1)); (( i % 3 == 0 )) && wait; done; wait
ffmpeg -v error -y -framerate 1 -pattern_type glob -i "$D/*.png" -vf "scale=${W:-800}:-1,tile=${N}x$(( (i+N-1)/N ))" -frames:v 1 -q:v 3 $O; cat $D/*.err | grep -v "^$" | sort | uniq -c | head -5; rm -rf $D
