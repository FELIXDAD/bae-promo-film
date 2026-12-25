#!/bin/zsh
# Builds the film project from nothing.  build.sh [out.bae]
. "$(dirname "$0")/env.sh"; O=${1:-$WORK/film/BAE宣传片.bae}; mkdir -p ${O:h}; rm -rf $O; cd $TT
{ echo "var ASSETS='${ASSETS:-$S/assets}',FOOT='${FOOT:-$S/footage}',BAE_T0=${BAE_T0:-0.05},BAE_END=${BAE_END:-2.6},HAVE_FILM=$([ -f $S/footage/ui-film.mp4 ] && echo true || echo false),AUDIO='${AUDIO:-$([ -f $S/audio/mix.wav ] && echo $S/audio/mix.wav)}';"; } > $X/paths.jsx.inc
for f in 00-总合成先建 10-曲线与图案 20-用时时间轴 21-四台电脑 23-地球 30-以后 40-弹窗 42-视频网站 50-屏幕内容 05-批量导出 70-协作 80-浏览器 85-片尾 90-总合成; do mk m_${f%%-*} $X/paths.jsx.inc $S/cues.jsx.inc $([ $f = 90-总合成 ] && echo $X/cam.jsx.inc) $S/scenes/$f.jsx; done
python3 $X/jsx.py $O --create m_00.jsx m_10.jsx m_20.jsx m_21.jsx m_23.jsx m_30.jsx m_40.jsx m_42.jsx || exit 1
python3 $X/build_bust.py ${ASSETS:-$S/assets}/marble_bust_01.glb ${ASSETS:-$S/assets}/studio_small_09_2k.exr --project $O --into 2>&1 | tail -1
python3 $X/jsx.py $O m_50.jsx m_05.jsx m_70.jsx m_80.jsx m_85.jsx m_90.jsx
