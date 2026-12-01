/* Tinkerton Stream Companion 1.0.0-rc1 — offline settings and scheduling. */
(function(root){'use strict';
const VERSION='1.0.0-rc1';
const DEFAULTS={version:1,preset:'balanced',fps:24,size:470,home:50,left:18,right:82,bottom:12,speed:85,minGap:90,maxGap:180,standMin:12,standMax:28,settle:3,preBeat:500,postSettle:400,bubbleDuration:8,fontSize:34,font:'Arial',textColor:'#14213e',bubbleColor:'#fffdf4',accent:'#d3ad53',bubbleWidth:670,walk:true,blink:true,reducedMotion:false,blend:false,sway:true,blendMs:200,pauseHidden:true,ai:{enabled:false,endpoint:'http://192.168.16.13:8787/v1',model:'@cf/meta/llama-3.2-3b-instruct',key:'',persona:'a friendly stream companion',refreshSec:30,maxWords:18},actions:{dance:true,hat:true,thumbs:true,point:true,tie:true,nod:true,flag:true},messages:[{id:'bless',text:'God bless America!',gesture:'salute',enabled:true},{id:'remember',text:'Remember our fallen solders',gesture:'salute',enabled:true},{id:'fired',text:'Democrats Your Fired!',gesture:'point',enabled:true},{id:'crowd',text:'this is a Nice Crowd',gesture:'crowd',enabled:true}]};
const PRESETS={quiet:{minGap:180,maxGap:300,standMin:25,standMax:45,speed:65},balanced:{minGap:90,maxGap:180,standMin:12,standMax:28,speed:85},showtime:{minGap:45,maxGap:90,standMin:7,standMax:15,speed:110}};
const clone=x=>JSON.parse(JSON.stringify(x));const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function normalize(input){const raw=input&&typeof input==='object'?input:{},c=clone(DEFAULTS);const number=(k,a,b)=>c[k]=clamp(Number.isFinite(Number(raw[k]))?Number(raw[k]):c[k],a,b);
for(const [k,a,b] of [['size',180,560],['home',0,100],['left',0,100],['right',0,100],['bottom',0,300],['speed',40,160],['minGap',45,1800],['maxGap',45,3600],['standMin',5,120],['standMax',5,240],['settle',1,10],['bubbleDuration',3,20],['fontSize',22,56],['bubbleWidth',420,900],['blendMs',80,500],['preBeat',0,2500],['postSettle',0,2500]])number(k,a,b);
c.maxGap=Math.max(c.minGap,c.maxGap);c.standMax=Math.max(c.standMin,c.standMax);if(c.left>c.right)[c.left,c.right]=[c.right,c.left];c.home=clamp(c.home,c.left,c.right);c.fps=[12,24,30,60].includes(Number(raw.fps))?Number(raw.fps):24;
for(const k of ['walk','blink','reducedMotion','blend','sway','pauseHidden'])if(typeof raw[k]==='boolean')c[k]=raw[k];
for(const k of ['textColor','bubbleColor','accent'])if(/^#[0-9a-f]{6}$/i.test(raw[k]||''))c[k]=raw[k];
if(['Arial','Georgia','Verdana','Courier New'].includes(raw.font))c.font=raw.font;
if(Object.hasOwn(PRESETS,raw.preset))c.preset=raw.preset;
if(raw.actions&&typeof raw.actions==='object')for(const k in c.actions)if(typeof raw.actions[k]==='boolean')c.actions[k]=raw.actions[k];
if(raw.ai&&typeof raw.ai==='object'){const a=raw.ai;for(const k of ['endpoint','model','key','persona'])if(typeof a[k]==='string'&&a[k])c.ai[k]=a[k];if(typeof a.enabled==='boolean')c.ai.enabled=a.enabled;if(Number.isFinite(Number(a.refreshSec)))c.ai.refreshSec=clamp(Number(a.refreshSec),5,3600);if(Number.isFinite(Number(a.maxWords)))c.ai.maxWords=clamp(Number(a.maxWords),5,60);}
if(Array.isArray(raw.messages))c.messages=raw.messages.slice(0,30).filter(m=>m&&typeof m.text==='string').map((m,i)=>({id:'message'+i,text:m.text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').slice(0,140),gesture:['salute','point','crowd','thumbs','neutral'].includes(m.gesture)?m.gesture:'neutral',enabled:m.enabled!==false}));
return c;}
const ACTIONS={dance:{frames:[8,9,10,11,12,13,14,15],step:220,duration:8000,loop:true},hat:{frames:[40,41,42,43,43,43,44,45,46,47],step:800,duration:8000},thumbs:{frames:[16,17,18,19,19,18,17,16],step:500,duration:4000},point:{frames:[20,21,22,23,23,22,21,20],step:500,duration:4000},tie:{frames:[24,25,26,25,27],step:500,duration:2500},nod:{frames:[68,69,70,71],step:700,duration:2800}};
const seq=(a,t,d,loop=false)=>a[loop?Math.floor(Math.max(0,t)/d)%a.length:Math.min(a.length-1,Math.floor(Math.max(0,t)/d))];
class Engine{
constructor(config,rng=Math.random){this.rng=rng;this.time=0;this.lastEvent='';this.lastText='';this.bag=[];this.aiText='';this.aiGesture='neutral';this.configure(config);}
rand(a,b){return a+this.rng()*(b-a);}
setAI(text,gesture){this.aiText=typeof text==='string'?text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').slice(0,140):'';this.aiGesture=['salute','point','crowd','thumbs','neutral'].includes(gesture)?gesture:'neutral';}
configure(raw){this.c=normalize(raw);const margin=310*this.c.size/470+16;this.left=clamp(this.c.left*19.2,margin,1920-margin);this.right=clamp(this.c.right*19.2,this.left,1920-margin);this.home=clamp(this.c.home*19.2,this.left,this.right);this.x=this.home;this.direction=1;this.bag=[];this.queued=null;this.enterIdle();}
ids(){const a=Object.keys(ACTIONS).filter(k=>this.c.actions[k]);if(this.c.actions.flag)a.push('flag');if(this.c.ai&&this.c.ai.enabled&&this.aiText)a.push('speech:ai');return a.concat(this.c.messages.flatMap((m,i)=>m.enabled&&m.text.trim()?['speech:'+i]:[]));}
select(){const ids=this.ids();if(!ids.length)return null;
this.bag=this.bag.filter(x=>ids.includes(x));if(!this.bag.length){this.bag=ids.slice();for(let i=this.bag.length-1;i>0;i--){const j=Math.floor(this.rng()*(i+1));[this.bag[i],this.bag[j]]=[this.bag[j],this.bag[i]];}}
let i=this.bag.findIndex(x=>x!==this.lastEvent&&(!x.startsWith('speech:')||x==='speech:ai'||this.c.messages[Number(x.split(':')[1])].text!==this.lastText));
if(i<0){const alternatives=ids.filter(x=>x!==this.lastEvent&&(!x.startsWith('speech:')||x==='speech:ai'||this.c.messages[Number(x.split(':')[1])].text!==this.lastText));if(alternatives.length){this.bag=alternatives;i=Math.floor(this.rng()*alternatives.length);}else{i=this.bag.findIndex(x=>x!==this.lastEvent);if(i<0)i=0;}}return this.bag.splice(i,1)[0];}
enterIdle(){this.state='idle';this.at=this.time;this.mode='stand';this.event=null;this.next=this.ids().length?this.time+this.rand(this.c.minGap,this.c.maxGap)*1000:Infinity;this.pause();this.blinkAt=this.time+this.rand(3500,8000);}
pause(){this.mode='stand';this.walkAt=this.time+this.rand(this.c.standMin,this.c.standMax)*1000;}
reserve(){return Math.max(this.home-this.left,this.right-this.home)/this.c.speed*1000+1800+this.c.settle*1000;}
path(target,homing=false){this.from=this.x;this.to=target;this.direction=target>=this.x?1:-1;this.mode='turnOut';this.moveAt=this.time;this.duration=Math.abs(target-this.x)/this.c.speed*1000;this.homing=homing;if(this.duration<1||this.c.reducedMotion||!this.c.walk){this.x=target;this.finishPath();}}
finishPath(){this.x=this.to;if(this.homing){this.state='settle';this.at=this.time;this.mode='stand';}else this.pause();}
pathFrame(){const elapsed=this.time-this.moveAt,turn=450;
const turns=this.direction>0?[60,61,62,63]:[64,65,66,67];
if(elapsed<turn)return seq(turns,elapsed,turn/4);
if(elapsed<turn+this.duration){this.mode='walk';const u=clamp((elapsed-turn)/this.duration,0,1);this.x=this.from+(this.to-this.from)*u;const distance=Math.abs(this.x-this.from);const s=Math.floor(distance/(12*this.c.size/470))%8;this.stride=s/8;return 48+s;}
this.x=this.to;this.mode='turnIn';if(elapsed<2*turn+this.duration)return seq(turns.slice().reverse(),elapsed-turn-this.duration,turn/4);
this.finishPath();return 56;}
trigger(id){const ok=[...Object.keys(ACTIONS),'flag',...this.c.messages.map((_,i)=>'speech:'+i),...(this.c.ai&&this.c.ai.enabled?['speech:ai']:[])].includes(id);if(!ok)return false;this.queued=id;this.state='home';this.next=this.time;this.path(this.home,true);return true;}
startEvent(id){if(!id){this.enterIdle();return;}this.lastEvent=id;this.event={id};this.state='event';this.at=this.time;const m=id==='speech:ai'?{text:this.aiText||'',gesture:this.aiGesture||'neutral'}:id.startsWith('speech:')?this.c.messages[Number(id.split(':')[1])]:null;
this.event.message=m||null;this.event.flag=id==='flag'||(m?.gesture==='salute'&&this.c.actions.flag);
this.event.pre=this.event.flag?3200:this.c.preBeat;this.event.post=this.event.flag?2800:this.c.postSettle;
this.event.hold=m?this.c.bubbleDuration*1000:id==='flag'?3000:ACTIONS[id]?.duration||3000;
if(m)this.lastText=m.text;this.event.duration=this.event.pre+this.event.hold+this.event.post;}
breath(){if(this.c.reducedMotion||!this.c.blink)return 56;if(this.time>=this.blinkAt){const t=this.time-this.blinkAt;if(t<260)return seq([56,57,58,59],t,65);this.blinkAt=this.time+this.rand(3500,8000);}return 56;}
step(ms){this.time+=Math.max(0,ms);let frame=56,text='';
if(this.state==='idle'&&this.time>=this.next-this.reserve()){this.state='home';this.path(this.home,true);}
if(this.state==='idle'){
if(this.mode!=='stand')frame=this.pathFrame();else if(this.c.walk&&!this.c.reducedMotion&&this.time>=this.walkAt&&this.right-this.left>10){let target=this.rand(this.left,this.right);if(Math.abs(target-this.x)<100)target=this.x<(this.left+this.right)/2?this.right:this.left;const duration=Math.abs(target-this.x)/this.c.speed*1000+900;if(this.time+duration<this.next-this.reserve()){this.path(target,false);frame=this.pathFrame();}else this.walkAt=Infinity;}else frame=this.breath();
}else if(this.state==='home')frame=this.pathFrame();
if(this.state==='settle'){frame=this.breath();if(this.time>=this.next&&this.time-this.at>=this.c.settle*1000){const id=this.queued||this.select();this.queued=null;this.startEvent(id);}}
if(this.state==='event'){
const e=this.event,t=this.time-this.at;if(t>=e.duration){this.enterIdle();frame=56;}else if(t<e.pre)frame=e.flag?seq([7,6,5,4,3,2,1,0],t,400):this.breath();else if(t>=e.pre+e.hold)frame=e.flag?seq([1,2,3,4,5,6,7],t-e.pre-e.hold,400):this.breath();else{const u=t-e.pre;if(e.message){text=e.message.text;if(e.flag)frame=0;else if(e.message.gesture==='point')frame=seq([28,29,30,31,31,31,30,29],u,650);else if(e.message.gesture==='crowd')frame=seq([38,36,37,39,37,36,38],u,e.hold/7);else if(e.message.gesture==='thumbs')frame=seq(ACTIONS.thumbs.frames,u,500);else frame=this.breath();}else if(e.flag)frame=0;else{const a=ACTIONS[e.id];frame=seq(a.frames,u,a.step,a.loop);}}}
if(this.c.reducedMotion)frame=56;
return {frame,text,x:this.x,direction:frame>=48&&frame<56?this.direction:1,state:this.state,mode:this.mode,time:this.time,countdown:Number.isFinite(this.next)?Math.max(0,(this.next-this.time)/1000):null,event:this.event?.id||'',breathing:frame>=56&&frame<60&&!this.c.reducedMotion,walking:this.mode==='walk',stride:this.stride||0};}
}
root.Companion={VERSION,DEFAULTS,PRESETS,normalize,Engine,clone};
})(globalThis);
