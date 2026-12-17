(() => {
  'use strict';
  const get = selector => document.querySelector(selector);
  const book = get('.book');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const template = get('#butterfly').content.firstElementChild;
  const clone = id => get('#' + id).content.firstElementChild.cloneNode(true);
  const pad = n => String(n).padStart(2, '0');
  const chapters = literaryIndex.length;
  const readings = literaryIndex.flatMap(({entries}, chapter) =>
    entries.map((entry, item) => ({chapter, item, entry})));
  const overview = {chapter: -1, item: -1};
  const indexOf = ({chapter, item}) => readings.findIndex(r => r.chapter === chapter && r.item === item);
  let current = overview;
  let stopTurn;

  function route() {
    const parts = /^#chapter-(\d+)(?:-(\d+))?$/.exec(location.hash);
    if (!parts) return overview;
    const chapter = Number(parts[1]) - 1, item = Number(parts[2] || 0) - 1;
    const entries = literaryIndex[chapter]?.entries;
    return entries && item >= -1 && item < entries.length ? {chapter, item} : overview;
  }

  function link(state) {
    if (state.chapter < 0) return '#contents';
    return '#chapter-' + (state.chapter + 1) + (state.item >= 0 ? '-' + (state.item + 1) : '');
  }

  function nav(index, count, chapterPicker = false) {
    const bar = clone('pagination');
    bar.querySelector('.previous').disabled = index === 0;
    bar.querySelector('.next').disabled = index === count - 1;
    const folio = bar.querySelector('.folio');
    if (chapterPicker) {
      const back = document.createElement('button');
      back.type = 'button';
      back.dataset.action = 'overview';
      back.textContent = '文学总览';
      folio.replaceWith(back);
      bar.querySelector('.previous').ariaLabel = '上一时期';
      bar.querySelector('.next').ariaLabel = '下一时期';
    } else {
      folio.textContent = pad(index + 1) + ' / ' + pad(count);
    }
    return bar;
  }

  function directory({chapter}) {
    const spread = clone('index-spread');
    const list = spread.querySelector('.directory');
    const isOverview = chapter < 0;
    const period = literaryIndex[chapter];
    if (!isOverview) {
      spread.classList.add('period');
      spread.querySelector('.script').textContent = 'Chapter ' + pad(chapter + 1);
      spread.querySelector('h2').textContent = period.title;
      const era = document.createElement('p');
      era.textContent = period.era;
      era.className = 'context';
      spread.querySelector('.chapter').append(era);
      list.classList.add('movements');
      list.style.setProperty('--rows', Math.ceil(period.entries.length / 2));
      spread.querySelector('.page').append(nav(chapter, chapters, true));
    }
    (isOverview ? literaryIndex : period.entries).forEach((row, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      if (isOverview) {
        button.dataset.chapter = i;
        for (const [name, value] of [['number', pad(i + 1)], ['title', row.title], ['years', row.era]]) {
          const span = document.createElement('span');
          span.className = name;
          span.textContent = value;
          button.append(span);
        }
      } else {
        button.dataset.item = i;
        button.textContent = row[0];
      }
      list.append(button);
    });
    return spread;
  }

  function detail(state) {
    const {chapter, item} = state;
    const [tag, context, work, guide, question] = literaryIndex[chapter].entries[item];
    const spread = clone('inner-spread');
    const text = (selector, value) => {spread.querySelector(selector).textContent = value};
    text('.script', 'Chapter ' + pad(chapter + 1));
    text('h2', tag);
    const [region, years] = context.split(' · ');
    text('.context', region);
    if (years) {
      const separator = document.createElement('span');
      separator.className = 'separator';
      separator.textContent = ' · ';
      const era = document.createElement('span');
      era.className = 'era';
      era.textContent = years;
      spread.querySelector('.context').append(separator, era);
    }
    text('.guide', guide);
    text('.to-chapter', '第 ' + pad(chapter + 1) + ' 章目录');
    const start = work.indexOf('《');
    text('.work', work.slice(start));
    text('.author', work.slice(0, start));
    text('.question', question);
    spread.querySelector('.vignette').style.backgroundPosition =
      (chapter % 2 ? '100%' : '0%') + ' ' + [6.4, 36.7, 67.2, 97.2][Math.floor(chapter / 2)] + '%';
    spread.querySelector('.reading').append(nav(indexOf(state), readings.length));
    return spread;
  }

  // A leaf has two printed faces. The outgoing recto covers the incoming
  // verso until the leaf crosses the spine. Reverse the same turn to go back.
  function turn(oldSpread, nextSpread, backwards) {
    const left = backwards ? nextSpread : oldSpread;
    const right = backwards ? oldSpread : nextSpread;
    const stage = document.createElement('div');
    stage.className = 'turn-stage' + (backwards ? ' reverse' : '');
    if (left.classList.contains('index')) stage.classList.add('turn-index');
    stage.inert = true;
    stage.setAttribute('aria-hidden', 'true');
    const still = left.cloneNode(true);
    still.classList.add('still');
    const sheet = document.createElement('div');
    sheet.className = 'turn-sheet';
    for (const [side, source] of [['front', left], ['back', right]]) {
      const face = document.createElement('div');
      face.className = 'turn-face ' + side;
      face.append(source.cloneNode(true));
      sheet.append(face);
    }
    const bed = right.cloneNode(true);
    bed.classList.add('bed');
    stage.append(bed, still, sheet);
    book.append(stage);
    const finish = () => {
      clearTimeout(safety);
      stage.remove();
      if (stopTurn === finish) stopTurn = null;
    };
    const safety = setTimeout(finish, 1100);
    stopTurn = finish;
    sheet.addEventListener('animationend', event => {
      if (event.target === sheet) finish();
    });
  }

  function display(state, initial = false) {
    stopTurn?.();
    const previous = current;
    const old = book.querySelector('.spread');
    const reading = state.item >= 0;
    const next = reading ? detail(state) : directory(state);
    current = state;
    book.replaceChildren(next);
    if (initial) return;
    if (!motion.matches) {
      // The overview precedes all chapters and each directory precedes its entries.
      const backwards = state.chapter === previous.chapter
        ? state.item < previous.item
        : state.chapter < previous.chapter;
      turn(old, next, backwards);
    }
    const title = next.querySelector('h2');
    get('#announcement').textContent = title.textContent;
    let focus;
    if (!reading && state.chapter === previous.chapter && previous.item >= 0) {
      focus = next.querySelector('[data-item="' + previous.item + '"]');
    } else if (state.chapter < 0) {
      focus = next.querySelector('[data-chapter="' + previous.chapter + '"]');
    }
    (focus || title).focus({preventScroll: true});
    if (scrollY > 0) window.scrollTo(0, 0);
  }

  function navigate(state) {
    if (link(state) === link(current)) return;
    history.pushState(null, '', link(state));
    display(state);
  }

  function step(by) {
    if (current.item >= 0) {
      const entry = readings[indexOf(current) + by];
      if (entry) navigate({chapter: entry.chapter, item: entry.item});
    } else {
      const chapter = current.chapter + by;
      if (chapter >= -1 && chapter < chapters) navigate({chapter, item: -1});
    }
  }

  book.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const {action, chapter, item} = button.dataset;
    if (chapter !== undefined) navigate({chapter: Number(chapter), item: -1});
    else if (item !== undefined) navigate({chapter: current.chapter, item: Number(item)});
    else if (action === 'overview') navigate(overview);
    else if (action === 'chapter') navigate({chapter: current.chapter, item: -1});
    else if (action === 'previous') step(-1);
    else if (action === 'next') step(1);
  });
  window.addEventListener('hashchange', () => {
    const state = route();
    if (link(current) !== link(state)) display(state);
  });
  window.addEventListener('resize', () => stopTurn?.());
  motion.addEventListener('change', () => stopTurn?.());

  // A single click event covers mouse, touch and keyboard activation without
  // emitting an extra butterfly for touchend or during a swipe.
  const flights = get('#flights');
  function glimmer(event) {
    let x = event.clientX, y = event.clientY;
    if (!event.detail && !x && !y && event.target instanceof Element) {
      const r = event.target.getBoundingClientRect();
      x = r.left + r.width / 2;
      y = r.top + r.height / 2;
    }
    const flight = document.createElement('span');
    flight.className = 'flight';
    const butterfly = template.cloneNode(true);
    flight.append(butterfly);
    flight.style.left = x + 'px';
    flight.style.top = y + 'px';
    // A second tap starts afresh instead of building up a swarm.
    flights.replaceChildren(flight);
    if (motion.matches) {
      butterfly.animate([{opacity: 0}, {opacity: .58}, {opacity: 0}], 340)
        .onfinish = () => flight.remove();
      return;
    }

    const duration = 1150;
    const distance = Math.min(innerWidth * .34, 176);
    const sign = x + distance + 24 < innerWidth ? 1 : -1;
    const lift = y < 100 ? 1 : -1;
    // The wing tips and the motes follow the same gently undulating glide.
    function point(t) {
      const u = t * (.81 + .19 * t);
      return {
        dx: sign * distance * u,
        dy: lift * distance * (.42 * u + .085 * Math.sin(u * Math.PI * 3))
      };
    }
    const path = Array.from({length: 41}, (_, i) => {
      const t = i / 40;
      const {dx, dy} = point(t);
      const tilt = sign * (90 + lift * (30 + 16 * Math.cos(3 * Math.PI * t)));
      const fade = Math.min(1, t / .15, (1 - t) / .34);
      return {
        transform: `translate(${dx}px,${dy}px) translate(-50%,-50%) rotate(${tilt}deg) scale(${.72 + .28 * fade})`,
        opacity: .82 * fade
      };
    });
    butterfly.animate(path, {duration, fill: 'forwards'});

    // Release tiny white points along the path after the wings have passed.
    const count = 54;
    for (let i = 0; i < count; i++) {
      const t = .045 + .82 * i / count;
      const {dx, dy} = point(t);
      const mote = document.createElement('i');
      const size = i % 7 === 0 ? 3 : 1.1 + Math.random() ** 2 * 1.4;
      mote.style.width = size + 'px';
      mote.style.left = dx + (Math.random() - .5) * 9 + 'px';
      mote.style.top = dy + (Math.random() - .5) * 15 + 'px';
      flight.append(mote);
      mote.animate([
        {opacity: 0, transform: 'translate(0,0) scale(.55)'},
        {opacity: .72 + Math.random() * .28, transform: 'translate(1px,0) scale(1)', offset: .18},
        {opacity: 0, transform: `translate(${sign * 7}px,${Math.random() * 16 - 5}px) scale(.25)`}
      ], {delay: duration * t + 24, duration: 280 + Math.random() * 285, fill: 'both'});
    }
    setTimeout(() => flight.remove(), 1610);
  }

  document.addEventListener('click', glimmer, {capture: true, passive: true});
  document.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === 'Escape') {
      if (current.item >= 0) navigate({chapter: current.chapter, item: -1});
      else navigate(overview);
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  display(route(), true);
})();
