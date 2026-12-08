/*
 * The light: one lamp behind an edge, shining through the haze of a set, drawn live.
 *
 *   <canvas data-light data-hot=".76,.58" data-hot-s=".72,.36"></canvas>
 *
 * data-hot is where the lamp stands (from the left, from the top); data-hot-s the same on a
 * phone (or up to data-at pixels wide, where the page turns into one column earlier);
 * data-turn="-1" makes the edge fall to the right; data-power how strong it is.
 *
 * The edge leans 10 degrees, like the lettering on the packs. The picture has what film has:
 * grain at 24 frames a second, a little red halation where it is hottest, a lens streak.
 * It runs only while it is on screen, draws one still frame for people who prefer less
 * motion, and leaves the CSS picture underneath alone when WebGL is missing.
 */
(function () {
	'use strict';

	var VERT = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
	var FRAG = [
		'precision highp float;',
		'uniform vec2 r,hot,p;uniform float t,k,pw,turn,gs;',
		'float hash(vec2 v){vec3 q=fract(vec3(v.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}',
		'float noise(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);',
		'return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}',
		'float fbm(vec2 v){return noise(v)*.52+noise(v*2.07+11.)*.29+noise(v*4.21+5.)*.19;}',
		// light to colour, as on tungsten film: black, deep steel, steel, ice, white
		'vec3 film(float i){vec3 c=vec3(.0135,.0165,.0205);',
		'c=mix(c,vec3(.018,.048,.074),smoothstep(0.,.14,i));',
		'c=mix(c,vec3(.036,.132,.205),smoothstep(.09,.31,i));',
		'c=mix(c,vec3(.140,.345,.490),smoothstep(.25,.54,i));',
		'c=mix(c,vec3(.480,.715,.850),smoothstep(.47,.79,i));',
		'return mix(c,vec3(.935,.975,1.),smoothstep(.74,1.12,i));}',
		'void main(){',
		'vec2 at=vec2(hot.x+(p.x-.5)*.035,1.-hot.y);',
		'vec2 q=(gl_FragCoord.xy-at*r)/min(r.y,r.x*1.25);q.x*=turn;',
		'float ca=.98481,sa=.17365;',
		'float al=q.x*ca+q.y*sa,ac=-q.x*sa+q.y*ca;', // along the edge, above the edge
		'float run=al<0.?exp(al/.50):exp(-al/.95),core=exp(-al*al/(al<0.?.085:.20));',
		'float a=(run*.55+core*.52)*k;',
		// haze, slowly turning over, and the beams the lamp cuts in it from behind the edge
		'float h1=fbm(vec2(al*1.3-t*.020,ac*1.9+t*.028));',
		'float h2=fbm(vec2(al*3.4+t*.034,ac*4.4-t*.055)+h1*1.6);',
		'float smoke=.58+.84*h1*(.55+.90*h2);',
		'vec2 l0=vec2(al+.02,ac+.085);float an=atan(l0.x,l0.y),far=length(l0);',
		'float beam=.46+.54*noise(vec2(an*4.6+t*.018,3.))+.40*(noise(vec2(an*13.-t*.03,8.))-.5);',
		'float fan=core*.16+exp(-far/.36)*exp(-an*an/1.9)*beam*1.06;',
		'float up=(a*.62*exp(-max(ac,0.)/(.028+.115*a))+fan*k*smoothstep(-.004,.05,ac))*smoke;',
		'float dn=a*(.46*exp(min(ac,0.)/.0070)+.26*exp(min(ac,0.)/(.026+.070*a)))*(.66+.56*h1);',
		'float i=ac>0.?up:dn;',
		'i+=a*.50*exp(-abs(ac)/.0014);',
		'i+=core*k*.22*exp(-length(q*vec2(.55,1.))/.12);',
		'i+=k*.115*exp(-abs(q.y)/.0026)*exp(-abs(q.x)/.62);', // the lens draws a level streak through a hot lamp
		'i*=pw;',
		'vec3 c=film(i);',
		'c+=vec3(.260,.062,.020)*core*k*pw*exp(-abs(ac+.015)/.015)*.75;', // halation
		'vec2 g=floor(gl_FragCoord.xy/gs);float f=floor(t*24.);',
		'float n=hash(g+f*vec2(1.7,2.3))+hash(g*1.31+f*vec2(2.9,1.1)+9.)-1.;',
		'float l=dot(c,vec3(.3,.59,.11));',
		'c+=n*(.014+.092*sqrt(l)*(1.-.72*l));',
		'gl_FragColor=vec4(c,1.);}'
	].join('\n');

	var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	var kick = 0; // a cut in the picture makes the lamp jump

	function shader(gl, type, src) {
		var s = gl.createShader(type);
		gl.shaderSource(s, src);
		gl.compileShader(s);
		return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
	}
	/** A lamp being switched on: it catches twice, then holds. ms since the switch → 0..1 */
	function strike(ms) {
		if (ms < 90) { return 0; }
		if (ms < 140) { return 0.55; }
		if (ms < 250) { return 0.04; }
		if (ms < 320) { return 0.8; }
		if (ms < 400) { return 0.16; }
		return 1 - 0.62 * Math.exp(-(ms - 400) / 420);
	}

	function start(canvas) {
		if (canvas.apLight) { return; }
		var gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' });
		if (!gl) { return; }
		var v = shader(gl, gl.VERTEX_SHADER, VERT), f = shader(gl, gl.FRAGMENT_SHADER, FRAG);
		if (!v || !f) { return; }
		var prog = gl.createProgram();
		gl.attachShader(prog, v);
		gl.attachShader(prog, f);
		gl.linkProgram(prog);
		if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { return; }
		gl.useProgram(prog);
		gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
		gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
		var loc = gl.getAttribLocation(prog, 'a');
		gl.enableVertexAttribArray(loc);
		gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
		var u = {};
		['r', 't', 'k', 'pw', 'turn', 'hot', 'p', 'gs'].forEach(function (n) { u[n] = gl.getUniformLocation(prog, n); });

		var pair = function (name, els) { return (canvas.getAttribute(name) || els).split(',').map(Number); };
		var power = +canvas.getAttribute('data-power') || 1;
		var small = window.matchMedia('(max-width: ' + (+canvas.getAttribute('data-at') || 760) + 'px)');
		var quiet = canvas.hasAttribute('data-quiet') || still; // no switching on, just there
		var t0 = performance.now(), last = 0, raf = 0, seen = false, lost = false, born = 0, px = 0.5, tx = 0.5;

		function size() {
			var box = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
			var w = Math.max(2, Math.round(box.width * dpr)), h = Math.max(2, Math.round(box.height * dpr));
			var fit = Math.min(1, Math.sqrt(1350000 / (w * h)));
			w = Math.round(w * fit);
			h = Math.round(h * fit);
			if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; gl.viewport(0, 0, w, h); }
			var hot = small.matches ? pair('data-hot-s', canvas.getAttribute('data-hot') || '.74,.36') : pair('data-hot', '.76,.58');
			gl.uniform2f(u.r, w, h);
			gl.uniform2f(u.hot, hot[0], hot[1]);
			gl.uniform1f(u.turn, canvas.getAttribute('data-turn') === '-1' ? -1 : 1);
			gl.uniform1f(u.gs, Math.max(1, w / box.width * 1.15)); // grain of one size, whatever the screen
		}
		function draw(now) {
			var on = quiet ? 1 : strike(now - born);
			px += (tx - px) * 0.06;
			kick *= 0.72;
			gl.uniform1f(u.t, still ? 9 : (now - t0) / 1000 + 9);
			gl.uniform1f(u.k, on);
			gl.uniform1f(u.pw, power * (1 + kick * 0.5 + (still ? 0 : (Math.random() - 0.5) * 0.022))); // a lamp is never quite steady
			gl.uniform2f(u.p, px, 0);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
		}
		function tick(now) {
			raf = 0;
			if (!seen || lost || document.hidden) { return; }
			if (now - last > 40) { last = now; draw(now); }
			raf = requestAnimationFrame(tick);
		}
		function run() {
			if (lost) { return; }
			if (still || document.hidden) { // one finished frame: nobody is watching it move
				if (document.hidden) { born = performance.now() - 9000; }
				draw(performance.now());
				return;
			}
			if (!raf && seen) { raf = requestAnimationFrame(tick); }
		}

		canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; canvas.classList.remove('is-lit'); });
		new IntersectionObserver(function (es) {
			seen = es[es.length - 1].isIntersecting;
			if (seen && !born) { born = performance.now(); }
			run();
		}, { rootMargin: '60px' }).observe(canvas);
		if (window.ResizeObserver) {
			new ResizeObserver(function () { size(); if (born || still) { draw(performance.now()); } }).observe(canvas);
		} else {
			window.addEventListener('resize', size);
		}
		document.addEventListener('visibilitychange', run);
		if (!still && window.matchMedia('(hover: hover)').matches) {
			window.addEventListener('pointermove', function (e) { tx = e.clientX / Math.max(1, window.innerWidth); }, { passive: true });
		}
		size();
		canvas.apLight = true;
		canvas.classList.add('is-lit');
	}

	window.addEventListener('ap-cut', function () { kick = 1; });
	function all() { Array.prototype.forEach.call(document.querySelectorAll('canvas[data-light]'), start); }
	if (document.readyState === 'loading') { document.addEventListener('DOMContentLoaded', all); } else { all(); }
})();
