/* Runs before the page is drawn: marks that scripts work, so things that rise into place may start hidden. */
(function (d) {
	d.classList.add('js');
	// If the main script never arrives, nothing stays hidden.
	setTimeout(function () { if (!d.classList.contains('ready')) { d.classList.remove('js'); } }, 4000);
	// The dip between two pages simply doesn't play when one of them isn't ours (the bank's): that is no error.
	['pageswap', 'pagereveal'].forEach(function (n) {
		window.addEventListener(n, function (e) {
			var t = e.viewTransition;
			if (t) { ['ready', 'finished', 'updateCallbackDone'].forEach(function (k) { if (t[k] && t[k].catch) { t[k].catch(function () { /* nothing to do */ }); } }); }
		});
	});
})(document.documentElement);
