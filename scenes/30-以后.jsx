// 以后：分镜格 → 图层 → 剪辑片段，同一个工程里一路变过去。标“计划中”的还没有做。
var F="图形",b=BEAT,D=14*BAR,i,j; // 8 bars are used; the rest plays on inside the viewer of the next shot
var c=comp("30 以后",D,3840,2160,F);solid(c,"底",K.bg);
// what every frame shows: a ball over a hill, on its way to the flag
function pt(u){return [90+720*u,360-1080*u*(1-u)*.98];}
function scene(R,k,bg){var g;return g;}
function drawing(cc,k,u,live){var R,g,l=shape(cc,"画"),R=root(l);P(l,"Position").setValue([0,0]);
 if(!live){g=group(R,"球");ell(g,92*k,92*k,pt(u)[0]*k,pt(u)[1]*k);fill(g,K.orange);}
 g=group(R,"路线");var a=pt(0),z=pt(1);path(g,[[a[0]*k,a[1]*k],[z[0]*k,z[1]*k]],[[0,0],[-240*k,-353*k]],[[240*k,-353*k],[0,0]]);var st=stroke(g,K.slate,5*k);var ds=st.property("ADBE Vector Stroke Dashes");try{ds.addProperty("ADBE Vector Stroke Dash 1").setValue(16*k);ds.addProperty("ADBE Vector Stroke Gap 1").setValue(18*k);}catch(e){}
 g=group(R,"旗",z[0]*k,(z[1]-0)*k);rect(g,64*k,64*k,0);gt(g,"Rotation").setValue(45);fill(g,K.teal);
 g=group(R,"地");rect(g,900*k,92*k,0,450*k,460*k);fill(g,K.navy);return l;}
var cards=[];for(i=0;i<6;i++){var cc=comp("分镜格 "+(i+1),D,900,506,F);solid(cc,"纸",K.paper);drawing(cc,1,i/5,false);var n=txt(cc,String(i+1),46,"#7d7f8c","JetBrainsMono-Medium","l");P(n,"Position").setValue([28,58]);cards.push(cc);}
var live=comp("动效画面",D,1800,1012,F);solid(live,"底",K.paper);drawing(live,2,0,true);
var LOOP=4*b,ph="var u=((time-"+(10*b)+")%"+LOOP+"+"+LOOP+")%"+LOOP+"/"+LOOP+";var q=u<.8?u/.8:1;q=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;";
for(j=6;j>=0;j--){var ball=shape(live,"球"+(j?" 残影"+j:"")),g=group(root(ball),"球");ell(g,184);fill(g,K.orange);P(ball,"Position").expression="var T=time-"+(j*.045)+";var u=((T-"+(10*b)+")%"+LOOP+"+"+LOOP+")%"+LOOP+"/"+LOOP+";var q=u<.8?u/.8:1;q=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;[(90+720*q)*2,(360-1058.4*q*(1-q))*2]";P(ball,"Opacity").setValue(j?26-j*3.5:100);}
// tabs
var names=["分镜","动效","剪辑"],tx=[1400,1920,2440];
for(i=0;i<3;i++){var t=txt(c,names[i],78,K.paper,"NotoSansSC-Medium","c");t.name="标签 "+names[i];P(t,"Position").setValue([tx[i],196]);P(t,"Opacity").expression="var a="+(i==0?"time<"+(10*b):i==1?"time>="+(10*b)+"&&time<"+(20*b):"time>="+(20*b))+";a?100:38";
 if(i!=1){var pl=txt(c,"计划中",44,K.orange,"NotoSansSC-Medium","l");pl.name="计划中 "+names[i];P(pl,"Position").setValue([tx[i]+98,190]);}}
var un=shape(c,"标签下划线"),g=group(root(un),"线");rect(g,170,8,0);fill(g,K.orange);kf(P(un,"Position"),[[0,[tx[0],244]],[10*b,[tx[0],244],E.lin],[10*b+.4,[tx[1],244],E.out],[20*b,[tx[1],244],E.lin],[20*b+.4,[tx[2],244],E.out]]);
// the frames of the board
var hold=c.layers.addNull();hold.name="动效整体";P(hold,"Anchor Point").setValue([50,50]);P(hold,"Position").setValue([1920,1080]);hold.enabled=false;
for(i=0;i<6;i++){var l=c.layers.add(cards[i]);l.name="分镜 "+(i+1);var X=1920+(i%3-1)*1010,Y=790+Math.floor(i/3)*620,t0=i*.07;l.motionBlur=true;
 kf(P(l,"Scale"),i?[[t0,[0,0]],[t0+.5,[106,106],E.out]]:[[0,[80,80]],[.5,[106,106],E.out]]);var tb=10*b+i*.045;kf(P(l,"Position"),[[t0,[X,Y+160]],[t0+.55,[X,Y],E.out],[tb-.1,[X,Y],E.lin],[tb+.55,[1920,810],[.7,0,.15,1]]]);
 P(l,"Scale").setValueAtTime(fr(tb-.1),[106,106]);var sk=P(l,"Scale");kf(sk,[[tb-.1,[106,106]],[tb+.55,[200*.94,200*.94],[.7,0,.15,1]]]);
 // read the board: one frame a beat
 for(j=0;j<2;j++){var tp=(2.6+i+0)*b+j*99;if(j)break;kf(sk,[[tp-.02,[106,106]],[tp+.10,[113,113],E.out],[tp+.42,[106,106],E.soft]]);}
 kf(P(l,"Rotate Z"),[[t0,(i%2?5:-5)],[t0+.6,0,E.out],[tb-.1,0,E.lin],[tb+.25,(i-2.5)*3.2,E.lin],[tb+.6,0,E.out]]);l.outPoint=fr(12*b);}
var v=c.layers.add(live);v.name="查看器";v.inPoint=fr(10*b+.62);P(v,"Position").setValue([1920,810]);P(v,"Scale").setValue([94,94]);v.parent=hold;
// layers and keyframes grow out from under it
var lc=[K.orange,K.slate,K.teal,K.lblue];
for(i=0;i<4;i++){var l=shape(c,"图层 "+(i+1)),y=1420+i*132,g;var R=root(l);
 g=group(R,"键");for(j=0;j<6;j++)if(i==0||j==0||j==5||(i==2&&j==3))rect(g,40,40,0,0,0);
 var x0=470,w=2900;P(l,"Position").setValue([x0,y]);var gb=group(R,"条"),r=rect(gb,10,104,0);fill(gb,lc[i]);var tt=10*b+.75+i*.08;var len=[1,1,.72,.9][i]*w;
 kf(r.property("ADBE Vector Rect Size"),[[tt,[0,104]],[tt+.6,[len,104],E.out]]);kf(r.property("ADBE Vector Rect Position"),[[tt,[0,0]],[tt+.6,[len/2,0],E.out]]);l.inPoint=fr(tt);l.parent=hold;
 g.remove?0:0;R.property("键").remove();
 for(j=0;j<6;j++)if(i==0||j==0||j==5||(i==2&&j==3)){var kx=60+(len-120)*j/5,m=shape(c,"关键帧 "+(i+1)+"-"+(j+1)),mg=group(root(m),"菱形");rect(mg,44,44,0);gt(mg,"Rotation").setValue(45);fill(mg,i==0?K.navy:K.paper);P(m,"Position").setValue([x0+kx,y]);var tk=tt+.45+j*.05;m.inPoint=fr(tk);kf(P(m,"Scale"),[[tk,[0,0]],[tk+.3,[100,100],E.back]]);m.parent=hold;}}
var hd=shape(c,"播放头"),hg=group(root(hd),"线");rect(hg,8,640,0,0,320);fill(hg,"#4aa3ff");hg=group(root(hd),"头");path(hg,[[-34,-60],[34,-60],[34,-22],[0,8],[-34,-22]],null,null,true);fill(hg,"#4aa3ff");hd.parent=hold;hd.inPoint=fr(10*b+1.1);P(hd,"Position").expression=ph+"[50-1920+470+60+2780*q,50-1080+1330]";
// the whole thing becomes one clip of the edit
for(i=1;i<=c.numLayers;i++){var q=c.layer(i);if(/^(图层|关键帧|播放头)/.test(q.name)){var o=P(q,"Opacity");kf(o,[[20*b+.1,100],[20*b+.45,0,E.lin]]);q.outPoint=fr(20*b+.5);}}
var CY=1560,CH=190,clips=[[-1500,520,K.pink,"块 手柄"],[-968,430,K.teal,"块 圆环"],[-526,1080,K.orange,null],[566,400,K.yellow,"块 半圆"],[978,560,K.blue,"块 扇形"],[1550,480,K.forest,"块 曲线组"]];
kf(P(hold,"Scale"),[[20*b-.05,[100,100]],[20*b+.75,[21,21],[.7,0,.12,1]]]);kf(P(hold,"Position"),[[20*b-.05,[1920,1080]],[20*b+.75,[1920-526+184,CY+57],[.7,0,.12,1]]]);
var pm=comp("成片画面",D,1920,1080,F),cut=[["块 手柄",0],["块 圆环",1],["动效画面",2],["动效画面",3],["块 半圆",4],["块 扇形",5],["块 曲线组",6],["块 波形",7]];
for(i=0;i<34;i++){var q=cut[i%8],src=item(q[0]),l=pm.layers.add(src),at=22*b+i*b;l.startTime=q[0]=="动效画面"?0:fr(at);l.inPoint=fr(at);l.outPoint=fr(at+b);P(l,"Position").setValue([960,540]);var s=q[0]=="动效画面"?1920/1800*100:1920/864*100;P(l,"Scale").expression="var u=(time-"+at.toFixed(4)+")/"+b+";var k="+s.toFixed(2)+"*(1.10-.10*(1-Math.pow(2,-9*u)));[k,k]";}
(function(){var l=pm.layers.add(item("动效画面"));l.name="接着上一段的画面";l.inPoint=fr(20*b);l.outPoint=fr(22*b);P(l,"Position").setValue([960,540]);P(l,"Scale").setValue([1920/1800*100,1920/1800*100]);})(); // the monitor grows out of the clip with the same picture in it
var mon=c.layers.add(pm);mon.name="节目监视器";mon.inPoint=fr(20*b+.42);P(mon,"Position").setValue([1920,820]);kf(P(mon,"Scale"),[[20*b+.42,[12,12]],[20*b+1.1,[90,90],E.out]]);
kf(P(mon,"Position"),[[20*b+.42,[1920-526+190,CY-60]],[20*b+1.1,[1920,820],E.out]]);
var trk=c.layers.addNull();trk.name="剪辑轨道";P(trk,"Anchor Point").setValue([50,50]);trk.enabled=false;P(trk,"Position").expression="[1920-Math.max(0,time-"+(22*b)+")*0,1080]";
for(i=0;i<clips.length;i++){var k=clips[i],l=shape(c,"片段 "+(i+1)),g=group(root(l),"片段");rect(g,k[1]-12,CH,0,(k[1]-12)/2,0);fill(g,k[2]);var X=1920+k[0],t0=20*b+.16+Math.abs(i-2)*.05;l.inPoint=fr(t0);kf(P(l,"Position"),[[t0,[X+(i<2?-1700:i>2?1700:0),CY]],[t0+.7,[X,CY],E.out]]);if(i==2){l.inPoint=fr(20*b+.62);l.moveAfter(c.layer("分镜 1"));kf(P(l,"Scale"),[[20*b+.62,[100,0]],[20*b+.95,[100,100],E.out]]);}
 if(k[3]){var th=c.layers.add(item(k[3]));th.name="缩略图 "+(i+1);th.timeRemapEnabled=true;th.property("ADBE Time Remapping").expression="time%"+(8*b);th.outPoint=D;th.inPoint=fr(t0);P(th,"Scale").setValue([CH/864*100,CH/864*100]);kf(P(th,"Position"),[[t0,[X+CH/2+(i<2?-1700:1700),CY]],[t0+.7,[X+CH/2,CY],E.out]]);}}
var wv=shape(c,"音频轨"),R=root(wv),g=group(R,"波形");var sd=7;for(i=0;i<170;i++){sd=(sd*16807)%2147483647;var h=16+Math.abs(Math.sin(i*.37)*Math.sin(i*.061+1))*84*(.55+.45*(sd%1000)/1000);rect(g,9,h,4,16+i*20.6,0);}fill(g,K.teal);g=group(R,"底");rect(g,3510,130,0,1755,0);fill(g,"#24352f");wv.inPoint=fr(20*b+.6);kf(P(wv,"Position"),[[20*b+.6,[420,CY+420]],[20*b+1.2,[420,CY+190],E.out]]);kf(P(wv,"Opacity"),[[20*b+.6,0],[20*b+.9,100,E.out]]);
var h2=shape(c,"剪辑播放头"),hg=group(root(h2),"线");rect(hg,8,470,0,0,235);fill(hg,"#4aa3ff");hg=group(root(h2),"头");path(hg,[[-34,-60],[34,-60],[34,-22],[0,8],[-34,-22]],null,null,true);fill(hg,"#4aa3ff");h2.inPoint=fr(21*b);P(h2,"Position").expression="var p=[[-1500,0],[-968,1],[-526,2],[566,4],[978,5],[1550,6],[2030,8]],n=(time-"+(22*b)+")/"+b+";n=((n%8)+8)%8;if(time<"+(22*b)+")n=0;var x=0;for(var i=0;i<6;i++)if(n>=p[i][1])x=p[i][0]+(p[i+1][0]-p[i][0])*(n-p[i][1])/(p[i+1][1]-p[i][1]);[1920+x,"+(CY-150)+"]";
cursor(c,"鼠标",[2600,2400],[[.9*b,1.5*b,1440,212,"approach"],[8.6*b,1.1*b,1955,214,"strike"],[11*b,1.2*b,3000,1100,"strike"],[18.5*b,1.2*b,2475,214,"strike"],[21*b,1.4*b,3100,1180,"strike"]],[10*b-.05,20*b-.07],{size:230});
"ok "+c.numLayers;
