// 关键帧 → 拖手柄 → 曲线 → BAE 图标 → 铺成图案 → 收回图标
var F="图形",T=864,b=BEAT;
function tile(name,bg){var c=comp("块 "+name,8*b,T,T,F);var s=solid(c,"底",bg);return c;}
var U=T/2, EZ='function ez(t){t=Math.max(0,Math.min(1,t));return t<.5?16*Math.pow(t,5):1-Math.pow(-2*t+2,5)/2;}var B='+b+';function st(n,l){var q=time/B/n,i=Math.floor(q);return i+ez((q-i)*n/l);}';
function curveG(R,k,col,w){var g=group(R,"曲线");path(g,[[-247.2*k,197.76*k],[247.2*k,-197.76*k]],[[0,0],[-313.12*k,0]],[[313.12*k,0],[0,0]]);stroke(g,col,w);return g;}
var M={};
(function(){var c=M.icon=tile("图标",K.navy),l=shape(c,"BAE 图标");P(l,"Position").setValue([U,U]);var k=T/824,R=root(l),g;
 g=group(R,"关键帧 青",247.2*k,-197.76*k);rect(g,99.05*k,99.05*k,0);gt(g,"Rotation").setValue(45);fill(g,K.teal);
 g=group(R,"关键帧 橙",-247.2*k,197.76*k);rect(g,99.05*k,99.05*k,0);gt(g,"Rotation").setValue(45);fill(g,K.orange);
 curveG(R,k,K.paper,57.68*k);
 g=group(R,"手柄");path(g,[[-247.2*k,197.76*k],[65.92*k,197.76*k]]);stroke(g,K.slate,18.1*k);g=group(R,"手柄 2");path(g,[[247.2*k,-197.76*k],[-65.92*k,-197.76*k]]);stroke(g,K.slate,18.1*k);
 g=group(R,"点");ell(g,49.4*k,49.4*k,65.92*k,197.76*k);ell(g,49.4*k,49.4*k,-65.92*k,-197.76*k);fill(g,K.slate);})();
(function(){var c=M.bars=tile("图层条",K.paper);var cl=[K.orange,K.navy,K.teal,K.navy,K.blue,K.orange];for(var i=0;i<6;i++){var l=shape(c,"条"+(i+1)),g=group(root(l),"条");rect(g,T*.52,T/6-14,0);fill(g,cl[i]);P(l,"Position").expression=EZ+'var i='+i+';var a=[.26,.6,.42,.74,.3,.55],n=Math.floor(time/B);var x0=a[(i+n)%6],x1=a[(i+n+1)%6];[(x0+(x1-x0)*ez((time/B-n)*1.6))*'+T+','+(T/6*(i+.5))+']';}})();
(function(){var c=M.keys=tile("关键帧",K.orange);for(var y=0;y<4;y++)for(var x=0;x<4;x++){var l=shape(c,"键"+x+y),g=group(root(l),"键");rect(g,128,128,0);fill(g,(x+y)%2?K.paper:K.navy);P(l,"Position").setValue([T/4*(x+.5),T/4*(y+.5)]);P(l,"Rotate Z").expression=EZ+'45+90*st(2,1.2)';P(l,"Scale").expression=EZ+'var s=time/B-'+((x+y)*.12)+',f=s-Math.floor(s);var k=100-34*Math.exp(-f*5);[k,k]';}})();
(function(){var c=M.ring=tile("圆环",K.teal);var cl=[K.navy,K.teal,K.paper,K.teal,K.orange];for(var i=0;i<5;i++){var l=shape(c,"环"+i),g=group(root(l),"环");ell(g,T*(1-.19*i));fill(g,cl[i]);l.moveToBeginning();P(l,"Position").setValue([U,U]);P(l,"Scale").expression=EZ+'var s=time/B/2-'+(i*.05)+',f=s-Math.floor(s);var k=100+'+(i%2?-9:9)+'*Math.sin(f*Math.PI*2);[k,k]';}})();
(function(){var c=M.pie=tile("扇形",K.blue);var cl=[K.paper,K.navy,K.paper,K.yellow];for(var i=0;i<4;i++){var l=shape(c,"扇"+i),g=group(root(l),"扇");ell(g,T,T,0,0);fill(g,cl[i]);var m=l.property("ADBE Mask Parade").addProperty("ADBE Mask Atom"),z=new Shape(),q=U;z.vertices=[[0,0],[q,0],[q,q],[0,q]];z.closed=true;m.property("ADBE Mask Shape").setValue(z);P(l,"Position").setValue([(i%2)*U,Math.floor(i/2)*U]);var A=[[0,0],[U,0],[0,U],[U,U]][i];P(l,"Position").setValue([[0,0],[T,0],[0,T],[T,T]][i]);P(l,"Rotate Z").expression=EZ+[0,90,270,180][i]+'+90*(st(4,1.4)*'+(i%2?1:-1)+')*0';}})();
(function(){var c=M.half=tile("半圆",K.yellow);for(var i=0;i<2;i++){var l=shape(c,"半"+i),g=group(root(l),"半");var r=U*.86,h=r*.5523;path(g,[[-r,0],[0,-r],[r,0]],[[0,0],[-h,0],[0,-h]],[[0,-h],[h,0],[0,0]],true);fill(g,i?K.navy:K.orange);P(l,"Position").setValue([U,U]);P(l,"Rotate Z").expression=EZ+(i?180:0)+'+'+(i?1:-1)+'*90*st(2,1.3)';}})();
(function(){var c=M.wave=tile("波形",K.navy);for(var i=0;i<9;i++){var l=shape(c,"竖条"+i),g=group(root(l),"竖条");rect(g,T/9-22,T*.86,40);fill(g,i%3==1?K.orange:i%3==2?K.teal:K.paper);P(l,"Position").setValue([T/9*(i+.5),U]);P(l,"Scale").expression='[100,18+82*Math.pow(Math.abs(Math.sin(time/'+(b*4)+'*Math.PI+'+i*.42+')),1.4)]';}})();
(function(){var c=M.hand=tile("手柄",K.pink);var l=shape(c,"手柄"),R=root(l);P(l,"Position").setValue([U,U]);var g=group(R,"点");ell(g,150,150,310,0);ell(g,150,150,-310,0);fill(g,K.navy);g=group(R,"锚点");rect(g,170,170,0);gt(g,"Rotation").setValue(45);fill(g,K.orange);g=group(R,"线");path(g,[[-310,0],[310,0]]);stroke(g,K.navy,34);P(l,"Rotate Z").expression=EZ+'45*st(2,1.3)';})();
(function(){var c=M.check=tile("格子",K.paper);for(var i=0;i<8;i++){var l=shape(c,"格"+i),g=group(root(l),"格");rect(g,T/4,T/4,0);fill(g,i%3?K.navy:K.blue);var x=(i%2)*2+(Math.floor(i/2)%2),y=Math.floor(i/2);P(l,"Position").expression=EZ+'var x='+x+',y='+y+';var s=st(2,1.2);[(((x+(y%2?s:-s))%4+4)%4+.5)*'+T/4+',(y+.5)*'+T/4+']';}})();
(function(){var c=M.curves=tile("曲线组",K.forest);for(var i=0;i<4;i++){var l=shape(c,"线"+i);var g=curveG(root(l),1.5,[K.paper,K.teal,K.yellow,K.orange][i],62);P(l,"Position").expression='['+U+','+U+'+('+i+'-1.5)*170+40*Math.sin(time/'+b*4+'*Math.PI*2+'+i*.7+')]';}})();
// ---- the scene
var D=6*BAR,c=comp("10 曲线与图案",D,3840,2160,F);c.bgColor=hex(K.bg);solid(c,"底",K.bg);
var cam=c.layers.addNull();cam.name="镜头";P(cam,"Anchor Point").setValue([50,50]);P(cam,"Position").setValue([1920,1080]);
var S=432,order=["ring","bars","hand","keys","wave","half","check","curves","pie"],seq=[
 "bars","half","keys","wave","check","ring","hand","bars","pie","curves","keys",
 "pie","wave","hand","ring","curves","bars","half","keys","check","half","wave",
 "check","curves","half","bars","keys","icon","wave","hand","ring","bars","pie",
 "keys","ring","check","hand","pie","check","keys","curves","half","wave","hand",
 "wave","hand","pie","curves","half","ring","bars","check","keys","half","ring"];
var all=[],LAB={ring:14,bars:15,hand:4,keys:11,wave:8,half:2,check:5,curves:16,pie:13};
for(var r=-1;r<6;r++)for(var q=0;q<11;q++){var id=seq[((r+5)%5)*11+(r<0||r>4?(q+4)%11:q)],x=q-5,y=r-2;if(x==0&&y==0)continue;
 var l=c.layers.add(M[id]);l.name="块 "+id+" "+x+","+y;l.label=LAB[id]||8;l.startTime=0;l.outPoint=D;l.timeRemapEnabled=true;l.property("ADBE Time Remapping").expression='('+((q*3+r*5+5)%8*b)+'+time)%'+(8*b);
 l.outPoint=D;l.parent=cam;P(l,"Position").setValue([x*S+50,y*S+50]);var rot=((q*7+r*3+3)%4)*90;P(l,"Rotate Z").setValue(id=="wave"||id=="bars"||id=="curves"?(rot%180):rot);
 var d=Math.sqrt(x*x+y*y),t0=8*b+d*.085,t1=20*b+Math.max(0,(5.4-d))*.05;
 l.inPoint=fr(t0);kf(P(l,"Scale"),[[t0,[0,0]],[t0+.62,[50.1,50.1],E.out]]);
 // the pattern closes again: every tile slides under the icon
 kf(P(l,"Position"),[[t1,[x*S+50,y*S+50]],[t1+.62,[50,50],[.7,0,.2,1]]]);l.outPoint=fr(t1+.64);all.push(l);}
// the icon tile: the first thing there is, and the last
var ic=shape(c,"图标 底"),g=group(root(ic),"底");var rr=rect(g,S,S,0);fill(g,K.navy);ic.parent=cam;P(ic,"Position").setValue([50,50]);
kf(P(ic,"Scale"),[[6*b,[0,0]],[6*b+.7,[100,100],E.out]]);kf(rr.property("ADBE Vector Rect Roundness"),[[22.15*b,0],[22.75*b,97,E.out]]);
var kk=S/824,A=[-247.2*kk,197.76*kk],Z=[247.2*kk,-197.76*kk],h=313.12*kk;
var L=shape(c,"图标 线条");L.parent=cam;P(L,"Position").setValue([50,50]);var R=root(L);
function hop(p,t){kf(p,[[t,[0,0]],[t+.42,[100,100],E.back]]);}
var k2=group(R,"关键帧 青",Z[0],Z[1]);rect(k2,99*kk,99*kk,0);gt(k2,"Rotation").setValue(45);fill(k2,K.teal);hop(gt(k2,"Scale"),1.9*b);
var k1=group(R,"关键帧 橙",A[0],A[1]);rect(k1,99*kk,99*kk,0);gt(k1,"Rotation").setValue(45);fill(k1,K.orange);kf(gt(k1,"Scale"),[[0,[72,72]],[.42,[100,100],E.back]]); // on the first frame already: the picture is never empty
var cg=group(R,"曲线"),ps=path(cg,[A,Z]);stroke(cg,K.paper,57.7*kk);var sp=ps.property("ADBE Vector Shape");
function S2(k){var s=new Shape();s.vertices=[A,Z];s.outTangents=[[h*k[0],-h*k[1]],[0,0]];s.inTangents=[[0,0],[-h*k[2],h*k[3]]];s.closed=false;return s;}
sp.setValueAtTime(fr(3.1*b),S2([0,0,0,0]));sp.setValueAtTime(fr(4.3*b),S2([1,0,0,0]));sp.setValueAtTime(fr(4.9*b),S2([1,0,0,0]));sp.setValueAtTime(fr(6*b),S2([1,0,1,0]));
for(var i=1;i<=4;i++){sp.setInterpolationTypeAtKey(i,KeyframeInterpolationType.BEZIER,KeyframeInterpolationType.BEZIER);sp.setTemporalEaseAtKey(i,[new KeyframeEase(0,78)],[new KeyframeEase(0,58)]);}
var tr=trimp(cg);kf(tr.property("ADBE Vector Trim End"),[[2.1*b,0],[3*b,100,E.io]]);
function handle(nm,o,sg,t0,t1){var g1=group(R,nm+" 点"),e=ell(g1,49.4*kk);fill(g1,K.slate);var p=gt(g1,"Position");kf(p,[[t0,o],[t1,[o[0]+sg*h,o[1]],CB.drag]]);kf(gt(g1,"Scale"),[[t0-.12,[0,0]],[t0+.1,[100,100],E.out]]);
 var g2=group(R,nm+" 线"),z=path(g2,[o,[o[0]+sg*1,o[1]]]).property("ADBE Vector Shape");stroke(g2,K.slate,18.1*kk);var a=new Shape();a.vertices=[o,[o[0]+sg*.5,o[1]]];a.closed=false;var bb=new Shape();bb.vertices=[o,[o[0]+sg*h,o[1]]];bb.closed=false;z.setValueAtTime(fr(t0),a);z.setValueAtTime(fr(t1),bb);z.setTemporalEaseAtKey(1,[new KeyframeEase(0,30)],[new KeyframeEase(0,58)]);z.setTemporalEaseAtKey(2,[new KeyframeEase(0,78)],[new KeyframeEase(0,30)]);kf(gt(g2,"Opacity"),[[t0-.02,0],[t0,100,"hold"]]);}
handle("手柄 1",A,1,3.1*b,4.3*b);handle("手柄 2",Z,-1,4.9*b,6*b);
// camera: close on one keyframe, out to a wall of pattern, back to one icon
kf(P(cam,"Scale"),[[0,[560,560]],[2*b,[430,430],E.io],[8*b,[400,400],E.lin],[10*b,[128,128],[.7,0,.15,1]],[20*b,[100,100],[.3,0,.7,1]],[22*b,[141,141],E.io],[24*b,[156,156],E.lin]]);
kf(P(cam,"Position"),[[0,[1920-A[0]*5.6,1080-A[1]*5.6]],[2*b,[1920,1080],E.io]]);
kf(P(cam,"Rotate Z"),[[9*b,0],[20*b,-7,[.4,0,.6,1]],[22*b,0,E.io]]);
// the pointer
function W1(p,s){return [1920+p[0]*s,1080+p[1]*s];}
var a1=W1(A,4.3),a2=W1([A[0]+h,A[1]],4.15),z1=W1(Z,4.1),z2=W1([Z[0]-h,Z[1]],4.05);
cursor(c,"鼠标",[3300,2500],[[.9*b,1.6*b,a1[0],a1[1],"approach"],[3.1*b,1.2*b,a2[0],a2[1],"drag",0],[4.35*b,.5*b,z1[0],z1[1],"strike",.2],[4.9*b,1.1*b,z2[0],z2[1],"drag",0],[6.15*b,1.0*b,4300,2500,"exit"],
 [21.4*b,1.1*b,1985,1135,"approach"]],[22.9*b],{size:300,grab:[[3.0*b,4.33*b],[4.86*b,6.1*b]]});
"done "+c.numLayers;
