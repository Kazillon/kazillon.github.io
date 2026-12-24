const DISCORD_USER_ID="1424040585513406555";
const AUDIO_URL="ex-freundin%20(instrumental)%20%5B816tHofjNBU%5D.mp3";
const AUDIO_TITLE="Ex-Freundin (Instrumental)";
const screens=[...document.querySelectorAll(".screen")];
const navLinks=[...document.querySelectorAll("[data-screen]")];
const progress=[...document.querySelectorAll(".screen-progress i")];
const stage=document.getElementById("stage");
const audio=document.getElementById("audio");
const island=document.getElementById("island");
let current=0,locked=false,touchStart=0,wheelTotal=0,wheelTimer;
function goTo(index){
  const next=Math.max(0,Math.min(screens.length-1,index));
  if(next===current||locked)return;
  locked=true;current=next;document.body.classList.add("is-transitioning");
  screens.forEach((screen,i)=>screen.classList.toggle("active",i===current));
  navLinks.forEach(link=>link.classList.toggle("active",Number(link.dataset.screen)===current));
  progress.forEach((dot,i)=>dot.classList.toggle("current",i===current));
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
const playButtons=[document.getElementById("miniPlay"),document.getElementById("islandPlay")];
const trackName=document.getElementById("trackName"),trackTime=document.getElementById("trackTime"),miniTrack=document.getElementById("miniTrack");
if(AUDIO_URL){audio.src=AUDIO_URL;audio.loop=true;audio.preload="auto";trackName.textContent=AUDIO_TITLE;miniTrack.textContent=AUDIO_TITLE.toUpperCase();trackTime.textContent="READY TO PLAY"}
else{trackName.textContent="Music file missing";miniTrack.textContent="MUSIC FILE MISSING";trackTime.textContent="Upload music.mp3 to the repository root"}
let audioContext=null,audioAnalyser=null,audioSource=null,waveData=null,waveFrame=0;
const waveLine=document.getElementById("waveLine");
function connectAudioAnalyser(){
 if(audioAnalyser)return;
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return;
 audioContext=new AudioContextClass();
 audioAnalyser=audioContext.createAnalyser();
 audioAnalyser.fftSize=1024;
 audioAnalyser.smoothingTimeConstant=.72;
 waveData=new Uint8Array(audioAnalyser.frequencyBinCount);
 audioSource=audioContext.createMediaElementSource(audio);
 audioSource.connect(audioAnalyser);
 audioAnalyser.connect(audioContext.destination);
}
function animateWave(){
 if(!audioAnalyser||audio.paused){waveFrame=0;return}
 audioAnalyser.getByteTimeDomainData(waveData);
 const points=100,coords=[];
 for(let i=0;i<=points;i++){
  const sample=waveData[Math.min(waveData.length-1,Math.floor(i/points*(waveData.length-1)))];
  const amplitude=(sample-128)/128;
  const y=20+amplitude*17;
  coords.push([i*5,y]);
 }
 let path="M "+coords[0][0]+" "+coords[0][1];
 for(let i=1;i<coords.length-1;i++){
  const midX=(coords[i][0]+coords[i+1][0])/2;
  const midY=(coords[i][1]+coords[i+1][1])/2;
  path+=" Q "+coords[i][0]+" "+coords[i][1]+" "+midX+" "+midY;
 }
 const last=coords[coords.length-1];
 path+=" T "+last[0]+" "+last[1];
 if(waveLine)waveLine.setAttribute("d",path);
 waveFrame=requestAnimationFrame(animateWave);
}
function resetWave(){
 cancelAnimationFrame(waveFrame);
 if(waveLine)waveLine.setAttribute("d","M 0 20 Q 125 20 250 20 T 500 20");
}
function toggleAudio(){
 if(!audio.src){trackTime.textContent="No audio file is configured yet";return}
 if(audio.paused){
  try{connectAudioAnalyser();if(audioContext&&audioContext.state==="suspended")audioContext.resume()}catch(error){trackTime.textContent="Audio visualizer unavailable in this browser"}
  audio.play().catch(()=>{trackTime.textContent="Playback failed. Check the audio file URL."});
 }else audio.pause();
}
playButtons.forEach(button=>button.addEventListener("click",toggleAudio));
audio.addEventListener("play",()=>{island.classList.add("playing");playButtons.forEach(b=>b.textContent="Ⅱ");document.getElementById("miniPlay").setAttribute("aria-label","Pause music");if(audioContext&&audioContext.state==="suspended")audioContext.resume();cancelAnimationFrame(waveFrame);animateWave()});
audio.addEventListener("pause",()=>{island.classList.remove("playing");playButtons.forEach(b=>b.textContent="▶");document.getElementById("miniPlay").setAttribute("aria-label","Play music");resetWave()});
audio.addEventListener("error",()=>{trackTime.textContent="Could not load the instrumental. Check the MP3 URL or deployment.";});
audio.addEventListener("timeupdate",()=>{if(Number.isFinite(audio.duration)){const fmt=n=>{const m=Math.floor(n/60),s=Math.floor(n%60);return m+":"+String(s).padStart(2,"0")};trackTime.textContent=fmt(audio.currentTime)+" / "+fmt(audio.duration)}});
document.getElementById("volume").addEventListener("input",event=>audio.volume=Number(event.target.value));

audio.volume=.65;
async function startMusicOnOpen(){
 if(!audio.src)return;
 try{
  connectAudioAnalyser();
  await audio.play();
 }catch(error){
  trackTime.textContent="Click anywhere to start music";
  const resumeOnInteraction=async event=>{
   if(event.target&&event.target.closest&&event.target.closest("#miniPlay,#islandPlay"))return;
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
   let collectible=document.getElementById("discordNameplate");
   if(nameplate&&nameplate.asset){
     if(!collectible){
       collectible=document.createElement("span");
       collectible.id="discordNameplate";
       collectible.className="discord-nameplate";
       extras.append(collectible);
     }
     collectible.textContent=nameplate.label&&nameplate.label.trim()
       ?nameplate.label.replace(/^COLLECTIBLES_/,"").replace(/_NP_A11Y$/,"").replace(/_/g," ")
       :"Nameplate equipped";
     collectible.title="Discord profile nameplate";
     collectible.dataset.palette=nameplate.palette||"";
     collectible.hidden=false;
   }else if(collectible){
     collectible.hidden=true;
   }
  }catch(error){document.getElementById("discordStatus").textContent="UNAVAILABLE";document.getElementById("discordActivity").textContent="Presence service unavailable";document.getElementById("discordDetail").textContent="ID 1424040585513406555 is configured. Join https://discord.gg/lanyard with this Discord account, then reload. If already joined, the presence API may be temporarily unavailable."}
}
loadDiscord();setInterval(loadDiscord,30000);
const particleCanvas=document.getElementById("particleField");
if(particleCanvas){
 const ctx=particleCanvas.getContext("2d");
 let w=0,h=0,dpr=1,stars=[],dust=[],time=0;
 const reducedMotion=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 function resizeBlackHole(){
  dpr=Math.min(window.devicePixelRatio||1,2);
  w=window.innerWidth;h=window.innerHeight;
  particleCanvas.width=Math.round(w*dpr);
  particleCanvas.height=Math.round(h*dpr);
  particleCanvas.style.width=w+"px";
  particleCanvas.style.height=h+"px";
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const count=Math.min(180,Math.max(90,Math.round(w*h/6500)));
  stars=Array.from({length:count},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.15+.2,a:Math.random()*.55+.12,tw:Math.random()*6.28}));
  dust=Array.from({length:150},()=>({angle:Math.random()*Math.PI*2,radius:75+Math.random()*210,size:Math.random()*1.8+.35,speed:(.001+Math.random()*.003)*(Math.random()<.5?-1:1),alpha:Math.random()*.65+.15,elongation:Math.random()*8+2}));
 }
 function drawBlackHole(){
  ctx.clearRect(0,0,w,h);
  const cx=w*.5,cy=h*.51,scale=Math.min(1.15,Math.max(.62,Math.min(w/1000,h/760)));
  const rx=245*scale,ry=83*scale,tilt=-.22;
  for(const star of stars){
   const twinkle=.65+.35*Math.sin(time*.018+star.tw);
   ctx.beginPath();ctx.arc(star.x,star.y,star.r,0,Math.PI*2);
   ctx.fillStyle="rgba(225,218,218,"+(star.a*twinkle)+")";ctx.fill();
  }
  ctx.save();
  ctx.translate(cx,cy);
  ctx.rotate(tilt);
  const halo=ctx.createRadialGradient(0,0,30*scale,0,0,310*scale);
  halo.addColorStop(0,"rgba(255,113,51,.16)");
  halo.addColorStop(.35,"rgba(201,75,35,.10)");
  halo.addColorStop(1,"rgba(0,0,0,0)");
  ctx.fillStyle=halo;ctx.beginPath();ctx.ellipse(0,0,310*scale,145*scale,0,0,Math.PI*2);ctx.fill();
  ctx.save();
  ctx.scale(1,.34);
  ctx.shadowColor="#ff874c";ctx.shadowBlur=24*scale;
  for(let k=0;k<4;k++){
   ctx.beginPath();ctx.ellipse(0,0,(112+k*18)*scale,(112+k*18)*scale,0,Math.PI*(.08+k*.025),Math.PI*(.92-k*.025));
   ctx.strokeStyle="rgba(255,"+(145-k*15)+","+(91-k*13)+","+(0.7-k*.12)+")";
   ctx.lineWidth=(5-k)*scale;ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.scale(1,.34);
  ctx.shadowColor="#ff9b61";ctx.shadowBlur=20*scale;
  for(const p of dust){
   if(!reducedMotion)p.angle+=p.speed;
   const x=Math.cos(p.angle)*p.radius*scale;
   const y=Math.sin(p.angle)*p.radius*scale;
   ctx.save();ctx.translate(x,y);ctx.rotate(p.angle+Math.PI/2);
   ctx.beginPath();ctx.ellipse(0,0,p.size*scale,p.elongation*scale,0,0,Math.PI*2);
   ctx.fillStyle="rgba(255, "+(125+Math.round(p.alpha*90))+", "+(75+Math.round(p.alpha*50))+", "+p.alpha+")";ctx.fill();
   ctx.restore();
  }
  ctx.restore();
  const disk=ctx.createRadialGradient(-12*scale,-8*scale,8*scale,0,0,100*scale);
  disk.addColorStop(0,"#000");disk.addColorStop(.72,"#020203");disk.addColorStop(.91,"#090707");disk.addColorStop(1,"rgba(255,123,67,.42)");
  ctx.shadowColor="#ff8648";ctx.shadowBlur=25*scale;
  ctx.beginPath();ctx.arc(0,0,91*scale,0,Math.PI*2);ctx.fillStyle=disk;ctx.fill();
  ctx.shadowBlur=0;
  ctx.beginPath();ctx.arc(0,0,87*scale,0,Math.PI*2);ctx.strokeStyle="rgba(0,0,0,.95)";ctx.lineWidth=8*scale;ctx.stroke();
  ctx.restore();
  if(!reducedMotion)time+=1;
  if(!reducedMotion)requestAnimationFrame(drawBlackHole);
 }
 window.addEventListener("resize",resizeBlackHole,{passive:true});
 resizeBlackHole();drawBlackHole();
}
