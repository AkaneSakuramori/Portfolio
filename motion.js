const scenes = [...document.querySelectorAll(".scene")];
const ball = document.querySelector("#ball");
let stops = [];
let frame = 0;
function measure() {
  stops = scenes.map(scene => {
    const ring = scene.querySelector(".anchor").getBoundingClientRect();
    return {scroll: scene.offsetTop, x:ring.left+ring.width/2, y:ring.top+scrollY+ring.height/2};
  });
  render();
}
function clamp(n){return Math.min(1,Math.max(0,n));}
function render(){
  frame=0;
  let i=0;
  while(i+1<stops.length && scrollY>=stops[i+1].scroll) i++;
  const a=stops[i], b=stops[Math.min(i+1,stops.length-1)];
  const progress=clamp((scrollY-a.scroll)/Math.max(1,b.scroll-a.scroll));
  // Hold, accelerate on the fall, then absorb the landing with two small rebounds.
  const fall=clamp((progress-.08)/.73);
  const sweep=fall*fall*(3-2*fall);
  const settle=clamp((progress-.81)/.19);
  const bounce=32*Math.abs(Math.sin(settle*Math.PI*2))*(1-settle);
  const x=a.x+(b.x-a.x)*sweep+Math.sin(fall*Math.PI)*Math.min(innerWidth*.12,90)*(i%2?-1:1);
  const y=a.y+(b.y-a.y)*fall*fall-bounce;
  const squash=Math.sin(settle*Math.PI*4)*(1-settle)*.2;
  ball.style.transform='translate3d('+(x-9)+'px,'+(y-9)+'px,0) scale('+(1+squash)+','+(1-squash)+')';
  scenes.forEach((scene,index)=>{
    const reveal=index<=i?1:index===i+1?clamp((progress-.79)/.16):0;
    scene.style.setProperty("--show",reveal);
  });
}
function schedule(){if(!frame)frame=requestAnimationFrame(render);}
measure();
document.documentElement.classList.add("moving");
addEventListener("scroll",schedule,{passive:true});
new ResizeObserver(measure).observe(document.body);
addEventListener("resize",measure);
