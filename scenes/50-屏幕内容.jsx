// 被相机拍的那些屏幕：每个合成是一整块 3840×2160 的显示器
var F="屏幕内容",b=BEAT,i,j,FT=FOOT+"/";
function vid(n){return footage(FT+n,n,"素材");}
var VX=1922,VY=831,VS=58.15; // where the viewer of BAE shows the comp, and how large
// ---- 01  two renders of one project
// recordings of one Mac mini M6, played 60 times as fast; AE 26.2.1 took 20:30, BAE 0.2.4 1:13 (docs/performance.md)
var ae=comp("屏 AE 导出",10,3840,2160,F);var l=ae.layers.add(vid("ae-export-60x.mp4"));l.name="AE 渲染队列（录屏，60 倍速）";
// the opening talks about the official 1080p project (about five minutes); this recording is the 4K one, so its clock and counters are covered
c=comp("屏 AE 慢慢导",14,3840,2160,F);l=c.layers.add(vid("ae-export-60x.mp4"));l.name="AE 渲染队列（录屏）";l.timeRemapEnabled=true;l.outPoint=14;l.property("ADBE Time Remapping").expression="1.2+time*.16";
(function(){var q=[[1935,1475,1430,74,"#1d1d1d"],[2030,1905,560,60,"#1d1d1d"],[1062,1654,390,44,"#1d1d1d"]];for(var i=0;i<q.length;i++){var k=solid(c,"盖住 4K 那次的读数 "+(i+1),q[i][4],q[i][2],q[i][3]);P(k,"Position").setValue([q[i][0],q[i][1]]);}})();
var bx=comp("屏 BAE 导出",10,3840,2160,F);l=bx.layers.add(vid("bae-export-60x.mp4"));l.name="BAE 渲染队列（录屏，60 倍速）";l.timeRemapEnabled=true;l.outPoint=10;l.property("ADBE Time Remapping").expression="Math.min(time,75/60)";
var bk=solid(bx,"盖住基准工程片尾的标志","#000000",2114,1185);P(bk,"Position").setValue([1924,861]);bk.inPoint=65/60;bk.outPoint=73/60;var nt=solid(bx,"盖住脚本提示","#1d1d1d",240,60);P(nt,"Position").setValue([130,2084]);nt.outPoint=2/60;
// ---- 20  a .aep dropped on BAE
var D=11,c=comp("屏 打开 aep",D,3840,2160,F),drop=3.0;l=c.layers.add(vid("ui-empty.png"));l.name="BAE 空工程";l.outPoint=fr(drop);l=c.layers.add(vid("ui-aep.mp4"));l.startTime=fr(drop);l.name="BAE 打开 图案.aep";
var hold=c.layers.add(vid("ui-aep.mp4"));hold.name="最后一帧";hold.timeRemapEnabled=true;hold.property("ADBE Time Remapping").expression="268/60";hold.outPoint=D;hold.inPoint=fr(drop+4.4);hold.moveToEnd();
var f=shape(c,"文件 aep"),R=root(f),g=group(R,"折角");path(g,[[70,-190],[150,-110],[70,-110]],null,null,true);fill(g,"#6f7280");g=group(R,"曲线");var kk=.52;path(g,[[-247*kk*.42,198*kk*.42+20],[247*kk*.42,-198*kk*.42+20]],[[0,0],[-313*kk*.42,0]],[[313*kk*.42,0],[0,0]]);stroke(g,K.navy,20);g=group(R,"纸");path(g,[[-150,-190],[70,-190],[150,-110],[150,190],[-150,190]],null,null,true);fill(g,K.paper);
var ft=txt(c,"图案.aep",58,"#ffffff","NotoSansSC-Medium","c");ft.name="文件名";ft.parent=f;P(ft,"Position").setValue([0,276]);
var w=c.layers.addNull();w.name="拖动";P(w,"Anchor Point").setValue([50,50]);w.enabled=false;f.parent=w;P(f,"Position").setValue([50,50]);
kf(P(w,"Position"),[[0,[3480,560]],[1.05,[3480,560]],[2.75,[1960,860],CB.drag]]);
P(w,"Rotate Z").expression='var p=transform.position,d=thisComp.frameDuration;function v(t){return (p.valueAtTime(t+d)[0]-p.valueAtTime(t-d)[0])/(2*d);}var a=0;for(var i=0;i<10;i++)a+=v(time-i*.02)*Math.exp(-i*.22);-a*.0011';
kf(P(w,"Scale"),[[1.0,[100,100]],[1.2,[108,108],E.out],[2.78,[108,108],E.lin],[2.98,[0,0],[.6,0,.9,.4]]]);
f.outPoint=fr(drop);ft.outPoint=fr(drop);
cursor(c,"鼠标",[3540,680],[[.25,.6,3470,640,"approach"],[1.05,1.7,1950,940,"drag",0],[3.7,1.0,2550,1330,"strike"],[5.0,.8,620,1700,"strike"],[8.4,1.1,2700,1360,"strike"]],[.98,2.86],{size:170,grab:[[.98,2.86]]});
// ---- 25  a plug-in and a script
c=comp("屏 蓝宝石",6,3840,2160,F);l=c.layers.add(vid("ui-glow.mp4"));l.name="S_Glow 亮度 0 → 0.95";l.timeRemapEnabled=true;l.outPoint=6;l.property("ADBE Time Remapping").expression="Math.max(0,Math.min(205/60,time-.5))";
cursor(c,"鼠标",[900,1300],[[.05,.8,292,386,"strike"],[1.0,1.2,430,386,"drag",0],[3.2,.9,900,1300,"strike"]],[.98],{size:150,grab:[[.98,2.3]]});
c=comp("屏 脚本",8,3840,2160,F);l=c.layers.add(vid("ui-label.mp4"));l.name="给 83 个图层上色的脚本";l.timeRemapEnabled=true;l.outPoint=8;l.property("ADBE Time Remapping").expression="Math.max(0,Math.min(199/60,time-2.0))";
// the script itself, as it was run (tools/make_ui.py, label)
(function(){var X=3010,Y=560,w=shape(c,"脚本窗口"),R=root(w),g=group(R,"灯");for(var i=0;i<3;i++)ell(g,22,22,-700+i*38,-226);fill(g,"#5a5a5e");g=group(R,"标题线");rect(g,1480,3,0,0,-188);fill(g,"#2c2c30");g=group(R,"底");rect(g,1480,540,20);fill(g,"#0d0d0f");P(w,"Position").setValue([X,Y]);var d=fxadd(w,"ADBE Drop Shadow");d.property(2).setValue(160);d.property(4).setValue(18);d.property(5).setValue(90);
 var t=txt(c,"图层上色.jsx",40,"#a7a7b0","NotoSansSC-Regular","c");t.name="脚本名";P(t,"Position").setValue([X,Y-212]);
 var L=[["var c = app.project.activeItem;","#f4f1ea"],["var L = [11, 14, 2, 8, 4, 9, 13, 3, 16];","#f4f1ea"],["for (var i = 1; i <= c.numLayers; i++)","#8fb4ff"],["  c.layer(i).label = L[i % 9];","#ffb27a"]];
 for(i=0;i<L.length;i++){t=txt(c,L[i][0].replace(/^ +/,""),42,L[i][1],"JetBrainsMono-Medium","l");t.name="代码 "+(i+1);P(t,"Position").setValue([X-690+(L[i][0].charAt(0)==" "?50:0),Y-112+i*78]);}
 var dn=shape(c,"跑完 点"),dg=group(root(dn),"点");ell(dg,20);fill(dg,"#4ec96b");P(dn,"Position").setValue([X-680,Y+212]);dn.inPoint=fr(3.55);t=txt(c,"跑完了，83 个图层",40,"#8e8e97","NotoSansSC-Regular","l");t.name="跑完";P(t,"Position").setValue([X-650,Y+226]);t.inPoint=fr(3.55);})();
// ---- 29  the curve
c=comp("屏 图表编辑器",9,3840,2160,F);l=c.layers.add(vid("ui-graph.mp4"));l.name="图表编辑器";l.timeRemapEnabled=true;l.outPoint=9;l.property("ADBE Time Remapping").expression="var t=Math.max(0,time-1),a=227/60,n=112/60;t<a+n?t:a+(t-a)%n";var a0=[1131*1.5,1368*1.5],a1=[1640*1.5,1368*1.5],b0=[1561*1.5,1112*1.5],b1=[1060*1.5,1112*1.5];
cursor(c,"鼠标",[2700,2500],[[.6,1.05,a0[0],a0[1]+6,"strike"],[1+46/60,66/60,a1[0],a1[1]+6,"drag",0],[1+114/60,22/60,b0[0],b0[1]+6,"strike"],[1+138/60,62/60,b1[0],b1[1]+6,"drag",0],[4.6,.9,3500,1500,"strike"]],[],{size:150,grab:[[1+44/60,1+113/60],[1+136/60,1+201/60]]});
// ---- 33  the bust
c=comp("屏 三维模型",7.2,3840,2160,F);l=c.layers.add(vid("ui-bust.mp4"));l.name="BAE 三维合成";var cv=solid(c,"盖住“预览（简化）”","#1d1d1d",130,30);P(cv,"Position").setValue([1365,1486]);
l=c.layers.add(item("80 三维胸像"));l.name="查看器里的画面";l.startTime=fr(-40/60);P(l,"Position").setValue([VX,VY]);P(l,"Scale").setValue([VS,VS]);
// ---- 42  Claude builds it
c=comp("屏 AI",11,3840,2160,F);l=c.layers.add(vid("ui-agent.mp4"));l.name="图层一层层长出来";l=c.layers.add(vid("ui-agent.mp4"));l.timeRemapEnabled=true;l.property("ADBE Time Remapping").expression="459/60";l.outPoint=11;l.moveToEnd();
var tm=shape(c,"终端窗口");R=root(tm);g=group(R,"灯");ell(g,22,22,-620,-376);ell(g,22,22,-582,-376);ell(g,22,22,-544,-376);fill(g,"#5a5a5e");g=group(R,"标题线");rect(g,1320,3,0,0,-338);fill(g,"#2c2c30");g=group(R,"底");rect(g,1320,840,20);fill(g,"#0d0d0f");P(tm,"Position").setValue([3060,1610]);var ds=fxadd(tm,"ADBE Drop Shadow");ds.property(2).setValue(160);ds.property(4).setValue(18);ds.property(5).setValue(90);
var T=txt(c,"claude",40,"#a7a7b0","JetBrainsMono-Regular","c");T.name="终端标题";P(T,"Position").setValue([3060,1246]);
var lines=[["● ","bae · script_run","10-曲线与图案.jsx",0],["","","└ 83 个图层　290 ms",.75],["● ","bae · render_frame","第 300 帧　49 ms",2.2],["● ","bae · layer_set_attr","76 层，运动模糊　1 ms",3.3],["● ","bae · render_frame","第 225 帧　111 ms",4.3],["● ","bae · history_undo","撤回这一步",5.3],["● ","bae · history_checkpoint","存版本：图案第一版",6.3]]; // a real session, 2026-12-25
for(i=0;i<lines.length;i++){var q=lines[i],y=1330+i*88;var a=txt(c,q[0]+q[1],42,"#f4f1ea","JetBrainsMono-Medium","l");if(q[1]){a.name="终端 "+q[1];P(a,"Position").setValue([2450,y]);a.inPoint=fr(q[3]);var d=shape(c,"点 "+(i+1)),dg=group(root(d),"点");ell(dg,20);fill(dg,"#4ec96b");P(d,"Position").setValue([2462,y-14]);d.inPoint=fr(q[3]);a.remove();a=txt(c,q[1],42,"#f4f1ea","JetBrainsMono-Medium","l");a.name="终端 "+q[1];P(a,"Position").setValue([2496,y]);a.inPoint=fr(q[3]);}else a.remove();
 var s=txt(c,q[2],40,q[1]?"#8e8e97":"#d97757","NotoSansSC-Regular","l");s.name="说明 "+q[2];P(s,"Position").setValue([q[1]?2496+q[1].length*25.4+34:2510,y]);s.inPoint=fr(q[3]+.12);}
cursor(c,"Claude",[2300,2300],[[.2,.7,900,330,"approach"],[1.35,.6,1500,520,"strike"],[2.25,.55,2350,380,"strike"],[3.05,.6,1180,820,"strike"],[3.9,.55,2050,960,"strike"],[4.75,.55,2780,820,"strike"],[5.5,.6,1500,1230,"strike"],[6.6,.9,1560,1020,"strike"]],[.95,2.0,2.85,3.7,4.5,5.35,6.15],{size:170,inner:"#d97757",outer:"#ffffff",label:"Claude",labelW:270});
// ---- 47  skins, one a beat
c=comp("屏 皮肤",12*b+1,3840,2160,F);var sk=["adobe","bae","vscode-light","claude","dracula","github-dark"];for(i=0;i<6;i++){l=c.layers.add(vid("ui-skin-"+sk[i]+".png"));l.name="皮肤 "+sk[i];l.inPoint=fr(i*2*b);l.outPoint=i==5?12*b+1:fr((i+1)*2*b);}
// ---- the line from 2019, each word a layer
// ---- respect: the two side by side, the same size, the same picture, nobody in front
c=comp("屏 致敬",16,3840,2160,F);(function(){var w=1875,k=w/3840*100;l=c.layers.add(item("ae-screen.png")||footage(ASSETS+"/ae-screen.png","ae-screen.png","素材"));l.name="左 AE";P(l,"Scale").setValue([k,k]);P(l,"Position").setValue([w/2,1080]);l=c.layers.add(vid("bae-play.mp4"));l.name="右 BAE";l.timeRemapEnabled=true;l.outPoint=16;l.property("ADBE Time Remapping").expression="2.44";P(l,"Scale").setValue([k,k]);P(l,"Position").setValue([3840-w/2,1080]);})();
// ---- the three plain ones, seen through the camera too
"ok "+app.project.numItems;
