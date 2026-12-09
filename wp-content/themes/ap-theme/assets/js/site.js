/*
 * The theme's behaviour: the packs coming up from behind their lines and turning with the
 * pointer, the takes in the hero, raw against graded, the list of videos, the portfolio
 * filter, the player, the language of a pack's text, sound previews. No library. Buying is
 * in the plugin's own script.
 */
(function () {
	'use strict';

	var doc = document, root = doc.documentElement;
	var $ = function (s, el) { return (el || doc).querySelector(s); };
	var $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
	var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
	var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };

	/* ---------------------------------------------------------------- arriving */
	// Fonts first (but never long), so the title comes up in its own letters.
	var go = function () { requestAnimationFrame(function () { root.classList.add('ready'); }); };
	if (doc.fonts && doc.fonts.load) { Promise.race([doc.fonts.load('80px "AP Display"'), new Promise(function (r) { setTimeout(r, 900); })]).then(go, go); } else { go(); }

	// The packs come up from behind their lines when they are reached.
	var below = $$('[data-in]');
	function rise(el) { el.classList.add('in'); }
	if ('IntersectionObserver' in window) {
		var seen = new IntersectionObserver(function (es) {
			es.forEach(function (e) { if (e.isIntersecting) { rise(e.target); seen.unobserve(e.target); } });
		}, { rootMargin: '0px 0px -12% 0px', threshold: 0.2 });
		below.forEach(function (el) { seen.observe(el); });
		// Someone who jumps far down skips past things without ever "seeing" them: those are simply there.
		var late = 0;
		window.addEventListener('scroll', function () {
			clearTimeout(late);
			late = setTimeout(function () {
				below = below.filter(function (el) { return !el.classList.contains('in'); });
				below.forEach(function (el) { if (el.getBoundingClientRect().top < window.innerHeight * 0.9) { rise(el); } });
			}, 90);
		}, { passive: true });
	} else {
		below.forEach(function (el) { el.classList.add('in'); });
	}

	/* ---------------------------------------------------------------- top bar and menu */
	var top = $('[data-top]');
	if (top) {
		var stick = function () { top.classList.toggle('is-stuck', window.scrollY > 24); };
		window.addEventListener('scroll', stick, { passive: true });
		stick();
	}
	var burger = $('.burger'), menu = $('#menu');
	if (burger && menu) {
		var open = function (on) {
			burger.setAttribute('aria-expanded', on ? 'true' : 'false');
			burger.setAttribute('aria-label', on ? 'Close the menu' : 'Menu');
			if (on) {
				menu.hidden = false;
				void menu.offsetWidth;
				menu.classList.add('is-open');
			} else {
				menu.classList.remove('is-open');
				setTimeout(function () { if (!menu.classList.contains('is-open')) { menu.hidden = true; } }, 400);
			}
			root.style.overflow = on ? 'hidden' : '';
		};
		burger.addEventListener('click', function () { open(burger.getAttribute('aria-expanded') !== 'true'); });
		doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menu.classList.contains('is-open')) { open(false); burger.focus(); } });
		menu.addEventListener('click', function (e) { if (e.target.closest('a')) { open(false); } });
		window.matchMedia('(min-width: 961px)').addEventListener('change', function (m) { if (m.matches) { open(false); } });
	}

	/* ---------------------------------------------------------------- the case leans and catches the light */
	if (fine && !still) {
		$$('[data-tilt]').forEach(function (el) {
			var area = el.closest('.open, .hero, .row') || el, big = !el.closest('.row'), box = null;
			area.addEventListener('pointerenter', function () { box = area.getBoundingClientRect(); });
			area.addEventListener('pointermove', function (e) {
				if (!box) { box = area.getBoundingClientRect(); }
				var x = clamp((e.clientX - box.left) / box.width, 0, 1), y = clamp((e.clientY - box.top) / box.height, 0, 1);
				el.classList.add('is-held');
				el.style.setProperty('--ry', (big ? (el.closest('.is-fa') ? 30 : 14) - x * 44 : 16 - x * 34).toFixed(2) + 'deg');
				el.style.setProperty('--rx', ((0.5 - y) * (big ? 12 : 7)).toFixed(2) + 'deg');
				el.style.setProperty('--sx', (112 - x * 124).toFixed(1) + '%');
			});
			area.addEventListener('pointerleave', function () {
				box = null;
				el.classList.remove('is-held');
				['--rx', '--ry', '--sx'].forEach(function (p) { el.style.removeProperty(p); });
			});
		});
	}

	/* ---------------------------------------------------------------- raw against graded */
	$$('[data-compare]').forEach(function (el) {
		var bar = $('.cmp__bar', el), x = 50, held = false, touched = false, raf = 0, t0 = 0;
		function set(v, say) {
			x = clamp(v, 0, 100);
			el.style.setProperty('--x', x.toFixed(2) + '%');
			el.classList.toggle('near-a', x < 16);
			el.classList.toggle('near-b', x > 84);
			if (say) { bar.setAttribute('aria-valuenow', String(Math.round(x))); }
		}
		// It moves by itself until someone takes hold of it.
		function sweep(now) {
			raf = 0;
			if (touched || !el.apSeen || doc.hidden) { return; }
			t0 = t0 || now;
			set(50 + Math.sin((now - t0) / 2100) * 24);
			raf = requestAnimationFrame(sweep);
		}
		function wake() { if (!still && !touched && !raf) { raf = requestAnimationFrame(sweep); } }
		new IntersectionObserver(function (es) { el.apSeen = es[es.length - 1].isIntersecting; wake(); }, { threshold: 0.35 }).observe(el);
		doc.addEventListener('visibilitychange', wake);
		function at(e) { var b = el.getBoundingClientRect(); set((e.clientX - b.left) / b.width * 100, true); }
		el.addEventListener('pointerdown', function (e) {
			if (e.button) { return; }
			held = touched = true;
			el.classList.add('is-held');
			el.setPointerCapture(e.pointerId);
			at(e);
		});
		el.addEventListener('pointermove', function (e) { if (held) { at(e); } });
		['pointerup', 'pointercancel'].forEach(function (n) { el.addEventListener(n, function () { held = false; el.classList.remove('is-held'); }); });
		bar.addEventListener('keydown', function (e) {
			var k = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -20, PageUp: 20 }[e.key];
			if (k || e.key === 'Home' || e.key === 'End') {
				e.preventDefault();
				touched = true;
				set(e.key === 'Home' ? 0 : e.key === 'End' ? 100 : x + k, true);
			}
		});
		bar.addEventListener('focus', function () { touched = true; });
	});

	/* ---------------------------------------------------------------- the viewer: a still chooses the shot */
	$$('[data-viewer]').forEach(function (el) {
		var shots = $$('.cmp', el), btns = $$('.view__stills button', el);
		btns.forEach(function (b, i) {
			b.addEventListener('click', function () {
				shots.forEach(function (s, k) { s.hidden = k !== i; });
				btns.forEach(function (x, k) { x.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
			});
		});
	});

	/* ---------------------------------------------------------------- the packs cut past in the hero */
	// One take after another, straight cuts, the lamp jumping a little with each. It waits while someone looks closely.
	$$('[data-cuts]').forEach(function (el) {
		var takes = $$('.take', el), on = 0, held = false;
		if (takes.length < 2 || still) { return; }
		el.addEventListener('pointerover', function () { held = true; });
		el.addEventListener('pointerout', function () { held = false; });
		el.addEventListener('focusin', function () { held = true; });
		el.addEventListener('focusout', function () { held = false; });
		setInterval(function () {
			if (held || doc.hidden || window.scrollY > window.innerHeight * 0.7) { return; }
			var was = takes[on];
			on = (on + 1) % takes.length;
			was.classList.remove('is-on');
			was.setAttribute('aria-hidden', 'true');
			was.tabIndex = -1;
			takes[on].classList.add('is-on');
			takes[on].removeAttribute('aria-hidden');
			takes[on].removeAttribute('tabindex');
			window.dispatchEvent(new Event('ap-cut'));
		}, 2600);
	});

	/* ---------------------------------------------------------------- a title chooses the picture behind the list */
	$$('[data-wall]').forEach(function (el) {
		var links = $$('.wall__l a', el), pics = $$('.wall__pic', el), on = 0;
		function show(i) {
			if (i === on) { return; }
			[links, pics].forEach(function (l) { l[on].classList.remove('is-on'); l[i].classList.add('is-on'); });
			on = i;
		}
		links.forEach(function (a, i) {
			a.addEventListener('pointerenter', function () { show(i); });
			a.addEventListener('focus', function () { show(i); });
		});
	});

	/* ---------------------------------------------------------------- the portfolio filter */
	$$('[data-filter]').forEach(function (el) {
		var btns = $$('[data-role]', el), cards = $$('.vid', el);
		btns.forEach(function (b) {
			b.addEventListener('click', function () {
				var r = b.getAttribute('data-role');
				btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
				var swap = function () {
					cards.forEach(function (c) {
						c.hidden = r !== '' && (' ' + c.getAttribute('data-roles') + ' ').indexOf(' ' + r + ' ') < 0;
						c.classList.add('in');
					});
				};
				if (doc.startViewTransition && !still) { doc.startViewTransition(swap); } else { swap(); }
			});
		});
	});

	/* ---------------------------------------------------------------- the player loads only when asked */
	/* YouTube still won't play here for some visitors (no YouTube cookies, often on a VPN: "confirm you're not a bot").
	   Its player tells the page what it is doing; if the video hasn't started after a few seconds, offer YouTube itself. */
	function offer(f, help) {
		var yt = 'https://www.youtube.com', on, ping, wait;
		if (!help) { return; }
		on = function (e) {
			var d;
			if (e.source !== f.contentWindow || e.origin !== yt) { return; }
			try { d = JSON.parse(e.data); } catch (x) { return; }
			clearInterval(ping);
			if (d && d.info && (d.info.playerState === 1 || d.info.currentTime > 0)) {
				help.hidden = true;
				clearTimeout(wait);
				window.removeEventListener('message', on);
			}
		};
		window.addEventListener('message', on);
		ping = setInterval(function () {
			if (f.contentWindow) { f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', yt); }
		}, 400);
		wait = setTimeout(function () { help.hidden = false; }, 7000);
	}
	$$('[data-player]').forEach(function (el) {
		var btn = $('.player__go', el), box = $('.player__box', el);
		btn.addEventListener('click', function () {
			var yt = el.getAttribute('data-player'), mp4 = el.getAttribute('data-mp4'), f;
			if (mp4) {
				f = doc.createElement('video');
				f.src = mp4; f.controls = true; f.autoplay = true; f.playsInline = true;
			} else {
				f = doc.createElement('iframe');
				// youtube.com, not youtube-nocookie.com: without its own cookies YouTube asks many visitors to sign in to prove they're not a bot.
				f.src = 'https://www.youtube.com/embed/' + encodeURIComponent(yt) + '?autoplay=1&rel=0&playsinline=1&color=white&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
				f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
				f.referrerPolicy = 'strict-origin-when-cross-origin';
				f.allowFullscreen = true;
				offer(f, $('.player__help', el));
			}
			f.title = el.getAttribute('data-title');
			box.appendChild(f);
			btn.hidden = true;
			btn.style.display = 'none';
			f.focus();
		});
	});

	/* ---------------------------------------------------------------- a pack's text in English or Persian */
	$$('[data-lang-box]').forEach(function (el) {
		var btns = $$('[data-lang]', el);
		if (!btns.length) { return; }
		function set(l, keep) {
			el.classList.toggle('is-fa', l === 'fa');
			btns.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false'); });
			if (keep) { try { localStorage.setItem('ap-text', l); } catch (e) { /* private window */ } }
		}
		btns.forEach(function (b) {
			b.addEventListener('click', function () {
				var l = b.getAttribute('data-lang');
				if ((l === 'fa') === el.classList.contains('is-fa')) { return; }
				if (doc.startViewTransition && !still) { doc.startViewTransition(function () { set(l, true); }); } else { set(l, true); }
			});
		});
		try { if (localStorage.getItem('ap-text') === 'fa') { set('fa'); } } catch (e) { /* fine */ }
	});

	/* ---------------------------------------------------------------- the bar that follows once the main button is gone */
	var bar = $('[data-buy-bar]'), main = $('[data-buy-main]');
	if (bar && main) {
		new IntersectionObserver(function (es) {
			var e = es[es.length - 1], on = !e.isIntersecting && e.boundingClientRect.top < 0;
			bar.classList.toggle('is-on', on);
			bar.setAttribute('aria-hidden', on ? 'false' : 'true');
		}).observe(main);
	}

	/* ---------------------------------------------------------------- sound previews */
	$$('[data-tracks]').forEach(function (list) {
		var audio = new Audio(), now = null;
		audio.preload = 'none';
		var rows = $$('.track', list).map(function (el) {
			var c = $('canvas', el), g = c.getContext('2d'), p = (el.getAttribute('data-peaks') || '').split(',').map(Number).filter(function (n) { return n >= 0; });
			if (!p.length) { for (var i = 0; i < 90; i++) { p.push(30); } }
			function draw(at) {
				var w = c.width, h = c.height, n = p.length, s = w / n;
				g.clearRect(0, 0, w, h);
				for (var i = 0; i < n; i++) {
					var v = Math.max(3, p[i] / 100 * h);
					g.fillStyle = i / n < at ? '#eef0f1' : '#5f95b0';
					g.fillRect(i * s, (h - v) / 2, Math.max(2, s * 0.8), v);
				}
			}
			draw(0);
			var t = { el: el, draw: draw };
			$('button', el).addEventListener('click', function () { if (now === t && !audio.paused) { audio.pause(); } else { play(t); } });
			c.addEventListener('click', function (e) { var r = c.getBoundingClientRect(), k = (e.clientX - r.left) / r.width; play(t); var seek = function () { audio.currentTime = k * audio.duration; }; if (audio.duration) { seek(); } else { audio.addEventListener('loadedmetadata', seek, { once: true }); } });
			return t;
		});
		function play(t) {
			if (now !== t) {
				if (now) { now.el.classList.remove('is-on'); now.draw(0); }
				now = t;
				audio.src = t.el.getAttribute('data-src');
			}
			audio.play().catch(function () { t.el.classList.remove('is-on'); });
		}
		audio.addEventListener('play', function () { now.el.classList.add('is-on'); requestAnimationFrame(step); });
		audio.addEventListener('pause', function () { now.el.classList.remove('is-on'); });
		audio.addEventListener('ended', function () { now.draw(0); });
		function step() { if (!now || audio.paused) { return; } now.draw(audio.duration ? audio.currentTime / audio.duration : 0); requestAnimationFrame(step); }
		return rows;
	});
})();
