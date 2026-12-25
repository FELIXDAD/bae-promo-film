"""The 3D shot: a marble bust turns between big flat letters behind it and a line of text that crosses in front.
  python3 build_model_hero.py <model.glb> <hdri.exr> --project hero.bae [--calls calls.jsonl] [--without-model]
Everything is written into the project itself (bae-issues.md 13). Comps:
  model_hero   3840x2160, 60 fps, 8 s: the output, `scene` at 50 %. BAE 0.2.0 draws models without antialiasing (issue 18)
  scene        twice that size: camera, letters, model, lights, text line
  silhouette   the model alone, same camera and movement: track matte that turns the text black where it crosses the model
  letters      "BAE" at output size (at twice the size BAE cannot draw it in one piece)
The model keeps the size and place BAE gives it when it is dropped into the comp; the camera stands close instead.
--without-model leaves the model layer out of `scene` (for the recording in which it is dropped in by hand)."""
import argparse, json, os, shutil, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from baemcp import Bae  # noqa: E402

JS = r'''
var S=2, W=3840*S, H=2160*S, D=8, FPS=60, DIST=655, CY=%(up)f;                 // camera distance in model pixels; CY: height of the model's middle in the frame
function T(l,p){ return l.property("ADBE Transform Group").property("ADBE "+p); }
function centred(l){ var r=l.sourceRectAtTime(0,false); T(l,"Anchor Point").setValue([r.left+r.width/2,r.top+r.height/2,0]); return r; }
function text(c,name,str,font,size,col,track){ var l=c.layers.addText(str), d=l.property("ADBE Text Properties").property("ADBE Text Document"), v=d.value; l.name=name; v.resetCharStyle(); v.font=font; v.fontSize=size; v.fillColor=col; v.applyFill=true; v.applyStroke=false; v.tracking=track; d.setValue(v); return l; }
function E(s,n){ return [new KeyframeEase(s,n)]; }
var glb=app.project.importFile(new ImportOptions(new File(%(glb)s))), hdr=app.project.importFile(new ImportOptions(new File(%(hdr)s))), A=app.project.items;

var lc=A.addComp("色环",3840,2160,1,D,FPS); (function(){ var C=[[2060,[1,.541,.239]],[1560,[.957,.945,.918]],[1080,[.184,.824,.722]]]; for (var i=0;i<3;i++){ var l=lc.layers.addShape(); l.name="环 "+(i+1);
  var g=l.property("ADBE Root Vectors Group").addProperty("ADBE Vector Group"), q=g.property("ADBE Vectors Group"); q.addProperty("ADBE Vector Shape - Ellipse").property("ADBE Vector Ellipse Size").setValue([C[i][0],C[i][0]]); q.addProperty("ADBE Vector Graphic - Fill").property("ADBE Vector Fill Color").setValue(C[i][1]);
  T(l,"Position").setValue([1920,1080]); T(l,"Scale").expression="var B=12/28;var s=time/(4*B)-"+(i*.12)+",f=s-Math.floor(s);var k=100+5*Math.sin(f*Math.PI*2);[k,k]"; } })();

var P;                                                                              // where BAE puts the model: its middle, seen from the comp's centre
function stage(name){ var c=A.addComp(name,W,H,1,D,FPS); c.bgColor=[.09,.082,.106]; try { c.renderer="ADBE Advanced 3d"; } catch (e) {} return c; }
function model(c){ var m=c.layers.add(glb); m.name="model"; P=T(m,"Position").value; var R=T(m,"Rotate Y"), KT=[0,2.7,5.2,8], KV=[%(angles)s]; for (var i=0;i<4;i++) R.setValueAtTime(KT[i],KV[i]);
  var v=(KV[2]-KV[1])/2.5; R.setTemporalEaseAtKey(1,E(14,20),E(14,20)); R.setTemporalEaseAtKey(2,E(v,55),E(v,33)); R.setTemporalEaseAtKey(3,E(v,33),E(v,55)); R.setTemporalEaseAtKey(4,E(14,20),E(14,20));   // side, lingers frontal, other side
  T(m,"Scale").setValueAtTime(0,[100,100,100]); T(m,"Scale").setValueAtTime(D,[103,103,103]); return m; }
function camera(c){ var q=c.layers.addCamera("camera",[W/2,H/2]); T(q,"Position").setValue([P[0],P[1]-CY,-DIST]); }

var sil=stage("剪影"); model(sil); camera(sil);
var c=stage("胸像场景"), X=P[0], Y=P[1]-CY;                                            // X, Y: the camera's axis
var bk=c.layers.add(lc), z=77, kb=(DIST+z)/(5333.33)*100; bk.name="色环"; bk.threeDLayer=true; T(bk,"Scale").setValue([kb,kb,kb]); T(bk,"Position").setValue([X,Y,z]);
model(c); camera(c);
// the text: two copies, white outside the model, black in front of it (matte: the model's silhouette)
var mt=c.layers.add(sil), zf=-66, kf=(DIST+zf)/5333.33*100, half=(1920+%(size)f*3.1)*kf/100, LY=Y+(%(liney)f-1080)*kf/100; mt.name="剪影（遮罩）"; mt.enabled=false;
function line(name,col,type){ var l=text(c,name,%(line)s,%(font)s,%(size)f,col,40); centred(l); l.threeDLayer=true; T(l,"Scale").setValue([kf,kf,kf]); var q=T(l,"Position");
  q.setValueAtTime(2.35,[X+half,LY,zf]); q.setValueAtTime(3.95,[X,LY,zf]); q.setValueAtTime(5.55,[X-half,LY,zf]);
  var fast=half/1.6*1.45, slow=half/1.6*.5; q.setTemporalEaseAtKey(1,E(fast,20),E(fast,30)); q.setTemporalEaseAtKey(2,E(slow,45),E(slow,45)); q.setTemporalEaseAtKey(3,E(fast,30),E(fast,20)); l.setTrackMatte(mt,type); return l; }

var e=c.layers.add(hdr); e.enabled=false; e.name="hdri"; e.moveToEnd();
function L(n,p){ var q=c.layers.addLight(n,[W/2,H/2]); if (p){ T(q,"Position").setValue([X+p[0],Y+p[1],p[2]]); } return q; }
L("env"); L("rim",[275,-99,473]); var key=L("key",[-330,-429,-187]);                 // the white light moves slowly: highlights and shadows slide over the marble
T(key,"Position").setValueAtTime(0,[X-330,Y-429,-187]); T(key,"Position").setValueAtTime(D,[X-121,Y-473,-275]);
L("fill neck",[-60,330,-330]);                                                        // from below: opens the shadow under the chin, so the black text stays readable

var o=A.addComp("80 三维胸像",3840,2160,1,D,FPS), n=o.layers.add(c); o.bgColor=[.09,.082,.106]; T(n,"Scale").setValue([50,50]); var sb=o.layers.addSolid([.09,.082,.106],"底",3840,2160,1); sb.moveToEnd(); X+","+Y;
'''


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("glb"); ap.add_argument("hdr"); ap.add_argument("--project", required=True); ap.add_argument("--calls"); ap.add_argument("--into", action="store_true", help="add the comps to an existing project"); ap.add_argument("--without-model", action="store_true")
    ap.add_argument("--up", type=float, default=136); ap.add_argument("--angles", default="-88,-14,-2,64"); ap.add_argument("--line", default="同一个合成"); ap.add_argument("--font", default="NotoSansSC-Medium")
    ap.add_argument("--size", type=float, default=203, help="height of the characters in the output, pixels"); ap.add_argument("--line-y", type=float, default=1586); ap.add_argument("--fill", type=float, default=30); a = ap.parse_args()
    into = os.path.exists(a.project) and a.into
    if not into and os.path.isdir(a.project): shutil.rmtree(a.project)
    elif not into and os.path.exists(a.project): os.remove(a.project)
    b = Bae(project=a.project, create=not into, quiet=True, autosave=True, calls_log=a.calls, session="model-hero", extra_args=("--permission", "any-layer")); b.call("sublayer_set_edit_target", {"id": "root"})
    t, _ = b.call("script_run", {"source": JS % {"glb": json.dumps(os.path.abspath(a.glb)), "hdr": json.dumps(os.path.abspath(a.hdr)), "up": a.up, "angles": a.angles, "line": json.dumps(a.line, ensure_ascii=False), "font": json.dumps(a.font), "size": a.size, "liney": a.line_y}}, check=False)
    r = json.loads(t).get("output"); print(r); axis = [float(v) for v in r["result"].split(",")]; path = {}
    for c in ("胸像场景", "剪影"):                 # BAE makes the path names itself: find the layers by their display names
        m = json.loads(b.call("prim_find", {"name": c, "limit": 40})[0])["matches"]; root = next(x["path"] for x in m if x["type"] == "Comp")
        for x in json.loads(b.call("prim_find", {"name": "*", "under": root + "/layers", "limit": 200})[0])["matches"]: path.setdefault((c, x["name"]), x["path"])
    for c in ("胸像场景", "剪影"): b.call("camera_set_settings", {"layer": path[c, "camera"], "zoom": 10666.67})
    for c, l in (("胸像场景", "camera"), ("剪影", "camera"), ("胸像场景", "key"), ("胸像场景", "rim"), ("胸像场景", "fill neck")):      # what they point at (BAE's scripting has no access to it)
        b.call("attr_set", {"path": path[c, l], "attr": "transform:point_of_interest", "value": {"type": "vec3", "value": [*axis, 0.0]}})
    white = [.82, .88, 1, 1]                       # slightly cool: takes most of the marble's yellow out
    b.call("light_set_settings", {"layer": path["胸像场景", "env"], "light_type": "environment", "intensity": .26, "color": white}); b.call("attr_set", {"path": path["胸像场景", "env"], "attr": "light:source", "value": {"type": "prim_ref", "value": path["胸像场景", "hdri"]}})
    b.call("light_set_settings", {"layer": path["胸像场景", "key"], "light_type": "parallel", "intensity": 170.0, "color": white, "casts_shadows": True}); b.call("light_set_settings", {"layer": path["胸像场景", "rim"], "light_type": "parallel", "intensity": 380.0, "color": [.2314, .4196, 1, 1]})
    b.call("light_set_settings", {"layer": path["胸像场景", "fill neck"], "light_type": "parallel", "intensity": a.fill, "color": white})
    for l in ("色环",): b.call("attr_set", {"path": path["胸像场景", l], "attr": "material:accepts_lights", "value": {"type": "bool", "value": False}})
    if a.without_model: b.call("layer_delete", {"layers": [path["胸像场景", "model"]]})
    b.close()


if __name__ == "__main__": main()
