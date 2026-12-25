// 调侃：满屏都是同一类求助视频。标题、作者、播放量都是编的，封面全是形状和文字
var F="屏幕内容",b=BEAT,D=20*b,i;
var C=[["一觉醒来","AE 打不开了","一觉醒来 AE 打不开了？弹窗说我是盗版","#ffd43b","#ff922b","#1b1b1b","win"],["版本","不兼容","工程打不开：此项目是用更新版本保存的","#1c7ed6","#0b3a75","#ffffff","win"],["30 秒","= 2 小时？","渲染 30 秒的片子要 2 小时，正常吗？","#3b2bff","#0e0a4a","#ffd43b","bar"],["三小时","白干","AE 崩溃没保存，三小时白干","#2b2b30","#0c0c0e","#ff6b6b","sad"],
["卡成","PPT","Mac 上 AE 预览卡成 PPT","#e9ecef","#adb5bd","#e03131","slides"],["64G","不够用？","内存 64G 还是提示内存不足？？","#0ca678","#04503a","#ffffff","ram"],["再改","一版？","甲方：再改一版。我：看了眼渲染进度条","#ff6b6b","#c2255c","#ffffff","bar"],["插件冲突","起不来","装了个插件，AE 直接起不来了","#5f3dc4","#25107a","#ffd43b","sad"],
["CPU 只用","12%","为什么 AE 只用了我 12% 的 CPU","#087f5b","#022c22","#ffffff","cpu"],["99%","闪退","渲染到 99% 闪退，心态崩了","#ffd43b","#f08c00","#c92a2a","bar"],["非正版弹窗","怎么办","AE 非正版弹窗怎么办（2026 最新）","#e03131","#7a0c1e","#ffffff","win"],["启动中","……","AE 启动要多久？我先去泡杯茶","#dee2e6","#868e96","#212529","sad"],
["凌晨","3 点","凌晨三点，AE 又弹窗了","#1a1446","#07051c","#ffd43b","win"],["第一课","学会等待","0 基础学 AE 第一课：学会等待","#0b7285","#032d36","#ffd43b","bar"],["又要","激活？","换了新电脑，AE 又要重新激活？","#9c36b5","#3c0f4d","#ffffff","win"],["素材","全红了","工程里一片红：素材丢失怎么一键找回","#a61e4d","#37081a","#ffd43b","ram"]];
var V=["52.7万","18.3万","96.1万","33.4万","41.8万","27.9万","120.6万","15.2万","64.4万","88.0万","22.6万","19.5万","37.1万","73.3万","12.8万","45.9万"],W=["AE 救火队","渲染等等我","剪辑阿杰","甲方别催","动效小站","内存条代言人","改到第八版","插件研究所","像素搬运工","心态稳住","后期茶水间","泡茶学 AE","夜猫子工作室","等待的艺术","激活专业户","素材在哪里"];
function sticker(c,k){var l=shape(c,"贴纸"),R=root(l),g;P(l,"Position").setValue([690,360]);P(l,"Rotate Z").setValue(-7);
 if(k=="win"){g=group(R,"三角");path(g,[[-86,-22],[-60,24],[-112,24]],null,null,true);fill(g,"#fab005");g=group(R,"字");rect(g,130,16,4,20,-12);rect(g,100,16,4,5,20);fill(g,"#868e96");g=group(R,"键");rect(g,84,32,6,86,74);fill(g,"#4263eb");g=group(R,"头");rect(g,300,40,0,0,-88);fill(g,"#c92a2a");g=group(R,"窗");rect(g,300,216,10);fill(g,"#ffffff");}
 if(k=="bar"){g=group(R,"满");rect(g,70,34,17,-120,0);fill(g,"#e03131");g=group(R,"槽");rect(g,320,46,23);fill(g,"#12121a");g=group(R,"边");rect(g,336,62,31);fill(g,"#ffffff");}
 if(k=="sad"){g=group(R,"眼");ell(g,26,34,-42,-24);ell(g,26,34,42,-24);fill(g,"#212529");g=group(R,"嘴");path(g,[[-46,58],[46,58]],[[0,0],[-26,-36]],[[26,-36],[0,0]]);stroke(g,"#212529",13);g=group(R,"脸");ell(g,220);fill(g,"#ffd43b");}
 if(k=="slides"){for(var i=0;i<3;i++){g=group(R,"页 "+i);rect(g,170,112,8,(i-1)*70,(i-1)*34);fill(g,i%2?"#ffffff":"#ffc9c9");stroke(g,"#c92a2a",8);}}
 if(k=="ram"){for(i=0;i<3;i++){g=group(R,"片 "+i);rect(g,66,50,4,(i-1)*92,-6);fill(g,"#1b1b1f");}g=group(R,"条");rect(g,310,104,8);fill(g,"#e03131");}
 if(k=="cpu"){for(i=0;i<8;i++){g=group(R,"柱 "+i);var h=i==0?170:26;rect(g,28,h,4,(i-3.5)*38,85-h/2);fill(g,i==0?"#ff6b6b":"#c3fae8");}}
 var d=fxadd(l,"ADBE Drop Shadow");d.property(2).setValue(130);d.property(4).setValue(10);d.property(5).setValue(26);return l;}
var page=comp("视频网站 长页",D,3840,4300,F);solid(page,"白","#ffffff");
for(i=0;i<16;i++){var q=C[i],k=comp("封面 "+(i+1),D,900,506,F);solid(k,"底",q[4]);var l=shape(k,"光"),g=group(root(l),"团");ell(g,900,760);fill(g,q[3]);P(l,"Position").setValue([250,150]);var ab=k.layers.addSolid([1,1,1],"一起模糊",900,506,1);ab.adjustmentLayer=true;var gb=fxadd(ab,"ADBE Gaussian Blur 2");gb.property(1).setValue(240);try{gb.property(3).setValue(true);}catch(e){}
 sticker(k,q[6]);for(var j=0;j<2;j++){var t=txt(k,q[j],q[j].length>5?112:136,j?q[5]:"#ffffff","NotoSansSC-Bold","l",-10);t.name="大字 "+(j+1);P(t,"Position").setValue([44,168+j*150]);var d=fxadd(t,"ADBE Drop Shadow");d.property(2).setValue(200);d.property(4).setValue(7);d.property(5).setValue(4);}
 t=txt(k,"▶ "+V[i],32,"#ffffff","NotoSansSC-Medium","l");P(t,"Position").setValue([28,482]);
 var x=80+(i%4)*930,y=330+Math.floor(i/4)*820,v=page.layers.add(k);v.name=q[0]+q[1];P(v,"Anchor Point").setValue([0,0]);P(v,"Position").setValue([x,y]);P(v,"Scale").setValue([98,98]);
 var a=txt(page,q[2],43,"#18191c","NotoSansSC-Medium","l");P(a,"Position").setValue([x,y+572]);a=txt(page,W[i],36,"#9499a0","NotoSansSC-Regular","l");P(a,"Position").setValue([x+56,y+640]);var h=shape(page,"头像"),hg=group(root(h),"圆");ell(hg,38);fill(hg,q[3]);P(h,"Position").setValue([x+20,y+628]);}
var c=comp("屏 视频网站",D,3840,2160,F),l=c.layers.add(page);P(l,"Anchor Point").setValue([0,0]);kf(P(l,"Position"),[[0,[0,0]],[4*b,[0,-260],E.lin],[9*b,[0,-1500],[.5,0,.2,1]],[D,[0,-1700],E.lin]]);
var top=shape(c,"顶栏"),g=group(root(top),"搜索");rect(g,1500,92,18,1920,100);fill(g,"#f1f2f3");g=group(root(top),"镜");ell(g,34,34,2590,94);path(g,[[2602,106],[2618,122]]);stroke(g,"#61666d",7);g=group(root(top),"栏");rect(g,3840,200,0,1920,100);fill(g,"#ffffff");P(top,"Position").setValue([0,0]);
var s=txt(c,"AE 弹窗怎么办",48,"#18191c","NotoSansSC-Regular","l");P(s,"Position").setValue([1230,117]);
"ok";
