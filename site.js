'use strict';
const $ = s => document.querySelector(s);
const all = s => document.querySelectorAll(s);
let toastTimer;
function notice(text) {
  clearTimeout(toastTimer);
  $('.notice').textContent = text;
  toastTimer = setTimeout(() => { $('.notice').textContent = ''; }, 3000);
}

// Navigation also works when a visitor opens a link to a section directly.
function filter(tag, scroll) {
  all('[data-category]').forEach(entry => {
    entry.hidden = tag !== 'all' && entry.dataset.category !== tag;
  });
  all('[data-filter]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.filter === tag));
  });
  all('nav a').forEach(link => {
    if (link.hash === '#' + (tag === 'all' ? 'home' : tag)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (scroll) $(tag === 'all' ? '#home' : '#recent').scrollIntoView({block:'start'});
}
function route() {
  const tag = location.hash.slice(1);
  if (['works','notes'].includes(tag)) filter(tag, true);
  else filter('all', tag === 'home');
}
window.addEventListener('hashchange', route);
all('a[href^="#"]').forEach(a => a.addEventListener('click', () => {
  if (location.hash === a.hash) route();
}));
all('[data-filter]').forEach(button => button.addEventListener('click', () => {
  const tag = button.dataset.filter;
  history.replaceState(null, '', tag === 'all' ? '#recent' : '#' + tag);
  filter(tag, false);
}));
route();

all('[data-open]').forEach(button => button.addEventListener('click', () => {
  const previous = $('dialog[open]');
  if (previous) previous.close();
  const dialog = document.getElementById(button.dataset.open);
  dialog.showModal();
  dialog.scrollTop = 0;
  if (dialog.id === 'postcard') render();
}));
all('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
all('dialog').forEach(dialog => {
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
});

// Draw the preview and download from the same local canvas. No text is sent out.
const lines = [
  '把今天最蓝的那片海，装进信封寄给你。',
  '海风吹到这里的时候，我正好想起你。',
  '你看，那只猫替我们坐了一整个下午。',
  '这里的云走得很慢，够我把想念写完。',
  '等你有空，我们去看一次真的海吧。',
  '今天也给自己留一点发呆的时间。',
  '浪花来过又走了，贝壳留在这里等你。'
];
const message = $('#message');
const picture = $('#print');
const ctx = picture.getContext('2d');
const scene = $('#coast');
const save = $('#download');
const result = $('#result');
let generation = 0, lastURL = '';
const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('zh', {granularity:'grapheme'}) : null;
const chars = s => segmenter ? Array.from(segmenter.segment(s), x => x.segment) : Array.from(s);
let index = 0;
message.value = lines[index];
function render() {
  const current = ++generation;
  const letters = chars(message.value);
  const tooLong = letters.length > 40;
  $('#count').textContent = (tooLong ? '最多 40 字 · ' : '') + letters.length + ' / 40';
  save.setAttribute('aria-disabled','true');
  save.removeAttribute('href');
  result.hidden = true;
  picture.hidden = false;
  if (!scene.naturalWidth) {
    $('#privacy').textContent = scene.complete ? '插画没能加载，请刷新页面再试。' : '插画加载中，请稍候。';
    return;
  }
  $('#privacy').textContent = '文字只在当前页面处理，不会上传。';
  ctx.fillStyle = '#fffdf4';
  ctx.fillRect(0,0,1600,1040);
  ctx.drawImage(scene,34,34,1532,654);
  const copy = letters.slice(0,40).join('').trim().replace(/\s+/g,' ');
  ctx.fillStyle = '#193b58';
  ctx.font = '60px "KaiTi", "Kaiti SC", "STKaiti", "Noto Serif CJK SC", serif';
  const rows = [''];
  const lineWidth = ctx.measureText(copy).width;
  const goal = lineWidth <= 1340 ? 1340 : Math.min(1360, lineWidth/2+32);
  for (const ch of chars(copy)) {
    const n = rows.length - 1;
    if (ctx.measureText(rows[n]+ch).width > goal && !'，。！？、,.!?」”'.includes(ch)) rows.push(ch);
    else rows[n] += ch;
  }
  ctx.textAlign = 'center';
  rows.forEach((s,i) => ctx.fillText(s,800,836 + (i-(rows.length-1)/2)*73,1410));
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#c1d4dc';
  ctx.beginPath(); ctx.moveTo(77,935);ctx.lineTo(1523,935);ctx.stroke();
  ctx.textAlign = 'left';
  ctx.font = 'italic bold 44px Georgia,serif';
  ctx.fillText('FayD',80,1002);
  ctx.strokeStyle = '#45819e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (let y of [973,986,999]) {
    ctx.beginPath(); ctx.moveTo(1400,y);
    for (let x=1400;x<1510;x+=40) ctx.bezierCurveTo(x+14,y-15,x+26,y+15,x+40,y);
    ctx.stroke();
  }
  picture.setAttribute('aria-label','明信片预览，海边的白猫。'+copy);
  if (tooLong) return;
  try {
    picture.toBlob(blob => {
      if (current !== generation) return;
      if (!blob) { $('#privacy').textContent = '图片生成失败，请截屏保存。'; return; }
      if (lastURL) URL.revokeObjectURL(lastURL);
      lastURL = URL.createObjectURL(blob);
      result.src = lastURL;
      result.alt = '生成的海边明信片。'+copy;
      save.href = lastURL;
      save.setAttribute('aria-disabled', 'false');
    },'image/jpeg',.94);
  } catch {
    $('#privacy').textContent = '当前浏览器无法直接保存，可以截屏保存明信片。';
  }
}
scene.addEventListener('load', () => {if ($('#postcard').open) render();});
scene.addEventListener('error', () => {$('#privacy').textContent = '插画没能加载，请刷新页面再试。';});
message.addEventListener('input',render);
$('#next-line').addEventListener('click', () => {
  index = (index + 1) % lines.length;
  message.value = lines[index];
  render();
});
save.addEventListener('click', event => {
  if (!save.hasAttribute('href')) {event.preventDefault();return;}
  picture.hidden = true;
  result.hidden = false;
  $('#privacy').textContent = '如果没有自动下载，请长按上图或右键保存。';
});

// Two independently swelling bands of filtered noise, generated only after a click.
let audio, master, running = false, autoStop, tick, suspend;
let minutes = 0, end = 0;
const level = () => Number($('#volume').value) / 100;
function makeTide() {
  const context = new (window.AudioContext || window.webkitAudioContext)();
  master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);
  for (const [freq, rate, depth] of [[470,.086,.39],[1600,.115,.105]]) {
    const length = context.sampleRate * 6;
    const buffer = context.createBuffer(2,length,context.sampleRate);
    for (let c = 0; c < 2; c++) {
      const data = buffer.getChannelData(c);
      for (let n=0; n<length; n++) data[n] = Math.random()*2-1;
    }
    const source = context.createBufferSource();
    const low = context.createBiquadFilter();
    const swell = context.createGain();
    const slow = context.createOscillator();
    const amount = context.createGain();
    low.type = 'lowpass'; low.frequency.value = freq; low.Q.value = -.8;
    source.buffer = buffer; source.loop = true;
    swell.gain.value = depth;
    slow.frequency.value = rate; amount.gain.value = depth*.66;
    slow.connect(amount).connect(swell.gain);
    source.connect(low).connect(swell).connect(master);
    slow.start();source.start();
  }
  return context;
}
function describeTimer() {
  const line = $('#remaining');
  if (running && minutes) {
    const left = Math.max(0,Math.ceil((end-performance.now())/1000));
    line.textContent = Math.floor(left/60)+' 分 '+String(left%60).padStart(2,'0')+' 秒后暂停，关掉窗口仍会播放。';
  } else if (running) line.textContent = '关闭窗口后继续播放，点顶部的声波即可暂停。';
  else line.textContent = minutes ? '开始播放后，'+minutes+' 分钟自动暂停。' : '海浪声由浏览器实时合成。';
}
function resetTimer() {
  clearTimeout(autoStop); clearInterval(tick);
  if (running && minutes) {
    end = performance.now()+minutes*60000;
    tick = setInterval(describeTimer, 1000);
    autoStop = setTimeout(() => play(false), minutes*60000);
  }
  describeTimer();
}
async function play(enabled) {
  clearTimeout(suspend);
  try {
    if (!audio) audio = makeTide();
    if (enabled) await audio.resume();
    running = enabled;
    master.gain.setTargetAtTime(enabled ? level() : 0, audio.currentTime, enabled ? .25 : .08);
    if (!enabled) suspend = setTimeout(() => audio.suspend(), 520);
    all('[data-toggle-audio]').forEach(button => {
      const isTop = button.classList.contains('listen');
      button.setAttribute('aria-pressed',String(enabled));
      button.setAttribute('aria-label',enabled ? '暂停海浪声' : '播放海浪声');
      button.querySelector('[data-state]').textContent = enabled ? '暂停' : (isTop ? '听海' : '播放');
    });
    resetTimer();
  } catch {
    const error = '当前浏览器无法播放，请换用系统浏览器。';
    if ($('#tide').open) $('#remaining').textContent = error;
    else notice(error);
  }
}
all('[data-toggle-audio]').forEach(b => b.addEventListener('click', () => play(!running)));
$('#volume').addEventListener('input', () => {
  if (running) master.gain.setTargetAtTime(level(),audio.currentTime,.05);
});
all('[data-time]').forEach(b => b.addEventListener('click', () => {
  minutes = Number(b.dataset.time);
  all('[data-time]').forEach(other => other.setAttribute('aria-pressed',String(other === b)));
  resetTimer();
}));
