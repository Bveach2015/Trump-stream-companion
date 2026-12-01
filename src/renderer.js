(function(root){'use strict';
class SpriteRenderer{
 constructor(canvas,images,metadata){this.canvas=canvas;this.ctx=canvas.getContext('2d');this.cells=metadata.map(m=>{const image=document.createElement('canvas');image.width=m.w;image.height=m.h;image.getContext('2d').drawImage(images[m.atlas],m.x,m.y,m.w,m.h,0,0,m.w,m.h);return {...m,image};});this.previous=document.createElement('canvas');this.previous.width=620;this.previous.height=580;this.lastFrame=-1;this.lastDirection=1;this.change=0;}
 draw(view,c){const out=this.ctx,m=this.cells[view.frame];if(!m)throw Error('Missing animation frame '+view.frame);
 if(view.frame!==this.lastFrame||view.direction!==this.lastDirection){this.previous.getContext('2d').clearRect(0,0,620,580);this.previous.getContext('2d').drawImage(this.canvas,0,0);this.lastFrame=view.frame;this.lastDirection=view.direction;this.change=view.time;}
 out.clearRect(0,0,620,580);out.imageSmoothingEnabled=false;out.save();if(view.direction<0){out.translate(620,0);out.scale(-1,1);}
 const x=310-m.anchor*m.scale,y=550-m.baseline*m.scale,w=m.w*m.scale,h=m.h*m.scale;
 let swx=0,swy=0,srot=0;
 if(!c.reducedMotion&&c.sway){const kk=m.scale/1.7;
  if(view.walking){const b=0.5-0.5*Math.cos((view.stride||0)*Math.PI*2);swy=-(b*2.6*kk);}
  else{const wgt=Math.sin(view.time*Math.PI/4200);swx=wgt*2.4*kk;srot=wgt*0.013;}}
 if(srot){out.translate(310,550);out.rotate(srot);out.translate(-310,-550);}
 const dx=x+swx,dy=y+swy;
 if(view.breathing){const cut=Math.round(m.top+(m.baseline-m.top)*.64),rise=1.6*(1-Math.cos(view.time*Math.PI/2500));out.drawImage(m.image,0,0,m.w,cut,dx,dy-rise,w,cut*m.scale+rise);out.drawImage(m.image,0,cut,m.w,m.h-cut,dx,dy+cut*m.scale,w,(m.h-cut)*m.scale);}else out.drawImage(m.image,dx,dy,w,h);
 out.restore();
 // Pose crossfade: dissolve the new frame into the previous one over c.blendMs (default 200).
 // Smoothstep-eased so hard sprite-to-sprite cuts dissolve instead of popping.
 if(c.blend&&!c.reducedMotion){const ms=(typeof c.blendMs==='number'?c.blendMs:200),raw=Math.min(1,Math.max(0,(view.time-this.change)/ms)),k=raw*raw*(3-2*raw);
  if(k<1){out.globalCompositeOperation='destination-in';out.fillStyle=`rgba(0,0,0,${k})`;out.fillRect(0,0,620,580);out.globalCompositeOperation='lighter';out.globalAlpha=1-k;out.drawImage(this.previous,0,0);out.globalAlpha=1;out.globalCompositeOperation='source-over';}}
 }
}
root.Companion.SpriteRenderer=SpriteRenderer;
})(globalThis);
