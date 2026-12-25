// 浏览器：搜仓库，点进去，往下看，停在片子的工程
var F="屏幕内容",b=BEAT,D=10*BAR+1,i;
var c=comp("屏 浏览器",D,3840,2160,F);solid(c,"底","#0d1117");var TOPH=170;
function web(n){return footage(FOOT+"/"+n,n,"素材");}
var t1=6*b,t2=10*b; // search page → results → repository
var a=c.layers.add(web("web-search.png"));a.name="GitHub 搜索页";P(a,"Anchor Point").setValue([0,0]);P(a,"Position").setValue([0,TOPH]);a.outPoint=fr(t1);
var m=solid(c,"盖住占位字","#0d1117",700,52);P(m,"Position").setValue([1752,TOPH+569]);m.outPoint=fr(t1);
var q="betterAfterEffects",tx=txt(c,q,46,"#f0f6fc","InterTight-Medium","l");tx.name="输入的字";P(tx,"Position").setValue([1412,TOPH+585]);tx.outPoint=fr(t1);var st=tx.property("ADBE Text Properties").property("ADBE Text Document");
var ty0=.98,ty=[];for(i=0;i<=q.length;i++)ty.push(ty0+i*.074+(i>6?.05:0)+(i>11?.06:0)+((i*37)%5)*.006);
st.expression="var T=["+ty.join(",")+"],n=0;for(var i=1;i<T.length;i++)if(time>=T[i])n=i;value.toString().substr(0,n)";
var ca=shape(c,"光标"),g=group(root(ca),"线");rect(g,4,54,0);fill(g,"#58a6ff");ca.outPoint=fr(t1);P(ca,"Position").expression='var r=thisComp.layer("输入的字").sourceRectAtTime(time);['+1418+'+r.width+(r.width>0?6:0),'+(TOPH+569)+']';P(ca,"Opacity").expression="time<"+(ty0-.05)+"||time>"+(ty[q.length]+.2)+"?(Math.floor(time*2.2)%2?0:100):100";
a=c.layers.add(web("web-results.png"));a.name="搜索结果";P(a,"Anchor Point").setValue([0,0]);P(a,"Position").setValue([0,TOPH]);a.inPoint=fr(t1);a.outPoint=fr(t2);
var r=c.layers.add(web("web-repo.png"));r.name="仓库首页";P(r,"Anchor Point").setValue([0,0]);r.inPoint=fr(t2);kf(P(r,"Position"),[[t2,[0,TOPH]],[t2+.95,[0,TOPH]],[t2+2.66,[0,TOPH-3130],[.6,0,.2,1]],[t2+4.42,[0,TOPH-3130],E.lin],[t2+5.7,[0,TOPH-4920],[.6,0,.2,1]]]);
// the browser itself: a tab, an address
var R,w=shape(c,"窗口 上沿");R=root(w);g=group(R,"灯");ell(g,24,24,46,40);ell(g,24,24,86,40);ell(g,24,24,126,40);fill(g,"#55585f");g=group(R,"地址栏");rect(g,2700,70,35,1920,124);fill(g,"#0d1117");g=group(R,"标签页");rect(g,620,70,16,520,48);fill(g,"#2a2f37");g=group(R,"底");rect(g,3840,TOPH,0,1920,TOPH/2);fill(g,"#1c2027");P(w,"Position").setValue([0,0]);
var ic=c.layers.add(item("块 图标"));ic.name="标签页图标";P(ic,"Scale").setValue([4.6,4.6]);P(ic,"Position").setValue([256,46]);ic.timeRemapEnabled=true;ic.property("ADBE Time Remapping").expression="0";ic.outPoint=D;
var tt=txt(c,"betterAfterEffects",34,"#d5dae1","InterTight-Medium","l");tt.name="标签页标题";P(tt,"Position").setValue([296,58]);
var u1=txt(c,"github.com/search",38,"#c9d1d9","InterTight-Medium","l");u1.name="地址 1";P(u1,"Position").setValue([640,138]);u1.outPoint=fr(t2);var u2=txt(c,"github.com/FELIXDAD/betterAfterEffects",38,"#f0f6fc","InterTight-Medium","l");u2.name="地址 2";P(u2,"Position").setValue([640,138]);u2.inPoint=fr(t2);
cursor(c,"鼠标",[2900,1900],[[.25,.6,1700,TOPH+600,"approach"],[ty[q.length]+.06,.36,2300,1300,"strike"],[t1+.35,.75,960,TOPH+330,"strike"],[t2+.12,.75,2350,1250,"strike"]],[.88,t2-.07],{size:180});
"ok";
