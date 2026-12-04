(function(){
'use strict';
var TARGET=new Date('2026-12-10T19:00:00+02:00').getTime(); // Africa/Cairo, UTC+2 in December
var html=document.documentElement,lang='ar';
function $(s){return document.querySelector(s)}
function all(s){return Array.prototype.slice.call(document.querySelectorAll(s))}
function setLang(l){
 lang=l;html.lang=l;html.dir=l==='ar'?'rtl':'ltr';
 all('[data-ar]').forEach(function(e){e.textContent=e.getAttribute('data-'+l)});
 all('[data-ph-ar]').forEach(function(e){e.placeholder=e.getAttribute('data-ph-'+l)});
 all('#lang span').forEach(function(s){s.classList.toggle('on',s.dataset.l===l)});
 try{localStorage.setItem('lang',l)}catch(e){}
 document.title=l==='ar'?'دعوة زفاف إسلام ومي':'Islam & Mai · Wedding Invitation';
 tick();
}
$('#lang').addEventListener('click',function(){setLang(lang==='ar'?'en':'ar')});
var saved=null;try{saved=localStorage.getItem('lang')}catch(e){}
setLang(saved==='en'?'en':'ar');

function pad(n){return n<10?'0'+n:''+n}
function tick(){
 var d=TARGET-Date.now();
 if(d<=0){$('#cd').hidden=true;$('#cd-done').hidden=false;return false}
 var s=Math.floor(d/1000);
 $('#cd-d').textContent=pad(Math.floor(s/86400));
 $('#cd-h').textContent=pad(Math.floor(s%86400/3600));
 $('#cd-m').textContent=pad(Math.floor(s%3600/60));
 $('#cd-s').textContent=pad(s%60);
 return true;
}
var timer=setInterval(function(){if(!tick())clearInterval(timer)},1000);

// petals (few, cheap)
var P=$('.petals');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
 for(var i=0;i<9;i++){var p=document.createElement('i');p.style.left=(Math.random()*100)+'%';p.style.animationDuration=(12+Math.random()*10)+'s';p.style.animationDelay=(-Math.random()*20)+'s';p.style.transform='scale('+(.6+Math.random()*.8)+')';P.appendChild(p)}
}

// open
var obs;
function openInv(){
 var card=$('#card');card.hidden=false;
 requestAnimationFrame(function(){requestAnimationFrame(function(){card.classList.add('show')})});
 $('#intro').classList.add('out');
 document.body.classList.remove('locked');
 setTimeout(function(){$('#intro').style.display='none'},1300);
 if('IntersectionObserver' in window){
  obs=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');obs.unobserve(e.target)}})},{threshold:.12});
  all('.reveal').forEach(function(e,i){e.style.transitionDelay=(i?0:.5)+'s';obs.observe(e)});
 } else all('.reveal').forEach(function(e){e.classList.add('in')});
 window.scrollTo(0,0);
 setTimeout(function(){var c=$('.card');if(c)c.classList.add('in')},50);
}
$('#open').addEventListener('click',openInv);
if(location.hash==='#open'||location.hash==='#open-en'){document.body.classList.add('nofx');openInv();all('.reveal').forEach(function(e){e.classList.add('in')})}
if(location.hash==='#open-en'){setLang('en');openInv();document.body.classList.add('nofx');all('.reveal').forEach(function(e){e.classList.add('in')})}

// hall photos: add file names here (files go in ). Section stays hidden while empty.
var CONFIG={hallPhotos:['facade.jpg','hall-1.jpg','stage.jpg','hall-2.jpg'],
 // Google Form backend: filled in after the form is created.
 gform:{action:'https://docs.google.com/forms/d/e/1FAIpQLSe2nR0SuppRGZyM4gCVtT7XhFW-WtZkAcv2UD78hQvN_SiG7g/formResponse',name:'entry.1837862182',attending:'entry.1950865353',comment:'entry.1693842160'}};
if(CONFIG.hallPhotos.length){var gl=$('#gallery');CONFIG.hallPhotos.forEach(function(f){var im=new Image();im.src=''+f;im.loading='lazy';im.alt='Olivia Hall';gl.appendChild(im)});$('#gallery-sec').hidden=false}
// RSVP (posts to a Google Form; answers land in the couple's Google Sheet)
var form=$('#rsvp'),msg=$('#rsvp-msg');
var T={ok:{ar:'شكرًا لك! وصل ردّك.',en:'Thank you! Your reply was received.'},err:{ar:'تعذّر الإرسال. حاول مرة أخرى.',en:'Could not send. Please try again.'}};
var ATT={yes:'سيحضر',no:'يعتذر'};
form.addEventListener('submit',function(e){
 e.preventDefault();
 var btn=form.querySelector('button');btn.disabled=true;
 var fd=new FormData(form),body=new URLSearchParams();
 body.append(CONFIG.gform.name,fd.get('name')||'');
 body.append(CONFIG.gform.attending,ATT[fd.get('attending')]||fd.get('attending')||'');
 body.append(CONFIG.gform.comment,fd.get('comment')||'');
 fetch(CONFIG.gform.action,{method:'POST',mode:'no-cors',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body.toString()})
 .then(function(){msg.className='rsvp-msg';msg.textContent=T.ok[lang];msg.hidden=false;form.reset();})
 .catch(function(){msg.className='rsvp-msg err';msg.textContent=T.err[lang];msg.hidden=false;})
 .then(function(){btn.disabled=false});
});
// sparkles
var SP=$('.sparkles');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){for(var j=0;j<22;j++){var q=document.createElement('i');q.style.left=Math.random()*100+'%';q.style.top=Math.random()*100+'%';q.style.animationDelay=(Math.random()*3)+'s';q.style.animationDuration=(2.5+Math.random()*3)+'s';SP.appendChild(q)}}
// music: gapless loop via Web Audio, with a plain <audio loop> fallback and tap-to-resume for iOS
var bgm=$('#bgm'),mb=$('#music');
var ac=null,gainN=null,ready=false,playing=false,fb=false,wanted=false;
function markPlay(){playing=true;mb.classList.add('on');mb.hidden=false;document.body.setAttribute('data-music','on')}
function markPause(){playing=false;mb.classList.remove('on');document.body.setAttribute('data-music','off')}
function fallbackM(){
 if(fb)return;fb=true;
 try{if(ac&&ac.close)ac.close()}catch(e){}
 ac=null;
 try{
  bgm.loop=true;bgm.volume=.7;
  mb.hidden=false;
  if(wanted){
   var p=bgm.play();
   if(p&&p.then)p.then(markPlay).catch(function(){markPause()});else markPlay();
  }
 }catch(e){}
}
function startM(){
 if(ac||fb)return;
 wanted=true;
 try{
  var AC=window.AudioContext||window.webkitAudioContext;
  if(!AC){fallbackM();return}
  ac=new AC();
  try{var r0=ac.resume();if(r0&&r0.catch)r0.catch(function(){})}catch(e){}
  gainN=ac.createGain();gainN.gain.value=.7;gainN.connect(ac.destination);
  var settled=false;
  var fail=function(){if(!settled){settled=true;fallbackM()}};
  fetch('music.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()})
   .then(function(b){
    return new Promise(function(res,rej){
     try{
      var d=ac.decodeAudioData(b,res,rej); // callback form (works on older Safari)
      if(d&&d.then)d.then(res,rej);        // promise form (newer engines)
     }catch(e){rej(e)}
    });
   })
   .then(function(buf){
    if(settled)return;
    settled=true;
    var s=ac.createBufferSource();s.buffer=buf;s.loop=true;s.connect(gainN);s.start(0);
    ready=true;markPlay();
    if(ac.state!=='running'){var r1=ac.resume();if(r1&&r1.catch)r1.catch(function(){})}
    // iOS watchdog: if the context stays suspended/interrupted, switch to the plain element
    setTimeout(function(){
     if(fb||!ac)return;
     if(ac.state==='running')return;
     var r2=ac.resume();
     setTimeout(function(){if(!fb&&ac&&ac.state!=='running')fallbackM()},2500);
     if(r2&&r2.catch)r2.catch(function(){});
    },4000);
   }).catch(fail);
 }catch(e){fallbackM()}
}
function ensurePlaying(){
 if(!wanted)return;
 if(fb){
  if(playing&&bgm.paused){var q=bgm.play();if(q&&q.catch)q.catch(function(){})}
 }else if(ac&&ready&&playing&&ac.state!=='running'){
  var r=ac.resume();if(r&&r.catch)r.catch(function(){});
 }
}
['touchstart','click'].forEach(function(ev){document.addEventListener(ev,ensurePlaying,{passive:true,capture:true})});
mb.addEventListener('click',function(){
 if(fb){
  if(playing){wanted=false;bgm.pause();markPause()}
  else{wanted=true;var q=bgm.play();if(q&&q.catch)q.catch(function(){});markPlay()}
 }else if(ac&&ready){
  if(playing){wanted=false;ac.suspend();markPause()}
  else{wanted=true;var r=ac.resume();if(r&&r.catch)r.catch(function(){});markPlay()}
 }
});
document.addEventListener('visibilitychange',function(){
 if(document.hidden){
  if(fb&&playing)bgm.pause();
  else if(ac&&playing&&ac.state==='running')ac.suspend();
 }else{ensurePlaying()}
});
$('#open').addEventListener('click',function(){startM()});
// light parallax
var sat=$('.satin'),tk=false;
window.addEventListener('scroll',function(){if(tk)return;tk=true;requestAnimationFrame(function(){sat.style.transform='translateY('+(window.scrollY*-.08)+'px) scale(1.15)';tk=false})},{passive:true});
})();
