// 总合成（口播版）。镜头挂在拍子上，字幕和要对准的词挂在 cues.jsx.inc 上
// 规矩：特写和全景交替，每次切镜头都换景别；全景里几乎没有摩尔纹，小字要扛得住视频网站的码率
var M=item("BAE 宣传片");M.bgColor=[0,0,0];var G={},ORDER=[],TAGS=[],END=376*b;
function cue(id){for(var i=0;i<CUE.length;i++)if(CUE[i][0]==id)return CUE[i];return null;}
// one shot: group, name, source comp, from beat, to beat, source time at its start, moves (seconds from the start; null = no camera), extra
function sh(g,n,src,b0,b1,s0,S,o,lab){if(!item(src))throw new Error('no comp '+src);var f0=fr(b0*b),f1=fr(b1*b),d=fr(f1-f0),c=comp("镜头 "+n,d,3840,2160,F),l=c.layers.add(item(src));l.name=src;o=o||{};
 if(s0<0||o.rate){l.timeRemapEnabled=true;l.outPoint=d;l.property("ADBE Time Remapping").expression="Math.max(0,"+s0+"+time*"+(o.rate||1)+")";}else l.startTime=fr(-s0);
 if(S){var k=move(S,o.set);cam(l,k);}else{if(o.scale)kf(P(l,"Scale"),[[0,[o.scale[0],o.scale[0]]],[d,[o.scale[1],o.scale[1]],LIN]]);if(o.scale){var gs=solid(c,"底",K.bg);gs.moveToEnd();}}
 l.inPoint=0;l.outPoint=d;if(!G[g]){G[g]=[];ORDER.push(g);}G[g].push([c,f0,f1,lab||8]);return c;}
// a piece of somebody else's film, straight: file, source time, [scale from, to, the point that stays put], playing rate
function real(g,n,file,b0,b1,s0,q,rate){var f0=fr(b0*b),f1=fr(b1*b),d=fr(f1-f0),c=comp("镜头 "+n,d,3840,2160,F),l=c.layers.add(footage(FOOT+"/"+file,file,"真实片段"));l.name=file;if(rate){l.timeRemapEnabled=true;l.outPoint=d;l.property("ADBE Time Remapping").expression=s0+"+time*"+rate;}else l.startTime=fr(-s0);
 P(l,"Anchor Point").setValue([q[2],q[3]]);P(l,"Position").setValue([q[2],q[3]]);kf(P(l,"Scale"),[[0,[q[0],q[0]]],[d,[q[1],q[1]],LIN]]);l.inPoint=0;l.outPoint=d;if(!G[g]){G[g]=[];ORDER.push(g);}G[g].push([c,f0,f1,12]);}
// where a clip or a number comes from: small grey box, top left
function tagAt(b0,b1,t,icon){TAGS.push([b0*b,b1*b,t,icon]);}
var TWO={set:{screens:2,gap:90,lcd:1.25,moire:.08,grain:3,stripes:.6,exp:1.45,shake:.2,desk:270,black:.3,glare:.35,ap:90}};
item("屏 AE 还在渲")||(function(){var c=comp("屏 AE 还在渲",7,3840,2160,"屏幕内容"),l=c.layers.add(item("屏 AE 导出"));l.startTime=-2.6;l.outPoint=7;})();
(function(){var c=comp("屏 两台预览",8,3840,2160,"屏幕内容"),w=1875,k=w/3840*100,l=c.layers.add(footage(FOOT+"/ae-play.mp4","ae-play.mp4","素材"));l.name="左 AE，1 倍速";P(l,"Scale").setValue([k,k]);P(l,"Position").setValue([w/2,1080]);l=c.layers.add(footage(FOOT+"/bae-play.mp4","bae-play.mp4","素材"));l.name="右 BAE，1 倍速";P(l,"Scale").setValue([k,k]);P(l,"Position").setValue([3840-w/2,1080]);})();
// ------------------------------------------------ 1  AE once, BAE twenty times
var g="01 AE 导一遍";
sh(g,"01a AE 全景","屏 AE 慢慢导",0,7,0,[[0,760,1470,1500,-19,11,-3],[.8,820,1470,1440,-16,10,-2.5],[1.8,"full",4330,-5,2.4,-.5,IO],[7*b,"full",4600,-1,2.2,-.2]],null,11);
sh(g,"01b AE 进度条","屏 AE 慢慢导",7,12,3,[[0,560,1478,1180,15,9,2.2],[5*b,650,1478,1090,11,8,1.7]],null,11);
g="02 BAE 蓄力";
sh(g,"02a BAE 全景","屏 BAE 蓄力",12,17,4*b,[[0,"full",4700,5,2.2,.5],[5*b,"full",4330,1,2.1,.1]],null,11);
sh(g,"02b 按下，停在 0%","屏 BAE 蓄力",17,25,9*b,[[0,3000,1610,1350,17,10,2.8],[b+.12,3040,1615,1230,15,10,2.5],[2.3*b,900,1640,1480,-9,8,-1.4,[.6,0,.25,1]],[7*b,900,1640,1300,-6,8,-1],[8*b,960,1640,1290,-5,8,-1]],null,11);
g="03 二十遍";var W="屏 批量导出",tx=function(i){return 60+356+752*(i%5);},ty=function(i){return 372+200+446*Math.floor(i/5);};
sh(g,"03a 第 1 遍",W,25,26,2*b,[[0,tx(0),ty(0),1000,-14,5,-2],[b,tx(0),ty(0),900,-10,4,-1.5]],null,3);
sh(g,"03b 第 2 遍",W,26,27,3*b,[[0,tx(1)+60,ty(1)+90,1650,13,6,2],[b,tx(1)+60,ty(1)+90,1520,9,5,1.5]],null,3);
sh(g,"03c 第 3 遍",W,27,28,4*b,[[0,tx(2),ty(2),930,-9,-6,-1.5],[b,tx(2),ty(2),840,-6,-5,-1]],null,3);
sh(g,"03d 第 4 遍",W,28,29,5*b,[[0,tx(3)-100,ty(3)+120,1900,14,7,2.4],[b,tx(3)-100,ty(3)+120,1740,11,6,2]],null,3);
sh(g,"03e 第 5 到 10 遍",W,29,35,6*b,[[0,tx(4)-100,ty(4)+60,1500,-16,7,-2.4],[1.1*b,tx(5)+260,ty(5),1750,10,6,1.6,[.7,0,.2,1]],[6*b,tx(9)-300,ty(9)+40,1900,-9,6,-1.4,[.45,0,.55,1]]],null,3);
sh(g,"03f 第 11 到 20 遍",W,35,50,12*b,[[0,tx(10)+300,ty(10)+80,2000,14,8,2.2],[3*b,tx(12)-200,ty(12)+120,2150,8,7,1.2],[8.4*b,"full",4330,-3,2,-.3,IO],[15*b,"full",4640,0,2,0]],null,3);
sh(g,"03g 整面墙",W,50,56,27*b,[[0,900,470,1900,15,8,2.4],[6*b,1900,1080,2150,8,6,1.2,[.4,0,.4,1]]],null,3);
// ------------------------------------------------ 2  teasing
g="04 创意大会";
real(g,"04a 会场","max-open-hall.mp4",56,62,1.8,[100,106,1920,980]);
real(g,"04b 灯光一暗","max-open-cube.mp4",62,65,.62,[100,104,1920,1080]);
real(g,"04c 音乐一起","max-open-tunnel.mp4",65,66,.4,[100,106,1920,1080]);
real(g,"04d MAX","max-open-letters.mp4",66,67.5,.8,[100,103,1920,1080]);
real(g,"04e 更新一","max-slide-c.mp4",67.5,69,.3,[190,197,520,830]);
real(g,"04f 更新二","max-slide-a.mp4",69,70.5,.3,[100,104,1920,800]);
real(g,"04g 更新三","max-slide-d.mp4",70.5,72,.3,[190,197,520,830]);
real(g,"04h 还是那些东西","max-slide-b.mp4",72,75.5,.3,[112,232,1620,770]);
tagAt(56,75.5,"Adobe MAX 2026 官方开幕演讲 | 2026.11",1);
// the official demo, uncropped and at its own pace: first the stage, then the whole AE window, one unbroken piece of the recording
g="05 用我们的时间";
real(g,"05a 官方演示，台上","max-demo-stage.mp4",75.5,79.5,1.0,[100,105,1500,900]);
real(g,"05b 官方演示，整个窗口，原速","max-demo.mp4",79.5,96,4.2,[100,100,1920,1080]);
tagAt(75.5,96,"Adobe MAX 2026 官方现场演示 | 原速播放",1);
g="06 视频网站";
sh(g,"06a 满屏求助","屏 视频网站",96,102,0,[[0,"full",4750,5,2.2,.5],[6*b,"full",4330,0,2.1,0]],{set:{exp:.55}},5);
sh(g,"06b 非正版弹窗","屏 视频网站",102,109,8.4*b,[[0,2330,820,1700,-13,6,-1.8],[7*b,2380,760,1360,-7,4,-.9]],{set:{exp:.5}},5);
g="07 弹窗和甲方";var U="40 弹窗";
sh(g,"07a 打开工程",U,109,115.5,-3.5*b,[[0,"full",4700,-5,2.2,-.5],[6.5*b,"full",4350,-1,2.1,-.2]],null,1);
sh(g,"07b 弹窗",U,115.5,118.5,3*b,[[0,1620,1030,1960,-14,6,-1.6],[3*b,1700,1040,1840,-10,5,-1.1]],{set:{exp:.6}},1);
sh(g,"07c 甲方",U,118.5,121.5,6*b,[[0,2230,1000,3350,8,-2,.8],[3*b,2260,990,3240,5,-2,.5]],{set:{exp:.75}},1);
sh(g,"07d 今天下午",U,121.5,124,9*b,[[0,3040,480,1520,-16,-7,-2],[2.5*b,2990,495,1440,-12,-6,-1.6]],null,1);
// ------------------------------------------------ 3  one keyframe
sh("08 曲线与图案","08 曲线与图案","10 曲线与图案",124,148,0,null,{},3);
// ------------------------------------------------ 4  what it does
g="09 打开 aep";
sh(g,"09a 拖进来","屏 打开 aep",148,155,.9,[[0,3477,579,1219,0,0,0],[.5,3470,590,1170,-5,1,-.4],[1.8,"full",4320,-5,2.4,-.5,IO],[7*b,"full",4560,-1,2.2,0]],null,8);
sh(g,"09b 都还在","屏 打开 aep",155,159.5,5.75,[[0,1000,null,1720,16,9,2.4],[4.5*b,1300,null,1600,10,8,1.6]],{set:{focus:[[0,[900,1760]],[4.5*b,[1200,1760],LIN]]}},8);
g="10 插件和脚本";
sh(g,"10a 蓝宝石","屏 蓝宝石",159.5,161.5,.6,[[0,480,540,1280,19,-6,2.4],[2*b,520,480,1180,16,-5,2]],{set:{focus:[[0,[300,390]],[2*b,[380,386],LIN]]}},9);
sh(g,"10b 变亮","屏 蓝宝石",161.5,163,1.7,[[0,"full",4620,-5,2.2,-.5],[1.5*b,"full",4450,-3,2.1,-.3]],{set:{exp:[[0,1.0],[.6,.75,LIN]]}},9);
sh(g,"10c 脚本上色","屏 脚本",163,165.5,2.6,[[0,1500,null,2000,18,10,3],[2.5*b,1750,null,1880,14,9,2.4]],null,9);
g="11 三维和协作";
sh(g,"11a 三维模型","屏 三维模型",165.5,169.5,.3,[[0,"full",4450,5,2.2,.5],[.35,"full",4400,4,2.2,.4],[1.45,1970,600,1500,-8,3,-1.2,IO],[4*b,1970,600,1460,-9,3,-1.3]],null,14);
sh(g,"11b 协作","屏 协作",169.5,173,1.1,[[0,"full",4650,-5,2.4,-.5],[3.5*b,"full",4330,0,2.2,0]],null,2);
g="12 AI";
sh(g,"12a 终端","屏 AI",173,176,.3,[[0,2950,1430,1560,-17,8,-2.6],[3*b,2990,1460,1440,-14,7,-2.1]],null,11);
sh(g,"12b 图层长出来","屏 AI",176,179.5,2.1,[[0,"full",4700,5,2.2,.5],[3.5*b,"full",4400,1,2,.1]],null,11);
sh(g,"12c 撤回","屏 AI",179.5,184,5.0,[[0,2990,1690,1520,-11,8,-1.6],[4.5*b,3010,1710,1390,-7,7,-1]],null,11);
// ------------------------------------------------ 5  numbers
g="13 Pulse";
sh(g,"13a 这个工程",U,184,188.5,-9*b,[[0,"full",4600,-4,2.2,-.4],[.6,"full",4480,-3,2.2,-.3],[4.5*b,2150,null,1900,12,9,2,IO]],null,11);
sh(g,"13b 同时按下空格","屏 两台预览",188.5,200,0,[[0,1920,1140,4600],[11.5*b,1920,1140,3930]],TWO,11);
g="14 四台电脑";
sh(g,"14 四台电脑","21 四台电脑",200,215,0,[[0,1150,915,1950,11,5,1.4],[1.3,1200,918,1880,8,4.5,1.1],[3.2,"full",4320,-2.5,1.7,0,IO],[15*b,"full",4640,2,1.4,0]],{set:{shake:.3}},3);
g="15 八个场景";
sh(g,"15 八个场景","20 用时时间轴",215,228,0,[[0,1020,1014,1950,-11,5,-1.4],[1.0,1080,1006,1880,-8,4.5,-1.1],[2.9,"full",4320,2.5,1.7,0,IO],[13*b,"full",4640,-2,1.4,0]],{set:{shake:.3}},3);
// ------------------------------------------------ 6  later
g="16 以后";
sh(g,"16a 分镜","30 以后",228,231,0,null,{scale:[90,95]},13);sh(g,"16b 动效","30 以后",231,235,8.6*b,null,{scale:[97,92]},13);sh(g,"16c 剪辑","30 以后",235,240,20.8*b,null,{scale:[92,100]},13);
// ------------------------------------------------ 7  what I felt
g="17 这条片子";
if(HAVE_FILM)(function(){function on(t,v){return [[0,0],[t,v,LIN]];}
 var ON={ap:on(2.4,90),shake:on(1.4,.5),stripes:on(1.2,.6),moire:on(1.4,.1),glare:on(1.2,.45),black:on(1.2,.3),exp:on(1.2,1.05),glow:on(1.2,1),vig:on(1.2,16),grain:[[0,2],[1.2,3.5,LIN]],ca:on(1.2,.35),dist:on(1.2,1.2),band:on(1.2,1.6),dust:on(1.2,.4)};
 var BACK=[[0,1922,831,2233,0,0,0],[2.9,"full",4340,-6,2.5,-.6,IO],[14*b,"full",4680,1,2.3,.1]],inner=item("30 以后"),off=25.8*b,D7=28*b;
 for(var q=1;q<=2;q++){var c=comp("屏 成片工程 "+q,D7,3840,2160,"屏幕内容"),l=c.layers.add(footage(FOOT+"/ui-film.mp4","ui-film.mp4","素材"));l.name="这条片子自己的工程";l.timeRemapEnabled=true;l.outPoint=D7;l.property("ADBE Time Remapping").expression="Math.min(10.2,time)";var cv=solid(c,"盖住“预览（简化）”","#1d1d1d",130,30);P(cv,"Position").setValue([1365,1486]);
  l=c.layers.add(inner);l.name="查看器里的画面";l.startTime=fr(-off);l.inPoint=0;l.outPoint=D7;P(l,"Position").setValue([1922,831]);P(l,"Scale").setValue([58.17,58.17]);
  if(q==1){inner=comp("镜头 里面那层",D7,3840,2160,F);l=inner.layers.add(c);cam(l,move(BACK,ON));l.outPoint=D7;off=0;}}
 sh(g,"17a 退出来","屏 成片工程 2",240,254,0,BACK,{set:ON},3);
 sh(g,"17b 时间轴","屏 成片工程 2",254,264,14*b,[[0,1350,null,1850,18,10,3],[10*b,2450,null,1680,9,8,1.6]],null,3);})();
g="18 那句话";var AP="apple-2019.mp4";
real(g,"18a 现场 hello",AP,264,269.5,9.3,[100,111,1905,480]);
real(g,"18b 转盘",AP,269.5,272,14.85,[114,118,1920,1080]);
real(g,"18c 手表",AP,272,274.5,86.7,[100,103,1920,1080]);
real(g,"18d 手机",AP,274.5,277.5,94.9,[120,125,1920,1080]);
real(g,"18e 给人们工具",AP,277.5,282,97.32,[172,177,1920,1080]);
real(g,"18f 他们会做出",AP,282,288,100.75,[178,185,1920,1080]);
tagAt(264,288,"Apple 秋季发布会开场短片 | 2019.09.10",1);
g="19 把时间花在动画上";
sh(g,"19a 动画","10 曲线与图案",288,294,11*b,null,{},3);
sh(g,"19b 等渲染","屏 AE 还在渲",294,297.5,1.5,[[0,2380,1492,1250,-18,10,-2.6],[3.5*b,2440,1488,1130,-14,9,-2]],null,11);
sh(g,"19c 找安装包","屏 视频网站",297.5,299,10.5*b,[[0,1900,1100,3300,10,5,1.4],[1.5*b,1900,1100,3190,8,4.5,1.2]],{set:{exp:.5}},5);
sh(g,"19d 修崩溃",U,299,301.5,4*b,[[0,1600,1040,1860,-12,6,-1.5],[2.5*b,1650,1045,1740,-10,5,-1.2]],{set:{exp:.6}},1);
g="20 致敬";
sh(g,"20 并排","屏 致敬",301.5,316,0,[[0,1920,1140,4700],[14.5*b,1920,1140,3940]],TWO,8);
// ------------------------------------------------ 8  find it
g="21 找到它";var Wb="屏 浏览器";
sh(g,"21a 还有 bug",Wb,316,325,4.75,[[0,800,470,1400,14,-6,2],[9*b,520,455,980,7,-4,1]],{rate:.05},8);
sh(g,"21b 搜",Wb,325,329,.86,[[0,1800,765,1520,-9,4,-1.1],[4*b,1880,755,1360,-5,3,-.5]],null,8);
sh(g,"21c 仓库",Wb,329,333.5,5.0,[[0,"full",4320,-4,2.2,-.4],[4.5*b,"full",4600,-1,2.2,0]],null,8);
g="22 Claude 做的";
sh(g,"22a 终端","屏 AI",333.5,339,4.4,[[0,3000,1640,1560,-14,8,-2.1],[5.5*b,3020,1700,1380,-7,7,-1.1]],null,11);
if(HAVE_FILM)sh(g,"22b 工程","屏 成片工程 2",339,346,8.5,[[0,"full",4680,5,2.3,.5],[7*b,"full",4330,-1,2.2,-.1]],null,3);
// the user's own three clips: first as a project playing in BAE, then close on the slope, then out of the interface, full screen
g="23 地球 Online";(function(){var c=comp("屏 地球 Online",6,3840,2160,"屏幕内容"),l=c.layers.add(footage(FOOT+"/ui-earth.mp4","ui-earth.mp4","素材"));l.name="BAE 里的 地球 Online";l.timeRemapEnabled=true;l.outPoint=6;l.property("ADBE Time Remapping").expression="Math.min(4.3,time)";
 l=c.layers.add(item("地球 Online"));l.name="查看器里的画面";l.outPoint=6;P(l,"Position").setValue([1922,831]);P(l,"Scale").setValue([58.17,58.17]);})();
sh(g,"23a 在界面里","屏 地球 Online",346,351,0,[[0,"full",4680,-5,2.3,-.5],[5*b,"full",4330,-1,2.2,-.1]],null,14);
sh(g,"23b 推近滑雪","屏 地球 Online",351,355,5*b,[[0,1945,640,1560,7,3,.8],[4*b,1985,610,1370,4,2.5,.5]],{set:{moire:.12,stripes:.25,grain:5,exp:1.1}},14);
sh(g,"23c 三条画面","地球 Online",355,359,9*b,null,{scale:[100,103]},14);
real(g,"23d 烟花","own-fireworks-wide.mp4",359,364.5,0,[100,106,1920,1000]);
sh("24 片尾","24 片尾","85 片尾",364.5,376,0,null,{},3);
// ---- the groups go on the main timeline, one staircase
for(i=0;i<ORDER.length;i++){var q=G[ORDER[i]],l,c;if(q.length==1&&ORDER[i]==q[0][0].name.replace("镜头 ","")){l=M.layers.add(q[0][0]);l.startTime=q[0][1];l.inPoint=q[0][1];l.outPoint=q[0][2];l.label=q[0][3];continue;}
 var z0=q[0][1],z1=q[q.length-1][2];c=comp("段落 "+ORDER[i],fr(z1-z0),3840,2160,F);for(j=0;j<q.length;j++){l=c.layers.add(q[j][0]);l.startTime=fr(q[j][1]-z0);l.inPoint=fr(q[j][1]-z0);l.outPoint=fr(q[j][2]-z0);l.label=q[j][3];}
 l=M.layers.add(c);l.startTime=z0;l.inPoint=z0;l.outPoint=z1;l.label=q[0][3];}
// ---- which is which under the two monitors: labels ride with the camera, a null does what the lens does
var RIG;function rig(c,D,w0,w1){var n=c.layers.addNull();n.name="跟着镜头";P(n,"Anchor Point").setValue([50,50]);P(n,"Position").setValue([1920,1080]);n.enabled=false;P(n,"Scale").expression="var w=linear(time,0,"+D+","+w0+","+w1+");[384000/w,384000/w]";return n;}
function tag(c,x,y,t,size,just,col){var l=txt(c,t,size,col||"#f4f1ea","NotoSansSC-Medium",just,0);l.name=t;l.parent=RIG;P(l,"Position").setValue([x-1920+50,y-1140+50]);return l;}
function tags(n,b0,b1,w0,w1,A,B){var d=fr((b1-b0)*b),c=comp("标注 "+n,d,3840,2160,F);RIG=rig(c,(b1-b0)*b,w0,w1);tag(c,14,1733,A,62,"l");tag(c,1976,1733,B,62,"l");var l=M.layers.add(c);l.startTime=fr(b0*b);l.inPoint=fr(b0*b);l.outPoint=fr(b1*b);l.label=2;}
tags("预览",188.5,200,4600,3930,"After Effects 26.0","BAE 0.2.4");tags("致敬",301.5,316,4700,3940,"After Effects","BAE");
// ---- subtitles follow the voice: white heavy letters, a slate outline with a hard edge to the lower right, no ground, no fade
var su=comp("字幕",END,3840,2160,F),INKS="#3a3b49";
function sub(t0,t1,s){var t=txt(su,s,84,"#ffffff","NotoSansSC-Bold","c",55),q=t.property("ADBE Text Properties").property("ADBE Text Document"),d=q.value;d.applyStroke=true;d.strokeColor=hex(INKS);d.strokeWidth=15;d.strokeOverFill=false;q.setValue(d);t.name=s;P(t,"Position").setValue([1920,2046]);t.inPoint=fr(t0);t.outPoint=fr(t1);
 var e=fxadd(t,"ADBE Drop Shadow");e.property(1).setValue(hex(INKS));e.property(2).setValue(255);e.property(3).setValue(135);e.property(4).setValue(7);e.property(5).setValue(0);}
// a line that ends a few frames after a cut ends on the cut
function onCut(e,t){for(var g in G)for(var k=0;k<G[g].length;k++){var f=G[g][k][1];if(f<e&&f>e-.35&&f>=t-.05)return f;}return e;}
for(i=0;i<CUE.length;i++){var q=CUE[i],L=q[3].split("|"),e=q[2]+.3;if(i<CUE.length-1)e=Math.min(e,CUE[i+1][1]);e=onCut(e,q[2]);for(j=0;j<L.length;j++)sub(q[4][j],j==L.length-1?e:q[4][j+1],L[j]);}
// ---- sources and test conditions: a small grey box in the corner, far from the subtitles
tagAt(188.5,200,"录屏，原速 | RTX 5090 D，同一个工程，4K 60 帧，完整分辨率",0);
for(i=0;i<TAGS.length;i++){var q=TAGS[i],t=txt(su,q[2],54,"#ffffff","NotoSansSC-Medium","l",10),x=q[3]?306:204,r=t.sourceRectAtTime(fr(q[0]),false),s=shape(su,"来源底 "+(i+1)),h;t.name="来源 "+(i+1);P(t,"Position").setValue([x,184]);P(t,"Opacity").setValue(94);
 if(q[3]){h=group(root(s),"播放");path(h,[[222,147],[222,183],[254,165]],null,null,true);fill(h,"#2a2a2e");h=group(root(s),"牌子");rect(h,86,60,16,235,165);fill(h,"#f4f4f4");}h=group(root(s),"底");var w=x+r.left+r.width+54-150;rect(h,w,116,4,150+w/2,165);fill(h,"#101014",52);P(s,"Position").setValue([0,0]);P(s,"Anchor Point").setValue([0,0]);s.moveAfter(t);
 t.inPoint=s.inPoint=fr(q[0]);t.outPoint=s.outPoint=fr(q[1]);}
var sl=M.layers.add(su);sl.label=2;
if(typeof AUDIO!="undefined"&&AUDIO&&AUDIO!="none"){var al=M.layers.add(footage(AUDIO,"mix.wav","素材"));al.name="声音";al.moveToEnd();}
"ok "+M.numLayers+" "+M.duration;
