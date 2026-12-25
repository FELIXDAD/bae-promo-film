// 两个人同时改一个画面：每个人抓着的图层有自己颜色的框和名字
var F="屏幕内容",b=BEAT,D=5*BAR+.4,i,j,S0=548.6;
var c=comp("70 协作画面",D,3840,2160,F);solid(c,"底",K.bg);
var grid=["ring","keys","half","bars","hand","wave","check", "curves","half","wave","ring","keys","check","hand", "bars","check","hand","curves","half","ring","keys", "wave","ring","bars","keys","check","curves","half"],nm={ring:"圆环",keys:"关键帧",half:"半圆",bars:"图层条",hand:"手柄",wave:"波形",check:"格子",curves:"曲线组"},L=[];
for(i=0;i<28;i++){var x=i%7,y=Math.floor(i/7),l=c.layers.add(item("块 "+nm[grid[i]]));l.name=nm[grid[i]]+" "+(i+1);l.timeRemapEnabled=true;l.property("ADBE Time Remapping").expression="(time+"+((i*5)%8*b)+")%"+(8*b);l.outPoint=D;var s=S0/864*100;P(l,"Scale").setValue([s,s]);P(l,"Position").setValue([S0*(x+.5),S0*(y+.5)-17]);L.push(l);}
function at(n){return [S0*(n%7+.5),S0*(Math.floor(n/7)+.5)-17];}
// each move: who, tile, to, from, until.  The tile that was there slides into the free place.
var A="#ff8a3d",B="#2fd2b8",mv=[[A,8,10,.9,1.9],[B,19,17,1.5,2.5],[A,2,9,3.3,4.2],[B,25,18,3.9,4.8],[A,15,22,5.6,6.5],[B,12,5,6.1,7.0]];var P0=[];for(i=0;i<28;i++)P0.push(i);
var keys={};function add(k,t0,t1,to){if(!keys[k])keys[k]=[];keys[k].push([t0,t1,to]);}
var pathA=[],pathB=[],cut=[];
for(i=0;i<mv.length;i++){var m=mv[i],who=P0[m[1]],other=P0[m[2]];add(who,m[3],m[4],m[2]);add(other,m[4]-.35,m[4]+.15,m[1]);P0[m[2]]=who;P0[m[1]]=other;
 var z=at(m[1]),e=at(m[2]),l=L[who];l.moveToBeginning();cut.push([m,z,e,who]);}
for(var k in keys){var p=P(L[k],"Position"),q=keys[k],cur=p.value,arr=[[0,cur]];for(j=0;j<q.length;j++){arr.push([q[j][0],[cur[0],cur[1]],E.lin]);cur=at(q[j][2]);arr.push([q[j][1],[cur[0],cur[1]],CB.drag]);}kf(p,arr);}
for(i=0;i<cut.length;i++){var m=cut[i][0],l=L[cut[i][3]],bx=shape(c,(m[0]==A?"你":"同事")+" 抓着 "+(i+1)),g=group(root(bx),"框");rect(g,S0,S0,0);stroke(g,m[0],16);var hs=group(root(bx),"角");for(j=0;j<4;j++)rect(hs,46,46,0,(j%2?1:-1)*S0/2,(j<2?-1:1)*S0/2);fill(hs,m[0]);bx.inPoint=fr(m[3]-.06);bx.outPoint=fr(m[4]+.3);P(bx,"Position").expression='thisComp.layer("'+l.name+'").transform.position';
 (m[0]==A?pathA:pathB).push([m[3]-.55,.5,cut[i][1][0]+60,cut[i][1][1]+70,"strike"],[m[3],m[4]-m[3],cut[i][2][0]+60,cut[i][2][1]+70,"drag",0]);}
function grabs(col){var g=[];for(i=0;i<mv.length;i++)if(mv[i][0]==col)g.push([mv[i][3]-.05,mv[i][4]+.05]);return g;}
// on the screen: the interface with this picture in the viewer, and two pointers over it
var s=comp("屏 协作",D,3840,2160,F);var u=s.layers.add(item("ui-label.mp4"));u.name="BAE 界面";u.timeRemapEnabled=true;u.property("ADBE Time Remapping").expression="190/60";u.outPoint=D;
var v=s.layers.add(c);v.name="查看器里的画面";P(v,"Position").setValue([1922,831]);P(v,"Scale").setValue([58.15,58.15]);
function T2(a){for(var i=0;i<a.length;i++){a[i][2]=1922+(a[i][2]-1920)*.5815;a[i][3]=831+(a[i][3]-1080)*.5815;}return a;}
cursor(s,"你",[600,2300],T2(pathA),[],{size:190,inner:A,outer:"#ffffff",label:"你",labelW:150,grab:grabs(A)});
cursor(s,"同事",[3700,1900],T2(pathB),[],{size:190,inner:B,outer:"#ffffff",label:"同事",labelW:210,labelCol:"#0e2a26",grab:grabs(B)});
"ok "+c.numLayers;
