// 开场：AE 导一遍的时间，BAE 把同一个工程换着颜色导了二十遍。一拍一遍
// 按实测的用时走：AE 26.2.1 一遍 294.5 秒，BAE 0.2.4 每遍 14.4 秒（最慢的那次），同一台 Mac mini M6，官方原版 1080p 413 帧
var F="屏幕内容",b=BEAT,FT=FOOT+"/",i;
var AE1=294.5,BAE1=14.4,T0=2*b,K=BAE1/b,D=T0+34*b; // K 秒 = 片子里的 1 秒；T0 开始导
var c=comp("屏 批量导出",D,3840,2160,F);solid(c,"底","#141416");
var X0=60,TW=712,TH=400.5,DX=752,DY=446,Y0=372;
function real(t){return "Math.max(0,(time-"+t.toFixed(4)+")*"+K.toFixed(4)+")";}
// ---- the strip on top: one AE export
function T(s,x,y,size,col,just,font){var l=txt(c,s,size,col,font||"NotoSansSC-Medium",just||"l",0);l.name=s;P(l,"Position").setValue([x,y]);return l;}
T("After Effects 26.2.1",60,112,72,"#e9e7e1");T("第 1 遍",830,112,72,"#8f8f98");
var g,l=shape(c,"AE 进度");g=group(root(l),"满");var rs=rect(g,10,56,0);fill(g,"#b9b9c2");rs.property("ADBE Vector Rect Size").expression="var u=Math.min(1,"+real(T0)+"/"+AE1+");[Math.max(1,u*3720),56]";rs.property("ADBE Vector Rect Position").expression="var u=Math.min(1,"+real(T0)+"/"+AE1+");[Math.max(1,u*3720)/2,28]";g=group(root(l),"槽");rect(g,3720,56,0,1860,28);fill(g,"#2a2a2e");P(l,"Position").setValue([60,168]);
var pc=T("0%",3780,112,72,"#e9e7e1","r");pc.name="AE 百分比";pc.property("ADBE Text Properties").property("ADBE Text Document").expression="var u=Math.min(1,"+real(T0)+"/"+AE1+");Math.floor(u*100)+'%'";
// ---- BAE: how many so far
T("BAE 0.2.4",60,322,72,"#e9e7e1");var ct=T("第 1 遍",520,322,72,"#2fd2b8");ct.name="BAE 第几遍";ct.property("ADBE Text Properties").property("ADBE Text Document").expression="'第 '+Math.max(1,Math.min(20,Math.floor("+real(T0)+"/"+BAE1+")+1))+' 遍'";
T("同一台 Mac mini M6　官方原版工程 1080p　按实测用时加速 34 倍",3780,322,58,"#8f8f98","r");
// the film has twenty exports of Adobe's benchmark here; without them one clip of this film's own pattern takes twenty colours
var OWN=new File(FT+"pulse-00.mp4").exists;function tile(n){var f=OWN?"pulse-"+n+".mp4":"pattern.mp4";return footage(FT+f,f,"素材");}
function hue(l,d){var e=fxadd(l,"ADBE HUE SATURATION");e.name="换颜色";e.property("ADBE HUE SATURATION-0004").setValue(d);}
// ---- twenty tiles.  A tile is dark until its turn, fills in one beat, then keeps playing
for(i=0;i<20;i++){var a=T0+i*b,x=X0+(i%5)*DX,y=Y0+Math.floor(i/5)*DY,n=(i<10?"0":"")+i;
 l=shape(c,"格 "+(i+1));g=group(root(l),"格");rect(g,TW,TH,0,TW/2,TH/2);fill(g,"#1c1c1f");P(l,"Position").setValue([x,y]);
 var v=c.layers.add(tile(n));if(!OWN)hue(v,i*18);v.name="第 "+(i+1)+" 遍";v.timeRemapEnabled=true;v.inPoint=fr(a);v.outPoint=D;
 // while it renders the frames fly by; done, it plays on at its own pace, every tile somewhere else
 v.property("ADBE Time Remapping").expression="var u=(time-"+a.toFixed(4)+")/"+b+";u<1?u*10.1:("+((i*3.7)%9).toFixed(2)+"+(time-"+(a+b).toFixed(4)+")*1.0)%10.1";
 P(v,"Position").setValue([x+TW/2,y+TH/2]);var s=TW/960*100;P(v,"Scale").setValue([s,s]);kf(P(v,"Opacity"),[[a,38],[a+b-.04,62,E.lin],[a+b,100,"hold"]]);
 var fl=solid(c,"亮一下 "+(i+1),"#ffffff",Math.round(TW),Math.round(TH));P(fl,"Position").setValue([x+TW/2,y+TH/2]);fl.inPoint=fr(a+b);fl.outPoint=fr(a+b+.34);kf(P(fl,"Opacity"),[[a+b,46],[a+b+.32,0,E.out]]);
 l=shape(c,"条 "+(i+1));g=group(root(l),"满");rs=rect(g,10,18,0);fill(g,"#2fd2b8");var ue="var u=Math.max(0,Math.min(1,(time-"+a.toFixed(4)+")/"+b+"));";rs.property("ADBE Vector Rect Size").expression=ue+"[Math.max(.5,u*"+TW+"),18]";rs.property("ADBE Vector Rect Position").expression=ue+"[Math.max(.5,u*"+TW+")/2,9]";g=group(root(l),"槽");rect(g,TW,18,0,TW/2,9);fill(g,"#2a2a2e");P(l,"Position").setValue([x,y+TH+6]);}
// ---- the render queue just before: the pointer presses, the bar stands at 0 %, then it slams through in one beat
c=comp("屏 BAE 蓄力",22*b,3840,2160,F);l=c.layers.add(item("屏 BAE 导出"));l.timeRemapEnabled=true;l.outPoint=22*b;l.property("ADBE Time Remapping").expression="var t=time-"+(16*b).toFixed(4)+";t<0?0:Math.min(1.24,t*1.22/"+b+")"; // pressed at beat 10, let go at beat 16
(function(){var q=[[1640,1636,330,60],[1100,1822,340,40]];for(var i=0;i<2;i++){var k=solid(c,"盖住 4K 那次的读数 "+(i+1),"#1d1d1d",q[i][2],q[i][3]);P(k,"Position").setValue([q[i][0],q[i][1]]);}})();
cursor(c,"鼠标",[2100,1150],[[7.7*b,.92,3104,1652,"strike"],[10*b+.8,1.0,2700,1980,"strike"]],[10*b-.02],{size:170});
"ok "+D;
