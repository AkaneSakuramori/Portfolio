const stage=document.querySelector('.stage');
const action=document.querySelector('#action');
const hint=document.querySelector('#hint');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const chapters=[['sonara',5.3,'Sonara'],['vnts',10.9,'VNTS'],['dharma',15,'DharmaWatch'],['alpha',18.6,'Alphashare'],['grid',20.9,''],['contact',26,'Telegram']];
const duration=(dotTrack.length-1)/15;
let frame=0;
function distance(){return Math.max(1,document.scrollingElement.scrollHeight-document.documentElement.clientHeight)}
function update(){
  frame=0;
  const p=Math.min(1,Math.max(0,scrollY/distance()));
  const time=p*27.2;
  const chapter=chapters.filter(item=>item[1]<=time).pop();
  const name=chapter?.[2];
  paintStory(reduce.matches ? p : time/duration,reduce.matches);
  stage.classList.toggle('dark',time>=10.9);
  stage.style.setProperty('--p',p);
  action.hidden=!name;
  if(name){action.href=name==='Telegram'?'https://t.me/luminary_lush':'https://github.com/Utkarshdubey2008/'+name;action.textContent=name==='Telegram'?'Message on Telegram ↗':name+' on GitHub ↗';}
  hint.hidden=time>3;
}
function schedule(){if(!frame)frame=requestAnimationFrame(update)}
function navigate(){
  const target=location.hash.slice(1);
  if(!target)return;
  const chapter=chapters.find(item=>item[0]===target);
  scrollTo(0,chapter?(chapter[1]+.4)/27.2*distance():0);
}
document.querySelectorAll('header a').forEach(link=>link.addEventListener('click',event=>{
 event.preventDefault();history.pushState(null,'',link.hash);navigate();
}));
addEventListener('hashchange',navigate);
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);reduce.addEventListener('change',schedule);navigate();update();
