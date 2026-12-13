/*
 * The preview that opens from a GitHub link has no server behind it. This script stands in for
 * one, inside the visitor's own browser, so the cart, signing in and buying can be walked
 * through from beginning to end. Nothing typed here leaves the browser and nothing is bought.
 * It is put into the pages by export.mjs and is never part of the real site.
 */
(function () {
	'use strict';

	var BOOT = JSON.parse(document.getElementById('aps-boot').textContent), KEY = 'ap-preview', FA = BOOT.lang !== 'en';
	var HERE = document.currentScript.src.replace(/demo\.js.*$/, ''); // this folder: the same one for both languages
	var S = load();
	function load() {
		var blank = { me: null, owned: [], orders: [], next: null, ticket: null, change: null };
		try { return Object.assign(blank, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { return blank; }
	}
	function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private window: it lasts until the next page */ } }

	/* ---------------------------------------------------------------- signing out with a plain link */
	if (/[?&]out=1/.test(location.search)) {
		S.me = null;
		save();
		try { localStorage.removeItem('ap-in'); } catch (e) { /* fine */ }
		location.replace(BOOT.home);
		return;
	}

	// The server puts the lamp in another place for people who are signed in; the page on file is the one for strangers.
	var lamp = document.querySelector('.aps-home canvas[data-light]');
	if (lamp && S.me && document.getElementById('aps-account')) {
		lamp.setAttribute('data-hot', '.80,.46');
		if (/[?&]pay=ok/.test(location.search)) { lamp.removeAttribute('data-quiet'); lamp.setAttribute('data-power', '1.1'); }
	}

	/* ---------------------------------------------------------------- what the server would say */
	var SAY = {
		name: ['Write your name, 2 to 60 letters.', 'اسمت رو بنویس؛ ۲ تا ۶۰ حرف، فارسی یا انگلیسی.'],
		email: ['Check the email address.', 'ایمیل رو یه بار دیگه نگاه کن؛ درست به نظر نمی‌رسه.'],
		phone: ['Write an Iranian mobile number, like 0912 345 6789.', 'شماره‌ی موبایل ایران رو بنویس، مثل ۰۹۱۲۳۴۵۶۷۸۹.'],
		target: ['Write your mobile number or your email.', 'شماره‌ی موبایل یا ایمیلت رو بنویس.'],
		captcha: ['Type the five digits in the picture.', 'پنج رقم توی تصویر رو بنویس.'],
		coupon_bad: ['This discount code doesn’t work. In this preview, try DEMO20.', 'این کد تخفیف کار نمی‌کنه. توی این نسخه‌ی نمایشی DEMO20 رو بزن.'],
		no_file: ['This is a preview, so there’s no file to download.', 'این نسخه‌ی نمایشیه و فایلی برای دانلود نداره.'],
		message: ['Write a message of at least 10 letters.', 'پیامت رو بنویس؛ دست‌کم ۱۰ حرف.'],
		cart_empty: ['Your cart is empty.', 'سبد خریدت خالیه.'],
		ok_message: ['This is a preview, so the message wasn’t sent.', 'این نسخه‌ی نمایشیه و پیامت جایی فرستاده نشد.'],
		ok_news: ['This is a preview, so nothing was sent.', 'این نسخه‌ی نمایشیه و ایمیلی فرستاده نشد.']
	};
	function Oops(code, status) { this.code = code; this.status = status || 400; this.message = (SAY[code] || ['', ''])[FA ? 1 : 0]; }
	var pack = function (id) { return BOOT.packs.filter(function (p) { return p.id === Number(id); })[0]; };
	var latin = function (s) { return String(s || '').replace(/[۰-۹]/g, function (d) { return d.charCodeAt(0) - 0x06F0; }).replace(/[^\d+]/g, ''); };
	var isMail = function (s) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(s || '').trim()); };
	var mobile = function (s) { var m = latin(s).match(/^(?:\+?98|0)?(9\d{9})$/); return m ? '0' + m[1] : ''; };
	var maskMail = function (e) { var x = e.split('@'); return x[0][0] + '••••@' + x[1]; };
	var maskPhone = function (p) { return p.slice(0, 4) + ' ••• ' + p.slice(-4); };
	var now = function () { return Math.floor(Date.now() / 1000); };
	var inside = function () { return { me: S.me, nonce: 'preview', owned: S.owned, out: BOOT.account + '?out=1' }; };
	var sent = function (to, sms) { return { masked: sms ? maskPhone(to) : maskMail(to), ttl: 600, wait: 60, len: 6 }; };
	var digits = function (b) { if (!/^\d{5}$/.test(String(b.capn || ''))) { throw new Oops('captcha', 400); } };

	function quote(b) {
		var usd = b.method === 'paypal', lines = [], had = [];
		(b.items || []).map(pack).filter(Boolean).forEach(function (p) {
			if (S.owned.indexOf(p.id) >= 0) { had.push({ id: p.id, title: p.title, fa: p.fa }); return; }
			lines.push({ id: p.id, title: p.title, fa: p.fa, count: p.count, price: usd ? p.usd : p.irt, img: p.img });
		});
		var sub = lines.reduce(function (s, l) { return s + l.price; }, 0), code = String(b.coupon || '').trim().toUpperCase();
		if (code && code !== 'DEMO20') { throw new Oops('coupon_bad', 409); }
		var off = code ? Math.round(sub * 0.2) : 0;
		return { method: usd ? 'paypal' : 'rial', cur: usd ? 'USD' : 'IRT', lines: lines, owned: had, subtotal: sub, discount: off, tax_pct: 0, tax: 0, total: sub - off, coupon: code };
	}
	var here = function () {
		var u = navigator.userAgent, os = /iPhone|iPad/.test(u) ? 'iPhone' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'this computer';
		return { id: 'here', name: (/Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Browser') + ', ' + os, here: true, seen: now() };
	};

	var API = {
		'GET gate': function (b, q) { var o = { pow: 'preview', bits: 1 }; if (q.get('cap')) { o.cap = { id: 'preview', img: HERE + 'cap-' + (1 + Math.floor(Math.random() * 5)) + '.png' }; } return o; },
		'POST join/start': function (b) {
			var ir = b.region === 'ir', name = String(b.name || '').trim(), phone = mobile(b.phone), mail = String(b.email || '').trim().toLowerCase();
			if (name.length < 2 || name.length > 60) { throw new Oops('name', 400); }
			if (ir && !phone) { throw new Oops('phone', 400); }
			if (!isMail(mail)) { throw new Oops('email', 400); }
			digits(b);
			S.ticket = { name: name, email: mail, email_ok: !ir, phone: ir ? phone : '', phone_ok: ir, region: ir ? 'ir' : 'intl', staff: false };
			save();
			return Object.assign(sent(ir ? phone : mail, ir), { ticket: 'preview', step: ir ? 'sms' : 'email', swapped: false });
		},
		'POST join/code': function () { S.me = S.ticket || S.me; S.ticket = null; save(); return Object.assign(inside(), { 'new': true }); },
		'POST join/again': function () { var t = S.ticket; return Object.assign(sent(t.phone_ok ? t.phone : t.email, t.phone_ok), { step: t.phone_ok ? 'sms' : 'email' }); },
		'POST login/send': function (b) {
			var mail = isMail(b.target), to = mail ? String(b.target).trim().toLowerCase() : mobile(b.target);
			if (!to) { throw new Oops('target', 400); }
			if (!b.again) { digits(b); }
			S.ticket = { name: mail ? to.split('@')[0] : 'AP', email: mail ? to : '', email_ok: mail, phone: mail ? '' : to, phone_ok: !mail, region: mail ? 'intl' : 'ir', staff: false };
			save();
			return Object.assign(sent(to, !mail), { channel: mail ? 'email' : 'sms', again: 'preview' });
		},
		'POST login/code': function () { S.me = S.ticket || S.me; S.ticket = null; save(); return inside(); },
		'POST quote': function (b) { return { quote: quote(b) }; },
		'POST checkout': function (b) {
			var q = quote(b), abc = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', code = 'AP';
			if (!q.lines.length) { throw new Oops('cart_empty', 409); }
			for (var i = 0; i < 8; i++) { code += abc[Math.floor(Math.random() * 32)]; }
			S.next = { code: code, ids: q.lines.map(function (l) { return l.id; }), items: q.lines.map(function (l) { return l.title; }), total: q.total, cur: q.cur, lang: b.lang };
			save();
			return { url: BOOT.home + 'pay/' };
		},
		'GET me': function () {
			return { me: S.me, orders: S.orders, devices: [here()], packs: S.owned.map(pack).filter(Boolean).map(function (p) { return { id: p.id, title: p.title, fa: p.fa, count: p.count, cfa: p.cfa, format: '', img: p.img, url: p.url, files: [{ id: p.id, name: p.title.replace(/ /g, '-') + '.zip', size: '' }] }; }) };
		},
		'POST me': function (b) { var n = String(b.name || '').trim(); if (n.length < 2) { throw new Oops('name', 400); } S.me.name = n; save(); return { me: S.me }; },
		'POST me/file': function (b) { throw new Oops('no_file', 503); },
		'POST me/contact/send': function (b) {
			var mail = b.kind === 'email', v = mail ? String(b.value || '').trim().toLowerCase() : mobile(b.value);
			if (mail ? !isMail(v) : !v) { throw new Oops(mail ? 'email' : 'phone', 400); }
			S.change = { kind: b.kind, value: v };
			save();
			return sent(v, !mail);
		},
		'POST me/contact/code': function () { var c = S.change; if (c) { S.me[c.kind] = c.value; S.me[c.kind + '_ok'] = true; S.change = null; save(); } return { me: S.me }; },
		'POST me/device': function () { return { devices: [here()] }; },
		'POST me/out': function () { S.me = null; save(); return {}; },
		'POST news': function (b) { if (!isMail(b.email)) { throw new Oops('email', 400); } return { message: SAY.ok_news[FA ? 1 : 0] }; },
		'POST contact': function (b) {
			if (String(b.name || '').trim().length < 2) { throw new Oops('name', 400); }
			if (!isMail(b.email)) { throw new Oops('email', 400); }
			if (String(b.body || '').trim().length < 10) { throw new Oops('message', 400); }
			digits(b);
			return { message: SAY.ok_message[FA ? 1 : 0] };
		}
	};

	/* ---------------------------------------------------------------- calls that would go to the server stay here */
	var real = window.fetch.bind(window);
	var answer = function (d, status) { return new Promise(function (r) { setTimeout(function () { r(new Response(JSON.stringify(d), { status: status, headers: { 'Content-Type': 'application/json' } })); }, 260 + Math.random() * 320); }); };
	window.fetch = function (u, o) {
		var url = new URL(typeof u === 'string' ? u : u.url, location.href), at = url.pathname.indexOf('/wp-json/aps/v1/');
		if (/admin-ajax\.php$/.test(url.pathname)) { return answer(S.me ? inside() : { me: null }, 200); }
		if (at < 0) { return real(u, o); }
		var name = ((o && o.method) || 'GET') + ' ' + url.pathname.slice(at + 16), body = o && o.body ? JSON.parse(o.body) : {};
		try { return answer(Object.assign({ ok: true }, API[name](body, url.searchParams)), 200); } catch (e) { return answer({ ok: false, code: e.code || 'any', message: e.message }, e.status || 500); }
	};

	/* ---------------------------------------------------------------- where the bank's page would open */
	var bank = document.getElementById('demo-bank');
	if (bank) {
		var n = S.next;
		if (!n) { location.replace(BOOT.account); return; }
		var fa = FA, sum = String(n.total).replace(/\B(?=(\d{3})+(?!\d))/g, fa ? '٬' : ',');
		var money = n.cur === 'USD' ? '$' + (n.total / 100).toFixed(2) : fa ? sum.replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }) + ' تومان' : sum + ' Toman';
		var el = function (tag, cls, text) { var x = document.createElement(tag); if (cls) { x.className = cls; } x.textContent = text; return x; };
		var go = function (paid) {
			if (paid) {
				n.ids.forEach(function (id) { if (S.owned.indexOf(id) < 0) { S.owned.unshift(id); } });
				S.orders.unshift({ code: n.code, status: 'paid', when: now(), total: n.total, cur: n.cur, ref: String(100000000 + Math.floor(Math.random() * 899999999)), items: n.items });
				S.next = null;
				save();
			}
			location.href = BOOT.account + '?pay=' + (paid ? 'ok' : 'cancel') + '&order=' + n.code;
		};
		var yes = el('button', 'aps-btn', fa ? 'پرداخت نمایشی' : 'Pretend to pay'), no = el('button', 'aps-link', fa ? 'لغو' : 'Cancel'), row = el('p', 'demo-row', '');
		yes.type = no.type = 'button';
		yes.addEventListener('click', function () { go(true); });
		no.addEventListener('click', function () { go(false); });
		row.append(yes, no);
		bank.append(el('h1', '', money), el('p', '', fa ? 'توی سایت اصلی، اینجا صفحه‌ی خود درگاه باز می‌شه و خریدار همون‌جا پرداخت می‌کنه. این فقط یه نمایشه و پولی جابه‌جا نمی‌شه.' : 'On the real site the payment page opens here and the buyer pays there. This is only a preview: no money moves.'), row);
	}

	/* ---------------------------------------------------------------- saying so, where it matters */
	var css = document.createElement('style');
	css.textContent = '.demo-tag{position:fixed;z-index:28;left:0;bottom:0;padding:5px 22px 5px 20px;background:#23292e;color:#eef0f1;font:500 13px/1.8 Outfit,sans-serif;clip-path:polygon(0 0,100% 0,calc(100% - 7px) 100%,0 100%);pointer-events:none}.aps-open .demo-tag,.demo-tag.is-off{display:none}.demo-hint{margin-top:14px!important;padding:8px 14px!important;background:#1b2024;color:#f3cd7c;font:500 13.5px/1.7 Outfit,sans-serif}.demo-hint[lang=fa]{font:500 13.5px/1.9 IRANSansX,Outfit,Tahoma,sans-serif;direction:rtl;text-align:right}.demo-row{display:flex;align-items:center;gap:28px}@media(max-width:760px){.demo-tag{font-size:12.5px;padding:3px 18px 3px 14px}}';
	document.head.append(css);
	var tag = document.createElement('p');
	tag.className = 'demo-tag';
	tag.textContent = FA ? 'نسخه‌ی نمایشی' : 'Preview';
	document.body.append(tag);
	var foot = document.querySelector('.foot'); // at the end of a page it makes room for the logo
	if (foot && window.IntersectionObserver) { new IntersectionObserver(function (es) { tag.classList.toggle('is-off', es[es.length - 1].isIntersecting); }).observe(foot); }
	var hint = function () {
		document.querySelectorAll('.aps-scr > header').forEach(function (h) {
			if (h.querySelector('.demo-hint')) { return; }
			var p = document.createElement('p'), code = h.parentNode.querySelector('.aps-code'), fa = FA;
			p.className = 'demo-hint';
			p.lang = fa ? 'fa' : 'en';
			p.textContent = fa ? (code ? 'نسخه‌ی نمایشی: هر ۶ رقمی که بزنی قبوله.' : 'نسخه‌ی نمایشی: خرید واقعی نیست و چیزی که بنویسی جایی فرستاده نمی‌شه.') : (code ? 'Preview: any 6 digits will do.' : 'Preview: nothing is really bought, and what you type is sent nowhere.');
			h.append(p);
		});
	};
	new MutationObserver(hint).observe(document.body, { childList: true, subtree: true });
	hint();
})();
