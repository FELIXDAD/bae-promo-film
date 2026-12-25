// Pulse（Adobe 的基准工程，放大到 4K 60 帧，1033 帧）在四台电脑上导出一遍，秒。null = 还没量，画面上留空，不拿旧成绩占位
// AE：bench/RESULTS.json，2026-12-20；BAE：0.2.4。M4 是 12-25 用命令行连导三遍取中间（114.0、109.8、109.0），M1 Max 同样（125.5、93.3、93.1），5090 同样（64.8、65.9、68.8，先停掉了常驻占 6 GB 显存的语音识别），M6 是两边都在窗口里导出、录了屏的那次
var PC=[["Mac mini M4","16 GB",1464.6,109.8,K.teal],["M1 Max","MacBook Pro　64 GB",1623.0,93.3,K.yellow],["Mac mini M6","16 GB",1230.2,73,K.orange],["RTX 5090 D","128 GB",804,65.9,K.blue]];
var D=10*BAR,NW=980,PX=(3840-NW-560)/1680,RH=380,TOP=330,T0=.7,DUR=9*BEAT,SP=1623/DUR,i; // seconds of result per second of film
var c=comp("21 四台电脑",D,3840,2160,"图形");solid(c,"底",K.bg);
var head='var h=Math.min(1623,Math.max(0,(time-'+T0+')*'+SP+'));';
function box(n,x,y,w,h,col){var l=shape(c,n),g=group(root(l),n);rect(g,w,h,0,w/2,h/2);fill(g,col);P(l,"Position").setValue([x,y]);return l;}
function T(s,x,y,size,col,just,at){var v=txt(c,s,size,col,"NotoSansSC-Medium",just||"l",0);v.name=s;P(v,"Position").setValue([x,y]);if(at!==undefined){v.inPoint=fr(at);kf(P(v,"Opacity"),[[at,0],[at+.18,100,E.out]]);kf(P(v,"Position"),[[at,[x-46,y]],[at+.4,[x,y],E.out]]);}return v;}
function ms(s){var m=Math.floor(s/60),r=Math.round(s%60);return m?m+" 分 "+(r<10?"0":"")+r+" 秒":r+" 秒";}
box("面板",0,0,3840,2160,"#19191c");box("名字栏",0,0,NW-8,2160,"#212125");box("标尺",0,TOP-150,3840,150,"#101013");
T("Pulse　导出一遍",70,TOP-52,66,"#a7a7b0");
T("169 个图层，221 个效果，301 条表达式",NW,84,66,"#c9cbd2");T("放大到 4K 60 帧，1033 帧，H.264　AE 26　BAE 0.2.4",NW,160,56,"#8f8f98");
var tk=shape(c,"刻度"),R=root(tk),g=group(R,"五分钟");for(i=0;i<=27;i+=5)rect(g,5,54,0,NW+i*60*PX,TOP-27);fill(g,"#8a8a92");g=group(R,"一分钟");for(i=0;i<=27;i++)if(i%5)rect(g,3,26,0,NW+i*60*PX,TOP-13);fill(g,"#4b4b53");P(tk,"Position").setValue([0,0]);
for(i=0;i<=25;i+=5)T(i+" 分",NW+i*60*PX+16,TOP-60,60,"#a7a7b0");
for(i=0;i<4;i++){var d=PC[i],y=TOP+i*RH;box("行线 "+(i+1),0,y+RH-4,3840,4,"#0f0f12");box("色标 "+(i+1),70,y+112,58,58,d[4]);T(d[0],160,y+166,86,"#e9e7e1");T(d[1],160,y+260,56,"#8f8f98");
 function bar1(n,yy,sec,col){var a=shape(c,n+" "+d[0]),q=group(root(a),"条"),r=rect(q,10,122,0);fill(q,col);P(a,"Position").setValue([NW,yy]);r.property("ADBE Vector Rect Size").expression=head+'[Math.max(.5,Math.min(h,'+sec+')*'+PX+'),122]';r.property("ADBE Vector Rect Position").expression=head+'[Math.max(.5,Math.min(h,'+sec+')*'+PX+')/2,61]';}
 if(d[3]!==null){bar1("BAE",y+42,d[3],d[4]);T("BAE  "+ms(d[3]),NW+d[3]*PX+34,y+136,88,"#f4f1ea","l",T0+d[3]/SP);}else T("BAE",NW+34,y+136,88,"#5c5c66");
 bar1("AE",y+192,d[2],"#74747e");T("AE  "+ms(d[2]),NW+d[2]*PX+34,y+286,88,"#b9b9c2","l",T0+d[2]/SP);}
var ph=shape(c,"播放头");g=group(root(ph),"线");rect(g,7,RH*4+150,0,0,(RH*4+150)/2-150);fill(g,"#4aa3ff");g=group(root(ph),"头");path(g,[[-42,-230],[42,-230],[42,-180],[0,-138],[-42,-180]],null,null,true);fill(g,"#4aa3ff");P(ph,"Position").expression=head+'['+NW+'+h*'+PX+','+TOP+']';
"ok "+c.numLayers;
