(() => {
  const $ = s => document.querySelector(s);
  const all = s => Array.from(document.querySelectorAll(s));
  const root = document.documentElement;
  const theme = $('#theme');
  const updateTheme = () => theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  updateTheme();
  requestAnimationFrame(() => document.body.classList.add('ready'));
  theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('jp-theme', root.dataset.theme); } catch {}
    updateTheme();
  };
  const menu = $('#menu');
  const nav = $('#mainnav');
  function expand(open) {
    menu.setAttribute('aria-expanded', open);
    nav.classList.toggle('open', open);
  }
  menu.onclick = () => {
    expand(!nav.classList.contains('open'));
    if (nav.classList.contains('open')) nav.querySelector('a').focus();
  };
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) expand(false);
  });
  document.addEventListener('focusin', e => {
    if (!e.target.closest('.mast')) expand(false);
  });
  const search = $('#search');
  const input = $('#search input');
  const hits = $('#hits');
  const status = $('#count');
  let index, selected = -1, pending = [];
  const normalize = text => text.normalize('NFC').toLowerCase();
  function render() {
    if (!index) return;
    selected = -1;
    const terms = normalize(input.value).trim().split(/\s+/);
    const matches = index.filter(p => terms.every(term => p.key.includes(term)))
      .sort((a,b) => Number(terms.every(t=>normalize(b.title).includes(t))) - Number(terms.every(t=>normalize(a.title).includes(t))));
    hits.replaceChildren();
    status.textContent = matches.length ? matches.length + ' posts · ↑ ↓ to select · Enter to open' : 'No matches. Try another title or topic.';
    for (const p of matches) {
      const link = document.createElement('a');
      link.href = p.url;
      link.textContent = p.title;
      const info = document.createElement('small');
      info.textContent = p.info;
      link.append(info);
      hits.append(link);
    }
    hits.scrollTop = 0;
  }
  async function openSearch() {
    if (search.open || $('#zoom').open) return;
    expand(false);
    pending = [];
    search.showModal();
    input.value = '';
    input.focus();
    status.textContent = 'Loading posts…';
    try {
      if (!index) {
        const data = await (await fetch('/search.json')).json();
        index = data.map(p=>({...p,key:normalize([p.title,p.info,p.text,p.url].join(' '))}));
      }
      if (search.open) {
        render();
        for (const key of pending) choose(key);
        pending = [];
      }
    } catch { status.textContent = 'Search unavailable. Close and retry.'; }
  }
  $('#find').onclick = openSearch;
  input.oninput = render;
  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      expand(false); menu.focus();
    }
    if (!search.open || !['Enter','ArrowDown','ArrowUp'].includes(e.key)) return;
    if (e.key === 'Enter' && e.target !== input) return;
    e.preventDefault();
    if (!index) pending.push(e.key);
    else choose(e.key);
  });
  function choose(key) {
    if (!hits.children.length) return;
    if (['ArrowDown','ArrowUp'].includes(key)) {
      const n = hits.children.length;
      const delta = key === 'ArrowDown' ? 1 : -1;
      selected = selected < 0 ? (delta > 0 ? 0 : n-1) : (selected+delta+n)%n;
      hits.children[selected].focus();
    }
    if (key === 'Enter') hits.children[Math.max(0,selected)].click();
  }
  hits.onfocusin = e => {
    selected = [...hits.children].indexOf(e.target);
    for (const a of hits.children) a.removeAttribute('aria-current');
    e.target.setAttribute('aria-current','true');
  };
  for (const d of all('dialog')) {
    d.querySelector('[data-close]').onclick = () => d.close();
    d.addEventListener('click',e=>{ if (e.target === d) d.close(); });
  }
  if ($('#reading')) {
    const rows = all('#reading .row');
    const topics = all('#reading .filters:not(#years) button');
    const years = all('#years button');
    const has = (a,t) => a.dataset.topics.split(' ').includes(t);
    function filter() {
      const url = new URL(location.href);
      let year = url.searchParams.get('year') || '';
      let topic = url.searchParams.get('topic') || 'notes';
      if (!topics.some(b=>b.dataset.filter===topic)) topic = 'notes';
      const candidates = rows.filter(a=>has(a,topic));
      const available = candidates.map(a=>a.dataset.year).filter(Boolean);
      if (!available.includes(year)) year = '';
      $('#years').hidden = !available.length;
      for (const b of years) {
        b.hidden = !!b.dataset.filter && !available.includes(b.dataset.filter);
        b.setAttribute('aria-pressed',b.dataset.filter===year);
      }
      for (const b of topics) b.setAttribute('aria-pressed',b.dataset.filter===topic);
      for (const a of rows) a.hidden = !has(a,topic) || (!!year && a.dataset.year!==year);
      const size = rows.filter(a=>!a.hidden).length;
      $('#reading [role=status]').textContent = size + (size===1?' note':' notes');
    }
    for (const b of [...topics,...years]) b.onclick=()=>{
      const url = new URL(location.href);
      if (topics.includes(b)) {
        url.searchParams.delete('year');
        url.searchParams.set('topic',b.dataset.filter);
      } else if (b.dataset.filter) url.searchParams.set('year',b.dataset.filter);
      else url.searchParams.delete('year');
      history.pushState({},'',url);
      filter();
    };
    addEventListener('popstate',filter);
    filter();
  }
  const article = $('article');
  const headings = all('.prose :is(h1,h2)');
  if (!headings.length) headings.push(...all('.prose h3'));
  const links = headings.map((heading,i)=>{
    heading.id ||= 'part-'+i;
    const link=document.createElement('a');
    link.href='#'+encodeURIComponent(heading.id);
    link.textContent=heading.textContent;
    $('#outline nav').append(link);
    return link;
  });
  if (headings.length) $('#outline').hidden=false;
  const note = $('.paper-note');
  if (note && links.length) {
    const outline = $('#outline');
    const label = outline.querySelector('strong');
    const button = document.createElement('button');
    button.textContent = label.textContent;
    button.setAttribute('aria-controls','section-links');
    const list = document.createElement('div');
    list.id = 'section-links';
    list.append(...links);
    label.after(button,list);
    const compact = matchMedia('(max-width: 980px)');
    function showSections(open) {
      button.setAttribute('aria-expanded',String(open));
      list.hidden = !open;
    }
    function positionSections() {
      if (compact.matches) note.querySelector('.takeaway').after(outline);
      else note.querySelector('.prose').before(outline);
      label.hidden=compact.matches;
      button.hidden=!compact.matches;
      showSections(!compact.matches);
    }
    positionSections();
    compact.addEventListener('change',positionSections);
    button.onclick = () => showSections(list.hidden);
    outline.addEventListener('click',e=>{
      if (compact.matches && e.target.closest('a')) showSections(false);
    });
    outline.addEventListener('keydown',e=>{
      if (compact.matches && e.key==='Escape') { showSections(false);button.focus(); }
    });
  }
  const zoom=$('#zoom');
  for (const img of all('.prose img')) {
    if (img.closest('a')) continue;
    img.setAttribute('role','button');
    img.setAttribute('aria-label','Enlarge '+(img.alt || 'image'));
    img.tabIndex=0;
    img.onclick=()=>{
      const large=zoom.querySelector('img');
      large.src=img.currentSrc || img.src;
      large.alt=img.alt;
      zoom.showModal();
    };
    img.onkeydown=e=>{ if (['Enter',' '].includes(e.key)) {e.preventDefault();img.click();} };
  }
  for (const table of all('.prose table')) table.tabIndex=0;
  const mast=$('.mast');
  let active=-1;
  function scrollState(){
    mast.classList.toggle('scrolled',scrollY>3);
    if (!article) return;
    const progress = Math.min(1,scrollY / Math.max(1, article.offsetTop+article.offsetHeight-innerHeight));
    $('#progress').style.transform='scaleX('+progress+')';
    const current = Math.max(0,headings.findLastIndex(h=>h.getBoundingClientRect().top<=155));
    if (links.length && current!==active) {
      links[active]?.removeAttribute('aria-current');
      links[current].setAttribute('aria-current','location');
      active=current;
    }
  }
  addEventListener('scroll',scrollState,{passive:true});
  addEventListener('resize',scrollState);
  addEventListener('load',scrollState);
  scrollState();
})();
