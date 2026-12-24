
/* Three-second hold-to-enter introduction. */
(()=>{
 const screen=document.getElementById("introScreen");
 const button=document.getElementById("introHold");
 const canvas=document.getElementById("introRays");
 const whiteout=document.getElementById("introWhiteout");
 if(!screen||!button||!canvas||!whiteout)return;
 const ctx=canvas.getContext("2d");
 const duration=3000;
 let startedAt=0,frame=0,holding=false,entered=false,width=0,height=0,dpr=1,charge=0;
 const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function resize(){
  dpr=Math.min(window.devicePixelRatio||1,1.5);
  width=window.innerWidth;height=window.innerHeight;
  canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
  canvas.style.width=width+"px";canvas.style.height=height+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  drawRays(charge);
 }
 function drawRays(progress){
  ctx.clearRect(0,0,width,height);
  if(progress<=0)return;
  const cx=width/2,cy=height/2;
  const count=72;
  const reach=Math.hypot(width,height)*(.12+.9*progress);
  ctx.save();
  ctx.translate(cx,cy);
  for(let i=0;i<count;i++){
   const angle=(Math.PI*2/count)*i;
   const inner=10+progress*22;
   const outer=reach*(.72+Math.sin(i*12.9898)*.13+.13);
   const alpha=(.08+progress*.38)*(0.55+((i*7)%11)/22);
   const gradient=ctx.createLinearGradient(Math.cos(angle)*inner,Math.sin(angle)*inner,Math.cos(angle)*outer,Math.sin(angle)*outer);
   gradient.addColorStop(0,"rgba(255,244,235,0)");
   gradient.addColorStop(.28,"rgba(255,190,151,"+(alpha*.42)+")");
   gradient.addColorStop(1,"rgba(255,226,207,0)");
   ctx.beginPath();ctx.moveTo(Math.cos(angle)*inner,Math.sin(angle)*inner);
   ctx.lineTo(Math.cos(angle)*outer,Math.sin(angle)*outer);
   ctx.strokeStyle=gradient;ctx.lineWidth=i%6===0?1.35:.7;ctx.stroke();
  }
  ctx.restore();
 }
 function update(now){
  frame=0;
  if(!holding||entered)return;
  charge=Math.min(1,(now-startedAt)/duration);
  screen.style.setProperty("--charge",charge.toFixed(3));
  button.style.setProperty("--text-opacity",String(Math.max(0,1-charge*1.35)));
  drawRays(charge);
  if(charge>=1){complete();return}
  frame=requestAnimationFrame(update);
 }
 function start(event){
  if(entered||holding)return;
  if(event&&event.type==="keydown"&&![" ","Enter"].includes(event.key))return;
  if(event&&event.type==="keydown")event.preventDefault();
  holding=true;startedAt=performance.now();
  screen.classList.add("is-holding");
  button.setAttribute("aria-label","Keep holding to enter");
  if(reducedMotion){
   charge=1;screen.style.setProperty("--charge","1");button.style.setProperty("--text-opacity","0");
   complete();return;
  }
  frame=requestAnimationFrame(update);
 }
 function cancel(){
  if(!holding||entered)return;
  holding=false;
  if(frame)cancelAnimationFrame(frame);
  frame=0;charge=0;
  screen.classList.remove("is-holding");
  screen.style.setProperty("--charge","0");
  button.style.setProperty("--text-opacity","1");
  drawRays(0);
 }
 function complete(){
  if(entered)return;
  entered=true;holding=false;
  if(frame)cancelAnimationFrame(frame);
  frame=0;charge=1;
  screen.classList.add("is-complete");
  button.disabled=true;
  button.setAttribute("aria-label","Entering portfolio");
  whiteout.addEventListener("animationend",()=>{
   document.body.classList.remove("intro-active");
   screen.classList.add("is-gone");
   window.dispatchEvent(new Event("portfolio:intro-finished"));
   setTimeout(()=>screen.remove(),500);
  },{once:true});
 }
 screen.addEventListener("pointerdown",event=>{
  if(event.button!==undefined&&event.button!==0)return;
  event.preventDefault();
  if(screen.setPointerCapture&&event.pointerId!==undefined){try{screen.setPointerCapture(event.pointerId)}catch(error){}}
  start(event);
 },true);
 window.addEventListener("pointerup",cancel);
 window.addEventListener("pointercancel",cancel);
 window.addEventListener("keydown",start);
 window.addEventListener("keyup",event=>{if([" ","Enter"].includes(event.key)){event.preventDefault();cancel()}});
 window.addEventListener("blur",cancel);
 window.addEventListener("resize",resize,{passive:true});
 resize();
})();

const DISCORD_USER_ID="1424040585513406555";
const AUDIO_URL="Modern_Baseball_-_Fine_Great_(mp3.pm).aac";
const AUDIO_TITLE="Fine, Great";
const LYRICS_URL="Modern%20Baseball%20-%20Fine%2C%20Great.lrc";
const screens=[...document.querySelectorAll(".screen")];
const navLinks=[...document.querySelectorAll("[data-screen]")];
const progress=[...document.querySelectorAll(".progress-dots i")];
const progressCount=document.getElementById("progressCount");
const stage=document.getElementById("stage");
const audio=document.getElementById("audio");
const island=document.getElementById("island");

const tiltTargets=[stage,document.querySelector(".screen-progress")].filter(Boolean);
let tiltFrame=0,tiltX=0,tiltY=0;
function updatePlateTilt(event){
 if(!event||!window.matchMedia("(hover: hover) and (pointer: fine)").matches)return;
 const x=(event.clientX/window.innerWidth-.5)*2;
 const y=(event.clientY/window.innerHeight-.5)*2;
 tiltX=x*2.6;
 tiltY=-y*2.6;
 if(tiltFrame)return;
 tiltFrame=requestAnimationFrame(()=>{
  tiltFrame=0;
  const transform="perspective(1500px) rotateX("+tiltY.toFixed(2)+"deg) rotateY("+tiltX.toFixed(2)+"deg)";
  stage.style.transform=transform;
  const progress=document.querySelector(".screen-progress");
  if(progress)progress.style.transform="translateY(-50%) "+transform;
 });
}
function resetPlateTilt(){
 tiltX=0;tiltY=0;
 stage.style.transform="perspective(1500px) rotateX(0deg) rotateY(0deg)";
 const progress=document.querySelector(".screen-progress");
 if(progress)progress.style.transform="translateY(-50%) perspective(1500px) rotateX(0deg) rotateY(0deg)";
}
window.addEventListener("pointermove",updatePlateTilt,{passive:true});
document.documentElement.addEventListener("pointerleave",resetPlateTilt);

let current=0,locked=false,touchStart=0,wheelTotal=0,wheelTimer;
function goTo(index){
  const next=Math.max(0,Math.min(screens.length-1,index));
  if(next===current||locked)return;
  locked=true;current=next;document.body.classList.add("is-transitioning");
  screens.forEach((screen,i)=>screen.classList.toggle("active",i===current));
  navLinks.forEach(link=>link.classList.toggle("active",Number(link.dataset.screen)===current));
  progress.forEach((dot,i)=>dot.classList.toggle("current",i===current));
  if(progressCount)progressCount.textContent=String(current+1).padStart(2,"0");
  history.replaceState(null,"","#"+screens[current].id);
  setTimeout(()=>{locked=false;document.body.classList.remove("is-transitioning")},850);
}
function wheelNavigate(event){
  event.preventDefault();
  if(locked)return;
  wheelTotal+=event.deltaY;
  clearTimeout(wheelTimer);
  wheelTimer=setTimeout(()=>wheelTotal=0,120);
  if(Math.abs(wheelTotal)>48){goTo(current+(wheelTotal>0?1:-1));wheelTotal=0}
}
window.addEventListener("wheel",wheelNavigate,{passive:false});
window.addEventListener("keydown",event=>{
  if(["ArrowDown","PageDown"," "].includes(event.key)){event.preventDefault();goTo(current+1)}
  if(["ArrowUp","PageUp"].includes(event.key)){event.preventDefault();goTo(current-1)}
  if(event.key==="Home"){event.preventDefault();goTo(0)}
  if(event.key==="End"){event.preventDefault();goTo(screens.length-1)}
});
window.addEventListener("touchstart",event=>touchStart=event.changedTouches[0].clientY,{passive:true});
window.addEventListener("touchend",event=>{
  const delta=touchStart-event.changedTouches[0].clientY;
  if(Math.abs(delta)>55)goTo(current+(delta>0?1:-1));
},{passive:true});
navLinks.forEach(link=>link.addEventListener("click",event=>{event.preventDefault();goTo(Number(link.dataset.screen))}));
document.querySelectorAll('a[href^="#"]:not([data-screen])').forEach(link=>link.addEventListener("click",event=>{const index=screens.findIndex(s=>"#"+s.id===link.getAttribute("href"));if(index>=0){event.preventDefault();goTo(index)}}));
const initial=screens.findIndex(s=>"#"+s.id===location.hash);
if(initial>0){current=0;goTo(initial)}
island.addEventListener("pointerleave",()=>{
 island.classList.remove("island-tab-resume");
 const focused=document.activeElement;
 if(focused&&island.contains(focused))focused.blur();
});
document.addEventListener("visibilitychange",()=>{
 if(document.hidden)return;
 const focused=document.activeElement;
 if(focused&&island.contains(focused))focused.blur();
 if(island.matches(":hover"))island.classList.add("island-tab-resume");
});
const playButton=document.getElementById("islandPlay");
const seek=document.getElementById("seek");
const trackName=document.getElementById("trackName"),trackTime=document.getElementById("trackTime");
const lyricsList=document.getElementById("lyricsList");
let lyricEntries=[],activeLyric=-1;
if(AUDIO_URL){
 audio.src=AUDIO_URL;
 audio.autoplay=false;
 audio.loop=true;
 audio.preload="auto";
 trackName.textContent=AUDIO_TITLE;
 trackTime.textContent="STARTING";
 let introMusicStarted=false;
 const startOnFirstInteraction=event=>{
  if(event&&event.target&&playButton.contains(event.target))return;
  document.removeEventListener("pointerdown",startOnFirstInteraction,true);
  document.removeEventListener("keydown",startOnFirstInteraction,true);
  try{connectAudioAnalyser();if(audioContext&&audioContext.state==="suspended")audioContext.resume()}catch(error){}
  audio.play().catch(()=>{trackTime.textContent="Press play to start music"});
 };
 const beginMusicAfterIntro=()=>{
  if(introMusicStarted)return;
  introMusicStarted=true;
  try{connectAudioAnalyser();if(audioContext&&audioContext.state==="suspended")audioContext.resume()}catch(error){}
  audio.play().catch(()=>{
   trackTime.textContent="CLICK TO START";
   document.addEventListener("pointerdown",startOnFirstInteraction,true);
   document.addEventListener("keydown",startOnFirstInteraction,true);
  });
 };
 window.addEventListener("portfolio:intro-finished",beginMusicAfterIntro,{once:true});
 if(!document.getElementById("introScreen"))beginMusicAfterIntro();
}
else{trackName.textContent="Music file missing";trackTime.textContent="Upload music.mp3 to the repository root"}
const waveIdle=document.getElementById("islandWave");
const barCount= 40;
const bars=[];
for(let i=0;i<barCount;i++){
 const bar=document.createElement("i");
 bar.style.setProperty("--bar-height","3px");
 waveIdle.append(bar);
 bars.push(bar);
}
let audioContext=null,audioAnalyser=null,audioSource=null,frequencyData=null,waveAnimation=0;
let barLevels=Array(barCount).fill(0);
function setFlatWave(){
 bars.forEach(bar=>bar.style.setProperty("--bar-height","3px"));
}
function connectAudioAnalyser(){
 if(audioAnalyser)return;
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return;
 audioContext=new AudioContextClass();
 audioAnalyser=audioContext.createAnalyser();
 audioAnalyser.fftSize=1024;
 audioAnalyser.smoothingTimeConstant=.72;
 frequencyData=new Uint8Array(audioAnalyser.frequencyBinCount);
 audioSource=audioContext.createMediaElementSource(audio);
 audioSource.connect(audioAnalyser);
 audioAnalyser.connect(audioContext.destination);
}
function drawWave(){
 if(!audioAnalyser||audio.paused||audio.ended||audio.muted||audio.volume===0){
  setFlatWave();
  waveAnimation=0;
  return;
 }
 audioAnalyser.getByteFrequencyData(frequencyData);
 const nyquist=audioContext.sampleRate/2;
 const minHz=35,maxHz=Math.min(16000,nyquist);
 for(let i=0;i<barCount;i++){
  const lowHz=minHz*Math.pow(maxHz/minHz,i/barCount);
  const highHz=minHz*Math.pow(maxHz/minHz,(i+1)/barCount);
  const lowBin=Math.max(1,Math.floor(lowHz/nyquist*frequencyData.length));
  const highBin=Math.min(frequencyData.length-1,Math.max(lowBin+1,Math.ceil(highHz/nyquist*frequencyData.length)));
  let energy=0,count=0;
  for(let bin=lowBin;bin<=highBin;bin++){energy+=frequencyData[bin];count++}
  const average=count?energy/count:0;
  const level=Math.pow(average/255,1.35)*.82;
  barLevels[i]+=(level-barLevels[i])*(level>barLevels[i]?.38:.14);
  const height=3+barLevels[i]*25;
  bars[i].style.setProperty("--bar-height",height.toFixed(1)+"px");
 }
 waveAnimation=requestAnimationFrame(drawWave);
}
function startWave(){
 if(!audioAnalyser)return;
 if(audioContext.state==="suspended")audioContext.resume();
 cancelAnimationFrame(waveAnimation);
 barLevels=Array(barCount).fill(0);
 waveAnimation=requestAnimationFrame(drawWave);
}
function stopWave(){
 cancelAnimationFrame(waveAnimation);
 waveAnimation=0;
 barLevels=Array(barCount).fill(0);
 setFlatWave();
 island.style.setProperty("--beat-glow","8px");
 island.style.setProperty("--beat-alpha",".08");
}
function toggleAudio(){
 if(!audio.src){trackTime.textContent="No audio file is configured yet";return}
 if(audio.paused){try{connectAudioAnalyser();if(audioContext&&audioContext.state==="suspended")audioContext.resume()}catch(error){}audio.play().catch(()=>{trackTime.textContent="Playback failed. Check the audio file URL."})}
 else audio.pause();
}
playButton.addEventListener("click",toggleAudio);
audio.addEventListener("play",()=>{island.classList.add("playing");playButton.textContent="Ⅱ";playButton.setAttribute("aria-label","Pause music");syncMuteButton();try{connectAudioAnalyser();startWave()}catch(error){}});
audio.addEventListener("pause",()=>{island.classList.remove("playing");playButton.textContent="▶";playButton.setAttribute("aria-label","Play music");stopWave()});
function formatTime(value){
 if(!Number.isFinite(value))return "0:00";
 const minutes=Math.floor(value/60),seconds=Math.floor(value%60);
 return minutes+":"+String(seconds).padStart(2,"0");
}
function updateTrackPosition(){
 if(!Number.isFinite(audio.duration)||audio.duration<=0)return;
 if(!seek.matches(":active"))seek.value=String(Math.round(audio.currentTime/audio.duration*1000));
 trackTime.textContent=formatTime(audio.currentTime)+" / "+formatTime(audio.duration);
}
audio.addEventListener("loadedmetadata",()=>{updateTrackPosition();updateWaveProgress()});
audio.addEventListener("timeupdate",()=>{updateTrackPosition();updateWaveProgress()});
audio.addEventListener("timeupdate",updateLyrics);
audio.addEventListener("seeked",updateLyrics);

async function loadLyrics(){
 if(!lyricsList)return;
 try{
  const response=await fetch(LYRICS_URL,{cache:"no-cache"});
  if(!response.ok)throw new Error("Lyrics unavailable");
  const source=await response.text();
  lyricEntries=source.split(/\r?\n/).flatMap(line=>{
   const match=[...line.matchAll(/\[(\d{2}):(\d{2}(?:\.\d{1,3})?)\]/g)];
   const lyric=line.replace(/\[[^\]]+\]/g,"").trim();
   if(!match.length||!lyric)return [];
   return match.map(tag=>({time:Number(tag[1])*60+Number(tag[2]),text:lyric}));
  }).sort((a,b)=>a.time-b.time);
  lyricsList.replaceChildren();
  lyricEntries.forEach((entry,index)=>{
   const line=document.createElement("button");
   line.type="button";
   line.className="lyric-line";
   line.textContent=entry.text;
   line.addEventListener("click",()=>{audio.currentTime=entry.time;updateLyrics()});
   line.dataset.index=String(index);
   lyricsList.append(line);
  });
  if(!lyricEntries.length)throw new Error("No timed lyrics found");
  updateLyrics();
 }catch(error){
  lyricsList.textContent="Lyrics couldn't be loaded.";
 }
}
function syncLyricsScroll(behavior="auto"){
 if(!lyricsList||activeLyric<0)return;
 const currentLine=lyricsList.querySelectorAll(".lyric-line")[activeLyric];
 if(!currentLine)return;
 const target=currentLine.offsetTop-lyricsList.offsetTop+currentLine.offsetHeight/2-lyricsList.clientHeight/2;
 lyricsList.scrollTo({top:Math.max(0,target),behavior});
}
function revealCurrentLyrics(){
 requestAnimationFrame(()=>requestAnimationFrame(()=>syncLyricsScroll("auto")));
}
island.addEventListener("pointerenter",revealCurrentLyrics);
island.addEventListener("focusin",revealCurrentLyrics);
function updateLyrics(){
 if(!lyricsList||!lyricEntries.length)return;
 let next=-1;
 for(let i=0;i<lyricEntries.length;i++){
  if(lyricEntries[i].time<=audio.currentTime)next=i;
  else break;
 }
 if(next===activeLyric)return;
 activeLyric=next;
 const lines=lyricsList.querySelectorAll(".lyric-line");
 lines.forEach((line,index)=>{
  line.classList.toggle("active",index===activeLyric);
  line.classList.toggle("past",index<activeLyric);
  line.setAttribute("aria-current",index===activeLyric?"true":"false");
 });
 const currentLine=activeLyric>=0?lines[activeLyric]:null;
 if(currentLine)syncLyricsScroll("smooth");
}
loadLyrics();

audio.addEventListener("durationchange",()=>{updateTrackPosition();updateWaveProgress()});
seek.addEventListener("input",()=>{if(Number.isFinite(audio.duration)&&audio.duration>0)audio.currentTime=Number(seek.value)/1000*audio.duration});
const volume=document.getElementById("volume");
const muteToggle=document.getElementById("muteToggle");
const volumeControl=document.querySelector(".volume-control");
volumeControl.addEventListener("pointerleave",()=>{
 const focused=document.activeElement;
 if(focused&&volumeControl.contains(focused))focused.blur();
});
let lastAudibleVolume=.35;
function syncMuteButton(){
 const muted=audio.muted||audio.volume===0;
 muteToggle.textContent=muted?"◖×":"◖))";
 muteToggle.setAttribute("aria-label",muted?"Unmute volume":"Mute volume");
 muteToggle.title=muted?"Unmute":"Mute";
 volume.value=String(audio.muted?0:audio.volume);
}
muteToggle.addEventListener("click",()=>{
 if(audio.muted||audio.volume===0){
  audio.muted=false;
  audio.volume=lastAudibleVolume||.35;
 }else{
  lastAudibleVolume=audio.volume;
  audio.muted=true;
 }
 syncMuteButton();
 if(audio.paused||audio.muted||audio.volume===0)stopWave();else startWave();
});
volume.addEventListener("input",event=>{
 audio.muted=false;
 audio.volume=Number(event.target.value);
 if(audio.volume>0)lastAudibleVolume=audio.volume;
 syncMuteButton();
 if(audio.paused||audio.volume===0)stopWave();else startWave();
});
audio.volume=.35;
syncMuteButton();
const expandButton=document.getElementById("islandExpand");
expandButton.addEventListener("click",()=>{
 const startRect=island.getBoundingClientRect();
 const startRadius=getComputedStyle(island).borderRadius;
 const expanded=island.classList.toggle("island-fullscreen");
 document.body.classList.toggle("lyrics-player-open",expanded);
 expandButton.textContent=expanded?"⤢":"⛶";
 expandButton.setAttribute("aria-label",expanded?"Restore compact player":"Enlarge lyrics player");
 expandButton.title=expanded?"Restore player":"Enlarge player";
 if(expanded){
  requestAnimationFrame(()=>{
   const endRect=island.getBoundingClientRect();
   const dx=startRect.left+startRect.width/2-(endRect.left+endRect.width/2);
   const dy=startRect.top+startRect.height/2-(endRect.top+endRect.height/2);
   const sx=startRect.width/endRect.width;
   const sy=startRect.height/endRect.height;
   island.animate([
    {transform:"translate(calc(-50% + "+dx+"px),calc(-50% + "+dy+"px)) scale("+sx+","+sy+")",borderRadius:startRadius},
    {transform:"translate(-50%,-50%) scale(1,1)",borderRadius:"28px"}
   ],{duration:760,easing:"cubic-bezier(.18,.72,.18,1)",fill:"none"});
   revealCurrentLyrics();
  });
 }
});
async function startMusicOnOpen(){
 if(!audio.src)return;
 try{connectAudioAnalyser();await audio.play()}
 catch(error){
  trackTime.textContent="Click anywhere to start music";
  const resumeOnInteraction=async event=>{
   if(event.target&&event.target.closest&&event.target.closest("#islandPlay"))return;
   try{
    connectAudioAnalyser();
    await audio.play();
    window.removeEventListener("pointerdown",resumeOnInteraction,true);
    window.removeEventListener("keydown",resumeOnInteraction,true);
    window.removeEventListener("touchstart",resumeOnInteraction,true);
   }catch(error){}
  };
  window.addEventListener("pointerdown",resumeOnInteraction,true);
  window.addEventListener("keydown",resumeOnInteraction,true);
  window.addEventListener("touchstart",resumeOnInteraction,true);
 }
}
startMusicOnOpen();
audio.addEventListener("error",()=>{trackTime.textContent="Could not load the instrumental. Check the MP3 URL or deployment."});

const weatherCodes={0:["Clear sky","☀"],1:["Mainly clear","🌤"],2:["Partly cloudy","⛅"],3:["Overcast","☁"],45:["Fog","〰"],48:["Rime fog","〰"],51:["Light drizzle","🌦"],53:["Drizzle","🌦"],55:["Heavy drizzle","🌧"],61:["Light rain","🌧"],63:["Rain","🌧"],65:["Heavy rain","🌧"],71:["Light snow","❄"],73:["Snow","❄"],75:["Heavy snow","❄"],80:["Rain showers","🌦"],81:["Rain showers","🌧"],82:["Heavy showers","⛈"],95:["Thunderstorm","⛈"],96:["Thunderstorm","⛈"],99:["Thunderstorm","⛈"]};
async function loadWeather(){
 try{
  const response=await fetch("https://api.open-meteo.com/v1/forecast?latitude=-34.9285&longitude=138.6007&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=Australia%2FAdelaide");
  if(!response.ok)throw new Error("Weather unavailable");
  const data=await response.json(),c=data.current,d=data.daily,info=weatherCodes[c.weather_code]||["Current conditions","☁"];
  document.getElementById("temperature").textContent=Math.round(c.temperature_2m)+"°";
  document.getElementById("weatherSummary").textContent=info[0];
  document.getElementById("weatherIcon").textContent=info[1];
  document.getElementById("feelsLike").textContent=Math.round(c.apparent_temperature)+"°";
  document.getElementById("windSpeed").textContent=Math.round(c.wind_speed_10m)+" km/h";
  const fmt=value=>new Date(value).toLocaleTimeString("en-AU",{hour:"numeric",minute:"2-digit",timeZone:"Australia/Adelaide"});
  document.getElementById("weatherDetail").textContent="Today: "+Math.round(d.temperature_2m_min[0])+"° to "+Math.round(d.temperature_2m_max[0])+"° · Humidity "+c.relative_humidity_2m+"% · Sunrise "+fmt(d.sunrise[0])+" · Sunset "+fmt(d.sunset[0])+".";
 }catch(error){document.getElementById("weatherSummary").textContent="Conditions unavailable"}
}
function updateClock(){document.getElementById("localTime").textContent=new Intl.DateTimeFormat("en-AU",{timeZone:"Australia/Adelaide",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date())}
loadWeather();updateClock();setInterval(updateClock,15000);setInterval(loadWeather,600000);
async function loadDiscord(){
 if(!/^\d{17,20}$/.test(DISCORD_USER_ID)){document.getElementById("discordStatus").textContent="INVALID ID";document.getElementById("discordActivity").textContent="Discord ID format is invalid";document.getElementById("discordDetail").textContent="The configured ID must contain 17 to 20 digits.";return}
 try{
  const response=await fetch("https://api.lanyard.rest/v1/users/"+DISCORD_USER_ID);
  if(!response.ok)throw new Error("Presence unavailable");
  const payload=await response.json();if(!payload.success)throw new Error("Presence unavailable");
  const data=payload.data,user=data.discord_user;
  const statuses={online:"ONLINE",idle:"IDLE",dnd:"DO NOT DISTURB",offline:"OFFLINE"};
  document.getElementById("discordName").textContent=user.global_name||user.username;
  document.getElementById("discordAvatar").src=user.avatar?"https://cdn.discordapp.com/avatars/"+user.id+"/"+user.avatar+".png?size=128":"https://cdn.discordapp.com/embed/avatars/0.png";
  document.getElementById("discordStatus").textContent=statuses[data.discord_status]||"OFFLINE";
  document.getElementById("discordDot").style.background=data.discord_status==="online"?"#7bce91":data.discord_status==="idle"?"#e6b85c":data.discord_status==="dnd"?"#ed6a6a":"#777";
  document.getElementById("avatarStatus").style.background=document.getElementById("discordDot").style.background;
  const activity=data.activities.find(a=>a.type===0);
  document.getElementById("discordActivity").textContent=activity?"Playing "+activity.name:"Currently not playing anything";
  const details=[];
  if(activity){if(activity.details)details.push(activity.details);if(activity.state)details.push(activity.state);if(activity.application_id)details.push("Rich presence activity");}
  if(data.listening_to_spotify&&data.spotify)details.push("Listening to "+data.spotify.song+" by "+data.spotify.artist);
  if(data.activities.some(a=>a.name==="Spotify"))details.push("Spotify is active");
  document.getElementById("discordDetail").textContent=details.length?details.join(" · "):"No additional activity is being shared right now.";
  const extras=document.getElementById("discordExtras");
   extras.replaceChildren();
   const guild=user.primary_guild;
   const guildTag=document.getElementById("discordGuildTag");
   if(guildTag){
     const hasGuildTag=!!(guild&&guild.tag&&guild.identity_enabled!==false);
     const tagName=hasGuildTag?guild.tag:"TiR";
     const badgeUrl=hasGuildTag&&guild.identity_guild_id&&guild.badge
       ?"https://cdn.discordapp.com/clan-badges/"+guild.identity_guild_id+"/"+guild.badge+".png"
       :"https://cdn.discordapp.com/clan-badges/1510208921762140190/7dd546022ee09c29ba2ce9d99a15321c.png";
     guildTag.querySelector("b").textContent=tagName;
     guildTag.querySelector("img").src=badgeUrl;
     guildTag.hidden=false;
   }
   const flagDefinitions=[
     [1n,"Discord Staff","Staff"],
     [2n,"Partnered Server Owner","Partner"],
     [4n,"HypeSquad Events","HypeSquad"],
     [8n,"Bug Hunter Level 1","Bug Hunter I"],
     [64n,"House of Bravery","Bravery"],
     [128n,"House of Brilliance","Brilliance"],
     [256n,"House of Balance","Balance"],
     [512n,"Early Nitro Supporter","Early Supporter"],
     [16384n,"Bug Hunter Level 2","Bug Hunter II"],
     [65536n,"Verified Bot","Verified Bot"],
     [131072n,"Early Verified Bot Developer","Verified Developer"],
     [262144n,"Certified Moderator","Certified Moderator"]
   ];
   const rawFlags=user.public_flags??user.flags??0;
   let publicFlags=0n;
   try{publicFlags=BigInt(rawFlags)}catch(error){}
   const earned=flagDefinitions.filter(([flag])=>(publicFlags&flag)!==0n);
   let badges=document.getElementById("discordProfileBadges");
   if(!badges){
     badges=document.createElement("span");
     badges.id="discordProfileBadges";
     badges.className="discord-profile-badges";
     guildTag.insertAdjacentElement("afterend",badges);
   }
   badges.replaceChildren();
   earned.forEach(([flag,label,shortLabel])=>{
     const badge=document.createElement("span");
     badge.className="discord-profile-badge";
     badge.textContent=shortLabel;
     badge.title=label;
     badge.setAttribute("aria-label",label);
     badges.append(badge);
   });
   badges.hidden=!earned.length;
   const nameplate=user.collectibles&&user.collectibles.nameplate;
   let nameplateVisual=document.getElementById("discordNameplateVisual");
   if(nameplate&&nameplate.asset){
     if(!nameplateVisual){
       nameplateVisual=document.createElement("video");
       nameplateVisual.id="discordNameplateVisual";
       nameplateVisual.className="discord-nameplate-visual";
       nameplateVisual.autoplay=true;
       nameplateVisual.loop=true;
       nameplateVisual.muted=true;
       nameplateVisual.playsInline=true;
       nameplateVisual.setAttribute("aria-hidden","true");
       document.querySelector(".discord-name-line").prepend(nameplateVisual);
     }
     const nameplateUrl="https://cdn.discordapp.com/assets/collectibles/"+nameplate.asset+"/asset.webm";
     if(nameplateVisual.dataset.asset!==nameplate.asset){
       nameplateVisual.dataset.asset=nameplate.asset;
       nameplateVisual.src=nameplateUrl;
       nameplateVisual.load();
       nameplateVisual.play().catch(()=>{});
     }
     nameplateVisual.hidden=false;
   }else if(nameplateVisual){
     nameplateVisual.hidden=true;
     nameplateVisual.removeAttribute("src");
   }
  }catch(error){document.getElementById("discordStatus").textContent="UNAVAILABLE";document.getElementById("discordActivity").textContent="Presence service unavailable";document.getElementById("discordDetail").textContent="ID 1424040585513406555 is configured. Join https://discord.gg/lanyard with this Discord account, then reload. If already joined, the presence API may be temporarily unavailable."}
}
loadDiscord();setInterval(loadDiscord,30000);
const particleCanvas=document.getElementById("particleField");
if(particleCanvas){
 const ctx=particleCanvas.getContext("2d");
 let w=0,h=0,dpr=1,particles=[],pointer={x:-1000,y:-1000,active:false},frame=0;
 const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function resizeParticles(){
  dpr=Math.min(window.devicePixelRatio||1,1.5);
  w=window.innerWidth;h=window.innerHeight;
  particleCanvas.width=Math.round(w*dpr);
  particleCanvas.height=Math.round(h*dpr);
  particleCanvas.style.width=w+"px";
  particleCanvas.style.height=h+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.min(300,Math.max(150,Math.round(w*h/4200)));
  particles=Array.from({length:count},()=>({
   x:Math.random()*w,y:Math.random()*h,
   homeX:0,homeY:0,
   radius:Math.random()*.85+.35,
   alpha:Math.random()*.34+.16,
   tint:Math.random()
  }));
  particles.forEach(p=>{p.homeX=p.x;p.homeY=p.y});
  drawParticles();
 }
 function drawParticles(){
  ctx.clearRect(0,0,w,h);
  let moving=false;
  const repelRadius=116;
  const island=document.getElementById("island");
  const islandRect=island?island.getBoundingClientRect():null;
  for(const p of particles){
   let targetX=p.homeX,targetY=p.homeY;
   if(!reducedMotion){
    if(pointer.active){
     const dx=p.homeX-pointer.x,dy=p.homeY-pointer.y;
     const distance=Math.hypot(dx,dy);
     if(distance<repelRadius){
      const strength=(1-distance/repelRadius)*48;
      const safeDistance=Math.max(distance,1);
      targetX+=dx/safeDistance*strength;
      targetY+=dy/safeDistance*strength;
     }
    }
    if(islandRect){
     const nearestX=Math.max(islandRect.left,Math.min(p.homeX,islandRect.right));
     const nearestY=Math.max(islandRect.top,Math.min(p.homeY,islandRect.bottom));
     let dx=p.homeX-nearestX,dy=p.homeY-nearestY;
     let distance=Math.hypot(dx,dy);
     const inside=distance<.5;
     if(inside){
      dx=p.homeX-(islandRect.left+islandRect.width/2);
      dy=p.homeY-(islandRect.top+islandRect.height/2);
      distance=Math.hypot(dx,dy)||1;
     }
     const islandRadius=inside?92:105;
     if(inside||distance<islandRadius){
      const strength=inside?58+(1-distance/Math.max(islandRect.width,islandRect.height))*22:(1-distance/islandRadius)*52;
      targetX+=dx/distance*strength;
      targetY+=dy/distance*strength;
     }
    }
   }
   const easing=pointer.active ? .19 : .105;
   const dx=targetX-p.x,dy=targetY-p.y;
   if(Math.abs(dx)>.08||Math.abs(dy)>.08){
    p.x+=dx*easing;p.y+=dy*easing;moving=true;
   }else{p.x=targetX;p.y=targetY}
   ctx.beginPath();
   ctx.arc(p.x,p.y,p.radius,0,Math.PI*2);
   const color=p.tint>.78?"255,157,108":"238,220,207";
   ctx.fillStyle="rgba("+color+","+p.alpha+")";
   ctx.fill();
  }
  if(moving)frame=requestAnimationFrame(drawParticles);
  else frame=0;
 }
 function wakeParticles(){
  if(!frame)frame=requestAnimationFrame(drawParticles);
 }
 window.addEventListener("pointermove",event=>{
  pointer.x=event.clientX;pointer.y=event.clientY;pointer.active=true;
  wakeParticles();
 },{passive:true});
 window.addEventListener("pointerout",event=>{
  if(!event.relatedTarget){pointer.active=false;wakeParticles()}
 },{passive:true});
 window.addEventListener("blur",()=>{
  pointer.active=false;wakeParticles();
 });
 window.addEventListener("resize",resizeParticles,{passive:true});
 resizeParticles();
}


const shootingCanvas=document.getElementById("shootingStars");
if(shootingCanvas&&!window.matchMedia("(prefers-reduced-motion: reduce)").matches){
 const starCtx=shootingCanvas.getContext("2d");
 let starWidth=0,starHeight=0,starDpr=1,shooting=[],starFrame=0,spawnTimer=null,nextSpawnAt=0;
 function resizeShootingStars(){
  starDpr=Math.min(window.devicePixelRatio||1,1.5);
  starWidth=window.innerWidth;starHeight=window.innerHeight;
  shootingCanvas.width=Math.round(starWidth*starDpr);
  shootingCanvas.height=Math.round(starHeight*starDpr);
  shootingCanvas.style.width=starWidth+"px";
  shootingCanvas.style.height=starHeight+"px";
  starCtx.setTransform(starDpr,0,0,starDpr,0,0);
  wakeShootingStars();
 }
 function addShootingStar(now=Date.now()){
   if(document.hidden)return;
   const angle=Math.PI*(.67+Math.random()*.1);
   const distance=Math.max(starWidth,starHeight)*(.85+Math.random()*.65);
   const startX=starWidth*(.12+Math.random()*.98);
   const startY=starHeight*(Math.random()*.42);
   const duration=1100+Math.random()*700;
   shooting.push({x:startX,y:startY,vx:Math.cos(angle)*distance/duration,vy:Math.sin(angle)*distance/duration,startTime:now,duration,length:100+Math.random()*90,alpha:.38+Math.random()*.42});
   nextSpawnAt=now+1900+Math.random()*3500;
   scheduleNextStar();
   wakeShootingStars();
  }
  function scheduleNextStar(){
   clearTimeout(spawnTimer);
   if(document.hidden)return;
   spawnTimer=setTimeout(()=>addShootingStar(Date.now()),Math.max(0,nextSpawnAt-Date.now()));
  }
  function wakeShootingStars(){
  if(document.hidden)return;
  if(!starFrame)starFrame=requestAnimationFrame(drawShootingStars);
 }
 function drawShootingStars(){
  starFrame=0;
  if(document.hidden)return;
  const now=Date.now();
  starCtx.clearRect(0,0,starWidth,starHeight);
  shooting=shooting.filter(star=>now-star.startTime<star.duration);
  for(const star of shooting){
   const elapsed=Math.max(0,now-star.startTime);
   const progress=Math.min(1,elapsed/star.duration);
   const x=star.x+star.vx*elapsed;
   const y=star.y+star.vy*elapsed;
   const fade=Math.min(progress*5,1,(1-progress)*4);
   const tailX=x-star.vx*1000*star.length/5;
   const tailY=y-star.vy*1000*star.length/5;
   const gradient=starCtx.createLinearGradient(x,y,tailX,tailY);
   gradient.addColorStop(0,"rgba(255,244,235,"+(star.alpha*fade)+")");
   gradient.addColorStop(1,"rgba(255,151,103,0)");
   starCtx.beginPath();
   starCtx.moveTo(x,y);
   starCtx.lineTo(tailX,tailY);
   starCtx.strokeStyle=gradient;
   starCtx.lineWidth=1.35;
   starCtx.lineCap="round";
   starCtx.stroke();
   starCtx.beginPath();
   starCtx.arc(x,y,1.15,0,Math.PI*2);
   starCtx.fillStyle="rgba(255,248,240,"+(star.alpha*fade)+")";
   starCtx.fill();
  }
  if(shooting.length)starFrame=requestAnimationFrame(drawShootingStars);
 }
 document.addEventListener("visibilitychange",()=>{
   if(document.hidden){
    clearTimeout(spawnTimer);
    spawnTimer=null;
    if(starFrame)cancelAnimationFrame(starFrame);
    starFrame=0;
    shooting=[];
    starCtx.clearRect(0,0,starWidth,starHeight);
    nextSpawnAt=0;
    return;
   }
   shooting=[];
   nextSpawnAt=Date.now()+1900+Math.random()*3500;
   scheduleNextStar();
  });
  window.addEventListener("resize",resizeShootingStars,{passive:true});
 resizeShootingStars();
 addShootingStar(Date.now()+900);
}

/* Soft cursor glow and subtle motion trail. */
(()=>{
 const cursor=document.getElementById("cursorGlow");
 if(!cursor||!window.matchMedia("(hover:hover) and (pointer:fine)").matches)return;
 const points=[...cursor.querySelectorAll(".glow-trail"),cursor.querySelector(".glow-core")];
 const positions=points.map(()=>({x:0,y:0}));
 let target={x:0,y:0},frame=0,visible=false;
 function move(){
  frame=0;
  let remaining=false;
  points.forEach((point,index)=>{
   const p=positions[index];
   const ease=index===points.length-1?.48:.2-index*.035;
   p.x+=(target.x-p.x)*ease;
   p.y+=(target.y-p.y)*ease;
   if(Math.abs(target.x-p.x)>.25||Math.abs(target.y-p.y)>.25)remaining=true;
   point.style.transform="translate3d(calc(-50% + "+(p.x-target.x)+"px),calc(-50% + "+(p.y-target.y)+"px),0)";
  });
  if(remaining)frame=requestAnimationFrame(move);
 }
 window.addEventListener("pointermove",event=>{
  target.x=event.clientX;target.y=event.clientY;
  cursor.style.left=target.x+"px";
  cursor.style.top=target.y+"px";
  if(!visible){positions.forEach(p=>{p.x=target.x;p.y=target.y});visible=true;cursor.classList.add("visible")}
  if(!frame)frame=requestAnimationFrame(move);
 },{passive:true});
 window.addEventListener("pointerleave",()=>{visible=false;cursor.classList.remove("visible")});
 window.addEventListener("blur",()=>{visible=false;cursor.classList.remove("visible")});
})();
