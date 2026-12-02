import React, { useEffect, useRef, useState } from "react";
import "./index.css";

let bookArtworkId = 0;
const clamp = value => Math.max(0, Math.min(1, value));
const ease = value => { const t=clamp(value); return t*t*t*(t*(t*6-15)+10); };
const mix = (a,b,t) => a+(b-a)*t;
const rad = Math.PI/180;

// Rounded outer corners on a rigid sheet, with a straight edge at the spine.
function outline(width, top, bottom, radius=6) {
  const points=[[0,top],[width-radius,top]];
  for(let i=0;i<=6;i++) { const a=(-90+i*15)*rad; points.push([width-radius+radius*Math.cos(a),top+radius+radius*Math.sin(a)]); }
  points.push([width,bottom-radius]);
  for(let i=0;i<=6;i++) { const a=i*15*rad; points.push([width-radius+radius*Math.cos(a),bottom-radius+radius*Math.sin(a)]); }
  points.push([0,bottom]);
  return points;
}

function bookPlanes(progress) {
  const close=ease(progress/.32);
  const turn=ease((progress-.30)/.40)*180;
  const open=ease((progress-.68)/.32);
  const tilt=33*rad;
  const project=([x,y,z])=>[65+x,68+y*Math.cos(tilt)-z*Math.sin(tilt),y*Math.sin(tilt)+z*Math.cos(tilt)];
  const planes=[];
  for(const side of ['left','right']) {
    const left=side==='left';
    // The cover stays outside the page stack, including during the closed turn.
    for(let layer=0;layer<4;layer++) {
      const cover=layer===0;
      const rest=left?180-(cover?0:18+layer*12):(cover?0:18+layer*12);
      const shut=180;
      const end=rest+180;
      const local=mix(mix(rest,shut,close),end,open);
      const angle=(local+turn)*rad;
      const thickness=(left?1:-1)*(cover?1.5:1.1-layer*.24);
      // Offset across the thickness normal rotates with each rigid sheet.
      const transform=([r,y])=>project([r*Math.cos(angle)-thickness*Math.sin(angle),y,r*Math.sin(angle)+thickness*Math.cos(angle)]);
      const points=outline(cover?49:46,cover?-34:-32,cover?44:42,cover?8:6).map(transform);
      const depth=points.reduce((sum,p)=>sum+p[2],0)/points.length;
      planes.push({key:side+layer,depth,side,cover,layer,d:'M'+points.map(p=>p[0].toFixed(3)+','+p[1].toFixed(3)).join('L')+'Z'});
    }
  }
  return planes.sort((a,b)=>a.depth-b.depth);
}

export default function BookArtwork({ size = 130 }) {
  const root=useRef(null);
  const running=useRef(false);
  const frame=useRef(0);
  const [progress,setProgress]=useState(0);
  const [uid]=useState(()=>`ab-book-${++bookArtworkId}`);
  useEffect(()=>{
    const card=root.current?.closest('.ab-library-item');
    if(!card) return;
    const play=()=>{
      if(running.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      running.current=true;
      const start=performance.now();
      const tick=now=>{
        const next=Math.min(1,(now-start)/1400);
        setProgress(next===1?0:next);
        if(next<1) frame.current=requestAnimationFrame(tick);
        else running.current=false;
      };
      frame.current=requestAnimationFrame(tick);
    };
    card.addEventListener('pointerenter',play);
    card.addEventListener('focus',play);
    return ()=>{ cancelAnimationFrame(frame.current);card.removeEventListener('pointerenter',play);card.removeEventListener('focus',play); };
  },[]);
  const planes=bookPlanes(progress);
  return <span ref={root} className="ab-book-artwork" style={{width:size,height:size}} aria-hidden="true">
    <svg viewBox="0 0 130 130" width={size} height={size} focusable="false">
      <defs>
        <linearGradient id={uid+'-left'} x1="0" y1="0" x2="1" y2=".7"><stop stopColor="#a9e0fa"/><stop offset=".55" stopColor="#68b3fa"/><stop offset="1" stopColor="#388af2"/></linearGradient>
        <linearGradient id={uid+'-right'} x1="0" y1="0" x2="1" y2=".5"><stop stopColor="#398cf5"/><stop offset=".55" stopColor="#6798fa"/><stop offset="1" stopColor="#a398ff"/></linearGradient>
        <linearGradient id={uid+'-cover-left'}><stop stopColor="#bce6fa"/><stop offset="1" stopColor="#92c9f7"/></linearGradient>
        <linearGradient id={uid+'-cover-right'}><stop stopColor="#9183ff"/><stop offset="1" stopColor="#7564ee"/></linearGradient>
        <radialGradient id={uid+'-shadow'}><stop stopColor="#6672b8" stopOpacity=".22"/><stop offset="1" stopColor="#6672b8" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="65" cy="111" rx="48" ry="7" fill={'url(#'+uid+'-shadow)'}/>
      {planes.map(plane=><path key={plane.key} d={plane.d} fill={'url(#'+uid+'-'+(plane.cover?'cover-':'')+plane.side+')'} stroke={plane.cover?'#9296e8':'#b8dbff'} strokeOpacity={plane.cover?.2:.25} strokeWidth=".35" strokeLinejoin="round"/>)}
    </svg>
  </span>;
}
