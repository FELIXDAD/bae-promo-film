// ---- the camera in front of the screens (Screen Camera plug-in) and its moves
var b=BEAT,i,j,F="镜头",SC="film.screen-camera/screen-camera";
var N={aim:1,w:2,yaw:3,pitch:4,roll:5,fov:6,focus:7,shift:8,ap:9,shake:10,sx:11,sy:12,lcd:13,stripes:14,moire:15,site:16,bayer:17,screens:18,gap:19,bezel:20,desk:21,black:22,glare:23,gx:24,gy:25,dust:26,band:27,exp:28,glow:29,ca:30,dist:31,vig:32,grain:33};
var BASE={fov:30,ap:90,shake:.5,lcd:1.5,moire:.9,stripes:.6,exp:1.05,glare:.45,black:.3,vig:16,grain:9,band:1.6,dust:.4,desk:200};
function cam(l,k){var e=fxadd(l,SC);e.name="拍屏相机";for(var q in BASE)if(k[q]===undefined)e.property(N[q]).setValue(BASE[q]);
 for(q in k){var p=e.property(N[q]),v=k[q];if(v instanceof Array&&v[0] instanceof Array)kf(p,v);else p.setValue(v);}
 // whip pans smear: half a frame of the aim's own movement
 var s='var a=effect("拍屏相机")(1),d=thisComp.frameDuration*.25;(a.valueAtTime(time+d)-a.valueAtTime(time-d))';e.property(N.sx).expression=s+'[0]';e.property(N.sy).expression=s+'[1]';return e;}

var IO=[.65,0,.25,1],OUT=[.16,1,.3,1],LIN=[.3,.3,.7,.7];
// the height to aim at so that the lower edge of the screen stays just above the caption
function low(w){return 2160-.2214*w;}
var FX=1920,FW=4400,FY=low(FW);
// a camera move: [time, x, y, width, yaw, pitch, roll, ease].  x "full" = the whole screen on its desk; y null = lower edge above the caption
function move(S,o,t0){t0=t0||0;var k={aim:[],w:[],yaw:[],pitch:[],roll:[],ap:[],exp:[],shake:[],glare:[],moire:[],stripes:[],grain:[]};
 for(var i=0;i<S.length;i++){var q=S[i],full=q[1]=="full";if(full)q=[q[0],FX+(q[3]||0)*28,low(q[2]||FW),q[2]||FW,q[3],q[4],q[5],q[6]];
  var w=q[3],y=q[2]===null?low(w):q[2],e=q[7]||LIN,t=q[0]-t0,c=Math.max(0,Math.min(1,(4000-w)/2500));
  // The whole screen: hardly any moire or grain, small text has to survive a video site's bit rate and a phone.
  // near: a shallow lens, a hand, stripes.  In between the moire swings hardest in red and white turns green, so half of it
  var v={aim:[q[1],y],w:w,yaw:q[4]||0,pitch:q[5]||0,roll:q[6]||0,ap:90+230*c,exp:1.05-.2*c,shake:.5+.4*c,glare:.45+.3*c,moire:w>4000?.1:w>2050?.35:.75,stripes:.6+.1*c,grain:w>4000?3.5:9};
  for(var n in v)k[n].push([t,v[n],e]);}
 k.focus=k.aim;for(var x in o)k[x]=o[x];return k;}
