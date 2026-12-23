// A água de verdade da foto, com anéis onde a pessoa toca. Só mexe da borda da piscina para baixo.
const s = document.querySelector('.poca');
if (s && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const im = s.querySelector('img'), c = s.querySelector('canvas'), gl = c.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true });
  if (gl) (im.decode ? im.decode().catch(() => 0) : Promise.resolve()).then(() => {
    const sh = (t, x) => { const o = gl.createShader(t); gl.shaderSource(o, x); gl.compileShader(o); return o; }, p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;varying vec2 q;void main(){q=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}'));
    // u = ponto na foto (0..1, de cima para baixo). borda() é a linha da água medida na foto
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;varying vec2 q;uniform sampler2D f;uniform vec4 k;uniform float t,r;uniform vec3 g[10];
float borda(float x){return x<.26?mix(.735,.652,x/.26):x<.62?mix(.652,.640,(x-.26)/.36):mix(.640,.80,(x-.62)/.38);}
void main(){vec2 u=q*k.xy+k.zw;float m=smoothstep(0.,.035,u.y-borda(u.x));if(m<=0.){gl_FragColor=vec4(0.);return;}
float z=.35+1.5*(u.y-.64);vec2 n=vec2(0.);n+=.0011*vec2(sin(u.x*70./z+t*1.3)+sin(u.y*210.-t*1.7),sin(u.y*160./z+t*1.1));float br=0.;
for(int i=0;i<10;i++){vec3 d=g[i];float e=t-d.z;if(e<0.||e>4.)continue;vec2 v=(u-d.xy)*vec2(1.333,2.6);float l=length(v),R=e*.16,w=(l-R)/.022;float a=exp(-w*w*.5)*sin((l-R)*150.)*exp(-e*.95)*smoothstep(0.,.08,e+.05);n+=normalize(v+1e-5)*a*.011;br+=a*(-v.y/max(l,.001))*.30;}
vec2 b=clamp(u+n*m,vec2(.001),vec2(.999));vec3 o=texture2D(f,b).rgb+vec3(.75,.95,1.)*br*m;gl_FragColor=vec4(o*m,m);}`));
    gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return; gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const a = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [x, y] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, x, y); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    const U = n => gl.getUniformLocation(p, n), ut = U('t'), ug = U('g'), uk = U('k'), g = new Float32Array(30).fill(-99), t0 = performance.now(), agora = () => (performance.now() - t0) / 1000; let K, viva = true, n = 0, ult = 0;
    const mede = () => { const d = Math.min(devicePixelRatio || 1, 1.5), W = c.clientWidth, H = c.clientHeight, r = im.naturalWidth / im.naturalHeight, px = parseFloat(getComputedStyle(im).objectPosition) / 100; c.width = W * d; c.height = H * d; gl.viewport(0, 0, c.width, c.height); const e = Math.max(W / r, H), sx = W / (e * r), sy = H / e; K = [sx, sy, (1 - sx) * px, 1 - sy]; gl.uniform4f(uk, ...K); };
    const pinga = (x, y) => { const b = c.getBoundingClientRect(); g.set([(x - b.left) / b.width * K[0] + K[2], (y - b.top) / b.height * K[1] + K[3], agora()], n++ % 10 * 3); ult = agora(); };
    let lx = 0, ly = 0; c.addEventListener('pointerdown', e => pinga(e.clientX, e.clientY)); c.addEventListener('pointermove', e => { if (Math.hypot(e.clientX - lx, e.clientY - ly) > 70) { lx = e.clientX; ly = e.clientY; pinga(lx, ly); } });
    const pinta = () => { if (!viva) return; const t = agora(); if (t - ult > 4.5) { const b = c.getBoundingClientRect(); pinga(b.left + b.width * (.45 + .35 * Math.random()), b.top + b.height * (.72 + .14 * Math.random())); } gl.uniform1f(ut, t); gl.uniform3fv(ug, g); gl.drawArrays(gl.TRIANGLES, 0, 3); requestAnimationFrame(pinta); };
    new IntersectionObserver(x => { const v = x[0].isIntersecting; if (v && !viva) { viva = true; pinta(); } else viva = v; }).observe(s); mede(); addEventListener('resize', mede); ult = agora() - 4; pinta();
  });
}
