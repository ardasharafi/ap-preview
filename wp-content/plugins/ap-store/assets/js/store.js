/*
 * AP Store, in the browser: the cart, the room where people pay and sign in, the account
 * page, the newsletter and the contact form. No library, nothing loaded from elsewhere.
 *
 * The cart is a list of pack numbers in this browser. Prices shown here are only for the
 * eye; the server works them out again before anyone pays.
 *
 * Toman is the price; dollars stand beside it. Buying speaks Persian for toman and English
 * for dollars, and a word on every screen changes it.
 */
(() => {
	'use strict';

	const bootEl = document.getElementById('aps-boot');
	if (!bootEl) { return; }
	const BOOT = JSON.parse(bootEl.textContent);
	const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

	/* ================================================================ words */

	const EN = {
		close: 'Close', other: 'فارسی', step: 'Step %s of %s',
		cart_t: 'Cart', cart_empty: 'Your cart is empty.', cart_see: 'See the packs', total: 'Total', checkout: 'Checkout', remove: 'Remove', cart_note: 'One payment, no subscription. Your files arrive right after.',
		buy: 'Add to cart', added: 'View cart', mine: 'In your account', more_t: 'The other packs',
		how_t: 'How will you pay?', how_p: 'Either way you pay on their own page. Your card details never reach this site.',
		t_rial: 'Toman', t_rial_p: 'With any Iranian bank card', t_usd: 'Dollars', t_usd_p: 'From outside Iran',
		have: 'Bought here before?', signin: 'Sign in',
		det_t: 'Your details', det_ir: 'We’ll text a code to your mobile. The email is for your download links.', det_intl: 'We’ll email you a code to make sure it’s you. No password, ever.',
		f_name: 'Full name', f_phone: 'Mobile number', f_email: 'Email', f_cap: 'Type the digits', cap_new: 'New picture', cap_alt: 'Five digits to type', send: 'Send the code',
		terms_a: 'By continuing you accept the ', terms_b: 'terms', terms_c: '.',
		to_usd: 'Pay in dollars instead', to_rial: 'Pay in toman instead',
		code_sms: 'Check your messages', code_mail: 'Check your inbox', code_p: 'We sent a %s-digit code to %s.', code_spam: 'Not there? Look in spam too.', code_l: 'Code', verify: 'Confirm', again: 'Send again', again_in: 'Send again in %s s', back: 'Change details', by_mail: 'No SMS? Get the code by email', sent: 'A new code is on its way.', swapped: 'SMS is busy right now, so we sent the code to your email.',
		in_t: 'Welcome back', in_p: 'Sign in with your mobile number or your email. We’ll send a code.', in_f: 'Mobile number or email', in_new: 'New here? Your account is made when you buy your first pack.',
		pay_t: 'Review and pay', cp_q: 'Have a discount code?', cp_f: 'Discount code', cp_go: 'Apply', cp_off: 'Remove', sub: 'Subtotal', off: 'Discount', tax: 'Tax (%s%)',
		pay_rial: 'Pay %s', pay_usd: 'Pay %s with PayPal', pay_free: 'Get it free', going: 'Opening the payment page…', owned: 'You already own %s, so it isn’t charged again.', test: 'Test mode: no real money is taken.', trust: 'Sepal trust badge',
		ph_t: 'Add your mobile', ph_p: 'Toman payments need an Iranian mobile number. We’ll text it a code.',
		em_t: 'Confirm your email', closed_t: 'Buying is closed right now', closed_p: 'Come back soon.', closed_m: 'Come back soon, or write to us at %s.',
		err: 'That didn’t work. Try again.', net: 'No connection. Check your internet and try again.',
		hello: 'Hi, %s.', a_packs: 'Your packs', a_none: 'No packs here yet. What you buy stays here for good.', a_orders: 'Orders', a_order: 'Order', a_det: 'Your details', a_dev: 'Signed in on', a_here: 'this device', a_out: 'Sign out', a_all: 'Sign out everywhere', a_rm: 'Sign out',
		dl: 'Download', dl_go: 'Your download has started.', soon: 'The file is being prepared. It will show up here.', save: 'Save', saved: 'Saved.', confirmed: 'Confirmed', confirm: 'Confirm', change: 'Change', add: 'Add', none: 'Not added', cancel: 'Cancel', ref: 'Reference', last: 'Last used',
		st_paid: 'Paid', st_refunded: 'Refunded', st_review: 'Being checked',
		ok_t: 'Payment done. Enjoy.', ok_p: 'Your packs are below, ready to download. The links are in your email too.', ok_out: 'Sign in to download your packs. The way in is in your email too.',
		wait_t: 'Checking your payment', wait_p: 'This takes a minute at most. The page updates by itself.', review_t: 'We’re checking this payment', review_p: 'If it went through, your packs show up here and you get an email. If not, the money goes back to you.',
		failed_t: 'The payment didn’t go through', failed_p: 'Your cart is still here. If money left your account, it comes back within 72 hours.', cancel_t: 'You cancelled the payment', cancel_p: 'Nothing was taken. Your cart is still here.', refused_t: 'This payment wasn’t taken', refused_p: 'You already had these packs, or the discount code ran out in between. Any money taken goes back to you by itself.', try: 'Try again',
	};
	const FA = {
		close: 'بستن', other: 'English', step: 'مرحله‌ی %s از %s',
		cart_t: 'سبد خرید', cart_empty: 'سبدت خالیه.', cart_see: 'دیدن پکیج‌ها', total: 'جمع', checkout: 'ادامه‌ی خرید', remove: 'حذف', cart_note: 'یه بار پرداخت می‌کنی و اشتراک نداره. فایل‌ها همون لحظه به دستت می‌رسن.',
		buy: 'افزودن به سبد', added: 'دیدن سبد', mine: 'توی حسابته', more_t: 'بقیه‌ی پکیج‌ها',
		how_t: 'چطوری پرداخت می‌کنی؟', how_p: 'هر کدوم رو بزنی، پرداخت توی صفحه‌ی خودشونه و شماره‌ی کارتت به این سایت نمی‌رسه.',
		t_rial: 'تومانی', t_rial_p: 'با هر کارت بانکی ایرانی', t_usd: 'دلاری', t_usd_p: 'از خارج ایران',
		have: 'قبلاً خرید کردی؟', signin: 'ورود',
		det_t: 'مشخصاتت', det_ir: 'یه کد به موبایلت پیامک می‌کنیم. ایمیل رو برای فرستادن لینک دانلود می‌خوایم.', det_intl: 'یه کد به ایمیلت می‌فرستیم تا مطمئن شیم خودتی. رمز عبور هم نمی‌خواد.',
		f_name: 'اسم کامل', f_phone: 'شماره‌ی موبایل', f_email: 'ایمیل', f_cap: 'عددهای تصویر', cap_new: 'تصویر تازه', cap_alt: 'پنج رقمی که باید بنویسی', send: 'کد رو بفرست',
		terms_a: 'با ادامه دادن، ', terms_b: 'قوانین', terms_c: ' رو می‌پذیری.',
		to_usd: 'می‌خوام دلاری پرداخت کنم', to_rial: 'می‌خوام تومانی پرداخت کنم',
		code_sms: 'کد پیامکی', code_mail: 'کد ایمیلی', code_p: 'یه کد %s رقمی به %s فرستادیم.', code_spam: 'اگه پیداش نکردی، پوشه‌ی Spam رو هم ببین.', code_l: 'کد', verify: 'تأیید', again: 'ارسال دوباره', again_in: 'ارسال دوباره تا %s ثانیه', back: 'تغییر مشخصات', by_mail: 'پیامک نیومد؟ کد رو با ایمیل بگیر', sent: 'کد تازه فرستاده شد.', swapped: 'پیامک الان شلوغه؛ کد رو به ایمیلت فرستادیم.',
		in_t: 'خوش برگشتی', in_p: 'با موبایل یا ایمیلت وارد شو؛ کد ورود رو برات می‌فرستیم.', in_f: 'شماره‌ی موبایل یا ایمیل', in_new: 'بار اولته؟ با اولین خرید، حسابت خودش ساخته می‌شه.',
		pay_t: 'مرور و پرداخت', cp_q: 'کد تخفیف داری؟', cp_f: 'کد تخفیف', cp_go: 'اعمال', cp_off: 'حذف کد', sub: 'جمع پکیج‌ها', off: 'تخفیف', tax: 'مالیات (%s٪)',
		pay_rial: 'پرداخت %s', pay_usd: 'پرداخت %s با پی‌پال', pay_free: 'دریافت رایگان', going: 'در حال باز شدن صفحه‌ی پرداخت…', owned: '%s رو از قبل داری و دوباره حساب نمی‌شه.', test: 'حالت آزمایشی: پول واقعی کم نمی‌شه.', trust: 'نشان اعتماد سپال',
		ph_t: 'شماره‌ی موبایلت', ph_p: 'برای پرداخت تومانی یه شماره‌ی موبایل ایران لازمه. یه کد براش پیامک می‌کنیم.',
		em_t: 'تأیید ایمیل', closed_t: 'خرید الان بسته‌ست', closed_p: 'کمی بعد سر بزن.', closed_m: 'کمی بعد سر بزن، یا به %s پیام بده.',
		err: 'انجام نشد. دوباره امتحان کن.', net: 'اتصال برقرار نشد. اینترنتت رو ببین و دوباره بزن.',
		hello: 'سلام %s.', a_packs: 'پکیج‌های تو', a_none: 'هنوز پکیجی نداری. هرچی بخری همیشه همین‌جا می‌مونه.', a_orders: 'سفارش‌ها', a_order: 'سفارش', a_det: 'مشخصات تو', a_dev: 'دستگاه‌هایی که واردشون هستی', a_here: 'همین دستگاه', a_out: 'خروج از حساب', a_all: 'خروج از همه‌ی دستگاه‌ها', a_rm: 'خروج',
		dl: 'دانلود', dl_go: 'دانلود شروع شد.', soon: 'فایل داره آماده می‌شه و همین‌جا پیداش می‌شه.', save: 'ذخیره', saved: 'ذخیره شد.', confirmed: 'تأیید شده', confirm: 'تأیید', change: 'تغییر', add: 'افزودن', none: 'ثبت نشده', cancel: 'انصراف', ref: 'کد پیگیری', last: 'آخرین استفاده',
		st_paid: 'پرداخت شد', st_refunded: 'پول برگشت', st_review: 'در حال بررسی',
		ok_t: 'پرداخت انجام شد. مبارکه!', ok_p: 'پکیج‌هات پایین همین صفحه آماده‌ی دانلودن. لینک‌ها به ایمیلت هم رفتن.', ok_out: 'وارد حسابت شو تا پکیج‌هات رو دانلود کنی. راهش توی ایمیلت هم هست.',
		wait_t: 'داریم پرداختت رو چک می‌کنیم', wait_p: 'حداکثر یه دقیقه طول می‌کشه و صفحه خودش تازه می‌شه.', review_t: 'این پرداخت در حال بررسیه', review_p: 'اگه انجام شده باشه، پکیج‌هات همین‌جا میان و ایمیل می‌گیری. وگرنه پول به حسابت برمی‌گرده.',
		failed_t: 'پرداخت انجام نشد', failed_p: 'سبدت سر جاشه. اگه پولی کم شده، تا ۷۲ ساعت برمی‌گرده.', cancel_t: 'پرداخت رو لغو کردی', cancel_p: 'پولی کم نشد و سبدت سر جاشه.', refused_t: 'این پرداخت ثبت نشد', refused_p: 'یا این پکیج‌ها رو از قبل داشتی، یا کد تخفیف در همین فاصله تموم شد. اگه پولی کم شده، خودش برمی‌گرده.', try: 'دوباره امتحان کن',
	};
	const fa = (s) => String(s).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace(/,/g, '٬');
	const latin = (s) => String(s).replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06F0).replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660);
	let guess = 'en';
	try { if (/^fa/i.test(navigator.language || '') || Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Tehran') { guess = 'fa'; } } catch (e) { /* English then */ }
	const keep = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { if (v === null) { localStorage.removeItem(k); } else { localStorage.setItem(k, v); } } catch (e) { /* private window */ } } };
	let lang = guess;
	const t = (k, ...a) => { let s = (lang === 'fa' ? FA : EN)[k] || k; a.forEach((v) => { s = s.replace('%s', v); }); return s; };
	const num = (v) => (lang === 'fa' ? fa(v) : String(v));
	const ltr = (s) => '⁦' + s + '⁩';
	/** 1899 USD → $18.99 · 1600000 IRT → 1,600,000 Toman / ۱٬۶۰۰٬۰۰۰ تومان */
	function money(v, cur, l = lang) {
		if (cur === 'USD') { const s = '$' + (v / 100).toFixed(v % 100 ? 2 : 0).replace(/\B(?=(\d{3})+(?!\d))/g, ','); return l === 'fa' ? ltr(s) : s; }
		const s = v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
		return l === 'fa' ? fa(s) + ' تومان' : s + ' Toman';
	}
	/** A price as it stands everywhere on the site: toman large, dollars beside it. Either may be 0. */
	function price(irt, usd, cls) {
		const s = irt ? money(irt, 'IRT').split(' ') : [];
		return h('span', { class: 'aps-price ' + (cls || '') }, irt ? [h('b', null, s[0]), h('small', null, s[1])] : null, usd ? h(irt ? 'i' : 'b', { dir: 'ltr' }, money(usd, 'USD', 'en')) : null);
	}

	/* ================================================================ small tools */

	/** h('div', {class: 'x', onclick: fn}, child, 'text') */
	function h(tag, at, ...kids) {
		const el = document.createElement(tag);
		for (const [k, v] of Object.entries(at || {})) {
			if (v === null || v === undefined || v === false) { continue; }
			if (k.startsWith('on')) { el.addEventListener(k.slice(2), v); } else if (k === 'html') { el.innerHTML = v; } else { el.setAttribute(k, v === true ? '' : v); } // html is used only for the fixed icons below
		}
		kids.flat(3).forEach((c) => { if (c !== null && c !== undefined && c !== false) { el.append(c); } });
		return el;
	}
	const ICON = { close: 'M5 5l14 14M19 5L5 19', arrow: 'M4 12h15M13 5.500l6.500 6.500-6.500 6.500', down: 'M12 3v12.500M5.500 9.500L12 16l6.500-6.500M4 20.500h16', again: 'M4 12a8 8 0 0 1 13.700-5.600L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.700 5.600L4 15.500M4 20v-4.500h4.500', check: 'M5 12.500l4.500 4.500L19 7.500', phone: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2', mail: 'M4 6h16v12H4zM4 7l8 6 8-6' };
	const icon = (n) => h('span', { class: 'aps-ic aps-ic--' + n, 'aria-hidden': 'true', html: '<svg viewBox="0 0 24 24"><path d="' + ICON[n] + '"/></svg>' });

	const S = { me: null, nonce: '', owned: [], out: '' };

	async function call(path, body, method) {
		let r, d;
		const head = {};
		if (body) { head['Content-Type'] = 'application/json'; }
		if (S.nonce) { head['X-WP-Nonce'] = S.nonce; }
		const url = BOOT.api + path + (!body && path.indexOf('?') < 0 && BOOT.api.indexOf('?') < 0 ? '?lang=' + lang : '');
		try {
			r = await fetch(url, { method: method || (body ? 'POST' : 'GET'), credentials: 'same-origin', headers: head, cache: 'no-store', body: body ? JSON.stringify(Object.assign({ lang }, body)) : undefined });
			d = await r.json();
		} catch (e) { throw Object.assign(new Error(t('net')), { code: 'net' }); }
		if (!r.ok || !d || d.ok === false) {
			const er = new Error((d && d.code && !/^rest_/.test(d.code) && d.message) || t('err'));
			Object.assign(er, { code: d && d.code, wait: d && d.wait, quote: d && d.quote, box: d && d.box, status: r.status });
			throw er;
		}
		return d;
	}
	function signed(d) {
		S.me = d.me; S.nonce = d.nonce || S.nonce; S.owned = d.owned || S.owned;
		if (d.out) { S.out = d.out; }
		keep.set('ap-in', d.me ? '1' : null);
		paint();
	}
	// Asked only when this browser has signed in before, so most visitors cost nothing.
	const session = (async () => {
		if (!keep.get('ap-in') && !document.getElementById('aps-account')) { return; }
		try {
			const r = await fetch(BOOT.ajax + '?action=aps_session', { credentials: 'same-origin', cache: 'no-store' });
			const d = await r.json();
			if (d.me) { signed(d); } else { keep.set('ap-in', null); }
		} catch (e) { /* the page works without it */ }
	})();

	/* ================================================================ the puzzle */

	const K = (() => {
		const k = new Uint32Array(64);
		for (let n = 2, i = 0; i < 64; n++) {
			let prime = true;
			for (let d = 2; d * d <= n; d++) { if (n % d === 0) { prime = false; break; } }
			if (prime) { const c = Math.cbrt(n); k[i++] = (c - Math.floor(c)) * 4294967296; }
		}
		return k;
	})();
	const W64 = new Uint32Array(64);
	/** The first 32 bits of SHA-256 of a short ASCII string. */
	function sha32(str) {
		const n = str.length, blocks = (n + 72) >> 6, m = new Uint32Array(blocks * 16);
		for (let i = 0; i < n; i++) { m[i >> 2] |= str.charCodeAt(i) << (24 - (i & 3) * 8); }
		m[n >> 2] |= 0x80 << (24 - (n & 3) * 8);
		m[blocks * 16 - 1] = n * 8;
		const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
		for (let b = 0; b < blocks; b++) {
			for (let i = 0; i < 16; i++) { W64[i] = m[b * 16 + i]; }
			for (let i = 16; i < 64; i++) {
				const x = W64[i - 15], y = W64[i - 2];
				W64[i] = (W64[i - 16] + (((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3)) + W64[i - 7] + (((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10))) | 0;
			}
			let [a, bb, c, d, e, f, g, z] = H;
			for (let i = 0; i < 64; i++) {
				const t1 = (z + (((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7))) + ((e & f) ^ (~e & g)) + K[i] + W64[i]) | 0;
				const t2 = ((((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10))) + ((a & bb) ^ (a & c) ^ (bb & c))) | 0;
				z = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
			}
			[a, bb, c, d, e, f, g, z].forEach((v, i) => { H[i] = (H[i] + v) | 0; });
		}
		return H[0] >>> 0;
	}
	async function solve() {
		const g = await call('gate'), head = g.pow + ':', mask = (0xffffffff << (32 - Math.min(26, g.bits))) >>> 0;
		for (let n = 0; ; n++) {
			if ((sha32(head + n) & mask) === 0) { return { pow: g.pow, pown: String(n) }; }
			if (n % 12000 === 11999) { await new Promise((r) => setTimeout(r, 0)); } // keep the page moving
		}
	}
	// One is solved ahead, while the person types.
	let ahead = null, aheadAt = 0;
	const warm = () => { if (!ahead || Date.now() - aheadAt > 6e5) { aheadAt = Date.now(); ahead = solve().catch(() => null); } };
	const puzzle = async () => { warm(); const p = ahead; ahead = null; return (await p) || solve(); };

	/** The security code: picture, box and a button for a new one. */
	function captcha() {
		const img = h('img', { class: 'aps-cap__img', alt: t('cap_alt'), width: 200, height: 66, draggable: 'false' });
		const inp = h('input', { class: 'aps-in aps-cap__in', name: 'capn', inputmode: 'numeric', autocomplete: 'off', maxlength: 5, dir: 'ltr', required: true, 'aria-label': t('f_cap'), placeholder: t('f_cap') });
		let id = '';
		const load = async (focus) => {
			img.classList.add('is-wait');
			try { const g = await call('gate?cap=1&lang=' + lang); id = g.cap.id; img.src = g.cap.img; inp.value = ''; if (focus) { inp.focus(); } } catch (e) { /* the button below tries again */ }
			img.classList.remove('is-wait');
		};
		const btn = h('button', { class: 'aps-cap__new', type: 'button', 'aria-label': t('cap_new'), title: t('cap_new'), onclick: () => load(true) }, icon('again'));
		load();
		return { el: h('div', { class: 'aps-cap' }, inp, img, btn), get: () => ({ cap: id, capn: latin(inp.value) }), load, inp };
	}

	/* ================================================================ the cart */

	const pack = (id) => BOOT.packs.find((p) => p.id === id);
	const howMany = (p) => (lang === 'fa' && p.cfa ? p.cfa : ltr(p.count));
	let cart = [];
	try { cart = JSON.parse(keep.get('ap-cart') || '[]').map(Number).filter((id, i, a) => pack(id) && a.indexOf(id) === i); } catch (e) { cart = []; }
	function saveCart() { keep.set('ap-cart', JSON.stringify(cart)); paint(); if (drawer.box) { drawer.fill(); } }
	const sum = (k) => cart.reduce((s, id) => s + pack(id)[k], 0);
	window.addEventListener('storage', (e) => { if (e.key === 'ap-cart') { try { cart = JSON.parse(e.newValue || '[]').filter(pack); } catch (x) { cart = []; } paint(); if (drawer.box) { drawer.fill(); } } });

	/** The language last chosen: in the cart, or on a pack's own page. */
	const spoken = () => keep.get('ap-lang') || (keep.get('ap-text') === 'fa' ? 'fa' : 'en');

	/** The page's own buttons: the count, "add" buttons, the sign-in link. */
	function paint() {
		document.querySelectorAll('[data-cart-count]').forEach((el) => { el.textContent = cart.length; });
		document.querySelectorAll('[data-add]').forEach((b) => {
			const id = Number(b.getAttribute('data-add')), mine = S.owned.indexOf(id) >= 0, inCart = cart.indexOf(id) >= 0;
			b.classList.toggle('is-in', mine || inCart);
			b.querySelectorAll('span').forEach((s) => { s.textContent = (s.lang === 'fa' ? FA : EN)[mine ? 'mine' : inCart ? 'added' : 'buy']; });
		});
		document.querySelectorAll('[data-account]').forEach((a) => { a.textContent = S.me ? (S.me.name || 'Account') : 'Sign in'; });
	}

	document.addEventListener('click', (e) => {
		const add = e.target.closest('[data-add]');
		if (add) {
			e.preventDefault();
			const id = Number(add.getAttribute('data-add'));
			if (S.owned.indexOf(id) >= 0) { location.href = BOOT.account; return; }
			if (cart.indexOf(id) >= 0) { drawer.open(add); return; }
			cart.push(id);
			saveCart();
			document.querySelectorAll('[data-cart-open]').forEach((b) => { b.classList.remove('is-hit'); void b.offsetWidth; b.classList.add('is-hit'); });
			drawer.open(add);
			return;
		}
		const op = e.target.closest('[data-cart-open]');
		if (op) { e.preventDefault(); drawer.open(op); return; }
		const acc = e.target.closest('[data-account]');
		if (acc && !S.me && !document.getElementById('aps-account') && !e.ctrlKey && !e.metaKey) { e.preventDefault(); lang = spoken(); card.open(() => signin(), acc); }
	});

	/* ================================================================ layers: the cart, and the room where people pay */

	// One step in the browser's history stands for "something is open over the page", so a phone's Back button closes it.
	let step = false;
	const letGo = () => setTimeout(() => { if (step && !drawer.box && !card.box) { step = false; history.back(); } }, 160);
	window.addEventListener('popstate', () => { if (step) { step = false; drawer.close(); card.close(); } });
	window.addEventListener('pageshow', (e) => { if (e.persisted) { drawer.close(); card.close(); } });

	/** A panel over the page: focus stays inside, Escape and Back close it, focus returns where it was. */
	function layer(kind) {
		const L = { box: null, wrap: null };
		let from = null;
		const key = (e) => {
			if (e.key === 'Escape') { L.close(); return; }
			if (e.key !== 'Tab' || !L.box) { return; }
			const f = [...L.box.querySelectorAll('a[href],button:not([disabled]),input:not([tabindex="-1"]):not([disabled])')].filter((y) => y.offsetParent);
			if (!f.length) { return; }
			if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
		};
		L.show = (opener) => {
			if (L.box) { return; }
			from = opener || document.activeElement;
			L.box = h('div', { class: 'aps-' + kind + '__box', role: 'dialog', 'aria-modal': 'true', tabindex: '-1' });
			L.wrap = h('div', { class: 'aps aps-' + kind }, h('div', { class: 'aps__back', onclick: kind === 'card' ? null : () => L.close() }), L.box);
			document.body.append(L.wrap);
			document.documentElement.classList.add('aps-open');
			document.addEventListener('keydown', key);
			if (!step) { try { history.pushState({ aps: 1 }, ''); step = true; } catch (e) { step = false; } }
			const w = L.wrap;
			requestAnimationFrame(() => requestAnimationFrame(() => w.classList.add('is-on')));
		};
		L.close = () => {
			if (!L.box) { return; }
			const w = L.wrap, gone = L.gone;
			L.box = L.wrap = null;
			w.classList.remove('is-on');
			w.inert = true;
			setTimeout(() => w.remove(), 480);
			if (!drawer.box && !card.box) { document.documentElement.classList.remove('aps-open'); }
			document.removeEventListener('keydown', key);
			if (from && from.focus) { from.focus({ preventScroll: true }); }
			letGo();
			if (gone) { gone(); }
		};
		return L;
	}

	const drawer = layer('drawer');
	drawer.open = (opener) => { lang = spoken(); drawer.show(opener); drawer.fill(); drawer.box.focus({ preventScroll: true }); };
	drawer.fill = () => {
		const b = drawer.box;
		if (!b) { return; }
		b.lang = lang; b.dir = lang === 'fa' ? 'rtl' : 'ltr';
		b.setAttribute('aria-label', t('cart_t'));
		const lines = cart.map((id) => {
			const p = pack(id);
			return h('li', null, h('a', { class: 'aps-line__c', href: p.url, tabindex: '-1', 'aria-hidden': 'true' }, h('img', { src: p.img, alt: '', width: 84, height: 141 })), h('div', { class: 'aps-line__t' }, h('h3', null, h('a', { href: p.url }, p.title)), h('p', null, howMany(p)), price(p.irt, p.usd)), link(t('remove'), () => { cart = cart.filter((x) => x !== id); saveCart(); }));
		});
		// What isn't in the cart yet, one press away.
		const rest = BOOT.packs.filter((p) => cart.indexOf(p.id) < 0 && S.owned.indexOf(p.id) < 0).slice(0, 3);
		const more = cart.length && rest.length ? h('div', { class: 'aps-more' }, h('h3', null, t('more_t')), h('ul', null, rest.map((p) => h('li', null, h('a', { href: p.url }, p.title), price(p.irt, p.irt ? 0 : p.usd), link(t('add'), () => { cart.push(p.id); saveCart(); }))))) : '';
		b.replaceChildren(
			h('header', null, h('h2', null, t('cart_t')), h('div', { class: 'aps-tools' }, flip(() => drawer.fill()), x(() => drawer.close()))),
			cart.length ? h('div', { class: 'aps-lines' }, h('ul', null, lines), more) : h('div', { class: 'aps-empty' }, h('p', null, t('cart_empty')), h('a', { class: 'aps-btn', href: BOOT.shop }, t('cart_see'), icon('arrow'))),
			cart.length ? h('footer', null, h('p', { class: 'aps-total' }, h('span', null, t('total')), price(sum('irt'), sum('usd'), 'aps-price--big')), h('button', { class: 'aps-btn', type: 'button', onclick: () => { const ids = cart.slice(); drawer.close(); card.open(buy, document.querySelector('[data-cart-open]'), ids); } }, t('checkout'), icon('arrow')), h('p', { class: 'aps-fine' }, t('cart_note'))) : '');
	};

	/** The room: the packs stand on a line at one side, lit from behind; the questions are at the other. */
	const card = layer('card');
	card.open = (scr, opener, ids) => {
		card.show(opener);
		if (!card.wrap.querySelector('.aps-stage')) {
			const mark = document.querySelector('.logo svg'), on = (ids || []).map(pack).filter(Boolean);
			card.sum = on.length ? h('p', { class: 'aps-stage__p' }) : null;
			card.wrap.prepend(h('div', { class: 'aps-stage', 'aria-hidden': 'true' }, mark ? mark.cloneNode(true) : null, h('div', { class: 'aps-stage__on', 'data-n': Math.min(4, on.length) }, on.slice(0, 4).map((p) => h('img', { src: p.img, alt: '', width: 620, height: 1040 }))), card.sum));
		}
		warm();
		scr();
	};
	let clock = 0;
	card.gone = () => { clearInterval(clock); };

	const x = (fn) => h('button', { class: 'aps-x', type: 'button', 'aria-label': t('close'), onclick: fn }, icon('close'));
	/** The word that changes the language on the spot. */
	const flip = (again) => h('button', { class: 'aps-flip', type: 'button', lang: lang === 'fa' ? 'en' : 'fa', onclick: () => { lang = lang === 'fa' ? 'en' : 'fa'; keep.set('ap-lang', lang); again(); } }, t('other'));

	/** Where screens are drawn: the room, or the sign-in place on the account page. */
	let host = null;
	const place = () => host || card.box;

	/** A fresh screen. o: title, para, step [n, of], again (to redraw in the other language) */
	function screen(o, ...kids) {
		clearInterval(clock);
		const b = place();
		if (!b) { return; }
		b.lang = lang; b.dir = lang === 'fa' ? 'rtl' : 'ltr';
		if (host) { page.lang = b.lang; page.dir = b.dir; page.parentNode.classList.toggle('is-rtl', lang === 'fa'); }
		b.setAttribute('aria-label', o.title);
		b.replaceChildren(h('div', { class: 'aps-top' }, h('p', null, o.step ? t('step', num(o.step[0]), num(o.step[1])) : ''), h('div', { class: 'aps-tools' }, o.again ? flip(o.again) : null, host ? null : x(() => card.close()))), h('div', { class: 'aps-scr' }, h('header', null, h('h2', null, h('span', null, o.title)), o.para ? h('p', { class: 'aps-p' }, o.para) : null), h('div', { class: 'aps-do' }, ...kids)));
		if (!host && card.sum) { card.sum.lang = lang; card.sum.dir = b.dir; card.sum.replaceChildren(h('span', null, t('total')), price(way === 'paypal' ? 0 : sum('irt'), way === 'rial' ? 0 : sum('usd'), 'aps-price--big')); }
		b.scrollTop = 0;
		const f = b.querySelector('[data-first]') || b.querySelector('.aps-scr input:not([tabindex="-1"]), .aps-scr button');
		if (f && (!host || o.focus)) { f.focus({ preventScroll: true }); }
	}
	/** A name can be in either alphabet: the side it starts from follows the first letter, and the page's language while it's empty. */
	const nameBox = (at) => { const i = h('input', Object.assign({ class: 'aps-in', maxlength: 60 }, at)), side = () => { i.dir = i.value.trim() ? 'auto' : lang === 'fa' ? 'rtl' : 'ltr'; }; i.addEventListener('input', side); side(); return i; };
	const field = (label, name, at) => { const id = 'aps-' + name; return h('div', { class: 'aps-f' }, h('label', { for: id }, label), h('input', Object.assign({ class: 'aps-in', id, name, required: true }, at))); };
	const errLine = () => h('p', { class: 'aps-err', role: 'alert', hidden: true });
	const say = (el, e, ok) => { el.textContent = e ? (e.message || e) : ''; el.hidden = !e; el.classList.toggle('is-ok', !!ok); };
	const busy = (b, on) => { b.disabled = on; b.classList.toggle('is-busy', on); };
	const link = (label, fn) => h('button', { class: 'aps-link', type: 'button', onclick: fn }, label);

	/* ================================================================ buying */

	let way = ''; // rial | paypal
	let coupon = '';
	const typed = { name: '', phone: '', email: '' };

	/** Where "Checkout" starts. */
	async function buy() {
		await session;
		const r = BOOT.pay.rial && sum('irt') > 0, p = BOOT.pay.paypal && sum('usd') > 0;
		if (!cart.length) { card.close(); return; }
		if (!r && !p) { screen({ title: t('closed_t'), para: BOOT.support ? t('closed_m', ltr(BOOT.support)) : t('closed_p'), again: buy }); return; }
		if (S.me) { way = way || (S.me.region === 'ir' && r ? 'rial' : p ? 'paypal' : 'rial'); pay(); return; }
		if (r && p) { how(); } else { choose(r ? 'rial' : 'paypal'); }
	}
	function how() {
		way = '';
		const one = (m, title, sub, much, name) => h('button', { class: 'aps-way', type: 'button', 'data-first': m === 'rial', onclick: () => choose(m) }, h('b', null, title), much, h('small', null, sub), h('img', { src: BOOT.marks[m], alt: name, height: 24 }));
		screen({ title: t('how_t'), para: t('how_p'), step: [1, 4], again: how }, h('div', { class: 'aps-ways' }, one('rial', t('t_rial'), t('t_rial_p'), price(sum('irt'), 0), 'Sepal'), one('paypal', t('t_usd'), t('t_usd_p'), price(0, sum('usd')), 'PayPal')), h('p', { class: 'aps-foot' }, h('span', null, t('have')), link(t('signin'), () => signin(buy))));
	}
	/** Toman speaks Persian, dollars speak English. */
	function choose(m) { way = m; lang = m === 'rial' ? 'fa' : 'en'; keep.set('ap-lang', lang); if (S.me) { pay(); } else { details(); } }

	function details() {
		const ir = way === 'rial', cap = captcha(), err = errLine();
		const go = h('button', { class: 'aps-btn', type: 'submit' }, t('send'));
		const form = h('form', { novalidate: true },
			h('div', { class: 'aps-f' }, h('label', { for: 'aps-name' }, t('f_name')), nameBox({ id: 'aps-name', name: 'name', required: true, autocomplete: 'name', value: typed.name })),
			ir ? field(t('f_phone'), 'phone', { type: 'tel', inputmode: 'tel', autocomplete: 'tel', dir: 'ltr', placeholder: '0912 345 6789', value: typed.phone }) : null,
			field(t('f_email'), 'email', { type: 'email', inputmode: 'email', autocomplete: 'email', dir: 'ltr', value: typed.email }),
			h('input', { class: 'aps-hp', name: 'website', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' }), cap.el, err, go,
			h('p', { class: 'aps-fine' }, t('terms_a'), h('a', { href: BOOT.terms + (lang === 'fa' ? '#fa' : ''), target: '_blank', rel: 'noopener' }, t('terms_b')), t('terms_c')));
		const hold = () => { ['name', 'phone', 'email'].forEach((k) => { if (form.elements[k]) { typed[k] = form.elements[k].value; } }); };
		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			hold(); say(err); busy(go, true);
			try {
				const d = await call('join/start', Object.assign({ region: ir ? 'ir' : 'intl', name: typed.name, phone: latin(typed.phone), email: latin(typed.email), website: form.elements.website.value }, cap.get(), await puzzle()));
				code({ d, send: (c) => call('join/code', { ticket: d.ticket, code: c }), again: async (mail) => call('join/again', Object.assign({ ticket: d.ticket, email: mail ? 1 : 0 }, await puzzle())), back: details, then: pay, steps: [3, 4] });
			} catch (er) {
				say(err, er); busy(go, false); warm();
				if (['name', 'phone', 'email'].indexOf(er.code) < 0) { cap.load(er.code === 'captcha'); } else { form.elements[er.code].focus(); }
			}
		});
		const both = BOOT.pay.rial && BOOT.pay.paypal;
		screen({ title: t('det_t'), para: t(ir ? 'det_ir' : 'det_intl'), step: [2, 4], again: () => { hold(); details(); } }, form,
			h('p', { class: 'aps-foot' }, both ? link(t(ir ? 'to_usd' : 'to_rial'), () => { hold(); choose(ir ? 'paypal' : 'rial'); }) : null, h('span', null, t('have') + ' ', link(t('signin'), () => signin(buy)))));
	}

	/** The code screen, for buying, signing in and confirming. o: d, send, again, back, then, steps */
	function code(o) {
		let d = o.d, left = d.wait || 0;
		const len = d.len || 6, sms = d.step ? d.step === 'sms' : d.channel === 'sms';
		const err = errLine(), inp = h('input', { class: 'aps-code', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: len, dir: 'ltr', 'aria-label': t('code_l'), 'data-first': true, style: '--n:' + len });
		const go = h('button', { class: 'aps-btn', type: 'submit' }, t('verify')), re = h('button', { class: 'aps-link', type: 'button' });
		const tick = () => { re.disabled = left > 0; re.textContent = left > 0 ? t('again_in', num(left)) : t('again'); left--; };
		const form = h('form', { novalidate: true }, h('div', { class: 'aps-codes' }, inp, h('span', { class: 'aps-cells', 'aria-hidden': 'true' }, Array.from({ length: len }, () => h('i')))), err, go);
		const cells = form.querySelectorAll('.aps-cells i');
		const draw = () => { inp.value = latin(inp.value).replace(/\D/g, '').slice(0, len); cells.forEach((c, i) => { c.textContent = num(inp.value[i] || ''); c.classList.toggle('is-at', i === Math.min(inp.value.length, len - 1)); }); };
		inp.addEventListener('input', () => { draw(); say(err); if (inp.value.length === len) { form.requestSubmit(); } });
		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			if (inp.value.length < len || go.disabled) { inp.focus(); return; }
			say(err); busy(go, true);
			try {
				const r = await o.send(inp.value);
				if (r.step) { code(Object.assign({}, o, { d: Object.assign({ ticket: d.ticket }, r) })); if (r.warn) { say(place().querySelector('.aps-err'), r.warn); } return; } // one more to prove (the email)
				if (r.me) { signed(r); }
				clearInterval(clock);
				o.then(r);
			} catch (er) { busy(go, false); inp.value = ''; draw(); say(err, er); inp.focus(); form.classList.remove('is-no'); void form.offsetWidth; form.classList.add('is-no'); if (er.code === 'join_over') { setTimeout(o.back, 1800); } }
		});
		const more = async (mail) => {
			re.disabled = true; say(err);
			try { const r = await o.again(mail); if (mail) { code(Object.assign({}, o, { d: Object.assign({}, d, r) })); return; } left = r.wait || 60; say(err, t('sent'), true); } catch (er) { left = er.wait || 5; say(err, er); }
			tick();
		};
		re.addEventListener('click', () => more(false));
		screen({ title: t(sms ? 'code_sms' : 'code_mail'), para: t('code_p', num(len), ltr(d.masked)) + (sms ? '' : ' ' + t('code_spam')), step: o.steps, focus: true, again: () => code(Object.assign({}, o, { d: Object.assign({}, d, { wait: Math.max(0, left) }) })) }, form,
			h('p', { class: 'aps-foot' }, re, o.back ? link(t('back'), o.back) : null, sms && o.mail !== false && o.steps ? link(t('by_mail'), () => more(true)) : null));
		if (d.swapped) { say(err, t('swapped'), true); d = Object.assign({}, d, { swapped: false }); }
		draw(); tick(); clock = setInterval(() => { if (left >= 0) { tick(); } }, 1000);
	}

	/** What is being bought, the discount code, the total, the button. */
	async function pay() {
		if (host) { host = null; }
		const ir = way === 'rial', cur = ir ? 'IRT' : 'USD';
		const list = h('ul', { class: 'aps-sum' }), box = h('div', { class: 'aps-cp' }), err = errLine(), go = h('button', { class: 'aps-btn aps-btn--pay', type: 'button', 'data-first': true });
		let q = null;
		const both = BOOT.pay.rial && BOOT.pay.paypal;
		const trust = ir && BOOT.trust ? h('a', { class: 'aps-trust', href: BOOT.trust.href, target: '_blank', rel: 'noopener', referrerpolicy: 'origin' }, h('img', { src: BOOT.trust.img, alt: t('trust'), referrerpolicy: 'origin' })) : null;
		screen({ title: t('pay_t'), step: [4, 4], again: pay }, list, box, err, go,
			BOOT.test[way] ? h('p', { class: 'aps-fine aps-fine--test' }, t('test')) : null, trust,
			h('p', { class: 'aps-foot' }, both ? link(t(ir ? 'to_usd' : 'to_rial'), () => { choose(ir ? 'paypal' : 'rial'); }) : null));
		const row = (a, b, cls) => h('li', { class: cls || '' }, h('span', null, a), h('div', null, b));
		const draw = () => {
			list.replaceChildren(...q.lines.map((l) => h('li', { class: 'aps-sum__l' }, h('img', { src: l.img, alt: '', width: 46, height: 77 }), h('span', null, h('strong', null, l.title), h('small', null, howMany(pack(l.id) || l))), h('b', null, money(l.price, cur)))),
				...(q.discount || q.tax ? [row(t('sub'), money(q.subtotal, cur))] : []),
				...(q.discount ? [row(t('off') + (q.coupon ? ' ' + ltr(q.coupon) : ''), '−' + money(q.discount, cur), 'is-off')] : []),
				...(q.tax ? [row(t('tax', num(q.tax_pct)), money(q.tax, cur))] : []),
				row(t('total'), price(ir ? q.total : 0, ir ? 0 : q.total, 'aps-price--big'), 'is-total'));
			q.owned.forEach((o) => list.append(h('li', { class: 'aps-sum__own' }, t('owned', o.title))));
			go.replaceChildren(q.total > 0 ? t(ir ? 'pay_rial' : 'pay_usd', money(q.total, cur)) : t('pay_free'));
			go.disabled = !q.lines.length;
			box.replaceChildren(coupon ? link(t('cp_off') + ' ' + ltr(coupon), () => { coupon = ''; get(); }) : link(t('cp_q'), () => {
				const i = h('input', { class: 'aps-in', dir: 'ltr', maxlength: 32, autocapitalize: 'characters', autocomplete: 'off', spellcheck: 'false', 'aria-label': t('cp_f'), placeholder: t('cp_f') });
				const b = h('button', { class: 'aps-btn aps-btn--line', type: 'submit' }, t('cp_go'));
				box.replaceChildren(h('form', { onsubmit: (e) => { e.preventDefault(); if (i.value.trim()) { get(i.value.trim(), b); } } }, i, b));
				i.focus();
			}));
		};
		const get = async (tryCode, b) => {
			say(err); if (b) { busy(b, true); }
			try { const r = await call('quote', { items: cart, method: way, coupon: tryCode || coupon }); q = r.quote; coupon = q.coupon; cart = cart.filter((id) => S.owned.indexOf(id) < 0 || q.owned.some((o) => o.id === id)); draw(); } catch (er) { if (b) { busy(b, false); } if (!q && coupon) { coupon = ''; get(); } say(err, er); }
		};
		go.addEventListener('click', async () => {
			say(err); busy(go, true);
			const label = go.textContent;
			try {
				const r = await call('checkout', { items: q.lines.map((l) => l.id), method: way, coupon, expect: q.total });
				go.textContent = t('going');
				keep.set('ap-lang', lang);
				location.assign(r.url);
				setTimeout(() => { busy(go, false); go.textContent = label; }, 12000);
			} catch (er) {
				busy(go, false);
				if (er.code === 'pay_phone') { own('phone', pay, '', t('ph_p')); return; }
				if (er.quote) { q = er.quote; draw(); }
				if (/^coupon/.test(er.code || '')) { coupon = ''; get().then(() => say(err, er)); return; }
				say(err, er);
			}
		});
		go.disabled = true; go.textContent = '…';
		if (!S.nonce) { details(); return; }
		get();
	}

	/* ================================================================ signing in */

	function signin(then) {
		const cap = captcha(), err = errLine(), go = h('button', { class: 'aps-btn', type: 'submit' }, t('send'));
		let was = typed.phone || typed.email;
		const form = h('form', { novalidate: true }, field(t('in_f'), 'target', { dir: 'ltr', autocomplete: 'username', inputmode: 'email', value: was }), cap.el, err, go);
		const done = () => { if (then) { then(); } else if (host) { const r = host.apDone; host = null; r(); } else { location.href = BOOT.account; } };
		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			was = latin(form.elements.target.value.trim());
			say(err); busy(go, true);
			const next = (d) => code({ d, send: (c) => call('login/code', { target: was, code: c }), again: async () => { const r = await call('login/send', Object.assign({ target: was, again: d.again }, await puzzle())); d.again = r.again; return r; }, back: () => signin(then), then: done, mail: false });
			try { next(await call('login/send', Object.assign({ target: was }, cap.get(), await puzzle()))); } catch (er) {
				if (er.box) { next(er.box); say(place().querySelector('.aps-err'), er); return; } // a code that went out before still works
				say(err, er); busy(go, false); warm(); cap.load(er.code === 'captcha');
			}
		});
		warm();
		screen({ title: t('in_t'), para: t('in_p'), again: () => { signin(then); } }, form, h('p', { class: 'aps-foot' }, t('in_new')));
	}

	/** Adding, changing or confirming the email or mobile on the account. */
	function own(kind, then, value, para) {
		const err = errLine(), go = h('button', { class: 'aps-btn', type: 'submit' }, t('send')), mail = kind === 'email';
		const form = h('form', { novalidate: true }, field(t(mail ? 'f_email' : 'f_phone'), kind, mail ? { type: 'email', inputmode: 'email', dir: 'ltr', value: value || '', autocomplete: 'email' } : { type: 'tel', inputmode: 'tel', dir: 'ltr', value: value || '', autocomplete: 'tel', placeholder: '0912 345 6789' }), err, go);
		form.addEventListener('submit', async (e) => {
			e.preventDefault();
			const v = latin(form.elements[kind].value.trim());
			say(err); busy(go, true);
			try {
				const ask = () => call('me/contact/send', { kind, value: v }), d = Object.assign({ channel: mail ? 'email' : 'sms' }, await ask());
				if (d.saved) { S.me = d.me; then(); return; }
				code({ d, send: (c) => call('me/contact/code', { kind, value: v, code: c }), again: ask, back: () => own(kind, then, v, para), then: (r) => { S.me = r.me; then(); } });
			} catch (er) { say(err, er); busy(go, false); }
		});
		screen({ title: t(mail ? 'em_t' : 'ph_t'), para: para || '', again: () => own(kind, then, form.elements[kind].value, para && t('ph_p')) }, form);
	}

	/* ================================================================ the account page */

	const page = document.getElementById('aps-account');
	if (page) { account(); }

	async function account() {
		const q = new URLSearchParams(location.search), res = q.get('pay') || '', order = (q.get('order') || '').replace(/[^A-Z0-9]/g, '');
		lang = keep.get('ap-lang') || (res ? guess : 'en');
		if (res === 'ok') { cart = []; keep.set('ap-cart', '[]'); coupon = ''; }
		await session;
		const turn = () => { page.lang = lang; page.dir = lang === 'fa' ? 'rtl' : 'ltr'; page.parentNode.classList.toggle('is-rtl', lang === 'fa'); };
		const said = { ok: 1, wait: 1, review: 1, failed: 1, cancel: 1, refused: 1 }[res] ? res : '';
		/** The top of the page: what happened to a payment, or simply hello. */
		const head = () => {
			const bad = ['failed', 'cancel', 'refused'].indexOf(said) >= 0;
			return h('header', { class: 'aps-hello' + (said ? ' is-' + said : '') }, h('div', { role: said ? 'status' : null }, h('h1', null, h('span', null, said ? t(said + '_t') : t('hello', S.me.name))), said ? h('p', null, t(said === 'ok' && !S.me ? 'ok_out' : said + '_p')) : null, said && order && said !== 'cancel' ? h('p', { class: 'aps-fine' }, t('a_order') + ' ' + ltr(order)) : null, bad && cart.length ? h('button', { class: 'aps-btn', type: 'button', onclick: (e) => card.open(buy, e.currentTarget, cart.slice()) }, t('try'), icon('arrow')) : null), S.me ? h('div', { class: 'aps-tools' }, flip(draw), S.out ? h('a', { class: 'aps-link', href: S.out, onclick: () => { keep.set('ap-in', null); } }, t('a_out')) : null) : null);
		};
		if (!S.me) {
			const box = h('div', { class: 'aps-inline' });
			page.replaceChildren(...[said ? head() : null, box].filter(Boolean));
			turn();
			page.parentNode.classList.add('is-out');
			box.apDone = () => {
				const lamp = page.parentNode.querySelector('[data-light]');
				page.parentNode.classList.remove('is-out');
				if (lamp) { lamp.dataset.hot = '.80,.46'; dispatchEvent(new Event('resize')); } // from behind the wall to where it stands for people who are in
				account();
			};
			host = box;
			signin();
			return;
		}
		let d;
		const draw = () => {
			turn();
			page.replaceChildren(head(), packsPart(d), h('div', { class: 'aps-two' }, ordersPart(d), h('div', null, detailsPart(draw), devicesPart(d, draw))));
		};
		try { d = await call('me'); } catch (e) { page.replaceChildren(h('p', { class: 'aps-err' }, e.message)); return; }
		S.me = d.me;
		draw();
		// The gateway's answer can be a few seconds late: look again by itself.
		if (res === 'wait' || res === 'review') {
			let n = 0;
			const look = setInterval(async () => { n++; try { d = await call('me'); if (d.orders.some((o) => o.code === order && o.status === 'paid')) { clearInterval(look); location.replace(BOOT.account + '?pay=ok&order=' + order); } } catch (e) { /* next time */ } if (n > 30) { clearInterval(look); } }, 6000);
		}
		if (res) { history.replaceState(history.state, '', location.pathname); }
	}

	function packsPart(d) {
		if (!d.packs.length) { return h('section', null, h('h2', null, t('a_packs')), h('p', { class: 'aps-p' }, t('a_none')), h('a', { class: 'aps-btn', href: BOOT.shop }, t('cart_see'), icon('arrow'))); }
		return h('section', null, h('h2', null, t('a_packs')), h('ul', { class: 'aps-mine' }, d.packs.map((p) => h('li', null, h('img', { src: p.img, alt: '', width: 620, height: 1040 }), h('div', null, h('h3', null, p.title), h('p', null, ltr([p.count, p.format].filter(Boolean).join(', '))), p.files.length ? h('ul', { class: 'aps-files' }, p.files.map((f) => {
			const msg = h('small', { role: 'status' }, ltr(f.size));
			const b = h('button', { class: 'aps-btn', type: 'button', 'aria-label': t('dl') + ' ' + f.name }, t('dl'), icon('down'));
			b.addEventListener('click', async () => { busy(b, true); try { const r = await call('me/file', { file: f.id }); location.assign(r.url); msg.textContent = t('dl_go'); } catch (e) { msg.textContent = e.message; msg.className = 'is-bad'; } setTimeout(() => busy(b, false), 2500); });
			return h('li', null, h('span', null, h('bdi', null, f.name), msg), b);
		})) : h('p', { class: 'aps-fine' }, t('soon')))))));
	}
	function ordersPart(d) {
		const day = (s) => new Date(s * 1000).toLocaleDateString(lang === 'fa' ? 'fa-IR' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' });
		return h('section', null, h('h2', null, t('a_orders')), d.orders.length ? h('ul', { class: 'aps-orders' }, d.orders.map((o) => h('li', null, h('div', null, h('b', null, o.items.join(', ')), h('small', null, h('span', null, day(o.when)), h('span', null, ltr(o.code)), o.ref ? h('span', null, t('ref') + ' ' + ltr(o.ref)) : null)), h('div', null, h('b', null, o.total ? money(o.total, o.cur) : ''), h('small', { class: 'is-' + o.status }, t('st_' + o.status)))))) : h('p', { class: 'aps-p' }, '—'));
	}
	function detailsPart(redraw) {
		const m = S.me, msg = errLine();
		const name = nameBox({ value: m.name, 'aria-label': t('f_name') }), save = h('button', { class: 'aps-btn aps-btn--line', type: 'submit' }, t('save'));
		const f = h('form', { class: 'aps-row', onsubmit: async (e) => { e.preventDefault(); busy(save, true); try { const r = await call('me', { name: name.value }); S.me = r.me; paint(); say(msg, t('saved'), true); } catch (er) { say(msg, er); } busy(save, false); } }, name, save);
		const line = (kind, v, ok) => h('div', { class: 'aps-who' }, h('span', null, h('small', null, t(kind === 'email' ? 'f_email' : 'f_phone')), h('b', { dir: 'ltr' }, v || t('none')), v && ok ? h('em', null, icon('check'), t('confirmed')) : null), link(t(!v ? 'add' : ok ? 'change' : 'confirm'), (e) => card.open(() => own(kind, () => { card.close(); redraw(); }, ok ? '' : v, kind === 'phone' ? t('ph_p') : ''), e.currentTarget)));
		return h('section', null, h('h2', null, t('a_det')), m.staff ? null : f, msg, line('email', m.email, m.email_ok), m.staff ? null : line('phone', m.phone, m.phone_ok));
	}
	function devicesPart(d, redraw) {
		const when = (s) => new Date(s * 1000).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-GB', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
		return h('section', null, h('h2', null, t('a_dev')), h('ul', { class: 'aps-dev' }, d.devices.map((v) => h('li', null, h('span', null, h('b', { dir: 'ltr' }, v.name), h('small', null, v.here ? t('a_here') : t('last') + ' ' + when(v.seen))), v.here ? null : link(t('a_rm'), async () => { try { const r = await call('me/device', { id: v.id }); d.devices = r.devices; } catch (e) { /* stays */ } redraw(); })))), d.devices.length > 1 ? link(t('a_all'), async () => { try { await call('me/out', { all: 1 }); } catch (e) { /* signed out or not, reload shows */ } keep.set('ap-in', null); location.reload(); }) : null);
	}

	/* ================================================================ the newsletter and the contact form */

	document.querySelectorAll('[data-news]').forEach((f) => {
		const msg = f.querySelector('[role="status"]'), b = f.querySelector('button');
		f.elements.email.addEventListener('focus', warm, { once: true });
		f.addEventListener('submit', async (e) => {
			e.preventDefault();
			lang = 'en';
			busy(b, true); msg.textContent = ''; msg.className = 'news__say';
			try { const r = await call('news', Object.assign({ email: latin(f.elements.email.value.trim()), website: f.elements.website.value }, await puzzle())); msg.textContent = r.message; f.elements.email.value = ''; } catch (er) { msg.textContent = er.message; msg.classList.add('is-bad'); }
			busy(b, false);
		});
	});
	document.querySelectorAll('[data-contact]').forEach((f) => {
		const msg = f.querySelector('[role="status"]'), b = f.querySelector('button[type="submit"]');
		lang = 'en';
		const cap = captcha();
		f.querySelector('[data-captcha]').replaceWith(cap.el);
		f.addEventListener('focusin', warm, { once: true });
		f.addEventListener('submit', async (e) => {
			e.preventDefault();
			lang = 'en';
			busy(b, true); msg.textContent = ''; msg.className = 'form__say';
			const v = (n) => f.elements[n].value;
			try { const r = await call('contact', Object.assign({ name: v('name'), email: latin(v('email').trim()), topic: v('topic'), body: v('body'), website: v('website') }, cap.get(), await puzzle())); msg.textContent = r.message; msg.classList.add('is-ok'); f.reset(); cap.load(); } catch (er) { msg.textContent = er.message; msg.classList.add('is-bad'); if (['name', 'email', 'message'].indexOf(er.code) < 0) { cap.load(); } }
			busy(b, false);
		});
	});

	paint();
})();
