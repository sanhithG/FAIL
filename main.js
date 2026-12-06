(function () {
  'use strict';
  document.documentElement.classList.remove('no-js');

  var DATA = JSON.parse(document.getElementById('data').textContent);
  var ACCOUNTS = DATA.accounts;
  var BY_ID = {};
  ACCOUNTS.forEach(function (a) { BY_ID[a.id] = a; });

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (hasGSAP) { gsap.registerPlugin(ScrollTrigger); }
  function isDesktopPin() { return window.matchMedia('(min-width:700px)').matches; }

  /* ===================== helpers ===================== */
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function fmt(n) { return n.toLocaleString('en-US'); }
  function acc(id) { return BY_ID[id]; }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  function imgTag(key, altText, fit, extraAttrs) {
    fit = fit || 'cover';
    return '<img src="assets/' + key + '.jpg" onerror="this.onerror=null;this.src=\'assets/' + key + '.png\'" ' +
      'alt="' + esc(altText || '') + '" loading="lazy" ' + (extraAttrs || '') + '>';
  }
  function avatarImg(id) {
    var a = acc(id);
    return '<img src="assets/' + a.avatar + '" alt="" loading="lazy" width="40" height="40">';
  }
  var CHECK_SVG = '<svg class="badge-check" viewBox="0 0 24 24" aria-hidden="true"><path fill="#0095F6" d="M12 2 14.6 4 18 3.3 19 6.6 22 8.3 20.8 11.6 22 15l-3 1.7-1 3.3-3.4-.7L12 22l-2.6-2-3.4.7-1-3.3-3-1.7L3.2 11.6 2 8.3l3-1.7L6 3.3 9.4 4z"/><path fill="#fff" d="m9.2 12.4 2 2 3.8-4.6" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var DOTS_SVG = '&#8226;&#8226;&#8226;';
  function heartSvg(filled) {
    return '<svg viewBox="0 0 24 24" ' + (filled ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8"') + '><path d="M12 20.3S3 14.9 3 8.9C3 5.9 5.3 3.8 8 3.8c1.7 0 3.2.9 4 2.3.8-1.4 2.3-2.3 4-2.3 2.7 0 5 2.1 5 4.9 0 6-9 11.4-9 11.4z"/></svg>';
  }
  // Smooth, dependency-free count-up/down used for the click-to-like interaction
  // (works whether or not the GSAP CDN loaded) — gradually animates a number's text content.
  function animateCount(target, from, to, duration) {
    duration = reduceMotion ? 1 : (duration || 500);
    var startTime = null;
    function easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); }
    function step(ts) {
      if (startTime === null) startTime = ts;
      var p = Math.min(1, (ts - startTime) / duration);
      var val = Math.round(from + (to - from) * easeOutCubic(p));
      target.textContent = fmt(val);
      if (p < 1) target.__countRaf = requestAnimationFrame(step);
    }
    if (target.__countRaf) cancelAnimationFrame(target.__countRaf);
    target.__countRaf = requestAnimationFrame(step);
  }
  var COMMENT_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.5 8.5 0 0 1-12.9 7.3L3 20l1.3-4.8A8.5 8.5 0 1 1 21 11.5z"/></svg>';
  var SEND_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="m3 11 18-8-8 18-2.5-7.5L3 11z"/></svg>';
  function bookmarkSvg(filled) {
    return '<svg viewBox="0 0 24 24" ' + (filled ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="1.8"') + '><path d="M6 3h12v18l-6-4-6 4z"/></svg>';
  }
  var BOOKMARK_SVG = bookmarkSvg(false);
  var REPOST_SVG = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M7 7h10l-3-3M17 17H7l3 3"/></svg>';
  function repostBannerHtml(accountId) {
    var rb = acc(accountId);
    return '<div class="repost-banner">' + REPOST_SVG +
      '<img class="repost-avatar" src="assets/' + rb.avatar + '" alt="" width="16" height="16" loading="lazy">' +
      '<span>Reposted by <b>' + esc(rb.handle) + '</b></span></div>';
  }

  /* ===================== PRELOADER ===================== */
  var preloader = document.getElementById('preloader');
  var preloadYearEl = document.getElementById('preload-year');

  function removePreloaderInstant() {
    if (preloader && preloader.parentNode) preloader.parentNode.removeChild(preloader);
    document.body.style.overflow = '';
  }

  /* ===================== HERO ===================== */
  function renderHero() {
    var sec = el('section', 'hero', '');
    sec.id = 'hero';
    var stories = el('div', 'hero-stories');
    ACCOUNTS.forEach(function (a) {
      var btn = el('button', 'story-circle');
      btn.type = 'button';
      btn.dataset.gotoAccount = a.id;
      btn.setAttribute('aria-label', a.name + ', ' + a.category);
      btn.innerHTML =
        '<div class="story-ring"><div class="story-ring-inner"><img src="assets/' + a.avatar + '" alt="" width="96" height="96" loading="lazy"></div></div>' +
        '<span class="handle-label">' + esc(a.handle) + '</span>';
      stories.appendChild(btn);
    });
    sec.appendChild(stories);

    var titleWrap = el('h1', 'hero-title');
    titleWrap.innerHTML =
      '<span class="line" id="hero-line1">' + splitChars(DATA.meta.titleLine1) + '</span>' +
      '<span class="line gradient-text" id="hero-line2">' + splitChars(DATA.meta.titleLine2) + '</span>';
    sec.appendChild(titleWrap);

    var byline = el('p', 'hero-byline', 'by ' + esc(DATA.meta.author) + ' ' + CHECK_SVG);
    sec.appendChild(byline);

    var marqueeWrap = el('div', 'hero-marquee-wrap');
    var marquee = el('div', 'hero-marquee');
    marquee.id = 'hero-marquee';
    var frag = '';
    DATA.meta.heroMarquee.concat(DATA.meta.heroMarquee).forEach(function (m) {
      frag += '<figure>' + imgTag(m.image, m.alt, 'cover', 'width="220" height="230"') + '</figure>';
    });
    marquee.innerHTML = frag;
    marqueeWrap.appendChild(marquee);
    sec.appendChild(marqueeWrap);

    var cue = el('div', 'scroll-cue', 'Scroll<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v14M6 12l6 6 6-6"/></svg>');
    cue.id = 'scroll-cue';
    sec.appendChild(cue);
    return sec;
  }
  function splitChars(str) {
    // Group each word's letters in its own inline-block wrapper so the line can
    // only wrap BETWEEN words, never mid-word, while each letter stays its own
    // span for the per-letter stagger reveal.
    return str.split(' ').map(function (word) {
      var letters = word.split('').map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('');
      return '<span class="word-group">' + letters + '</span>';
    }).join(' ');
  }

  /* ===================== ACCOUNT SECTION ===================== */
  function buildPostCard(a, post, idx) {
    var card = el('article', 'post-card');
    card.dataset.account = a.id;
    card.dataset.postIndex = idx;
    card.style.setProperty('--acc', a.accent);

    var repostBanner = post.repost ? repostBannerHtml(post.repost.by) : '';

    var ps = '';
    if (post.primarySource) {
      ps = '<div class="primary-source" style="--acc:' + a.accent + '"><div class="ps-label">PRIMARY SOURCE</div>' +
        '<div class="ps-quote">&ldquo;' + esc(post.primarySource.quote) + '&rdquo;</div>' +
        '<div class="ps-source">' + esc(post.primarySource.source) + '</div></div>';
    }

    var cAcc = acc(post.comment.handle);
    card.innerHTML =
      '<div class="post-head">' +
        '<div class="mini-avatar"><img src="assets/' + a.avatar + '" alt="" width="28" height="28" loading="lazy"></div>' +
        '<div class="who"><span class="handle"><span class="htext">' + esc(a.handle) + '</span>' + CHECK_SVG + '</span><span class="loc">' + esc(post.location) + '</span></div>' +
        '<span class="dots">' + DOTS_SVG + '</span>' +
      '</div>' +
      '<div class="post-media fit-' + post.fit + '" tabindex="0" role="button" aria-label="Open photo: ' + esc(post.alt) + '">' +
        imgTag(post.image, post.alt, post.fit, 'width="600" height="600"') +
        '<span class="pill">1/3</span>' +
        '<div class="big-heart-burst">' + heartSvg(true).replace('<svg ', '<svg fill="#fff" ') + '</div>' +
      '</div>' +
      repostBanner +
      '<div class="post-actions">' +
        '<button type="button" class="icon-heart" aria-label="Like" aria-pressed="false">' + heartSvg(false) + '</button>' +
        '<button type="button" class="icon-comment" aria-label="View comments" aria-pressed="false">' + COMMENT_SVG + '</button>' +
        '<button type="button" class="icon-send" aria-label="Share">' + SEND_SVG + '</button>' +
        '<button type="button" class="bookmark" aria-label="Save">' + BOOKMARK_SVG + '</button>' +
      '</div>' +
      '<div class="post-likes"><span class="likes-num">' + fmt(post.likes) + '</span> likes</div>' +
      '<div class="post-caption"><span class="handle">' + esc(a.handle) + '</span><span class="caption-words" data-full="' + esc(post.caption) + '">' + wordSpans(post.caption) + '</span></div>' +
      ps +
      '<div class="post-comment"><img class="c-avatar" src="assets/' + cAcc.avatar + '" alt="" width="20" height="20" loading="lazy">' +
        '<span class="c-text"><span class="handle" data-handle="' + cAcc.handle + '">' + esc(cAcc.handle) + '</span>' + esc(post.comment.text) + '</span>' +
        '<svg class="c-heart" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20.3S3 14.9 3 8.9C3 5.9 5.3 3.8 8 3.8c1.7 0 3.2.9 4 2.3.8-1.4 2.3-2.3 4-2.3 2.7 0 5 2.1 5 4.9 0 6-9 11.4-9 11.4z"/></svg>' +
      '</div>' +
      '<div class="post-date">' + esc(post.date) + '</div>';
    return card;
  }
  function wordSpans(text) {
    return text.split(' ').map(function (w) { return '<span class="word">' + esc(w) + '</span>'; }).join(' ');
  }

  function renderAccount(a, idx) {
    var sec = el('section', 'account-section');
    sec.id = 'account-' + a.id;
    sec.dataset.accountId = a.id;
    sec.style.setProperty('--acc', a.accent);
    sec.setAttribute('aria-label', a.name + ' account');

    var bgWipe = el('div', 'section-bg-wipe');
    bgWipe.style.background = a.accent;
    sec.appendChild(bgWipe);

    var introOverlay = el('div', 'profile-intro-overlay');
    introOverlay.innerHTML =
      '<div class="intro-avatar-wrap"><img src="assets/' + a.avatar + '" alt="" width="190" height="190" loading="lazy"></div>' +
      '<div class="intro-name">' + esc(a.name) + '</div>';
    sec.appendChild(introOverlay);

    var profile = el('div', 'profile-col');
    var followedByHtml = a.followedBy.map(function (id) { return '<img src="assets/' + acc(id).avatar + '" alt="" width="24" height="24" loading="lazy">'; }).join('');
    var highlightIcons = { 'Fort Mess': '🪵', 'The War': '⚔️', 'Prez Era': '🇺🇸', 'Mount V.': '🏡', 'July 4': '📜', 'Paris': '🇫🇷', 'Gazette': '📰', 'Strict Era': '📚', 'Yorktown': '⚔️', 'Publius': '🪶', 'The Bank': '🏦', 'Receipts': '🧾', 'London': '🇬🇧', 'Signing': '✍️', 'Homelands': '🪶', 'Crowds': '⚓', 'Ladies': '💌', 'Freedom': '⛓️' };

    profile.innerHTML =
      '<div class="profile-top"><span class="profile-handle">' + esc(a.handle) + ' ' + CHECK_SVG + '</span></div>' +
      '<div class="profile-avatar-wrap">' +
        '<svg class="profile-avatar-ring-svg" viewBox="0 0 150 150"><circle cx="75" cy="75" r="70" stroke="url(#ring-grad)" stroke-dasharray="439.8" stroke-dashoffset="0"></circle></svg>' +
        '<div class="profile-avatar-img"><img src="assets/' + a.avatar + '" alt="Portrait of ' + esc(a.name) + '" width="132" height="132" loading="lazy"></div>' +
      '</div>' +
      '<div class="profile-stats">' +
        '<div><span class="stat-num stat-posts" data-count="' + a.stats.posts + '">0</span><span class="stat-label"> posts</span></div>' +
        '<div><span class="stat-num stat-followers" data-count="' + a.stats.followers + '">0</span><span class="stat-label"> followers</span></div>' +
        '<div><span class="stat-num stat-following" data-count="' + a.stats.following + '">0</span><span class="stat-label"> following</span></div>' +
      '</div>' +
      '<div class="profile-name">' + esc(a.name) + '</div>' +
      '<div class="profile-category">' + esc(a.category) + '</div>' +
      '<div class="profile-bio">' + a.bio.map(function (b) { return '<div>' + esc(b) + '</div>'; }).join('') + '</div>' +
      '<div class="profile-followedby"><span class="face-stack">' + followedByHtml + '</span>Followed by <b>' + esc(acc(a.followedBy[0]).handle) + '</b>&nbsp;and <b>others</b></div>' +
      '<div class="profile-buttons">' +
        '<button type="button" class="btn btn-follow">Follow</button>' +
        '<button type="button" class="btn">Message</button>' +
        '<button type="button" class="btn btn-icon" aria-label="Add person">+</button>' +
      '</div>' +
      '<div class="highlights-row">' + a.highlights.map(function (h) {
        return '<div class="highlight"><div class="highlight-ring"><div class="highlight-circle">' + (highlightIcons[h] || '⭐') + '</div></div><div class="highlight-label">' + esc(h) + '</div></div>';
      }).join('') + '</div>';
    sec.appendChild(profile);

    var postsCol = el('div', 'posts-col');
    var grid = el('div', 'posts-grid');
    a.posts.forEach(function (p, i) { grid.appendChild(buildPostCard(a, p, i)); });
    postsCol.appendChild(grid);
    sec.appendChild(postsCol);

    return sec;
  }

  /* ===================== DEBATE SECTION ===================== */
  function buildDebateCard(card) {
    var a = acc(card.account);
    var wrap = el('article', 'debate-card');
    wrap.style.setProperty('--acc', a.accent);
    var repostBanner = card.repostedBy ? repostBannerHtml(card.repostedBy) : '';
    var ps = card.primarySource ? (
      '<div class="primary-source" style="--acc:' + a.accent + '"><div class="ps-label">PRIMARY SOURCE</div>' +
      '<div class="ps-quote">&ldquo;' + esc(card.primarySource.quote) + '&rdquo;</div>' +
      '<div class="ps-source">' + esc(card.primarySource.source) + '</div></div>'
    ) : '';
    var commentsHtml = card.comments.map(function (c) {
      var ca = acc(c.handle);
      return '<div class="debate-comment-row' + (c.reply ? ' is-reply' : '') + '" data-handle="' + ca.handle + '">' +
        (c.reply ? '<svg class="reply-connector" viewBox="0 0 16 22"><path d="M2 0 V10 Q2 16 10 16" fill="none" stroke="#DBDBDB" stroke-width="2"/></svg>' : '') +
        '<img class="c-avatar" src="assets/' + ca.avatar + '" alt="" width="22" height="22" loading="lazy">' +
        '<span class="c-body"><span class="handle" data-handle="' + ca.handle + '">' + esc(ca.handle) + '</span>' + esc(c.text) + '</span>' +
        '</div>';
    }).join('');
    wrap.innerHTML =
      '<div class="post-head">' +
        '<div class="mini-avatar"><img src="assets/' + a.avatar + '" alt="" width="28" height="28" loading="lazy"></div>' +
        '<div class="who"><span class="handle"><span class="htext">' + esc(a.handle) + '</span>' + CHECK_SVG + '</span><span class="loc">' + esc(card.location) + '</span></div>' +
      '</div>' +
      '<div class="post-media fit-' + card.fit + '">' + imgTag(card.image, card.alt, card.fit, 'width="700" height="525"') + '</div>' +
      repostBanner +
      '<div class="post-likes"><span class="likes-num">' + fmt(card.likes) + '</span> likes</div>' +
      '<div class="post-caption"><span class="handle">' + esc(a.handle) + '</span><span class="caption-words">' + wordSpans(card.caption) + '</span></div>' +
      '<div class="context-box"><b>CONTEXT</b>' + esc(card.context) + '</div>' +
      ps +
      '<div class="debate-comments">' + commentsHtml + '</div>' +
      '<div class="post-date">' + esc(card.date) + '</div>';
    return wrap;
  }

  function renderDebate(debate, idx) {
    var sec = el('section', 'debate-section');
    sec.id = 'debate-' + idx;
    sec.dataset.debateIndex = idx;

    var speaking = {};
    debate.cards.forEach(function (c) {
      speaking[c.account] = true;
      if (c.repostedBy) speaking[c.repostedBy] = true;
      c.comments.forEach(function (cm) { speaking[cm.handle] = true; });
    });

    var bar = el('div', 'debate-storybar');
    var accountsHtml = ACCOUNTS.map(function (a) {
      return '<div class="debate-account-item"><div class="mini-ring' + (speaking[a.id] ? ' speaking' : '') + '" data-id="' + a.id + '"><div class="mini-ring-inner"><img src="assets/' + a.avatar + '" alt="" width="54" height="54" loading="lazy"></div></div><div class="mini-label">' + esc(a.handle) + '</div></div>';
    }).join('');
    bar.innerHTML = '<div class="debate-accounts">' + accountsHtml + '</div>';
    sec.appendChild(bar);

    var title = el('h2', 'debate-title', '<span>' + esc(debate.title) + '</span>');
    sec.appendChild(title);

    var cardsWrap = el('div', 'debate-cards');
    debate.cards.forEach(function (c) { cardsWrap.appendChild(buildDebateCard(c)); });
    sec.appendChild(cardsWrap);

    return sec;
  }

  /* ===================== REFERENCES ===================== */
  function renderReferences() {
    var sec = el('section', 'refs-section');
    sec.id = 'references';
    var avatarsHtml = ACCOUNTS.map(function (a) { return '<div class="mini-ring"><img src="assets/' + a.avatar + '" alt="" width="40" height="40" loading="lazy"></div>'; }).join('');
    var head = el('div', 'refs-head',
      '<div><div class="profile-handle">apush.sources ' + CHECK_SVG + '</div><div class="profile-category">Primary and secondary sources</div></div>' +
      '<div class="refs-avatars">' + avatarsHtml + '</div>');
    sec.appendChild(head);

    var card = el('div', 'refs-card');
    var h2 = el('h2', null, 'References');
    card.appendChild(h2);
    DATA.references.forEach(function (r) {
      var p = el('p', 'ref-entry');
      var inner = esc(r.before) + '<i>' + esc(r.italic) + '</i>' + esc(r.after);
      if (r.url) inner += ' <a href="' + r.url + '" target="_blank" rel="noopener noreferrer">' + r.url + '</a>';
      p.innerHTML = inner;
      card.appendChild(p);
    });
    sec.appendChild(card);
    return sec;
  }

  /* ===================== FOOTER ===================== */
  function renderFooter() {
    var f = el('footer', 'site-footer');
    f.innerHTML = '<div>' + esc(DATA.meta.footer) + '</div>' +
      '<button type="button" class="back-to-top" id="back-to-top">&#8593; Back to top</button>';
    return f;
  }

  /* ===================== ASSEMBLE ===================== */
  var app = document.getElementById('app');
  app.insertAdjacentHTML('beforebegin',
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<linearGradient id="ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">' +
    '<stop offset="0%" stop-color="#feda75"/><stop offset="35%" stop-color="#fa7e1e"/>' +
    '<stop offset="65%" stop-color="#d62976"/><stop offset="100%" stop-color="#962fbf"/>' +
    '</linearGradient></defs></svg>');
  app.appendChild(renderHero());
  fixGradientText();
  function fixGradientText() {
    // background-clip:text on a parent does not reliably clip to glyphs that live
    // inside per-letter child <span>s across engines, so paint the gradient on each
    // letter span directly, offset so the whole line reads as one continuous gradient.
    var line2 = document.getElementById('hero-line2');
    if (!line2) return;
    var ringCSS = 'linear-gradient(45deg,#feda75,#fa7e1e,#d62976,#962fbf)';
    var lineBox = line2.getBoundingClientRect();
    var totalWidth = lineBox.width || 400;
    line2.querySelectorAll('.word-group > span').forEach(function (span) {
      var r = span.getBoundingClientRect();
      span.style.backgroundImage = ringCSS;
      span.style.webkitBackgroundClip = 'text';
      span.style.backgroundClip = 'text';
      span.style.color = 'transparent';
      span.style.backgroundSize = totalWidth + 'px ' + lineBox.height + 'px';
      span.style.backgroundPosition = (-(r.left - lineBox.left)) + 'px ' + (-(r.top - lineBox.top)) + 'px';
    });
  }
  ACCOUNTS.forEach(function (a, i) { app.appendChild(renderAccount(a, i)); });
  DATA.debates.forEach(function (d, i) { app.appendChild(renderDebate(d, i)); });
  app.appendChild(renderReferences());
  app.appendChild(renderFooter());

  /* ===================== PROGRESS BAR / DOTS / YEAR TICKER ===================== */
  var sectionEls = Array.prototype.slice.call(document.querySelectorAll('#hero, .account-section, .debate-section, #references'));
  var dotsWrap = document.getElementById('progress-dots');
  var jumpTargets = [];
  ACCOUNTS.forEach(function (a) { jumpTargets.push({ id: 'account-' + a.id, label: a.handle }); });
  DATA.debates.forEach(function (d, i) { jumpTargets.push({ id: 'debate-' + i, label: d.title }); });
  jumpTargets.forEach(function (t) {
    var b = el('button', null, '');
    b.type = 'button';
    b.setAttribute('aria-label', 'Jump to ' + t.label);
    b.addEventListener('click', function () { scrollToId(t.id); });
    b.dataset.target = t.id;
    dotsWrap.appendChild(b);
  });

  function scrollToId(id) {
    var node = document.getElementById(id);
    if (!node) return;
    if (window.__lenis) { window.__lenis.scrollTo(node, { offset: 0 }); }
    else node.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  document.getElementById('year-ticker').addEventListener('click', function () { scrollToId('account-gw'); });

  var yearNumEl = document.getElementById('year-num');
  var progressFill = document.getElementById('progress-fill');
  var currentYearShown = DATA.meta.yearStart;

  // Build a flat list of {el, year} for all post cards + debate footer years, in document order.
  var yearMarkers = [];
  document.querySelectorAll('.post-card').forEach(function (card) {
    var dateText = card.querySelector('.post-date').textContent;
    var m = dateText.match(/\d{4}/);
    if (m) yearMarkers.push({ el: card, year: parseInt(m[0], 10) });
  });
  document.querySelectorAll('.debate-card').forEach(function (card) {
    var dateText = card.querySelector('.post-date').textContent;
    var m = dateText.match(/\d{4}/);
    if (m) yearMarkers.push({ el: card, year: parseInt(m[0], 10) });
  });

  function updateYearAndProgress() {
    var scrollY = window.scrollY || window.pageYOffset;
    var docH = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docH > 0 ? Math.min(1, Math.max(0, scrollY / docH)) : 0;
    progressFill.style.width = (pct * 100) + '%';

    var viewportCenter = scrollY + window.innerHeight * 0.45;
    var best = null, bestDist = Infinity;
    yearMarkers.forEach(function (m) {
      var rect = m.el.getBoundingClientRect();
      var top = rect.top + scrollY;
      var dist = Math.abs(top - viewportCenter);
      if (dist < bestDist) { bestDist = dist; best = m; }
    });
    if (best && best.year !== currentYearShown) {
      currentYearShown = best.year;
      yearNumEl.textContent = currentYearShown;
    }

    var activeSec = null;
    sectionEls.forEach(function (s) {
      var rect = s.getBoundingClientRect();
      if (rect.top <= window.innerHeight * 0.5 && rect.bottom >= window.innerHeight * 0.5) activeSec = s;
    });
    var activeId = activeSec ? activeSec.id : '';
    dotsWrap.querySelectorAll('button').forEach(function (b) {
      b.classList.toggle('active', b.dataset.target === activeId);
    });
  }
  window.addEventListener('scroll', updateYearAndProgress, { passive: true });
  updateYearAndProgress();

  /* ===================== INTERACTIONS (work regardless of GSAP) ===================== */

  // Likes
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.icon-heart');
    if (!btn) return;
    toggleLike(btn);
  });
  function toggleLike(btn) {
    var card = btn.closest('.post-card, .debate-card');
    var likesEl = card.querySelector('.likes-num');
    var liked = btn.classList.toggle('liked');
    btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    btn.innerHTML = heartSvg(liked);
    var n = parseInt(likesEl.textContent.replace(/,/g, ''), 10);
    var next = liked ? n + 1 : n - 1;
    animateCount(likesEl, n, next, 420);
    if (liked) {
      btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
      burstHearts(btn);
    }
  }
  // Six tiny hearts float up and fade — pure CSS keyframe animation, no library needed.
  function burstHearts(fromEl) {
    if (reduceMotion) return;
    var rect = fromEl.getBoundingClientRect();
    var cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
    for (var i = 0; i < 6; i++) {
      var h = document.createElement('div');
      h.className = 'mini-heart-float';
      h.innerHTML = heartSvg(true);
      var dx = (Math.random() - 0.5) * 70;
      var rot = (Math.random() - 0.5) * 50;
      h.style.left = cx + 'px';
      h.style.top = cy + 'px';
      h.style.setProperty('--dx', dx.toFixed(0) + 'px');
      h.style.setProperty('--rot', rot.toFixed(0) + 'deg');
      h.style.animationDelay = (i * 0.05) + 's';
      document.body.appendChild(h);
      (function (node) { node.addEventListener('animationend', function () { node.remove(); }); })(h);
    }
  }
  // Double-click artwork to like + show the big white heart, exactly like Instagram.
  document.addEventListener('dblclick', function (e) {
    var media = e.target.closest('.post-media');
    if (!media) return;
    var card = media.closest('.post-card');
    if (!card) return;
    var likeBtn = card.querySelector('.icon-heart');
    if (!likeBtn.classList.contains('liked')) toggleLike(likeBtn);
    var burstWrap = media.querySelector('.big-heart-burst');
    if (burstWrap) {
      burstWrap.classList.remove('pop'); void burstWrap.offsetWidth; burstWrap.classList.add('pop');
    }
  });

  // Save / bookmark toggle
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.bookmark');
    if (!btn) return;
    var saved = btn.classList.toggle('saved');
    btn.innerHTML = bookmarkSvg(saved);
    btn.setAttribute('aria-pressed', saved ? 'true' : 'false');
    if (saved) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
  });

  // Follow toggle
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.btn-follow');
    if (!btn) return;
    var sec = btn.closest('.account-section');
    var statEl = sec.querySelector('.stat-followers');
    var following = btn.classList.toggle('following');
    btn.textContent = following ? 'Following' : 'Follow';
    var current = parseInt(statEl.textContent.replace(/,/g, ''), 10);
    var next = following ? current + 1 : current - 1;
    animateCount(statEl, current, next, 400);
  });

  // Handle highlight on hover (comments)
  document.addEventListener('mouseover', function (e) {
    var h = e.target.closest('.handle[data-handle]');
    if (!h) return;
    var handle = h.dataset.handle;
    document.querySelectorAll('.handle[data-handle="' + handle + '"]').forEach(function (x) {
      x.closest('.post-comment, .debate-comment-row')?.classList.add('handle-highlight');
    });
  });
  document.addEventListener('mouseout', function (e) {
    var h = e.target.closest('.handle[data-handle]');
    if (!h) return;
    var handle = h.dataset.handle;
    setTimeout(function () {
      document.querySelectorAll('.handle[data-handle="' + handle + '"]').forEach(function (x) {
        x.closest('.post-comment, .debate-comment-row')?.classList.remove('handle-highlight');
      });
    }, 1500);
  });

  // Tooltip on story circles
  var tooltip = el('div', 'tooltip');
  document.body.appendChild(tooltip);
  document.addEventListener('mouseover', function (e) {
    var sc = e.target.closest('.story-circle, .mini-ring[data-id]');
    if (!sc) return;
    var id = sc.dataset.gotoAccount || sc.dataset.id;
    if (!id) return;
    var a = acc(id);
    var rect = sc.getBoundingClientRect();
    tooltip.textContent = a.name + ' — ' + a.category;
    tooltip.style.left = (rect.left + rect.width / 2) + 'px';
    tooltip.style.top = (rect.top - 8) + 'px';
    tooltip.classList.add('show');
  });
  document.addEventListener('mouseout', function (e) {
    var sc = e.target.closest('.story-circle, .mini-ring[data-id]');
    if (!sc) return;
    tooltip.classList.remove('show');
  });

  // Click story circle -> scroll to account
  document.addEventListener('click', function (e) {
    var sc = e.target.closest('.story-circle[data-goto-account]');
    if (!sc) return;
    scrollToId('account-' + sc.dataset.gotoAccount);
  });

  // Back to top
  document.addEventListener('click', function (e) {
    if (e.target.closest('#back-to-top')) {
      if (window.__lenis) window.__lenis.scrollTo(0);
      else window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  });

  // Share / copy link
  var toastEl = document.getElementById('toast');
  var toastTimer;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2200);
  }
  document.getElementById('share-btn').addEventListener('click', function () {
    var url = window.location.href;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(function () { showToast('Link copied'); }).catch(function () { showToast('Link copied'); });
    } else {
      showToast('Link copied');
    }
  });

  // Keyboard shortcuts: j/k section nav, ? help
  var helpCard = document.getElementById('help-card');
  document.addEventListener('keydown', function (e) {
    if (e.target.matches('input,textarea')) return;
    if (lightboxOpen) return;
    if (e.key === 'j' || e.key === 'k') {
      var idx = sectionEls.findIndex(function (s) {
        var r = s.getBoundingClientRect();
        return r.top > 10;
      });
      if (idx === -1) idx = sectionEls.length;
      var targetIdx = e.key === 'j' ? idx : idx - 2;
      targetIdx = Math.max(0, Math.min(sectionEls.length - 1, targetIdx));
      scrollToId(sectionEls[targetIdx].id);
    } else if (e.key === '?') {
      helpCard.classList.toggle('show');
    }
  });

  /* ===================== LIGHTBOX ===================== */
  var lightbox = document.getElementById('lightbox');
  var lbMedia = document.getElementById('lb-media');
  var lbBody = document.getElementById('lb-body');
  var lightboxOpen = false;
  var lbAccountId = null, lbIndex = 0;
  var lastFocused = null;

  function openLightbox(accountId, index) {
    lbAccountId = accountId; lbIndex = index;
    var a = acc(accountId);
    var p = a.posts[index];
    lbMedia.innerHTML = imgTag(p.image, p.alt, 'contain');
    var ps = p.primarySource ? (
      '<div class="primary-source" style="--acc:' + a.accent + '"><div class="ps-label">PRIMARY SOURCE</div><div class="ps-quote">&ldquo;' + esc(p.primarySource.quote) + '&rdquo;</div><div class="ps-source">' + esc(p.primarySource.source) + '</div></div>'
    ) : '';
    lbBody.innerHTML =
      '<div class="post-head"><div class="mini-avatar"><img src="assets/' + a.avatar + '" alt="" width="28" height="28"></div>' +
      '<div class="who"><span class="handle"><span class="htext">' + esc(a.handle) + '</span>' + CHECK_SVG + '</span><span class="loc">' + esc(p.location) + '</span></div></div>' +
      '<div class="post-likes">' + fmt(p.likes) + ' likes</div>' +
      '<div class="post-caption"><span class="handle">' + esc(a.handle) + '</span>' + esc(p.caption) + '</div>' + ps +
      '<div class="post-comment"><img class="c-avatar" src="assets/' + acc(p.comment.handle).avatar + '" alt="" width="20" height="20"><span class="c-text"><span class="handle">' + esc(acc(p.comment.handle).handle) + '</span>' + esc(p.comment.text) + '</span></div>' +
      '<div class="post-date">' + esc(p.date) + '</div>';
    lastFocused = document.activeElement;
    lightbox.classList.add('open');
    lightboxOpen = true;
    document.body.style.overflow = 'hidden';
    if (hasGSAP) {
      gsap.fromTo('#lb-inner', { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'power2.out' });
    } else {
      document.getElementById('lb-inner').style.opacity = 1;
      document.getElementById('lb-inner').style.transform = 'scale(1)';
    }
    document.getElementById('lb-close').focus();
  }
  function closeLightbox() {
    lightbox.classList.remove('open');
    lightboxOpen = false;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }
  document.addEventListener('click', function (e) {
    var media = e.target.closest('.post-media');
    if (media) {
      var card = media.closest('.post-card');
      if (card) { openLightbox(card.dataset.account, parseInt(card.dataset.postIndex, 10)); }
    }
    if (e.target.closest('#lb-close')) closeLightbox();
    if (e.target === lightbox) closeLightbox();
    if (e.target.closest('#lb-prev')) navLightbox(-1);
    if (e.target.closest('#lb-next')) navLightbox(1);
  });
  function navLightbox(dir) {
    var a = acc(lbAccountId);
    var n = a.posts.length;
    lbIndex = (lbIndex + dir + n) % n;
    openLightbox(lbAccountId, lbIndex);
  }
  document.addEventListener('keydown', function (e) {
    if (!lightboxOpen) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') navLightbox(-1);
    if (e.key === 'ArrowRight') navLightbox(1);
    if (e.key === 'Tab') {
      var focusables = lightbox.querySelectorAll('button');
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ===================== COMMENTS PANEL ===================== */
  var commentsPanel = document.getElementById('comments-panel');
  var commentsPanelBody = document.getElementById('comments-panel-body');
  var commentsOpen = false;
  var activeCommentBtn = null;
  var commentsLastFocused = null;

  function openComments(accountId, index, triggerBtn) {
    var a = acc(accountId);
    var p = a.posts[index];
    var c = acc(p.comment.handle);
    var ps = p.primarySource ? (
      '<div class="primary-source" style="--acc:' + a.accent + '"><div class="ps-label">PRIMARY SOURCE</div><div class="ps-quote">&ldquo;' + esc(p.primarySource.quote) + '&rdquo;</div><div class="ps-source">' + esc(p.primarySource.source) + '</div></div>'
    ) : '';
    commentsPanelBody.innerHTML =
      '<div class="cp-caption"><img src="assets/' + a.avatar + '" alt=""><div class="cp-text"><span class="handle">' + esc(a.handle) + '</span>' + esc(p.caption) + '</div></div>' +
      ps +
      '<div class="cp-comment"><img src="assets/' + c.avatar + '" alt=""><div class="cp-text"><span class="handle" data-handle="' + c.handle + '">' + esc(c.handle) + '</span>' + esc(p.comment.text) + '</div></div>';
    if (activeCommentBtn) { activeCommentBtn.classList.remove('active'); activeCommentBtn.setAttribute('aria-pressed', 'false'); }
    activeCommentBtn = triggerBtn || null;
    if (activeCommentBtn) { activeCommentBtn.classList.add('active'); activeCommentBtn.setAttribute('aria-pressed', 'true'); }
    commentsLastFocused = document.activeElement;
    commentsPanel.classList.add('open');
    commentsOpen = true;
    document.getElementById('comments-close').focus();
  }
  function closeComments() {
    commentsPanel.classList.remove('open');
    commentsOpen = false;
    if (activeCommentBtn) { activeCommentBtn.classList.remove('active'); activeCommentBtn.setAttribute('aria-pressed', 'false'); activeCommentBtn = null; }
    if (commentsLastFocused) commentsLastFocused.focus();
  }
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.icon-comment');
    if (btn) {
      var card = btn.closest('.post-card');
      if (card) {
        if (commentsOpen && activeCommentBtn === btn) { closeComments(); }
        else { openComments(card.dataset.account, parseInt(card.dataset.postIndex, 10), btn); }
      }
      return;
    }
    if (e.target.closest('#comments-close')) { closeComments(); return; }
    if (e.target === commentsPanel) { closeComments(); }
  });
  document.addEventListener('keydown', function (e) {
    if (commentsOpen && e.key === 'Escape') closeComments();
  });

  /* ===================== COUNT-UP (stat numbers), always runs so content is correct w/o GSAP ===================== */
  function setFinalStats() {
    document.querySelectorAll('.stat-num').forEach(function (s) {
      s.textContent = fmt(parseInt(s.getAttribute('data-count'), 10));
    });
  }

  /* ===================== CUSTOM CURSOR (desktop, fine-pointer, motion-ok only) ===================== */
  var wantsCustomCursor = window.matchMedia('(hover:hover) and (pointer:fine)').matches && !reduceMotion;
  if (wantsCustomCursor) {
    document.body.classList.add('has-custom-cursor');
    var cursorDot = el('div', 'cursor-dot');
    var cursorRing = el('div', 'cursor-ring');
    document.body.appendChild(cursorDot);
    document.body.appendChild(cursorRing);
    var cx = -100, cy = -100, rx = -100, ry = -100;
    window.addEventListener('mousemove', function (e) {
      cx = e.clientX; cy = e.clientY;
      cursorDot.style.left = cx + 'px'; cursorDot.style.top = cy + 'px';
    });
    (function cursorLoop() {
      rx += (cx - rx) * 0.18; ry += (cy - ry) * 0.18;
      cursorRing.style.left = rx + 'px'; cursorRing.style.top = ry + 'px';
      requestAnimationFrame(cursorLoop);
    })();
    document.addEventListener('mouseover', function (e) {
      var media = e.target.closest('.post-media');
      var clickable = e.target.closest('button, a, .story-circle, .highlight');
      cursorRing.classList.toggle('hover-image', !!media);
      cursorRing.classList.toggle('hover', !!clickable && !media);
    });
    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget || !(e.relatedTarget instanceof Element)) {
        cursorRing.classList.remove('hover', 'hover-image');
      }
    });
    document.addEventListener('mousedown', function () { cursorDot.style.transform = 'translate(-50%,-50%) scale(.6)'; });
    document.addEventListener('mouseup', function () { cursorDot.style.transform = 'translate(-50%,-50%) scale(1)'; });
  }

  /* ===================== TILT-ON-HOVER for post/debate cards ===================== */
  var wantsTilt = window.matchMedia('(hover:hover) and (pointer:fine)').matches && !reduceMotion;
  if (wantsTilt) {
    var tiltMax = 7;
    document.addEventListener('mousemove', function (e) {
      var card = e.target.closest('.post-card, .debate-card');
      if (!card) return;
      var r = card.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'translateY(-6px) rotateX(' + (-py * tiltMax).toFixed(2) + 'deg) rotateY(' + (px * tiltMax).toFixed(2) + 'deg) scale(1.015)';
    });
    document.addEventListener('mouseout', function (e) {
      var card = e.target.closest('.post-card, .debate-card');
      if (!card) return;
      if (card.contains(e.relatedTarget)) return;
      card.style.transform = '';
    });
  }

  /* ===================== IF NO GSAP: show everything, skip animation ===================== */
  if (!hasGSAP) {
    removePreloaderInstant();
    setFinalStats();
    return;
  }

  /* ===================================================================
     EVERYTHING BELOW ONLY RUNS WHEN GSAP + ScrollTrigger ARE AVAILABLE
     =================================================================== */

  // GSAP/ScrollTrigger occasionally throws from deep inside its own minified internals
  // when many triggers are created in quick succession (an internal refresh-cascade
  // edge case, not something our own code controls). Left uncaught, that exception
  // aborts whatever synchronous setup was still left to run — which is exactly how an
  // entire account or every debate section could end up never getting its reveal
  // animations wired up. Every individual animation is set up through this wrapper so
  // one bad trigger can never take anything else down with it.
  function safely(fn, fallback) {
    try { fn(); } catch (e) {
      // non-fatal: skip this one animation, keep going — and if a fallback was given,
      // use it to force the content into its correct final state so nothing is ever
      // left permanently invisible just because its reveal animation failed to set up.
      if (fallback) { try { fallback(); } catch (e2) { /* ignore */ } }
    }
  }

  // "Reveal once when scrolled into view" is driven by native IntersectionObserver
  // rather than a ScrollTrigger instance per element. ScrollTrigger's own internal
  // refresh cascade turned out to throw unpredictably once dozens of once:true
  // triggers were created in a tight loop (see `safely` above) — IntersectionObserver
  // has no such fragility and is the right native tool for a plain "arrived, play once."
  function onScrollReveal(target, callback) {
    if (!target) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { io.unobserve(target); callback(); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
    io.observe(target);
  }

  // Lenis smooth scroll (optional - guarded, and self-healing).
  // Lenis intercepts wheel/touch input and replays it as an animated scroll driven by
  // rAF. If that rAF loop ever stalls for any reason (a throttled/backgrounded tab,
  // a slow device, a tab-switch mid-interaction), the browser is left with scroll
  // input "swallowed" and nothing moving — the page would feel completely stuck.
  // A watchdog below detects exactly that condition and tears Lenis down instantly,
  // handing control straight back to native scrolling so the page is never unusable.
  if (window.Lenis && !reduceMotion && isDesktopPin()) {
    try {
      var lenis = new Lenis({ smoothWheel: true, duration: 1.1 });
      window.__lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      function lenisTick(time) { lenis.raf(time * 1000); }
      gsap.ticker.add(lenisTick);
      gsap.ticker.lagSmoothing(0);

      var wd_lastY = window.scrollY, wd_stuckSince = null, wd_inputDir = 0;
      function wd_onWheel(e) { wd_inputDir = e.deltaY > 0 ? 1 : (e.deltaY < 0 ? -1 : wd_inputDir); }
      function wd_onTouch() { wd_inputDir = 2; } // touch can scroll either way; treat as "some direction"
      window.addEventListener('wheel', wd_onWheel, { passive: true });
      window.addEventListener('touchmove', wd_onTouch, { passive: true });
      var wd_timer = setInterval(function () {
        var y = window.scrollY;
        var maxY = document.documentElement.scrollHeight - window.innerHeight - 1;
        // Only a genuine bound in the direction actually being pushed against —
        // y===0 while trying to scroll DOWN is not "at the top", it's stuck.
        var atBoundForDir = (wd_inputDir === -1 && y <= 0) || (wd_inputDir === 1 && y >= maxY);
        if (wd_inputDir !== 0 && y === wd_lastY && !atBoundForDir) {
          if (wd_stuckSince === null) wd_stuckSince = Date.now();
          else if (Date.now() - wd_stuckSince > 450) {
            clearInterval(wd_timer);
            window.removeEventListener('wheel', wd_onWheel);
            window.removeEventListener('touchmove', wd_onTouch);
            gsap.ticker.remove(lenisTick);
            try { lenis.destroy(); } catch (e) { /* ignore */ }
            window.__lenis = null;
          }
        } else {
          wd_stuckSince = null;
        }
        wd_lastY = y;
        wd_inputDir = 0;
      }, 250);
    } catch (err) { /* ignore */ }
  }

  /* ---------- Preloader animation ---------- */
  (function preloaderAnim() {
    document.body.style.overflow = 'hidden';
    if (reduceMotion) { removePreloaderInstant(); return; }
    var removed = false;
    var safeRemove = function () { if (removed) return; removed = true; removePreloaderInstant(); };
    // Hard safety net: a backgrounded/throttled tab must never leave the page stuck behind the preloader.
    setTimeout(safeRemove, 3200);
    var ringWrap = preloader.querySelector('.ring-wrap');
    var tl = gsap.timeline({ onComplete: function () {
      gsap.to(preloader, { opacity: 0, duration: 0.3, onComplete: safeRemove });
    } });
    tl.to(ringWrap, { rotate: 360, duration: 1.2, ease: 'power2.inOut' }, 0);
    tl.to({ v: DATA.meta.yearStart }, {
      v: DATA.meta.yearEnd, duration: 1.3, ease: 'power1.out',
      onUpdate: function () { preloadYearEl.textContent = Math.round(this.targets()[0].v); }
    }, 0);
    tl.to(ringWrap, { scale: 40, duration: 0.5, ease: 'power2.in' }, 1.1);
  })();

  /* ---------- Hero animation ---------- */
  (function heroAnim() {
    var tl = gsap.timeline({ delay: reduceMotion ? 0 : 1.5 });
    tl.from('.story-circle', { y: -60, opacity: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(1.7)' }, 0);
    tl.from('#hero-line1 span', { yPercent: 110, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power3.out' }, 0.2);
    tl.from('#hero-line2 span', { yPercent: 110, opacity: 0, duration: 0.5, stagger: 0.04, ease: 'power3.out' }, 0.45);
    tl.from('.hero-byline', { opacity: 0, y: 10, duration: 0.4 }, 0.8);
    tl.from('.hero-byline .badge-check', { scale: 0, duration: 0.5, ease: 'back.out(3)' }, 1.0);
    tl.from('#hero-marquee figure', { x: 80, opacity: 0, stagger: 0.06, duration: 0.5 }, 0.7);
    tl.from('#scroll-cue', { opacity: 0, duration: 0.4 }, 1.1);

    if (!reduceMotion) {
      gsap.to('#hero-marquee', { xPercent: -50, duration: 40, ease: 'linear', repeat: -1 });
      gsap.to('#scroll-cue', {
        opacity: 0, scrollTrigger: { trigger: '#hero', start: 'top top', end: '+=100', scrub: true }
      });
      gsap.to('.hero-stories', {
        y: -40, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
      });
      gsap.to('.hero-title', {
        y: -90, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }
  })();

  /* ---------- Count-up helper ---------- */
  function countUp(target, toValue, opts) {
    var obj = { v: 0 };
    return gsap.to(obj, Object.assign({
      v: toValue, onUpdate: function () { target.textContent = fmt(Math.round(obj.v)); }
    }, opts));
  }

  /* ---------- Account section scroll animation ---------- */
  function runAccountAnimation(a) {
    var sec = document.getElementById('account-' + a.id);
    var posts = Array.prototype.slice.call(sec.querySelectorAll('.post-card'));
    var profileBio = sec.querySelectorAll('.profile-bio div');
    var statNums = sec.querySelectorAll('.stat-num');
    var avatarWrap = sec.querySelector('.profile-avatar-wrap');
    var ringCircle = sec.querySelector('.profile-avatar-ring-svg circle');
    var handleEl = sec.querySelector('.profile-handle');
    var badge = sec.querySelector('.profile-top .badge-check');
    var faces = sec.querySelectorAll('.face-stack img');
    var highlightEls = sec.querySelectorAll('.highlight');
    var introOverlay = sec.querySelector('.profile-intro-overlay');
    var introAvatarWrap = sec.querySelector('.intro-avatar-wrap');
    var introName = sec.querySelector('.intro-name');

    var circumference = 439.8;
    gsap.set(ringCircle, { strokeDasharray: circumference, strokeDashoffset: circumference });

    var fullHandle = a.handle;
    handleEl.innerHTML = '<span aria-hidden="true" class="typed-handle"></span><span class="visually-hidden">' + esc(fullHandle) + ' verified</span>';
    var typedSpan = handleEl.querySelector('.typed-handle');

    if (reduceMotion) {
      typedSpan.textContent = fullHandle;
      gsap.set(ringCircle, { strokeDashoffset: 0 });
      statNums.forEach(function (s) { s.textContent = fmt(parseInt(s.getAttribute('data-count'), 10)); });
      posts.forEach(function (card, i) {
        card.querySelector('.likes-num').textContent = fmt(a.posts[i].likes);
        var heartBtn = card.querySelector('.icon-heart');
        heartBtn.classList.add('liked'); heartBtn.innerHTML = heartSvg(true);
      });
      return;
    }

    // Profile intro: plays once, quickly, the moment the section scrolls into view.
    // Nothing locks or pins scrolling — a cutscene that can get stuck is worse than
    // one that's simply fast, so this just rides the natural scroll like everything else.
    // Wrapped with a fallback: if anything in setup throws, the profile must still end
    // up fully visible and correct rather than stuck hidden behind a failed animation.
    function revealProfileInstantly() {
      gsap.set([avatarWrap, introAvatarWrap, introName, introOverlay], { clearProps: 'all' });
      gsap.set(introOverlay, { opacity: 0, pointerEvents: 'none' });
      gsap.set(ringCircle, { strokeDashoffset: 0 });
      typedSpan.textContent = fullHandle;
      statNums.forEach(function (s) { s.textContent = fmt(parseInt(s.getAttribute('data-count'), 10)); });
    }
    gsap.set(avatarWrap, { scale: 0.6, opacity: 0 });
    gsap.set(introAvatarWrap, { scale: 1.7, opacity: 0 });
    gsap.set(introName, { opacity: 0, y: 18 });
    onScrollReveal(sec, function () { safely(function () {
      var introTl = gsap.timeline();
      introTl.to(introOverlay, { opacity: 1, duration: 0.2 });
      introTl.to(introAvatarWrap, { scale: 1, opacity: 1, duration: 0.45, ease: 'back.out(2.2)' }, '<0.05');
      introTl.to(introName, { opacity: 1, y: 0, duration: 0.3 }, '<0.15');
      introTl.to({}, { duration: 0.25 }); // brief hold so the name is readable
      introTl.to(introOverlay, { opacity: 0, duration: 0.3 });
      introTl.set(introOverlay, { pointerEvents: 'none' });
      introTl.to(avatarWrap, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.7)' }, '<');
      introTl.to(ringCircle, { strokeDashoffset: 0, duration: 0.35 }, '<0.05');
      introTl.to({}, {
        duration: 0.3,
        onUpdate: function () {
          var p = this.progress();
          typedSpan.textContent = fullHandle.slice(0, Math.round(p * fullHandle.length));
        }
      });
      if (badge) introTl.from(badge, { scale: 0, duration: 0.25, ease: 'back.out(3)' });
      statNums.forEach(function (s, i) {
        var val = parseInt(s.getAttribute('data-count'), 10);
        introTl.to({ v: 0 }, {
          v: val, duration: 0.4, ease: 'power1.out',
          onUpdate: function () { s.textContent = fmt(Math.round(this.targets()[0].v)); }
        }, '<0.05');
      });
      introTl.from(profileBio, { opacity: 0, y: 8, stagger: 0.05, duration: 0.2 });
      introTl.from(faces, { x: -10, opacity: 0, stagger: 0.05, duration: 0.2 }, '<');
      introTl.from(sec.querySelector('.profile-buttons'), { opacity: 0, duration: 0.2 });
      introTl.from(highlightEls, { y: 10, opacity: 0, stagger: 0.05, duration: 0.25 });
    }, revealProfileInstantly); });

    // Each post reveals once, in order, as it naturally scrolls into view — a short,
    // self-contained beat with nothing scrubbed and nothing to miss or wait through.
    // Same guarantee as the intro: if its animation fails to set up, the post still
    // has to end up fully visible with correct likes/caption/etc, never stuck hidden.
    posts.forEach(function (card, i) {
      var post = a.posts[i];
      var media = card.querySelector('.post-media img');
      var mediaWrap = card.querySelector('.post-media');
      var pill = card.querySelector('.pill');
      var likesNum = card.querySelector('.likes-num');
      var heartBtn = card.querySelector('.icon-heart');
      var words = card.querySelectorAll('.caption-words .word');
      var ps = card.querySelector('.primary-source');
      var commentAvatar = card.querySelector('.post-comment .c-avatar');
      var commentText = card.querySelector('.post-comment .c-text');
      var commentHeart = card.querySelector('.post-comment .c-heart');
      var dateEl = card.querySelector('.post-date');
      var repostBanner = card.querySelector('.repost-banner');
      var head = card.querySelector('.post-head');

      // Pre-hide everything the reveal will animate in, so there is no flash of
      // fully-visible content before the viewport-arrival observer fires.
      gsap.set(card, { y: 50, opacity: 0 });
      if (repostBanner) gsap.set(repostBanner, { y: -10, opacity: 0 });
      gsap.set(head, { opacity: 0 });
      gsap.set(mediaWrap, { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(media, { scale: 1.08 });
      if (pill) gsap.set(pill, { y: -10, opacity: 0 });
      gsap.set(words, { opacity: 0 });
      if (ps) gsap.set(ps, { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(commentAvatar, { x: -8, opacity: 0 });
      gsap.set(commentText, { opacity: 0 });
      gsap.set(dateEl, { opacity: 0 });
      likesNum.textContent = '0';

      onScrollReveal(card, function () { safely(function () {
        var tl = gsap.timeline({ onStart: function () { card.classList.add('is-active'); } });
        tl.to(card, { y: 0, opacity: 1, duration: 0.35, ease: 'power3.out' });
        tl.to(head, { opacity: 1, duration: 0.2 }, '<0.05');
        tl.to(mediaWrap, { clipPath: 'inset(0 0 0% 0)', duration: 0.35 }, '<');
        tl.to(media, { scale: 1, duration: 0.5 }, '<');
        if (pill) tl.to(pill, { y: 0, opacity: 1, duration: 0.2 }, '<0.1');
        if (repostBanner) tl.to(repostBanner, { y: 0, opacity: 1, duration: 0.2 });
        tl.to({ v: 0 }, {
          v: post.likes, duration: 0.35, ease: 'power1.out',
          onUpdate: function () { likesNum.textContent = fmt(Math.round(this.targets()[0].v)); }
        });
        tl.add(function () { heartBtn.classList.add('liked'); heartBtn.innerHTML = heartSvg(true); });
        tl.fromTo(heartBtn, { scale: 1 }, { scale: 1.3, duration: 0.1, yoyo: true, repeat: 1 }, '<');
        tl.to(words, { opacity: 1, stagger: 0.015, duration: 0.1 });
        if (ps) tl.to(ps, { clipPath: 'inset(0 0% 0 0)', duration: 0.3 });
        tl.to(commentAvatar, { x: 0, opacity: 1, duration: 0.18 });
        tl.to(commentText, { opacity: 1, duration: 0.2 }, '<');
        tl.fromTo(commentHeart, { scale: 1 }, { scale: 1.25, duration: 0.1, yoyo: true, repeat: 1 });
        tl.to(dateEl, { opacity: 1, duration: 0.18 });
      }, function () {
        card.classList.add('is-active');
        var toClear = [card, repostBanner, head, mediaWrap, media, pill, words, ps, commentAvatar, commentText, dateEl].filter(Boolean);
        gsap.set(toClear, { clearProps: 'all' });
        likesNum.textContent = fmt(post.likes);
        heartBtn.classList.add('liked'); heartBtn.innerHTML = heartSvg(true);
      }); });
    });
  }
  ACCOUNTS.forEach(function (a) { safely(function () { runAccountAnimation(a); }); });

  /* ---------- Debate section scroll animation ---------- */
  function runDebateAnimation(debate, idx) {
    var sec = document.getElementById('debate-' + idx);
    var titleSpan = sec.querySelector('.debate-title span');
    var cards = sec.querySelectorAll('.debate-card');

    if (reduceMotion) return; // CSS defaults already show everything, fully readable

    gsap.set(titleSpan, { opacity: 0, x: 24 });
    onScrollReveal(sec, function () { safely(function () {
      gsap.to(titleSpan, { opacity: 1, x: 0, duration: 0.3 });
    }, function () { gsap.set(titleSpan, { clearProps: 'all' }); }); });

    Array.prototype.forEach.call(cards, function (card) {
      var media = card.querySelector('.post-media img');
      var mediaWrap = card.querySelector('.post-media');
      var repostBanner = card.querySelector('.repost-banner');
      var likesNum = card.querySelector('.likes-num');
      var words = card.querySelectorAll('.caption-words .word');
      var ctx = card.querySelector('.context-box');
      var ps = card.querySelector('.primary-source');
      var rows = card.querySelectorAll('.debate-comment-row');
      var dateEl = card.querySelector('.post-date');
      var likesVal = parseInt(likesNum.textContent.replace(/,/g, ''), 10);

      gsap.set(card, { opacity: 0, y: 30 });
      if (repostBanner) gsap.set(repostBanner, { y: -10, opacity: 0 });
      gsap.set(mediaWrap, { clipPath: 'inset(0 0 100% 0)' });
      gsap.set(media, { scale: 1.08 });
      gsap.set(words, { opacity: 0 });
      gsap.set(ctx, { scaleX: 0, opacity: 0 });
      if (ps) gsap.set(ps, { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(dateEl, { opacity: 0 });
      likesNum.textContent = '0';

      onScrollReveal(card, function () { safely(function () {
        var tl = gsap.timeline();
        tl.to(card, { opacity: 1, y: 0, duration: 0.3 });
        tl.to(mediaWrap, { clipPath: 'inset(0 0 0% 0)', duration: 0.35 }, '<');
        tl.to(media, { scale: 1, duration: 0.5 }, '<');
        if (repostBanner) tl.to(repostBanner, { y: 0, opacity: 1, duration: 0.2 });
        tl.to({ v: 0 }, { v: likesVal, duration: 0.3, onUpdate: function () { likesNum.textContent = fmt(Math.round(this.targets()[0].v)); } });
        tl.to(words, { opacity: 1, stagger: 0.015, duration: 0.1 });
        tl.to(ctx, { scaleX: 1, duration: 0.25, ease: 'power1.out' });
        tl.to(ctx, { opacity: 1, duration: 0.15 }, '<');
        if (ps) { tl.to(ps, { clipPath: 'inset(0 0% 0 0)', duration: 0.3 }); }
        rows.forEach(function (row) {
          var dots = el('div', 'typing-dots', '<span></span><span></span><span></span>');
          row.parentNode.insertBefore(dots, row);
          tl.set(row, { opacity: 0 });
          tl.to(dots, { opacity: 1, duration: 0.1 });
          tl.to({}, { duration: 0.2 });
          tl.to(dots, { opacity: 0, duration: 0.08, onComplete: function () { dots.remove(); } });
          var conn = row.querySelector('.reply-connector path');
          if (conn) {
            var len = 30;
            gsap.set(conn, { strokeDasharray: len, strokeDashoffset: len });
            tl.fromTo(row, { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.22 });
            tl.to(conn, { strokeDashoffset: 0, duration: 0.2 }, '<');
          } else {
            tl.fromTo(row, { x: -14, opacity: 0 }, { x: 0, opacity: 1, duration: 0.22 });
          }
        });
        tl.to(dateEl, { opacity: 1, duration: 0.18 });
      }, function () {
        var toClear = [card, repostBanner, mediaWrap, media, words, ctx, ps, dateEl].filter(Boolean);
        gsap.set(toClear, { clearProps: 'all' });
        likesNum.textContent = fmt(likesVal);
        card.querySelectorAll('.debate-comment-row').forEach(function (row) { gsap.set(row, { clearProps: 'all' }); });
        card.querySelectorAll('.typing-dots').forEach(function (d) { d.remove(); });
      }); });
    });
  }
  DATA.debates.forEach(function (d, i) { runDebateAnimation(d, i); });

  /* ---------- References animation ---------- */
  (function () {
    var refEntries = document.querySelectorAll('.ref-entry');
    var refsSection = document.querySelector('.refs-section');
    gsap.set(refEntries, { opacity: 0, y: 10 });
    onScrollReveal(refsSection, function () { safely(function () {
      gsap.to(refEntries, { opacity: 1, y: 0, stagger: 0.06, duration: 0.3 });
    }, function () { gsap.set(refEntries, { clearProps: 'all' }); }); });
  })();

  /* ---------- Refresh after load ---------- */
  window.addEventListener('load', function () { safely(function () { ScrollTrigger.refresh(); }); });
  setTimeout(function () { safely(function () { ScrollTrigger.refresh(); }); }, 1200);

})();
