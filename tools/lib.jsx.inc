// ---- small library for the film (AE-style scripting, runs in BAE through script_run) ----
var BAR=12/7, BEAT=3/7, FPS=60;
function fr(t){return Math.round(t*FPS)/FPS;}
function bar(n){return fr(n*BAR);}
function hex(h){h=h.replace("#","");return [parseInt(h.substr(0,2),16)/255,parseInt(h.substr(2,2),16)/255,parseInt(h.substr(4,2),16)/255];}
// colours: BAE's own four, and the label colours every AE timeline is made of
var K={ink:"#141217",bg:"#17151b",paper:"#f4f1ea",orange:"#ff8a3d",teal:"#2fd2b8",slate:"#5c6684",navy:"#1b1f2e",blue:"#3b6bff",
 red:"#c84444",yellow:"#e9dc52",aqua:"#a9cbc7",pink:"#e8b9cb",lav:"#a9a9ca",peach:"#e9c19d",sea:"#b3c7b3",lblue:"#677de0",green:"#4aa44c",purple:"#8e4ab0",amber:"#e8920d",fuchsia:"#f46dd6",cyan:"#3da2a5",sand:"#a89677",forest:"#1f4a2c",panel:"#1d1d1f",panel2:"#262629",line:"#3a3a3f",dim:"#8a8a92"};
function item(name){for(var i=1;i<=app.project.numItems;i++)if(app.project.item(i).name==name)return app.project.item(i);return null;}
function folder(name){var f=item(name);if(f)return f;return app.project.items.addFolder(name);}
function comp(name,dur,w,h,f){var o=item(name);if(o)o.remove();var c=app.project.items.addComp(name,w||3840,h||2160,1,dur,FPS);c.bgColor=[0,0,0];if(f)c.parentFolder=folder(f);return c;}
function footage(path,name,f){var o=item(name);if(o)return o;var it=app.project.importFile(new ImportOptions(new File(path)));it.name=name;if(f)it.parentFolder=folder(f);return it;}
function solid(c,name,col,w,h){var l=c.layers.addSolid(hex(col),name,w||c.width,h||c.height,1);return l;}
function P(l,n){return l.property("ADBE Transform Group").property("ADBE "+n);}
// ---- keyframes with CSS-style cubic-bezier easing: ease=[x1,y1,x2,y2]
var E={out:[.16,1,.3,1],in_:[.7,0,.84,0],io:[.76,0,.24,1],soft:[.45,0,.22,1],approach:[.18,.88,.28,1],lin:null,snap:[.05,.9,.1,1],back:[.34,1.45,.5,1]};
function kf(p,keys){ // keys: [t, v, ease-into-this-key]
 for(var i=0;i<keys.length;i++)p.setValueAtTime(fr(keys[i][0]),keys[i][1]);
 for(i=1;i<keys.length;i++){var e=keys[i][2];var a=p.nearestKeyIndex(fr(keys[i-1][0])),b=p.nearestKeyIndex(fr(keys[i][0]));
  if(e==="hold"){p.setInterpolationTypeAtKey(a,p.keyInInterpolationType(a),KeyframeInterpolationType.HOLD);continue;}
  if(!e)continue;var dt=fr(keys[i][0])-fr(keys[i-1][0]);var v0=keys[i-1][1],v1=keys[i][1];
  var spatial=(p.propertyValueType==PropertyValueType.TwoD_SPATIAL||p.propertyValueType==PropertyValueType.ThreeD_SPATIAL);
  var n=p.keyInTemporalEase(a).length,o=[],q=[];
  for(var d=0;d<n;d++){var dv;if(spatial){var s=0;for(var m=0;m<v0.length;m++)s+=Math.pow((v1[m]||0)-(v0[m]||0),2);dv=Math.sqrt(s);}else dv=(v0 instanceof Array)?(d<v0.length?v1[d]-v0[d]:0):v1-v0;
   var x1=Math.max(e[0],.001),x2=Math.min(e[2],.999);
   o.push(new KeyframeEase(dv/dt*(e[1]/x1),x1*100));q.push(new KeyframeEase(dv/dt*((1-e[3])/(1-x2)),(1-x2)*100));}
  p.setInterpolationTypeAtKey(a,p.keyInInterpolationType(a),KeyframeInterpolationType.BEZIER);
  p.setInterpolationTypeAtKey(b,KeyframeInterpolationType.BEZIER,p.keyOutInterpolationType(b));
  p.setTemporalEaseAtKey(a,p.keyInTemporalEase(a),o);p.setTemporalEaseAtKey(b,q,p.keyOutTemporalEase(b));}
 return p;}
// ---- shapes
function shape(c,name){var l=c.layers.addShape();l.name=name;return l;}
function root(l){return l.property("ADBE Root Vectors Group");}
function group(parent,name,x,y){var g=parent.addProperty("ADBE Vector Group");g.name=name;var path=[],q=g;if(x!==undefined)gt(g,"Position").setValue([x,y]);return g;}
function gt(g,n){return g.property("ADBE Vector Transform Group").property("ADBE Vector "+(n=="Opacity"?"Group Opacity":n));}
function gc(g){return g.property("ADBE Vectors Group");}
function rect(g,w,h,r,x,y){var s=gc(g).addProperty("ADBE Vector Shape - Rect");s.property("ADBE Vector Rect Size").setValue([w,h]);if(r)s.property("ADBE Vector Rect Roundness").setValue(r);if(x!==undefined)s.property("ADBE Vector Rect Position").setValue([x,y]);return s;}
function ell(g,w,h,x,y){var s=gc(g).addProperty("ADBE Vector Shape - Ellipse");s.property("ADBE Vector Ellipse Size").setValue([w,h||w]);if(x!==undefined)s.property("ADBE Vector Ellipse Position").setValue([x,y]);return s;}
function path(g,v,i,o,closed){var s=gc(g).addProperty("ADBE Vector Shape - Group");var z=new Shape();z.vertices=v;z.inTangents=i||zero(v.length);z.outTangents=o||zero(v.length);z.closed=!!closed;s.property("ADBE Vector Shape").setValue(z);return s;}
function zero(n){var a=[];for(var i=0;i<n;i++)a.push([0,0]);return a;}
function fill(g,col,op){var f=gc(g).addProperty("ADBE Vector Graphic - Fill");f.property("ADBE Vector Fill Color").setValue(col instanceof Array?col:hex(col));if(op!==undefined)f.property("ADBE Vector Fill Opacity").setValue(op);return f;}
function stroke(g,col,w,op){var f=gc(g).addProperty("ADBE Vector Graphic - Stroke");f.property("ADBE Vector Stroke Color").setValue(col instanceof Array?col:hex(col));f.property("ADBE Vector Stroke Width").setValue(w);f.property("ADBE Vector Stroke Line Cap").setValue(2);f.property("ADBE Vector Stroke Line Join").setValue(2);if(op!==undefined)f.property("ADBE Vector Stroke Opacity").setValue(op);return f;}
function trimp(g){return gc(g).addProperty("ADBE Vector Filter - Trim");}
// SVG path data (M L H V C Z, absolute) -> one Shape per subpath, scaled and offset
function svg(d,k,ox,oy){var t=d.match(/[MLHVCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi),i=0,out=[],v=[],a=[],b=[],c=null,x=0,y=0;
 function n(){return parseFloat(t[i++]);}function q(X,Y){return [(X-ox)*k,(Y-oy)*k];}
 function end(cl){if(v.length){if(cl&&v.length>1){var L=v.length-1;if(Math.abs(v[0][0]-v[L][0])<.01&&Math.abs(v[0][1]-v[L][1])<.01){a[0]=a[L];v.pop();a.pop();b.pop();}}var s=new Shape();s.vertices=v;s.inTangents=a;s.outTangents=b;s.closed=cl;out.push(s);}v=[];a=[];b=[];}
 while(i<t.length){if(/[a-z]/i.test(t[i]))c=t[i++];if(c=="Z"||c=="z"){end(true);continue;}
  if(c=="M"){end(false);x=n();y=n();v.push(q(x,y));a.push([0,0]);b.push([0,0]);c="L";}
  else if(c=="L"||c=="H"||c=="V"){if(c!="V")x=n();if(c!="H")y=n();v.push(q(x,y));a.push([0,0]);b.push([0,0]);}
  else if(c=="C"){var x1=n(),y1=n(),x2=n(),y2=n(),X=n(),Y=n();b[b.length-1]=[(x1-x)*k,(y1-y)*k];x=X;y=Y;v.push(q(x,y));a.push([(x2-x)*k,(y2-y)*k]);b.push([0,0]);}}
 end(false);return out;}
function shapes(g,arr){for(var i=0;i<arr.length;i++){var s=gc(g).addProperty("ADBE Vector Shape - Group");s.property("ADBE Vector Shape").setValue(arr[i]);}}
// ---- text
function txt(c,s,size,col,font,just,track){var l=c.layers.addText(s);var p=l.property("ADBE Text Properties").property("ADBE Text Document"),d=p.value;d.resetCharStyle();d.font=font||"NotoSansSC-Medium";d.fontSize=size;d.applyFill=true;d.applyStroke=false;d.fillColor=hex(col||K.paper);d.tracking=track||0;d.justification=just=="l"?ParagraphJustification.LEFT_JUSTIFY:just=="r"?ParagraphJustification.RIGHT_JUSTIFY:ParagraphJustification.CENTER_JUSTIFY;p.setValue(d);return l;}
function fxadd(l,m){return l.property("ADBE Effect Parade").addProperty(m);}
function span(l,a,b){l.inPoint=fr(a);l.outPoint=fr(b);return l;}
function put(c,src,at,a,b,name){var l=c.layers.add(src);l.startTime=fr(at);if(a!==undefined&&a!==null)l.inPoint=fr(a);if(b!==undefined&&b!==null)l.outPoint=fr(b);if(name)l.name=name;return l;}
