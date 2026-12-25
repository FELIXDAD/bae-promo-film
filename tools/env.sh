# Where things are.  Set BAE_BIN to your BAE (0.2.4 or newer) before you start.
#   macOS: /Applications/BAE.app/Contents/MacOS/bae
S=${FILM_DIR:-$(cd "$(dirname "${(%):-%x}")/.." && pwd)}; X=$S/tools; WORK=${FILM_WORK:-/tmp/bae-film}; TT=$WORK/t
export BAE_BIN=${BAE_BIN:-/Applications/BAE.app/Contents/MacOS/bae} BAE_PLUGIN_PATH=$S/plugins FILM_DIR=$S FILM_WORK=$WORK
mkdir -p $TT $WORK/film $WORK/uicache $WORK/states $WORK/home-ui
mk(){ local o=$1; shift; cat $X/lib.jsx.inc $X/cursor.jsx.inc "$@" > $TT/$o.jsx; }
