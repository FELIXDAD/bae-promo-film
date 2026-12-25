// 八个场景的渲染用时，画成一条时间轴。播放头按 3 倍速走，条跟着它长出来。
// 数字：docs/performance.md，Mac mini M6，AE 26.2.1（Metal，多帧渲染开），BAE 0.2.3，2026-12-24
// 图层数从 BAE 仓库的 tools/ae-compare/scenes.js 数的，底色、灯光和摄像机都算
var DATA=[["混合模式",16.2,3.44,K.orange,"101 层","100 张图片，8 种混合模式"],["三维和灯光",10.2,1.44,K.teal,"27 层","24 个三维层，摄像机，2 盏灯"],["蓝宝石 S_Glow",8.8,2.11,K.yellow,"1 层","一段影片，插件效果"],["预合成套四层",8.2,.89,K.blue,"20 层","4 个合成，一个套一个"],["轨道遮罩",7.1,"1.20",K.pink,"9 层","4 段影片，4 个模糊遮罩"],["形状和文字",6.9,.54,K.green,"61 层","50 个形状，10 段文字"],["4K 模糊加投影",6.4,.66,K.lav,"2 层","4K 图片，参数一直在动"],["4K ProRes 调色",6.1,.87,K.red,"1 层","4K 影片，3 个调色效果"]];
var D=8*BAR,NW=1560,PX=405,RH=330,TOP=320,WW=NW+PX*17.5; // px per second, row height
var c=comp("20 用时时间轴",D,3840,2160,"图形");solid(c,"底",K.bg);
var cam=c.layers.addNull();cam.name="镜头";P(cam,"Anchor Point").setValue([50,50]);cam.enabled=false;
var T0=.5,SP=4.6,TE=T0+16.2/SP; // the head starts at T0 and runs 3 s of result per second
var head='var h=Math.max(0,(time-'+T0+')*'+SP+');';
function W(l,x,y){l.parent=cam;P(l,"Position").setValue([x+50,y+50]);return l;}
function box(n,x,y,w,h,col,r){var l=shape(c,n),g=group(root(l),n);rect(g,w,h,r||0,w/2,h/2);fill(g,col);return W(l,x,y);}
box("面板",-4000,-3000,WW+12000,9000,"#19191c");box("名字栏",-4000,-3000,4000+NW-6,9000,"#212125");
// ruler
box("标尺",-4000,TOP-170,WW+12000,170,"#101013");
var tk=shape(c,"刻度"),R=root(tk),g=group(R,"整秒"),i,j;for(i=0;i<=17;i++)rect(g,5,60,0,NW+i*PX,TOP-30);fill(g,"#8a8a92");g=group(R,"十分之一秒");for(i=0;i<170;i++)if(i%10)rect(g,3,i%5?20:38,0,NW+i*PX/10,TOP-(i%5?10:19));fill(g,"#4b4b53");W(tk,0,0);
for(i=0;i<=17;i++){var t=txt(c,i+" 秒",76,"#a7a7b0","NotoSansSC-Regular","l",0);t.name="标尺 "+i;W(t,NW+i*PX+18,TOP-62);}
for(i=0;i<DATA.length;i++){var d=DATA[i],y=TOP+i*RH;
 box("行线 "+(i+1),-4000,y+RH-3,WW+12000,3,"#0f0f12");
 var ch=box("色标 "+(i+1),76,y+78,66,66,d[3],0);
 var nm=txt(c,d[0],104,"#e9e7e1","NotoSansSC-Medium","l",0);nm.name="名 "+d[0];W(nm,180,y+152);nm=txt(c,d[5],66,"#8f8f98","NotoSansSC-Regular","l",0);nm.name="内容 "+d[0];W(nm,182,y+254);nm=txt(c,d[4],104,d[3],"NotoSansSC-Medium","r",0);nm.name="图层数 "+d[0];W(nm,NW-60,y+152);
 // BAE: the short one, in the layer's own colour.  AE: the long one, grey
 var a=shape(c,"BAE "+d[0]),ga=group(root(a),"条");var ra=rect(ga,10,118,0);fill(ga,d[3]);W(a,NW,y+34);
 ra.property("ADBE Vector Rect Size").expression=head+'[Math.max(.5,Math.min(h,'+d[2]+')*'+PX+'),118]';ra.property("ADBE Vector Rect Position").expression=head+'[Math.max(.5,Math.min(h,'+d[2]+')*'+PX+')/2,59]';
 var e=shape(c,"AE "+d[0]),ge=group(root(e),"条");var re=rect(ge,10,118,0);fill(ge,"#74747e");W(e,NW,y+172);
 re.property("ADBE Vector Rect Size").expression=head+'[Math.max(.5,Math.min(h,'+d[1]+')*'+PX+'),118]';re.property("ADBE Vector Rect Position").expression=head+'[Math.max(.5,Math.min(h,'+d[1]+')*'+PX+')/2,59]';
 function val(s,x,yy,col,at){var v=txt(c,s,92,col,"NotoSansSC-Medium","l",0);v.name="用时 "+s+" "+d[0];W(v,x+36,yy+92);v.inPoint=fr(at);kf(P(v,"Opacity"),[[at,0],[at+.18,100,E.out]]);kf(P(v,"Position"),[[at,[x+50-30,yy+142]],[at+.4,[x+50+36,yy+142],E.out]]);return v;}
 val("BAE  "+d[2]+" 秒",NW+d[2]*PX,y+34,"#f4f1ea",T0+d[2]/SP);val("AE  "+d[1]+" 秒",NW+d[1]*PX,y+172,"#b9b9c2",T0+d[1]/SP);
}
var hd=txt(c,"八个场景，渲染全部帧，各渲三遍取中间",92,"#c9cbd2","NotoSansSC-Medium","l",0);W(hd,NW,TOP-330);hd=txt(c,"同一台 Mac mini M6　AE 26.2.1　BAE 0.2.3",92,"#8f8f98","NotoSansSC-Regular","l",0);W(hd,NW,TOP-212);
// play head
var ph=shape(c,"播放头"),gg=group(root(ph),"线");rect(gg,7,RH*8+170,0,0,(RH*8+170)/2-170);fill(gg,"#4aa3ff");gg=group(root(ph),"头");path(gg,[[-46,-250],[46,-250],[46,-196],[0,-150],[-46,-196]],null,null,true);fill(gg,"#4aa3ff");ph.parent=cam;
P(ph,"Position").expression=head+'['+(NW+50)+'+Math.min(h,16.2)*'+PX+','+(TOP+50)+']';
// camera: all eight rows are in the picture from the first frame; it only steps back as the bars grow
var z=P(cam,"Scale"),p=P(cam,"Position");
kf(z,[[0,[59,59]],[T0+1.6,[57.5,57.5],E.lin],[TE-.5,[43.2,43.2],[.6,0,.2,1]],[D,[43.2,43.2],E.lin]]);
p.expression='var s=transform.scale[0]/100;var q=Math.max(0,Math.min(1,(.575-s)/(.575-.432)));var h='+(RH*8+170)+'*s;[110-70*s-(110-70*s-(1920-'+((NW+PX*17.6)/2-20)+'*s))*q,(2010-h)/2+60-('+(TOP-170)+')*s]';
"ok "+c.numLayers;
