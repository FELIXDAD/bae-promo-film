// 最后一张：图标、名字、网址。图标的曲线自己长一遍
var b=BEAT,D=11.5*b,c=comp("85 片尾",D,3840,2160,"图形");solid(c,"底",K.bg);var kk=.62,A=[-247.2*kk,197.76*kk],Z=[247.2*kk,-197.76*kk],h=313.12*kk,R,g;
var n=c.layers.addNull();n.name="整体";P(n,"Anchor Point").setValue([50,50]);P(n,"Position").setValue([1920,900]);n.enabled=false;kf(P(n,"Scale"),[[0,[91,91]],[D,[111,111],E.lin]]);
var l=shape(c,"图标");R=root(l);l.parent=n;P(l,"Position").setValue([50,50]);
function hop(p,t){kf(p,[[t,[0,0]],[t+.4,[100,100],E.back]]);}
g=group(R,"关键帧 青",Z[0],Z[1]);rect(g,99*kk,99*kk,0);gt(g,"Rotation").setValue(45);fill(g,K.teal);kf(gt(g,"Scale"),[[0,[82,82]],[.35,[100,100],E.back]]);
g=group(R,"关键帧 橙",A[0],A[1]);rect(g,99*kk,99*kk,0);gt(g,"Rotation").setValue(45);fill(g,K.orange);kf(gt(g,"Scale"),[[0,[82,82]],[.3,[100,100],E.back]]);
g=group(R,"曲线");path(g,[A,Z],[[0,0],[-h,0]],[[h,0],[0,0]]);stroke(g,K.paper,57.7*kk);kf(trimp(g).property("ADBE Vector Trim End"),[[0,28],[.55,100,E.out]]);
g=group(R,"手柄");path(g,[A,[A[0]+h,A[1]]]);path(g,[Z,[Z[0]-h,Z[1]]]);stroke(g,K.slate,18*kk);kf(trimp(g).property("ADBE Vector Trim End"),[[.2,0],[.75,100,E.out]]);
g=group(R,"点");ell(g,49*kk,49*kk,A[0]+h,A[1]);ell(g,49*kk,49*kk,Z[0]-h,Z[1]);fill(g,K.slate);kf(gt(g,"Opacity"),[[.5,0],[.7,100,E.out]]);
g=group(R,"底");rect(g,824*kk,824*kk,185*kk);fill(g,K.navy);kf(gt(g,"Scale"),[[0,[86,86]],[.5,[100,100],E.out]]);
function line(s,size,col,font,y,t){var x=txt(c,s,size,col,font,"c",0);x.name=s;P(x,"Position").setValue([1920,y]);kf(P(x,"Opacity"),[[t,0],[t+.35,100,E.out]]);x.inPoint=fr(t);return x;}
line("BAE",108,K.paper,"InterTight-SemiBold",1330,.3);line("github.com/FELIXDAD/betterAfterEffects",62,"#b9bcc6","InterTight-Medium",1452,.5);line("开源免费　Mac 和 Windows",56,"#7d8296","NotoSansSC-Medium",1560,.7);
var f=solid(c,"淡出","#000000");kf(P(f,"Opacity"),[[D-1.1,0],[D-.05,100,E.lin]]);f.moveToBeginning();
"ok";
