const storyCanvas = document.querySelector("#story");
const pen = storyCanvas.getContext("2d");
const red = "#f43c22";
const paper = "#e8e8e8";
const ink = "#101010";
function limit(n){ return Math.min(1,Math.max(0,n)); }
function smooth(n){ n=limit(n);return n*n*(3-2*n); }
function circle(x,y,r,color){
  if(r<=0)return;
  pen.fillStyle=color;pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);pen.fill();
}
function type(words,x,y,size,color,weight=700){
  pen.fillStyle=color;pen.font=weight+" "+size+"px Arial, sans-serif";pen.fillText(words,x,y);
}
function line(points,color,width){
  pen.strokeStyle=color;pen.lineWidth=width;pen.lineJoin="round";pen.beginPath();
  points.forEach(([x,y],i)=>i?pen.lineTo(x,y):pen.moveTo(x,y));pen.stroke();
}
const cues = [0, 2.7, 5.3, 10.9, 15, 18.6, 20.9, 26];
const departures = [];
function letterTarget(words,x,y,size,color,weight=700) {
  type(words,x,y,size,color,weight);
  const index=words.search(/[ioO]/);
  const letter=words[index];
  const glyph=pen.measureText(letter);
  const advance=pen.measureText(words.slice(0,index+1)).width-glyph.width;
  const center=x+advance+(glyph.actualBoundingBoxRight-glyph.actualBoundingBoxLeft)/2;
  const isDot=letter==='i';
  const radius=isDot ? Math.max(1.5,size*.078) : size*.095;
  const height=isDot ? y-glyph.actualBoundingBoxAscent+radius : y+(glyph.actualBoundingBoxDescent-glyph.actualBoundingBoxAscent)/2;
  const m=pen.getTransform(), k=storyCanvas.width/360;
  return {x:(m.a*center+m.c*height+m.e)/k,y:(m.b*center+m.d*height+m.f)/(storyCanvas.height/640),r:radius*Math.hypot(m.a,m.b)/k};
}
function paintStory(progress,reduce,probe=false){
  let target;
  const scale=Math.min(2,devicePixelRatio||1)*storyCanvas.clientWidth/360;
  const width=Math.max(1,Math.round(360*scale));
  if(storyCanvas.width!==width){storyCanvas.width=width;storyCanvas.height=Math.round(width*640/360);}
  pen.setTransform(width/360,0,0,storyCanvas.height/640,0,0);
  let t=progress*(dotTrack.length-1)/15;
  if(reduce)t=[0,4,8,13,17.5,20,24,30][Math.min(7,Math.floor(progress*8))];
  const dark=t>=10.9, fg=dark?paper:ink,bg=dark?ink:paper;
  storyCanvas.parentElement.style.backgroundColor=bg;
  pen.fillStyle=bg;pen.fillRect(0,0,360,640);
  if(t<2.7){
    pen.save();
    const zoom=1+9*smooth((t-2)/.7);
    pen.translate(180,320);pen.scale(zoom,zoom);pen.rotate(-.10*Math.sin(t*5)*Math.sin(Math.min(t,1)*Math.PI));pen.translate(-180,-320);
    pen.strokeStyle=ink;pen.lineWidth=17;pen.lineCap="round";
    pen.beginPath();pen.moveTo(215,169);pen.bezierCurveTo(160,150,117,235,122,309);pen.stroke();
    pen.beginPath();pen.ellipse(176,307,54,58,0,0,Math.PI*2);pen.stroke();
    pen.save();pen.clip();pen.fillStyle=red;
    const fillY=325-30*Math.sin(t*3);
    pen.beginPath();pen.moveTo(105,fillY);pen.quadraticCurveTo(168,fillY+19*Math.sin(t*5),245,fillY-5);pen.lineTo(245,380);pen.lineTo(105,380);pen.fill();pen.restore();pen.restore();target=letterTarget("years of building",69,416,30,ink);
  }else if(t<5.3){
    const q=smooth((t-3.22)/.65);
    target=letterTarget("Hi",67-14*q,365-110*q,134-75*q,ink);
    pen.save();pen.globalAlpha=q;type(", I’m",106,255,56,ink);type("Utkarsh",52,320,60,ink);type("Dubey.",52,383,60,ink);pen.restore();
  }else if(t<20.9){
    const scenes=[[5.3,"I build","Sonara","Music intelligence"],[10.9,"I train","VNTS","Neural network training"],[15,"I publish","Dharma Watch","Newsroom software"],[18.6,"I automate","AlphaShare","Telegram file sharing"]];
    const index=scenes.findLastIndex(scene=>t>=scene[0]);
    const [start,verb,name,subtitle]=scenes[index];
    const q=smooth((t-start-.65)/.85);
    target=letterTarget(verb,42,288-167*q,38-20*q,fg);
    if(index===0) target=letterTarget(name,42,352-187*q,64-13*q,fg);
    else type(name,42,352-187*q,(name.length>8?42:64)-13*q,fg);
    pen.save();pen.globalAlpha=q;type(subtitle,42,194,16,fg,400);
    if(index===0){
      for(let i=0;i<42;i++){const height=12+Math.abs(Math.sin(i*.26+t*2)*Math.cos(i*.73))*100;pen.fillStyle=i%7===0?red:ink;pen.fillRect(46+i*6.4,342-height/2,4,height);}
    }else if(index===1){
      pen.fillStyle="#252525";pen.fillRect(50,246,260,190);type("Training signal",70,281,19,paper);
      const points=Array.from({length:30},(_,i)=>[70+i*7.5,390-i*2.8+Math.sin(i*.48+t)*7]);line(points,paper,3);
    }else if(index===2){
      type("The Dharma",48,327,40,paper);type("Watch",48,373,54,paper);
      for(let i=0;i<4;i++)line([[50,396+i*10],[290-i*15,396+i*10]],i===0?red:paper,2);
    }else{
      for(let i=0;i<3;i++){pen.strokeStyle=i===2?red:paper;pen.lineWidth=4;pen.strokeRect(97+i*21,269+i*16,114,110);}type("↗",163,383,56,paper);
    }
    pen.restore();
  }else{
    const grid=smooth((t-21)/4), cols=Math.round(5+34*grid), pitch=360/cols;
    for(let row=0;row<640/pitch;row++)for(let col=0;col<cols;col++){
      const x=(col+.5)*pitch,y=(row+.5)*pitch;
      const r=pitch*(.1+.17*grid)*(1+.27*Math.sin(col*.35+row*.18+t));circle(x,y,r,paper);
    }
    pen.fillStyle=ink;pen.fillRect(20,250,320,147);
    if(t<26){type(String(Math.min(4,1+Math.floor((t-20.9)*1.3))),151,337,84,paper);target=letterTarget("featured projects",107,372,19,paper);}
    else{type("Utkarsh Dubey",39,320,42,paper);target=letterTarget("@luminary_lush",50,363,23,paper,400);}
  }
  if(probe)return target;
  const chapter=cues.findLastIndex(start=>t>=start);
  let x=target.x,y=target.y,r=target.r;
  if(chapter>0 && !reduce){
    if(!departures[chapter]){
      departures[chapter]=paintStory((cues[chapter]-.001)/((dotTrack.length-1)/15),false,true);
      return paintStory(progress,reduce);
    }
    const from=departures[chapter];
    const phase=limit((t-cues[chapter])/.52);
    const blend=smooth(phase);
    x=from.x+(x-from.x)*blend;
    y=from.y+(y-from.y)*blend-26*Math.sin(Math.PI*phase);
    r=from.r+(r-from.r)*blend;
  }
  circle(x,y,r,red);
}
