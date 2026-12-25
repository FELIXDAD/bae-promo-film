// 地球 Online：用户自己拍的三段竖画面，并排铺满横屏。滑雪先出来，企鹅和烟花跟着拍子进来
var b=BEAT,D=14*b,F="自己拍的",c=comp("地球 Online",D,3840,2160);solid(c,"底","#0b0b0d");
function clip(file,name,x,t0,t1,src,lab){var l=c.layers.add(footage(FOOT+"/"+file,name,F));l.name=name.replace(/\..*/,"")+(src>5?" 2":"");l.startTime=fr(t0-src);l.inPoint=fr(t0);l.outPoint=fr(t1);l.label=lab;P(l,"Position").setValue([x,1080]);if(t0>0&&t0<9*b)kf(P(l,"Scale"),[[t0,[109,109]],[t0+.5,[100,100],E.out]]);return l;}
clip("own-ski.mp4","滑雪.mov",1920,0,D,.9,9);
clip("own-penguins.mp4","企鹅.mov",620,2*b,D,1.2,14);
clip("own-fireworks.mp4","烟花.mov",3220,4*b,9*b,.62,13);clip("own-fireworks.mp4","烟花.mov",3220,9*b,D,5.87,13);
c.openInViewer();"ok "+c.numLayers;
