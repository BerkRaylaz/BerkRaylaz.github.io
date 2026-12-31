// Home: a beam of light in the site's colours flows behind the name (WebGL, no library).
(function () {
  var box = document.getElementById('orbit'); if (!box) return;
  var cv = document.createElement('canvas'); cv.className = 'or-beam'; cv.setAttribute('aria-hidden', 'true');
  var gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var FS = `precision highp float;
uniform vec2 r; uniform float t, grow; uniform vec2 m;
uniform vec3 PAPER,TEAL,SUN,CORAL,LAST; uniform float dark;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y; float half_=.5*r.x/r.y;
  float tilt=half_>.6?.20:.34; float c=cos(tilt),s=sin(tilt); p=mat2(c,-s,s,c)*p; p.y+=.035;
  float x=p.x, u=x/max(half_,.45);
  float mid=.045*sin(x*2.1+t*.45)+.022*sin(x*4.3-t*.7);
  mid+=m.y*.10*exp(-pow((x-m.x)*2.6,2.));
  float spread=.035+.13*smoothstep(.05,1.1,abs(u));
  float d=abs(p.y-mid);
  float veil=exp(-pow(d/(.085+spread*.75),2.)); 
  float lines=0., hot=0.;
  for(int i=0;i<7;i++){
    float f=float(i), k=(f-3.)/3.;
    float y=mid+spread*(k*.75*sin(x*1.7+t*.3+f*.9)+.35*sin(x*(3.1+f*.35)-t*(.55+f*.06)+f*2.1));
    float e=abs(p.y-y), run=.55+.45*sin(x*5.-t*2.2+f*1.7);
    lines+=run*(.0016/(e+.0016)+.35*exp(-e*70.));
    hot+=run*exp(-pow(e/.0028,2.));
  }
  float core=exp(-pow(d/.011,2.)), pulse=.7+.3*sin(x*3.-t*1.8);
  float open=smoothstep(grow+.02,grow-.35,abs(u));
  vec3 hue=mix(TEAL,SUN,smoothstep(-1.05,-.35,u)); hue=mix(hue,CORAL,smoothstep(-.45,.35,u)); hue=mix(hue,LAST,smoothstep(.6,1.15,u));
  vec3 col=mix(PAPER,hue,clamp(veil*.30*pulse+exp(-pow(d/.06,2.))*.42*pulse+min(lines,1.6)*.46,0.,.92)*open);
  float calmMid=mix(1.,.28+.72*smoothstep(.30,.72,abs(u)),dark);
  col=mix(PAPER,col,mix(1.,.62+.38*smoothstep(.30,.72,abs(u)),dark));
  col=mix(col,vec3(1.,.985,.95),clamp(core*.95*pulse+hot*.5,0.,.9)*open*calmMid);
  col+=(hash(gl_FragCoord.xy)-.5)/255.*2.;
  gl_FragColor=vec4(col,1.);
}`;
  function sh(type, src) { var o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return gl.getShaderParameter(o, gl.COMPILE_STATUS) ? o : (console.warn(gl.getShaderInfoLog(o)), null); }
  var v = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), f = sh(gl.FRAGMENT_SHADER, FS); if (!v || !f) return;
  var pr = gl.createProgram(); gl.attachShader(pr, v); gl.attachShader(pr, f); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  var U = {}; ['r', 't', 'grow', 'm', 'PAPER', 'TEAL', 'SUN', 'CORAL', 'LAST', 'dark'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
  box.insertBefore(cv, box.firstChild);

  var time = 4, age = 0, last = 0, raf = 0, seen = true, on = false, mx = 0, my = 0, tx = 0, ty = 0, speed = 1, pause = box.querySelector('.or-pause');
  // colours: the light site's own, or those of the dark theme on <html>
  var css = getComputedStyle(document.documentElement), dark = document.documentElement.hasAttribute('data-theme');
  function rgb(name, light) { var h = (dark && css.getPropertyValue(name).trim()) || light; return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16) / 255; }); }
  [['PAPER', '--d-bg', '#faf8f4'], ['TEAL', '--d-b1', '#2e8094'], ['SUN', '--d-b2', '#ffc93d'], ['CORAL', dark ? '--d-b2' : '', '#ff6b4a'], ['LAST', '--d-b3', '#ffa044']].forEach(function (c) { gl.uniform3fv(U[c[0]], rgb(c[1], c[2])); });
  gl.uniform1f(U.dark, dark ? 1 : 0);
  function size() {
    var q = Math.min(window.devicePixelRatio || 1, 1.5) * 0.8;
    cv.width = Math.round(box.clientWidth * q); cv.height = Math.round(box.clientHeight * q); gl.viewport(0, 0, cv.width, cv.height);
  }
  function draw() {
    var g = calm ? 1 : Math.min(1, age / 1.6); g = 1 - Math.pow(1 - g, 3);
    gl.uniform2f(U.r, cv.width, cv.height); gl.uniform1f(U.t, time); gl.uniform1f(U.grow, g * 2.2); gl.uniform2f(U.m, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) {
    raf = 0; var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now;
    speed += ((pause && pause.getAttribute('aria-pressed') === 'true' ? 0 : 1) - speed) * Math.min(1, dt * 5);
    time += dt * speed; age += dt; mx += (tx - mx) * Math.min(1, dt * 4); my += (ty - my) * Math.min(1, dt * 4);
    draw(); if (seen && !document.hidden) raf = requestAnimationFrame(tick);
  }
  function wake() { if (on && !raf && !calm) { last = 0; raf = requestAnimationFrame(tick); } }
  function start() { on = true; if (calm) draw(); else wake(); }
  size(); age = 0; draw();
  addEventListener('resize', function () { size(); draw(); });
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    box.addEventListener('pointermove', function (e) { var b = box.getBoundingClientRect(); tx = (e.clientX - b.left - b.width / 2) / b.height; ty = Math.max(-1, Math.min(1, (b.height / 2 - (e.clientY - b.top)) / b.height * 2)); }, { passive: true });
    box.addEventListener('pointerleave', function () { ty = 0; });
  }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; if (seen) wake(); }).observe(box);
  document.addEventListener('visibilitychange', wake);
  cv.addEventListener('webglcontextlost', function () { cv.remove(); });
  if (window.wipeCovered) document.addEventListener('wipe:open', start, { once: true }); else start();
})();
