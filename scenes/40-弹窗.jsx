// 弹窗：版式照真实的“正版验证”提醒重画，不放任何标志。右上角是甲方的消息。
var F="屏幕内容",D=8*BAR,b=BEAT,i;
var c=comp("40 弹窗",D,3840,2160,F);var bgf=item("ae-screen.png")||footage(ASSETS+"/ae-screen.png","ae-screen.png",F);var bg=c.layers.add(bgf);bg.name="AE 工作区（录屏静帧）";
var dim=solid(c,"压暗",  "#000000");kf(P(dim,"Opacity"),[[2*b-.02,0],[2*b+.1,42,E.out]]);
var w=comp("正版提醒窗口",D,1960,1010,F);solid(w,"窗口","#ffffff");
var l=shape(w,"标题栏"),g=group(root(l),"栏");rect(g,1960,84,0,980,42);fill(g,"#f3f3f3");P(l,"Position").setValue([0,0]);
var t=txt(w,"Adobe Genuine Service Alert",34,"#1b1b1b","InterTight-Medium","l");P(t,"Position").setValue([40,55]);
l=shape(w,"关闭（灰的）");g=group(root(l),"x");path(g,[[-11,-11],[11,11]]);path(g,[[11,-11],[-11,11]]);stroke(g,"#b9b9b9",3);P(l,"Position").setValue([1910,42]);
l=shape(w,"红色横幅");g=group(root(l),"横幅");rect(g,1960,96,0,980,132);fill(g,"#b3130b");P(l,"Position").setValue([0,0]);
t=txt(w,"THIS APP WILL DISABLE IN 5 DAYS",40,"#ffffff","InterTight-SemiBold","c",40);P(t,"Position").setValue([980,146]);
l=shape(w,"警告");g=group(root(l),"叹号");rect(g,9,34,4,0,2);rect(g,9,9,4,0,30);fill(g,"#ffffff");g=group(root(l),"三角");path(g,[[0,-46],[54,46],[-54,46]],null,null,true);fill(g,"#d7373f");var st=stroke(g,"#d7373f",10);P(l,"Position").setValue([150,300]);
t=txt(w,"This unlicensed Adobe app is not genuine\rand will be disabled soon",62,"#1b1b1b","InterTight-SemiBold","l");P(t,"Position").setValue([90,452]);
t=txt(w,"You have a 5-day grace period to switch to a genuine\rapp and uninstall unlicensed apps.",40,"#4b4b4b","InterTight-Medium","l");P(t,"Position").setValue([90,646]);
l=shape(w,"按钮 Learn more");g=group(root(l),"键");rect(g,300,88,44);fill(g,"#1473e6");P(l,"Position").setValue([240,880]);
t=txt(w,"Learn more",38,"#ffffff","InterTight-SemiBold","c");P(t,"Position").setValue([240,893]);
l=shape(w,"按钮 Start free trial");g=group(root(l),"键");rect(g,350,88,44);stroke(g,"#4b4b4b",4);P(l,"Position").setValue([590,880]);
t=txt(w,"Start free trial",38,"#4b4b4b","InterTight-SemiBold","c");P(t,"Position").setValue([590,893]);
var W=c.layers.add(w);W.name="正版提醒窗口";W.inPoint=fr(2*b);P(W,"Position").setValue([1920,1010]);var ds=fxadd(W,"ADBE Drop Shadow");ds.property(2).setValue(150);ds.property(4).setValue(26);ds.property(5).setValue(110);
kf(P(W,"Scale"),[[2*b,[96,96]],[2*b+.12,[100,100],E.out]]);
// the client writes.  Again.
var msg=["今天下午能给吗？","在吗","？"],at=[6*b,8.5*b,10*b];
for(i=0;i<3;i++){var m=shape(c,"消息 "+(i+1)),R=root(m);g=group(R,"头像");ell(g,104,104,-500,0);fill(g,K.orange);g=group(R,"底");rect(g,1240,190,26);fill(g,"#2b2b2f");var y=210+i*214;
 var n=txt(c,"甲方",44,"#a7a7b0","NotoSansSC-Regular","l");n.name="甲方 "+(i+1);var s=txt(c,msg[i],64,"#f4f1ea","NotoSansSC-Medium","l");s.name="消息文字 "+(i+1);var a=txt(c,"甲",52,K.navy,"NotoSansSC-Bold","c");a.name="头像字 "+(i+1);
 var e=c.layers.addNull();e.name="消息位置 "+(i+1);P(e,"Anchor Point").setValue([50,50]);e.enabled=false;kf(P(e,"Position"),[[at[i],[4600,y]],[at[i]+.42,[3150,y],E.out]]);
 var q=[[m,0,0],[n,-410,-26],[s,-410,56],[a,-500,19]];for(var j=0;j<4;j++){q[j][0].parent=e;P(q[j][0],"Position").setValue([50+q[j][1],50+q[j][2]]);q[j][0].inPoint=fr(at[i]);}}
cursor(c,"鼠标",[2500,1700],[[.2,1.1,1700,1480,"strike"],[3.6*b,1.4*b,2790,520,"strike"],[7*b,1.3*b,1330,1240,"strike"],[11.4*b,1.6*b,2860,546,"strike"]],[5.1*b,5.5*b,5.9*b,13.1*b],{size:210});
"ok "+c.numLayers;
