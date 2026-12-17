'use strict';
const $ = selector => document.querySelector(selector);
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const departure = Date.parse($('time').dateTime);
const counters = Array.from(document.querySelectorAll('.timer b'));
let tick;
function updateClock() {
  clearTimeout(tick);
  const remaining = departure - Date.now();
  const seconds = Math.max(0, Math.ceil(remaining / 1000));
  const values = [Math.floor(seconds/86400), Math.floor(seconds/3600)%24, Math.floor(seconds/60)%60, seconds%60];
  values.forEach((n, index) => {
    const box = counters[index];
    const value = String(n).padStart(2,'0');
    if (box.children.length !== value.length) {
      box.replaceChildren(...Array.from(value, c => {
        const span = document.createElement('span');
        span.textContent = c;
        return span;
      }));
    }
    Array.from(box.children).forEach((digit, j) => {
      if (digit.textContent === value[j]) return;
      digit.textContent = value[j];
      if (!reduced.matches) digit.animate([
        {transform:'translateY(-16%) rotateX(48deg)',opacity:.18},
        {transform:'translateY(4%) rotateX(-9deg)',opacity:1},
        {transform:'none'}
      ], {duration:350,easing:'ease-out'});
    });
  });
  const done = remaining <= 0;
  if (done && $('.ready').hidden) burst(document.body);
  $('.timer').hidden = done;
  $('.ready').hidden = !done;
  if (!done) tick = setTimeout(updateClock, (remaining % 1000 || 1000) + 4);
}
updateClock();
document.addEventListener('visibilitychange',updateClock);
window.addEventListener('pageshow', updateClock);

for (const [x,y,s] of [[19,27,19],[26,22,10],[13,15,12],[23,44,12],[79,28,23],[74,21,12],[85,20,8],[69,14,14],[79,51,15],[29,68,14],[74,64,22],[18,59,14],[53,8,8],[32,14,16],[65,73,9]]) {
  const glint = document.createElement('i');
  glint.style.cssText = 'left:'+x+'%;top:'+y+'%;width:'+s+'px;height:'+s*1.3+'px;animation-delay:-'+(x%9)*.42+'s';
  $('.stars').append(glint);
}

const paper = $('#paper');
function turnPass(back) {
  paper.classList.toggle('flipped',back);
  $('#turn-pass span').textContent = back ? 'Ver boleto' : 'Dar la vuelta';
  $('#front').inert = back;
  $('#back').inert = !back;
}
$('#turn-pass').onclick = () => turnPass(!paper.classList.contains('flipped'));
paper.onpointermove = e => {
  if (reduced.matches || e.pointerType !== 'mouse') return;
  const rect = paper.getBoundingClientRect();
  paper.style.setProperty('--y',(e.clientX-rect.left-rect.width/2)*.024+'deg');
  paper.style.setProperty('--x',(rect.top+rect.height/2-e.clientY)*.04+'deg');
};
paper.onpointerleave = () => paper.removeAttribute('style');

document.querySelectorAll('[data-open]').forEach(button => {
  button.onclick = () => {
    const dialog = document.getElementById(button.dataset.open);
    dialog.showModal();
    dialog.scrollTop = 0;
    if (dialog.id === 'ruta') window.flight.start();
    if (dialog.id === 'boleto') turnPass(false);
    if (dialog.id === 'album') window.memories.open();
  };
});
document.querySelectorAll('dialog').forEach(dialog => {
  function dismiss() {
    if (dialog.classList.contains('leaving')) return;
    dialog.classList.add('leaving');
    setTimeout(() => {
      if(dialog.id==='ruta') window.flight.stop();
      dialog.close();
      dialog.classList.remove('leaving');
      dialog.querySelectorAll('.particle').forEach(p=>p.remove());
    },reduced.matches ? 0 : 245);
  }
  dialog.querySelector('.close').onclick = dismiss;
  dialog.oncancel = event => {event.preventDefault();dismiss();};
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dismiss();
  };
});

function burst(parent) {
  if (reduced.matches) return;
  const palette = ['#ffbd36','#ff8d35','#ffe488','#5dd6ff','#fff'];
  for (let i=0; i<44; i++) {
    const particle = document.createElement('span');
    particle.className = 'particle';
    particle.setAttribute('aria-hidden','true');
    particle.innerHTML = '<svg viewBox="0 0 24 24"><use href="#star"/></svg>';
    const x = parent === document.body ? Math.random()*100 : (Math.random()>.5 ? 94 : -3) + Math.random()*5;
    const drift = Math.random()*36-18;
    particle.style.cssText = 'left:'+x+'vw;bottom:-50px;width:'+(10+Math.random()*20)+'px;color:'+palette[i%5];
    parent.append(particle);
    const a = particle.animate([
      {transform:'translate(0,0) rotate(-20deg)',opacity:1},
      {transform:'translate('+drift+'px,-65vh) rotate(20deg)',opacity:.95},
      {transform:'translate(0,-115vh) rotate(-20deg)',opacity:0}
    ],{duration:1800+Math.random()*1600,delay:Math.random()*600,easing:'ease-out'});
    a.onfinish = () => particle.remove();
  }
}


// Pequeña melodía original de caja de música, solo tras pulsar el altavoz.
const audioButton = $('#audio');
const notes = [72,76,79,83,81,79,76,0,69,72,76,79,77,76,72,0,65,69,72,76,74,72,69,0,67,71,74,79,76,74,72,0];
let context, loop, step = 0;
function chime() {
  const note = notes[step++ % notes.length];
  if (!note) return;
  const t = context.currentTime;
  const gain = context.createGain();
  gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(.055,t+.032);
  gain.gain.exponentialRampToValueAtTime(.0001,t+2);
  gain.connect(context.destination);
  const tone = context.createOscillator();
  tone.frequency.value = 440 * 2 ** ((note-69)/12);
  tone.connect(gain);
  tone.start(t);
  tone.stop(t+2);
}
audioButton.onclick = async () => {
  const playing = audioButton.getAttribute('aria-pressed') === 'true';
  if (playing) {
    clearInterval(loop);
    await context.suspend();
  } else {
    context ??= new (window.AudioContext || window.webkitAudioContext)();
    await context.resume();
    chime();
    loop = setInterval(chime,455);
  }
  audioButton.setAttribute('aria-pressed',String(!playing));
  audioButton.title = playing ? 'Activar música' : 'Silenciar música';
  $('#volume').setAttribute('href',playing ? '#off' : '#on');
};


