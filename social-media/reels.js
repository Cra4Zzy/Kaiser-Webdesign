const videos = [...document.querySelectorAll('.reel video')];
const autoplayReels = new Set(videos.slice(0, 2));
const visible = new Set();
const stopped = new Set();

function sync(video) {
  if (document.hidden || !visible.has(video)) {
    video.muted = true;
    video.pause();
  } else if (autoplayReels.has(video) && !stopped.has(video)) {
    video.play().catch(() => { video.muted = true; });
  }
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    const v = entry.target;
    const minHeight = Math.min(entry.boundingClientRect.height, innerHeight) * .25;
    if (entry.intersectionRect.height >= minHeight && entry.isIntersecting) visible.add(v);
    else visible.delete(v);
    sync(v);
  }
}, {threshold: Array.from({length: 21}, (_,i) => i/20)});

for (const v of videos) {
  const name = v.getAttribute('aria-label');
  function button(cls) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    b.append(document.createElement('span'));
    v.parentElement.append(b);
    return b;
  }
  const sound = v.hasAttribute('data-silent') ? null : button('sound');
  const play = button('play');
  function render() {
    if (sound) {
      sound.firstChild.textContent = v.muted ? 'Ton an' : 'Ton aus';
      sound.setAttribute('aria-label', 'Ton für ' + name);
      sound.setAttribute('aria-pressed', String(!v.muted));
    }
    play.firstChild.textContent = v.paused ? 'Start' : 'Pause';
    play.setAttribute('aria-label', play.textContent + ' – ' + name);
  }
  v.controls = false;
  v.muted = true;
  if (!sound) {
    v.style.cursor = 'pointer';
    v.addEventListener('click', () => play.click());
  } else sound.onclick = () => {
    const enable = v.muted;
    videos.forEach(other => { if (other !== v) other.muted = true; });
    v.muted = !enable;
    if (enable) {
      stopped.delete(v);
      v.play().catch(() => { v.muted = true; render(); });
    }
    render();
  };
  play.onclick = () => {
    if (v.paused) {
      stopped.delete(v);
      v.play().catch(render);
    } else {
      stopped.add(v);
      v.pause();
    }
  };
  for (const event of ['play','pause','volumechange']) v.addEventListener(event,render);
  render();
  observer.observe(v);
}
document.addEventListener('visibilitychange', () => videos.forEach(sync));
window.addEventListener('pagehide', () => videos.forEach(v => { v.muted = true; v.pause(); }));
window.addEventListener('pageshow', () => videos.forEach(sync));
