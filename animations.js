const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],P=(x,y)=>[x,y], A=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
function draw(canvas,type,t){
 const c=canvas.getContext("2d");if(!c)return;const w=canvas.width,h=canvas.height;c.setTransform(w/300,0,0,h/190,0,0);c.clearRect(0,0,300,190);
 const grad=c.createLinearGradient(0,0,300,190);grad.addColorStop(0,"#303933");grad.addColorStop(.45,"#1c241f");grad.addColorStop(1,"#0b100d");c.fillStyle=grad;c.fillRect(0,0,300,190);
 const ink="#101710",skin="#dabca5",shirt="#c8d0bb",pants="#65796f",shoe="#edf2e8",muted="#626e65",steel="#a5b3a9",pad="#39433d",active="#d9f946";
 const line=(p,q,col=steel,width=4)=>{c.beginPath();c.moveTo(...p);c.lineTo(...q);c.strokeStyle=col;c.lineWidth=width;c.lineCap="round";c.stroke()};
 const poly=(pts,col)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fillStyle=col;c.fill()};
 const ellipse=(x,y,rx,ry,col,rot=0)=>{c.beginPath();c.ellipse(x,y,rx,ry,rot,0,Math.PI*2);c.fillStyle=col;c.fill()};
 const box=(x,y,w,h,col=steel,r=3)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else c.rect(x,y,w,h);c.fillStyle=col;c.fill()};
 const bar=(a,b)=>{line(a,b,ink,11);line(a,b,steel,7)};
 const bench=(a,b)=>{line(a,b,ink,17);line(a,b,pad,13);const m=lerp(a,b,.55);line(m,[m[0],171],steel,5);line([m[0]-16,171],[m[0]+16,171],steel,5)};
 const base=()=>{line([24,174],[277,174],"#4c5d44",1);ellipse(150,175,100,4,"#090e09aa")};
 const machine=(x,top=23)=>{bar([x,171],[x,top]);bar([x-15,171],[x+18,171]);box(x+5,87,21,62,"#1a2419");for(let j=0;j<7;j++)box(x+7,89+j*8,17,5,muted,1)};
 const weight=(p,angle=0)=>{c.save();c.translate(...p);c.rotate(angle);line([-13,0],[13,0],steel,3);box(-15,-7,5,14,"#a6b29d",2);box(10,-7,5,14,"#a6b29d",2);box(-19,-10,6,20,"#425442",2);box(13,-10,6,20,"#425442",2);c.restore()};
 const arrow=(a,b)=>{const ang=A(a,b);c.save();c.globalAlpha=.78;line(a,b,active,2);poly([b,[b[0]-8*Math.cos(ang-.48),b[1]-8*Math.sin(ang-.48)],[b[0]-8*Math.cos(ang+.48),b[1]-8*Math.sin(ang+.48)]],active);c.restore()};
 function limb(a,b,d,thick,color,accent=false){line(a,b,ink,thick+3);line(b,d,ink,thick+2);line(a,b,color,thick);line(b,d,color,thick-2);ellipse(b[0],b[1],(thick-1)/2,(thick-1)/2,color);if(accent)line(lerp(a,b,.2),lerp(a,b,.8),active,Math.max(3,thick*.36))}
 function person(o){
 const {s,hp,head,arms,legs,front=false,accent=""}=o;
 
 if(legs.length>1)limb(front?[hp[0]+10,hp[1]]:hp,legs[1][0],legs[1][1],13,"#596b5a",front&&accent==="legs");
 if(arms.length>1){const a=arms[1];limb(a[0],a[1],a[2],8,"#9a806c",false)}
 const ang=A(s,hp),nx=Math.cos(ang+Math.PI/2),ny=Math.sin(ang+Math.PI/2),sh=front?21:13,hi=front?13:10;
 const p1=[s[0]+nx*sh,s[1]+ny*sh],p2=[s[0]-nx*sh,s[1]-ny*sh],p3=[hp[0]-nx*hi,hp[1]-ny*hi],p4=[hp[0]+nx*hi,hp[1]+ny*hi];
 poly([p1,p2,p3,p4],shirt);line(lerp(s,hp,.12),lerp(s,hp,.72),"#6c9256",4);if(accent==="chest"||accent==="back")line(lerp(p1,p2,.19),lerp(p1,p2,.81),active,4);
 ellipse(hp[0],hp[1],front?14:12,9,pants,ang-Math.PI/2);
 if(legs.length){const l=legs[0];limb(front?[hp[0]-10,hp[1]]:hp,l[0],l[1],14,pants,accent==="legs");let foot=l[1];line(foot,[foot[0]+(l[2]??10),foot[1]+1],shoe,8)}
 if(legs.length>1){const l=legs[1];let foot=l[1];line(foot,[foot[0]+(l[2]??10),foot[1]+1],shoe,7)}
 line(s,head,skin,10);ellipse(head[0],head[1],10,12,skin,ang-Math.PI/2);ellipse(head[0]-1,head[1]-6,10,6,"#4e4940");
 if(arms.length){const a=arms[0];limb(a[0],a[1],a[2],9,skin,accent==="arm"||accent==="shoulder");ellipse(a[2][0],a[2][1],4.3,4.3,skin)}
 if(front && arms.length>1){const a=arms[1];limb(a[0],a[1],a[2],9,skin,accent==="arm"||accent==="shoulder");ellipse(a[2][0],a[2][1],4.3,4.3,skin)}
 }
 const side=(s,hp,head,el,hand,knee,foot,accent,footDir=11)=>person({s,hp,head,arms:[[s,el,hand]],legs:[[knee,foot,footDir]],accent});
 const standing=(arms,accent)=>person({s:P(150,65),hp:P(150,113),head:P(150,44),arms,legs:[[P(137,143),P(135,169),-11],[P(164,143),P(167,169),11]],front:true,accent});
 base();
 switch(type){
 case "inclineMachine":case "dumbbellPress":case "flatMachine":{
 const incline=type==="inclineMachine",machinePress=type!=="dumbbellPress",s=incline?P(126,81):P(113,110),hp=incline?P(159,130):P(172,110),head=incline?P(117,62):P(94,110);
 bench(incline?P(112,70):P(92,119),incline?P(166,141):P(182,119));
 if(machinePress){machine(251);bar([251,29],[196,29]);line([196,29],[195,89],muted,3)}
 const el=lerp(P(s[0]-7,s[1]-4),P(s[0]+18,s[1]-27),t),hand=lerp(P(s[0]+27,s[1]-8),P(s[0]+35,s[1]-62),t);
 side(s,hp,head,el,hand,P(184,143),P(185,170),"chest");
 if(machinePress){line([251,50],hand,steel,5);line([hand[0]-8,hand[1]],[hand[0]+8,hand[1]],muted,5)}else weight(hand,0);arrow(P(s[0]+49,s[1]-10),P(s[0]+52,s[1]-53));break}
 case "pulldown":case "neutralPull":{
 machine(247,20);bar(P(247,20),P(150,20));bench(P(120,132),P(175,132));bar(P(119,122),P(181,122));
 const s=P(150,76),hp=P(150,126),hands=[lerp(P(111,31),P(115,76),t),lerp(P(189,31),P(185,76),t)],els=[lerp(P(122,45),P(102,95),t),lerp(P(178,45),P(198,95),t)];
 line(P(150,20),P(150,hands[0][1]),"#8b9b82",2);line(hands[0],hands[1],steel,4);if(type==="neutralPull"){line(hands[0],[hands[0][0],hands[0][1]+9],steel,5);line(hands[1],[hands[1][0],hands[1][1]+9],steel,5)}
 person({s,hp,head:P(150,55),arms:[[P(132,76),els[0],hands[0]],[P(168,76),els[1],hands[1]]],legs:[[P(129,141),P(127,169),-11],[P(171,141),P(173,169),11]],front:true,accent:"back"});arrow(P(91,32),P(91,78));break}
 case "cableRow":case "supportedRow":{
 const supported=type==="supportedRow";machine(246,45);bench(P(76,133),P(137,133));const s=P(132,84),hp=P(113,128),head=P(137,63),hand=lerp(P(218,94),P(151,103),t),el=lerp(P(174,92),P(115,106),t);
 if(supported){bar(P(162,171),P(162,100));line(P(155,78),P(144,105),pad,14)}else {bar(P(205,145),P(220,143));line(P(208,144),P(208,171),steel,4)}
 line([246,94],hand,muted,3);side(s,hp,head,el,hand,P(158,145),P(207,143),"back",-11);line([hand[0]-4,hand[1]-7],[hand[0]+4,hand[1]+7],steel,4);arrow(P(220,112),P(160,112));break}
 case "lateral":case "fly":case "reverseFly":case "abductor":{
 if(type==="abductor"){machine(244,55);bench(P(118,127),P(181,127));const k1=lerp(P(136,145),P(103,146),t),k2=lerp(P(164,145),P(197,146),t);
 person({s:P(150,77),hp:P(150,122),head:P(150,56),arms:[[P(132,78),P(123,105),P(125,123)],[P(168,78),P(177,105),P(175,123)]],legs:[[k1,P(k1[0]-4,167),-8],[k2,P(k2[0]+4,167),8]],front:true,accent:"legs"});line([k1[0]-8,134],[k1[0]-8,153],pad,11);line([k2[0]+8,134],[k2[0]+8,153],pad,11);arrow(P(130,153),P(101,153));arrow(P(170,153),P(199,153));break}
 const isLat=type==="lateral",reverse=type==="reverseFly",v=reverse?t:1-t;
 let h1,h2,e1,e2;
 if(isLat){h1=lerp(P(122,121),P(78,72),t);h2=lerp(P(178,121),P(222,72),t);e1=lerp(P(129,94),P(104,69),t);e2=lerp(P(171,94),P(196,69),t);standing([[P(132,65),e1,h1],[P(168,65),e2,h2]],"shoulder");weight(h1,Math.PI/2*t);weight(h2,-Math.PI/2*t);arrow(P(100,119),P(76,83));arrow(P(200,119),P(224,83))}
 else {machine(249,38);bench(P(121,133),P(181,133));bar(P(95,40),P(245,40));h1=lerp(P(132,88),P(80,76),v);h2=lerp(P(168,88),P(220,76),v);e1=lerp(P(112,90),P(106,73),v);e2=lerp(P(188,90),P(194,73),v);line(P(95,40),h1,muted,4);line(P(245,40),h2,muted,4);person({s:P(150,73),hp:P(150,127),head:P(150,52),arms:[[P(132,73),e1,h1],[P(168,73),e2,h2]],legs:[[P(131,141),P(130,169),-10],[P(169,141),P(170,169),10]],front:true,accent:reverse?"back":"chest"});arrow(reverse?P(127,103):P(81,101),reverse?P(83,101):P(127,103));arrow(reverse?P(173,103):P(219,101),reverse?P(217,101):P(173,103))}break}
 case "frontRaise":case "curl":case "cableCurl":case "tricepsBar":case "tricepsRope":{
 const tri=type.startsWith("triceps"),frontRaise=type==="frontRaise",cable=type==="cableCurl"||tri, s=P(142,66),hp=P(144,117),head=P(141,44);
 if(cable){machine(248,24);if(tri)bar(P(248,24),P(185,24));else bar(P(248,166),P(185,166))}
 let el,hand;
 if(frontRaise){el=lerp(P(150,94),P(174,65),t);hand=lerp(P(153,123),P(204,66),t)}else if(tri){el=P(154,97);hand=lerp(P(184,97),P(157,132),t)}else{el=P(149,98);hand=lerp(P(152,128),P(175,76),t)}
 if(cable)line(tri?P(185,24):P(185,166),hand,muted,2.5);
 if(type==="curl"){const u=1-t,a=lerp(P(121,119),P(129,77),u);standing([[P(132,65),P(126,96),a],[P(168,65),P(175,96),lerp(P(178,123),P(173,77),t)]],"arm");weight(a,0);weight(lerp(P(178,123),P(173,77),t),0);arrow(P(201,123),P(201,78));break}
 side(s,hp,head,el,hand,P(146,144),P(147,170),frontRaise?"shoulder":"arm");if(!cable)weight(hand,Math.PI/2*(1-t));else if(type==="tricepsRope"){line(hand,[hand[0]-8,hand[1]+8],steel,4);line(hand,[hand[0]+9,hand[1]+8],steel,4)}else line([hand[0]-9,hand[1]],[hand[0]+9,hand[1]],steel,5);
 arrow(tri?P(200,93):P(209,124),tri?P(200,130):P(209,75));break}
 case "legPress":{
 const s=P(103,123),hp=P(148,144),head=P(84,111),k=lerp(P(181,103),P(191,111),t),f=lerp(P(208,120),P(239,89),t);
 bar(P(158,171),P(269,57));bar(P(176,171),P(286,57));bench(P(89,113),P(156,148));line([f[0]-13,f[1]-13],[f[0]+15,f[1]+15],pad,16);line([f[0]+14,f[1]+14],[f[0]+28,f[1]+28],steel,7);
 side(s,hp,head,P(122,139),P(142,141),k,f,"legs",10);arrow(P(212,86),P(242,56));break}
 case "hack":{
 const y=20*(1-t),s=P(149+y*.35,65+y),hp=P(157+y*.5,108+y*.75),head=P(s[0]-6,s[1]-18),k=lerp(P(184,135),P(155,140),t);
 bar(P(119,25),P(202,168));bar(P(137,25),P(220,168));line([s[0]-12,s[1]-11],[hp[0]-13,hp[1]+8],pad,16);line([s[0]-8,s[1]-10],[s[0]+18,s[1]-7],pad,11);line(P(146,167),P(200,167),steel,8);
 side(s,hp,head,P(s[0]+25,s[1]+16),P(s[0]+16,s[1]-5),k,P(176,163),"legs");arrow(P(113,111),P(113,62));break}
 case "legExtension":case "seatedCurl":{
 const ext=type==="legExtension";machine(74,58);bench(P(99,120),P(166,120));line(P(101,76),P(101,117),pad,13);const s=P(120,78),hp=P(125,116),k=P(173,122),f=ext?lerp(P(175,167),P(220,124),t):lerp(P(216,123),P(164,163),t);
 line(k,f,muted,4);ellipse(f[0]+4,f[1]-8,9,9,pad);bar(P(165,122),P(165,171));side(s,hp,P(120,55),P(132,103),P(145,121),k,f,"legs");arrow(ext?P(189,163):P(218,145),ext?P(224,130):P(184,163));break}
 case "lyingCurl":{
 machine(248,73);bench(P(65,119),P(209,119));const s=P(105,105),hp=P(158,106),k=P(198,109),f=lerp(P(242,111),P(205,66),t);line(k,f,muted,4);ellipse(f[0]+4,f[1]+6,10,9,pad);
 side(s,hp,P(78,105),P(86,125),P(70,124),k,f,"legs",-8);arrow(P(260,108),P(231,70));break}
 case "standingCalf":case "seatedCalf":{
 const stand=type==="standingCalf";machine(222,42);box(153,164,45,10,pad);if(stand){const lift=9*t,s=P(165,76-lift),hp=P(166,119-lift);bar(P(222,50),P(152,50));line(P(154,63-lift),P(177,63-lift),pad,10);side(s,hp,P(165,55-lift),P(184,92-lift),P(174,64-lift),P(165,142-lift*.7),P(163,160-lift),"legs",14)}
 else{bench(P(103,124),P(150,124));bar(P(222,114),P(174,114));line(P(156,116),P(186,116),pad,11);side(P(127,83),P(129,120),P(127,62),P(146,104),P(170,114),P(174,122),P(165,160-9*t),"legs",14)}arrow(P(201,160),P(201,137));break}
 case "hipThrust":{
 machine(247,58);bench(P(65,113),P(113,113));const s=P(106,112),hp=P(153,151-33*t),head=P(86,98),k=P(195,129),f=P(209,169);line(P(247,106),[hp[0],hp[1]-9],steel,5);line([hp[0]-12,hp[1]-9],[hp[0]+12,hp[1]-9],pad,13);side(s,hp,head,P(126,120),P(148,hp[1]-10),k,f,"legs");arrow(P(150,155),P(150,117));break}
 case "declineCrunch":case "floorCrunch":case "machineCrunch":{
 const decline=type==="declineCrunch",machineC=type==="machineCrunch";
 if(machineC){machine(242,33);bench(P(117,129),P(173,129));const hp=P(145,123),s=lerp(P(139,73),P(165,93),t),head=lerp(P(137,52),P(178,77),t);line(P(238,50),P(s[0]+14,s[1]),steel,5);line(P(s[0]+5,s[1]),P(s[0]+20,s[1]+9),pad,12);side(s,hp,head,P(s[0]+15,s[1]+12),P(s[0]+17,s[1]-5),P(181,142),P(185,170),"chest");arrow(P(186,64),P(202,96));break}
 const hp=decline?P(159,130):P(157,153),s=decline?lerp(P(108,146),P(126,104),t):lerp(P(105,151),P(121,116),t),head=decline?lerp(P(86,149),P(111,87),t):lerp(P(84,151),P(104,101),t);
 if(decline){bench(P(76,159),P(210,111));bar(P(207,103),P(207,116));line(P(196,104),P(219,103),pad,10)}else box(60,164,187,6,"#5b7055");
 side(s,hp,head,P(s[0]+15,s[1]-13),P(s[0]-3,s[1]-14),decline?P(184,101):P(190,119),decline?P(213,108):P(220,164),"chest");arrow(decline?P(82,137):P(80,137),decline?P(104,97):P(103,108));break}
 default:standing([[P(132,65),P(125,95),P(121,120)],[P(168,65),P(175,95),P(179,120)]],"arm")
 }
 c.fillStyle="#c8d7bd";c.font="600 8px system-ui";c.textAlign="left";c.fillText("INÍCIO",14,15);for(let j=0;j<4;j++){box(52+j*9,9,6,6,j<=Math.floor(t*3)?active:"#43503e",1)}c.textAlign="right";c.fillStyle="#c8d7bd";c.fillText("MOVIMENTO",286,15);
}

let lastFrame=0;
function animate(ms){requestAnimationFrame(animate);if(ms-lastFrame<42)return;lastFrame=ms;const phase=(1-Math.cos(ms/1700*Math.PI))/2;document.querySelectorAll('.ex[open] .demo canvas[data-playing="1"]').forEach(cv=>draw(cv,cv.dataset.code,phase))}
requestAnimationFrame(animate);
