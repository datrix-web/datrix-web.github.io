import{$a as e,A as t,Er as n,Ga as r,Gt as i,Ln as a,Pi as o,Qi as s,Qr as c,Yt as l,co as u,eo as d,ir as f,j as p,ka as m,to as h}from"./three.core.js";import{o as g}from"./three.module.js";var _=`
uniform float uInkOn;
uniform sampler2D uInkField;
uniform vec2 uInkSize;
uniform vec2 uInkDoc;
uniform vec2 uInkView;
uniform float uInkScroll;
uniform float uInkTime;

const float INK_EDGE = 0.03;     // thickness of the visible edge
const float INK_RELIEF = 10.0;   // CSS px of surface height per unit thickness (sheen and rim slopes)
const vec3 INK_COLOR = vec3(0.02, 0.02, 0.025);
const vec3 INK_LIGHT = vec3(-0.5, 0.62, 0.6); // upper left, toward the viewer

vec4 inkCubic(float v) {
	vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v;
	vec4 s = n * n * n;
	float x = s.x;
	float y = s.y - 4.0 * s.x;
	float z = s.z - 4.0 * s.y + 6.0 * s.x;
	return vec4(x, y, z, 6.0 - x - y - z) * (1.0 / 6.0);
}

// Cubic B-spline from four bilinear taps: smooth contours from the coarse field.
vec4 inkSample(vec2 uv) {
	vec2 st = uv * uInkSize - 0.5;
	vec2 fxy = fract(st);
	st -= fxy;
	vec4 xc = inkCubic(fxy.x);
	vec4 yc = inkCubic(fxy.y);
	vec4 c = st.xxyy + vec2(-0.5, 1.5).xyxy;
	vec4 s = vec4(xc.xz + xc.yw, yc.xz + yc.yw);
	vec4 offset = (c + vec4(xc.yw, yc.yw) / s) / uInkSize.xxyy;
	vec4 s0 = textureLod(uInkField, offset.xz, 0.0);
	vec4 s1 = textureLod(uInkField, offset.yz, 0.0);
	vec4 s2 = textureLod(uInkField, offset.xw, 0.0);
	vec4 s3 = textureLod(uInkField, offset.yw, 0.0);
	float sx = s.x / (s.x + s.y);
	float sy = s.z / (s.z + s.w);
	return mix(mix(s3, s2, sx), mix(s1, s0, sx), sy);
}

float inkGrainHash(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float inkGrain(vec2 p) {
	vec2 i = floor(p);
	vec2 u = fract(p);
	u = u * u * (3.0 - 2.0 * u);
	return mix(
		mix(inkGrainHash(i), inkGrainHash(i + vec2(1.0, 0.0)), u.x),
		mix(inkGrainHash(i + vec2(0.0, 1.0)), inkGrainHash(i + vec2(1.0, 1.0)), u.x),
		u.y
	);
}

vec4 inkLayer(vec2 cssPx) {
	if (uInkOn < 0.5) return vec4(0.0);
	vec2 uv = vec2(cssPx.x, uInkScroll + uInkView.y - cssPx.y) / uInkDoc;
	if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return vec4(0.0);
	vec4 f = inkSample(uv);
	float h = f.r;
	if (h <= INK_EDGE * 0.5) return vec4(0.0);
	vec2 doc = uv * uInkDoc;

	// Thickness gradient per CSS px, y up.
	vec2 texel = uInkDoc / uInkSize;
	vec2 g = vec2(f.g / texel.x, -f.b / texel.y);
	float slope = max(length(g), 1e-5);

	// Tar grain in document space: sparse pores that cut through even thick tar, and a vertical dry-brush grain that
	// frays thin edges. The grain drifts very slowly, so the tar surface seems alive. The edge is about 1 CSS px wide.
	vec2 q = mat2(0.82, -0.57, 0.57, 0.82) * doc; // rotated, so pores do not line up with the noise grid
	// Sparse and small: pores read as grain in the tar, not as snow on it.
	float pore = 0.5 * smoothstep(0.94, 0.995, inkGrain(q / 1.6)) + smoothstep(0.9, 0.99, inkGrain(q / 3.4 + 11.0) * inkGrain(doc / 5.0 + 3.0) * 1.35);
	float brush = inkGrain(doc / vec2(1.3, 7.5) + vec2(0.0, uInkTime * 0.03));
	float threshold = INK_EDGE + 0.7 * pore * (1.0 - 0.7 * smoothstep(0.3, 1.0, h)) + 0.09 * brush;
	float cover = clamp((h - threshold) / (slope + 0.07) + 0.5, 0.0, 1.0);
	if (cover <= 0.0) return vec4(0.0);
	float inside = (h - INK_EDGE) / slope;
	float body = smoothstep(INK_EDGE, 0.08, h);
	float alpha = cover * mix(0.8, 1.0, body);

	// Dense, nearly matte tar: a faint highlight from the upper left on its relief, and a thin lit meniscus.
	vec3 n = normalize(vec3(-g * INK_RELIEF, 1.0));
	vec3 l = normalize(INK_LIGHT);
	float ndh = max(dot(n, normalize(l + vec3(0.0, 0.0, 1.0))), 0.0);
	float spec = 0.2 * pow(ndh, 70.0) + 0.02 * pow(ndh, 8.0);
	vec2 r = (cssPx / uInkView - vec2(0.3, 0.75)) * vec2(uInkView.x / uInkView.y, 1.0) * 0.8 + 1.8 * n.xy;
	float sheen = 0.025 * exp(-dot(r, r) * 1.6);
	float rim = smoothstep(0.2, 1.1, inside) * (1.0 - smoothstep(1.6, 3.2, inside));
	float lit = max(dot(-g / slope, normalize(l.xy)), 0.0);
	float meniscus = rim * 0.12 * lit * lit;

	float mottle = 0.8 + 0.5 * inkGrain(doc / 2.6 + 5.0);
	vec3 color = INK_COLOR * mottle * mix(1.6, 1.0, body) + vec3(0.9, 0.92, 0.95) * (spec + sheen + meniscus);
	return vec4(min(color, vec3(1.0)), alpha);
}
`,v={open:{flex:[[-.62,.08,.05],[-.65,.1,.06],[-.6,.12,.07],[-.52,.14,.08]],spread:[-.1,-.02,.07,.17],thumb:{angle:.78,curl:[.12,.15],lift:[-.2,0,0]},pitch:[.68,0],forearm:[.78,1.1],anchor:[.1,5,-1.6],face:0,print:1,contact:`press`},press:{flex:[[.02,0,0],[.02,0,0],[.02,0,0],[.02,0,0]],spread:[-.19,-.04,.13,.32],thumb:{angle:.86,curl:[.06,.03],lift:[.02,0,0]},pitch:[.3,0],forearm:[.9,1.1],anchor:[.1,5,-1.6],face:0,print:1},point:{flex:[[-.35,.1,.06],[1.45,1.65,.85],[1.48,1.68,.85],[1.45,1.65,.85]],spread:[-.06,0,.05,.1],thumb:{angle:.35,curl:[.8,.5],lift:[.6,.12,-.3]},pitch:[.82,.9],forearm:[.85,.95],anchor:[.1,5,-1.6],face:0,print:0},fist:{flex:[[1.45,1.65,.85],[1.45,1.67,.85],[1.47,1.67,.85],[1.47,1.62,.85]],spread:[-.05,0,.05,.1],thumb:{angle:.35,curl:[.8,.5],lift:[.35,.1,-.3]},pitch:[.12,0],forearm:[.9,1],anchor:[.1,5,-1.6],face:1,print:0},claw:{flex:[[-.2,1.12,1.15],[-.22,1.15,1.15],[-.2,1.12,1.12],[-.18,1.08,1.1]],spread:[-.28,-.06,.18,.44],thumb:{angle:.92,curl:[.35,.55],lift:[.25,.3,.45]},pitch:[.35,.25],forearm:[.85,1],anchor:[.1,5,-1.6],face:0,print:.4},grip:{flex:[[1.05,1.3,.7],[1.08,1.32,.7],[1.1,1.32,.7],[1.12,1.3,.7]],spread:[-.05,0,.05,.11],thumb:{angle:.32,curl:[.3,.25],lift:[.45,.25,.1]},pitch:[.15,.05],forearm:[.9,1],anchor:[.1,5,-1.6],face:1,print:0}},y={flex:0,spread:12,thumb:16,pitch:22,forearm:24,anchor:26,face:29,print:30};for(let e of Object.values(v)){let t=new Float32Array(31);e.flex.forEach((e,n)=>t.set(e,y.flex+n*3)),t.set(e.spread,y.spread),t.set([e.thumb.angle,...e.thumb.curl,...e.thumb.lift],y.thumb),t.set(e.pitch,y.pitch),t.set(e.forearm,y.forearm),t.set(e.anchor,y.anchor),t[y.face]=e.face,t[y.print]=e.print,e.vector=t}function b(e,t=new Float32Array(31),n=!1){t.fill(0);let r=0;for(let i in e){let a=e[i],o=v[i];if(!o||!(a>0))continue;let s=(n&&o.contact?v[o.contact]:o).vector;for(let e=0;e<31;e++)t[e]+=s[e]*a;r+=a}if(r===0)return t.set((n?v.press:v.open).vector),t;for(let e=0;e<31;e++)t[e]/=r;return t}var x=1.6,S=[.1,5,-1.6],C=[{name:`arm`,count:7,blend:1.5},{name:`palm`,count:8,blend:.8},{name:`thumb`,count:6,blend:.3},{name:`index`,count:5,blend:.16},{name:`middle`,count:5,blend:.16},{name:`ring`,count:5,blend:.16},{name:`pinky`,count:5,blend:.16},{name:`body`,count:2,blend:4}],w=0;for(let e of C)e.start=w,w+=e.count;var T=w,E=Object.fromEntries(C.map(e=>[e.name,e])),D=[`index`,`middle`,`ring`,`pinky`].map(e=>E[e]),O=E.palm.start,k=E.body.start,A=E.index.start+4,j=[[-1.4,1.95,1.2,-2.6,8.55,1.15],[-.3,2,1.25,-.72,8.95,1.2],[.75,1.9,1.2,1.15,8.55,1.13],[1.7,1.7,1.15,2.95,7.6,1.05],[-1.45,1.75,1.6,-3.05,4.5,1.3],[1.8,1.7,1.5,3.05,5.9,1.32],[-2.55,9.15,.85,2.85,8.1,.75],[-2.1,4.7,1.4,2.5,4.5,1.35]],M=.9,N=[[-1.45,-1.2,1.6,-1.4,-5,1.7],[1.45,-1.2,1.6,1.4,-5,1.7],[-1.4,-5,1.7,-1.75,-17.5,2.45],[1.4,-5,1.7,1.8,-17.5,2.5],[-1.75,-17.5,2.45,-1.5,-26.5,2.15],[1.8,-17.5,2.5,1.55,-26.5,2.2],[2.6,-.9,.8,2.6,-.9,.8]],P=[{mcp:[-2.6,8.55],len:[4.25,2.45,2.15],r:[.95,.84,.76,.72]},{mcp:[-.72,8.95],len:[4.7,2.85,2.3],r:[.97,.86,.77,.73]},{mcp:[1.15,8.55],len:[4.35,2.65,2.15],r:[.92,.82,.74,.7]},{mcp:[2.95,7.6],len:[3.35,1.9,1.95],r:[.82,.72,.66,.62]}],F={cmc:[-1.75,2],len:[4.5,3.15,2.65],r:[1.4,1.08,.95,.88]},I=[-2.3,6.4,.6],L=.18,ee=-.25,R=34,z=.5,B=.09,V={open:1},H=(e,t,n)=>Math.min(n,Math.max(t,e)),U=(e,t,n)=>e+(t-e)*n,te=(e,t,n)=>{let r=H((n-e)/(t-e),0,1);return r*r*(3-2*r)};function W(e,t,n,r,i,a,o){let s=Math.cos(t),c=Math.sin(t),l=r*s-i*c,u=r*c+i*s,d=Math.cos(e),f=Math.sin(e);a[o]=n*d-l*f,a[o+1]=n*f+l*d,a[o+2]=u}function ne({side:e=1,body:t=!0}={}){let n=e<0?-1:1,r=new Float32Array(T*8),i=new Float32Array(T*4),a=new Float32Array(T*4),o=new Float32Array(C.length*4),s=new Float32Array(8),c={a:i,b:a,bounds:o,detail:s,wrist:[0,0,0],elbow:[0,0,0],palm:[0,0,0],tip:[0,0,0],contact:0,forearmRoll:0,roll:0},l=[0,0,0],u=new Float32Array(31),d=new Float32Array(31),f={digit:0,sx:0,sy:1,bend:0,drift:0,angle:0,curl:0,lift:0,fingerT:0,spreadT:0},p=1,m=0;function h(e,t,n,i,a,o,s,c,l){let u=e*8;r[u]=t,r[u+1]=n,r[u+2]=i,r[u+3]=a,r[u+4]=o,r[u+5]=s,r[u+6]=c,r[u+7]=l}function g(){j.forEach(([e,t,n,r,i,a],o)=>{h(O+o,e,t,n-x,n,r,i,a-x,a)})}function _(){N.forEach(([e,t,n,r,i,a],o)=>h(E.arm.start+o,e,t,M,n,r,i,M,a))}function v(e,t){let n=f.fingerT;if(f.digit<0){let r=y.thumb;e>0&&(f.curl+=U(u[r+e],d[r+e],n)),f.lift+=U(u[r+3+e],d[r+3+e],n);let i=f.angle-f.curl,a=t+f.lift,o=Math.cos(a);l[0]=-Math.sin(i)*o,l[1]=Math.cos(i)*o,l[2]=-Math.sin(a);return}let r=y.flex+f.digit*3+e;f.bend+=U(u[r],d[r],n)+f.drift*(e===1?1.4:1);let i=t+f.bend,a=Math.cos(i);l[0]=f.sx*a,l[1]=f.sy*a,l[2]=-Math.sin(i)}function w(e,t,n,r){let i=t[0],a=t[1],o=n[0]-x;for(let t=0;t<3;t++){let s=t===0?n[0]:n[t]*.97,c=t===2?n[3]:n[t+1]*.97,u=t===2?r[2]-n[3]:r[t];v(t,Math.asin(H((s-c)/u,-1,1)));let d=i+l[0]*u,f=a+l[1]*u,p=o+l[2]*u;if(h(e+t*2,i,a,o,s,d,f,p,c),t<2){let r=n[t+1]*1.05;h(e+t*2+1,d,f,p,r,d,f,p,r)}i=d,a=f,o=p}}function ne(e,t,n,r){for(let i=0;i<4;i++){let a=P[i],o=d[y.spread+i],s=U(u[y.spread+i],o,f.spreadT)+e*.5*Math.sign(o||.01);f.digit=i,f.sx=Math.sin(s),f.sy=Math.cos(s),f.bend=0,f.drift=r*t*.05*Math.sin(n*(.7+i*.13)+i*1.9),w(D[i].start,a.mcp,a.r,a.len)}}function re(e,t,n){let i=y.thumb;f.digit=-1,f.angle=U(u[i],d[i],f.fingerT)+n*e*.03*Math.sin(t*.8+.6),f.curl=0,f.lift=0;let a=E.thumb.start;w(a,F.cmc,F.r,F.len);let o=a*8,s=I[2];h(a+5,U(r[o],r[o+4],.7),U(r[o+1],r[o+5],.7),U(r[o+2],r[o+6],.7)-U(r[o+3],r[o+7],.7)+s,s,I[0],I[1],s-x,s)}function ie(e,t,n,o,s,c,l){let u=e*8,d=e*4;W(t,n,r[u],r[u+1],r[u+2],i,d),W(t,n,r[u+4],r[u+5],r[u+6],a,d),i[d]=i[d]*l+o,i[d+1]=i[d+1]*l+s,i[d+2]=i[d+2]*l+c,i[d+3]=r[u+3]*l,a[d]=a[d]*l+o,a[d+1]=a[d+1]*l+s,a[d+2]=a[d+2]*l+c,a[d+3]=r[u+7]*l}function ae(e,t,n,r,o,s,c,l,u){i[e*4]=t,i[e*4+1]=n,i[e*4+2]=r,i[e*4+3]=o,a[e*4]=s,a[e*4+1]=c,a[e*4+2]=l,a[e*4+3]=u}function G(e,t,r,i){let a=(e[t]-r)*n,o=e[t+1]-i;e[t]=r+a*p-o*m,e[t+1]=i+a*m+o*p}function oe(){for(let e=0;e<C.length;e++){let t=C[e],n=t.start+t.count,r=0,s=0;for(let e=t.start;e<n;e++)r+=i[e*4]+a[e*4],s+=i[e*4+1]+a[e*4+1];r/=t.count*2,s/=t.count*2;let c=0;for(let e=t.start;e<n;e++){let t=e*4,n=i[t]-r,o=i[t+1]-s,l=a[t]-r,u=a[t+1]-s;c=Math.max(c,Math.sqrt(n*n+o*o)+i[t+3],Math.sqrt(l*l+u*u)+a[t+3])}o[e*4]=r,o[e*4+1]=s,o[e*4+2]=c,o[e*4+3]=t.blend}}return g(),_(),c.pose=function({x:e,y:o,press:h=0,presence:g=1,depth:_=0,roll:v=0,heading:x=0,scale:C=1,shape:w=V,anchor:j=0,time:N=0,liveliness:P=1,shoulder:F,thickness:I=1}){let se=H(h,0,1),ce=Math.max(h-1,0),K=te(0,1,se),le=1-K;f.fingerT=te(.1,.9,se),f.spreadT=te(.35,1,se),b(w,u,!1),b(w,d,!0),ne(ce,le,N,P),re(le,N,P);let ue=F?e+(F.x-e)*n:e+15,q=F?F.y:o-22,de=F?F.z:58,fe=e+(ue-e)*.4,pe=H(Math.atan2(fe-e,22),-.7,.7),J=H(pe*.5,-.3,.3)+v*n,Y=-U(u[y.pitch],d[y.pitch+1],K),me=-U(u[y.forearm],d[y.forearm+1],K),he=0,ge=0,_e=1/0;for(let e=0;e<3;e++){let t=(D[e].start+2)*8;he+=(r[t]+r[t+4])/6,ge+=(r[t+1]+r[t+5])/6,_e=Math.min(_e,(r[t+2]+r[t+6])/2-r[t+3])}let ve=U(u[y.face],d[y.face],K);W(J,Y,U(U(u[y.anchor],d[y.anchor],K),he,ve),U(U(u[y.anchor+1],d[y.anchor+1],K),ge,ve),U(U(u[y.anchor+2],d[y.anchor+2],K),_e,ve),l,0);let ye=H(j,0,1),be=l[0],xe=l[1],Se=A*8;W(J,Y,r[Se+4],r[Se+5],r[Se+6],l,0);let Ce=l[0],we=l[1],Te=l[2]-r[Se+7];be=U(be,Ce,ye),xe=U(xe,we,ye);let Ee=e-be*C,De=o-xe*C,Oe=1/0;for(let e=O;e<k;e++){let t=e*8;W(J,Y,r[t],r[t+1],r[t+2],l,0),Oe=Math.min(Oe,l[2]-r[t+3]),W(J,Y,r[t+4],r[t+5],r[t+6],l,0),Oe=Math.min(Oe,l[2]-r[t+7])}let ke=P*le*.12*(.5+.5*Math.sin(N*1.15)),X=U(L,ee,K)-ce*2+ke+(1-H(g,0,1))*R+_,Z=X-Oe*C;for(let e=E.arm.start;e<E.arm.start+E.arm.count;e++)ie(e,pe,me,Ee,De,Z,C);for(let e=O;e<k;e++)ie(e,J,Y,Ee,De,Z,C);W(pe,me,0,-26.5,M,l,0);let Ae=Ee+l[0]*C,je=De+l[1]*C,Me=Z+l[2]*C,Ne=E.body.start;t?(ae(Ne,Ae,je,Me,2.4*C,ue,q,de,4.4*C),t===`arm`?ae(Ne+1,ue,q,de,0,ue,q,de,0):ae(Ne+1,ue-16,q-15,de+10,19,ue-16,q-15,de+10,19)):(ae(Ne,Ae,je,Me,0,Ae,je,Me,0),ae(Ne+1,Ae,je,Me,0,Ae,je,Me,0));let{wrist:Pe,elbow:Fe,palm:Ie,tip:Le}=c;if(Pe[0]=Ee,Pe[1]=De,Pe[2]=Z,Fe[0]=Ae,Fe[1]=je,Fe[2]=Me,W(J,Y,S[0],S[1],S[2],l,0),Ie[0]=Ee+l[0]*C,Ie[1]=De+l[1]*C,Ie[2]=Z+l[2]*C,Le[0]=Ee+Ce*C,Le[1]=De+we*C,Le[2]=Z+Te*C,I!==1){let e=Math.max(0,I);for(let t=0;t<E.body.start;t++)i[t*4+2]=X+(i[t*4+2]-X)*e,a[t*4+2]=X+(a[t*4+2]-X)*e;t&&(i[E.body.start*4+2]=X+(i[E.body.start*4+2]-X)*e),Pe[2]=X+(Pe[2]-X)*e,Fe[2]=X+(Fe[2]-X)*e,Ie[2]=X+(Ie[2]-X)*e,Le[2]=X+(Le[2]-X)*e}if(p=Math.cos(x),m=Math.sin(x),n<0||x!==0){for(let t=0;t<T;t++)G(i,t*4,e,o),G(a,t*4,e,o);G(Pe,0,e,o),G(Fe,0,e,o),G(Ie,0,e,o),G(Le,0,e,o)}W(J,Y,1,0,0,l,0);let Re=(l[0]*n*p-l[1]*m)*C,ze=(l[0]*n*m+l[1]*p)*C;W(J,Y,0,1,0,l,0);let Be=(l[0]*n*p-l[1]*m)*C,Ve=(l[0]*n*m+l[1]*p)*C,He=Re*Ve-ze*Be,Ue=Math.abs(He)>.05;s[0]=Ie[0],s[1]=Ie[1],s[2]=Ue?Ve/He:0,s[3]=Ue?-Be/He:0,s[4]=Ue?-ze/He:0,s[5]=Ue?Re/He:0;let We=Ue?U(u[y.print],d[y.print],K):0;return s[6]=z*H((1.25-h)/.15,0,1)*We,s[7]=B*We,oe(),c.contact=X,c.forearmRoll=pe*n+x,c.roll=J*n+x,c},c}var re=e=>Number.isInteger(e)?`${e}.0`:`${e}`;function ie(e,t){let n=Math.max(.4,e.blend*.6);return`
	{
		float bd = length(p - uBound[${t}].xy) - uBound[${t}].z;
		float gs = bd;
		if (bd < ${re(e.blend+1.5)}) gs = shapeGroup(${e.start}, ${e.start+e.count}, ${re(e.blend)}, ${re(n)}, p, W, Zs, Rs);
		g${t} = gs;
	}`}function ae(){let e=Object.fromEntries(C.map((e,t)=>[e.name,t]));return`
uniform vec4 uA[${T}];
uniform vec4 uB[${T}];
uniform vec4 uBound[${C.length}];
uniform vec4 uDetail[2];

float smin(float a, float b, float k) {
	float h = max(k - abs(a - b), 0.0) / k;
	return min(a, b) - h * h * k * 0.25;
}

// Signed distance to the convex hull of two disks (2D round cone with arbitrary endpoints).
float roundCone(vec2 p, vec2 a, vec2 b, float r1, float r2) {
	vec2 ba = b - a;
	float l2 = dot(ba, ba);
	float rr = r1 - r2;
	float a2 = l2 - rr * rr;
	if (a2 <= 1e-5) return r1 > r2 ? length(p - a) - r1 : length(p - b) - r2;
	float il2 = 1.0 / l2;
	vec2 pa = p - a;
	float y = dot(pa, ba);
	float z = y - l2;
	vec2 xv = pa * l2 - ba * y;
	float x2 = dot(xv, xv);
	float y2 = y * y * l2;
	float z2 = z * z * l2;
	float k = sign(rr) * rr * rr * x2;
	if (sign(z) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2;
	if (sign(y) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1;
	return (sqrt(x2 * a2 * il2) + y * rr) * il2 - r1;
}

// Smooth union of primitives [i0, i1). It also accumulates the local axis depth and radius, weighted
// toward the primitives the pixel sits deepest inside and, mildly, toward the glass. The skin depth is
// rebuilt from those in handSample(), so overlapping primitives read as one smooth, inflated surface.
float shapeGroup(int i0, int i1, float k, float reach, vec2 p, inout float W, inout float Zs, inout float Rs) {
	float S = 1e4;
	for (int i = i0; i < i1; i++) {
		vec4 A = uA[i];
		vec4 B = uB[i];
		float s = roundCone(p, A.xy, B.xy, A.w, B.w);
		S = smin(S, s, k);
		vec2 ba = B.xy - A.xy;
		float l2 = dot(ba, ba);
		float t = l2 > 1e-8 ? clamp(dot(p - A.xy, ba) / l2, 0.0, 1.0) : 0.0;
		float axisZ = mix(A.z, B.z, t);
		// Capped preference for the surface nearer the glass: far shapes still own the pixels they cover.
		float weight = -s / reach - min(axisZ, 8.0) * 0.5;
		if (weight < -60.0) continue;
		float w = exp(min(weight, 40.0));
		W += w;
		Zs += w * axisZ;
		Rs += w * mix(A.w, B.w, t);
	}
	return S;
}


void handSample(vec2 p, out float S, out float depth) {
	float W = 0.0;
	float Zs = 0.0;
	float Rs = 0.0;
	${C.map((e,t)=>`float g${t};`).join(` `)}
	${C.map(ie).join(``)}
	S = smin(g${e.palm}, g${e.thumb}, 1.1);
	S = smin(S, g${e.index}, 0.45);
	S = smin(S, g${e.middle}, 0.45);
	S = smin(S, g${e.ring}, 0.45);
	S = smin(S, g${e.pinky}, 0.45);
	S = smin(S, g${e.arm}, 2.0);
	S = smin(S, g${e.body}, 3.0);
	depth = 60.0;
	if (W > 1e-30) {
		// Skin rises from the axis depth at the silhouette to full radius a little inside it.
		float radius = Rs / W;
		float inside = 1.0 - clamp(-S / (radius * 0.6), 0.0, 1.0);
		depth = Zs / W - radius * sqrt(1.0 - inside * inside);
	}
	// The contact print stays fully black: skin past the glass counts as touching it.
	depth = max(depth, 0.0);
}
`}var G=[0,.45,1.1,2.2,4,7,12,21,36,62],oe=.035,se=.13,ce=.05,K=e=>ce+.95*Math.exp(-((e/22)**2)),le=(e,t=0)=>oe*(1-t)+se*(1-.5*t)*e,ue=[{layers:[1,2,3,4],scale:1/2},{layers:[5,6,7,8],scale:1/8},{layers:[9],scale:1/16}],q=e=>Number.isInteger(e)?`${e}.0`:`${e}`,de=`
in vec3 position;
void main() {
	gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,fe=`
// Skin depth (cm) of a mask texel (coverage, coverage * nearness).
float maskDepth(vec2 mask) {
	return clamp(-${q(4)} * log2(max(mask.y, 1e-12) / max(mask.x, 1e-4)), 0.0, ${q(64)});
}
uniform float uLayerZ[${G.length}];
// Continuous layer index of a depth: piecewise linear between layer depths.
float layerCoord(float z) {
	for (int i = 0; i < ${G.length-1}; i++) {
		if (z < uLayerZ[i + 1]) return float(i) + max(z - uLayerZ[i], 0.0) / (uLayerZ[i + 1] - uLayerZ[i]);
	}
	return ${q(G.length-1)};
}
`,pe=`
in vec3 position;
uniform vec4 uRect;
void main() {
	gl_Position = vec4(mix(uRect.xy, uRect.zw, position.xy), 0.0, 1.0);
}
`;function J(){return`
precision highp float;
uniform float uPxToCm;
uniform float uInky;
out vec4 fragColor;
${ae()}
void main() {
	vec2 p = gl_FragCoord.xy * uPxToCm;
	float S;
	float depth;
	handSample(p, S, depth);
	float coverage = clamp(0.5 - S / uPxToCm, 0.0, 1.0);
	float nearness = exp2(-clamp(depth, 0.0, ${q(64)}) / ${q(4)});
	float ink = uInky * coverage * clamp((0.6 - depth) / 0.4, 0.0, 1.0);
	fragColor = vec4(coverage, coverage * nearness, ink, coverage);
}
`}var Y=`
precision highp float;
uniform sampler2D uMask;
uniform vec2 uTarget;
uniform int uTaps;
uniform vec4 uLayer;
out vec4 fragColor;
${fe}
void main() {
	vec2 cell = 1.0 / uTarget;
	vec2 origin = (gl_FragCoord.xy - 0.5) * cell;
	float n = float(uTaps);
	vec4 acc = vec4(0.0);
	for (int j = 0; j < uTaps; j++) {
		for (int i = 0; i < uTaps; i++) {
			vec2 mask = texture(uMask, origin + (vec2(i, j) + 0.5) / n * cell).rg;
			if (mask.r < 1e-4) continue;
			float u = layerCoord(maskDepth(mask));
			acc += mask.r * max(vec4(0.0), 1.0 - abs(u - uLayer));
		}
	}
	fragColor = acc / (n * n);
}
`,me=`
precision highp float;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform vec2 uDirection;
uniform vec4 uSigma;
uniform int uRadius;
out vec4 fragColor;
void main() {
	vec2 uv = gl_FragCoord.xy * uTexel;
	vec2 stepUv = uDirection * uTexel;
	vec4 inv = 1.0 / (2.0 * uSigma * uSigma);
	vec4 sum = vec4(0.0);
	vec4 total = vec4(0.0);
	for (int i = -uRadius; i <= uRadius; i++) {
		float x = float(i);
		vec4 w = exp(-x * x * inv);
		sum += w * texture(uSource, uv + stepUv * x);
		total += w;
	}
	fragColor = sum / total;
}
`,he=`
precision highp float;
uniform sampler2D uMask;
uniform sampler2D uLayersA;
uniform sampler2D uLayersB;
uniform sampler2D uLayersC;
uniform vec2 uSizeA;
uniform vec2 uSizeB;
uniform vec2 uSizeC;
uniform vec2 uCanvas;
uniform float uPixelRatio;
uniform float uFog0;
uniform vec4 uFogA;
uniform vec4 uFogB;
uniform float uFogC;
uniform vec3 uGlass;
uniform vec3 uInk;
uniform vec3 uRedGlass;
uniform vec3 uRedInk;
uniform vec3 uRedFog;
uniform float uRed;
uniform float uBroken;
// Halo: centre in CSS px (origin bottom-left), radius in CSS px, strength.
uniform vec4 uHalo;
out vec4 fragColor;
${fe}
${_}

vec4 cubicWeights(float v) {
	vec4 n = vec4(1.0, 2.0, 3.0, 4.0) - v;
	vec4 s = n * n * n;
	float x = s.x;
	float y = s.y - 4.0 * s.x;
	float z = s.z - 4.0 * s.y + 6.0 * s.x;
	return vec4(x, y, z, 6.0 - x - y - z) * (1.0 / 6.0);
}

// Cubic B-spline upsampling from four bilinear taps: no blocky stair-steps from the small targets.
vec4 bicubic(sampler2D tex, vec2 uv, vec2 size) {
	vec2 st = uv * size - 0.5;
	vec2 fxy = fract(st);
	st -= fxy;
	vec4 xc = cubicWeights(fxy.x);
	vec4 yc = cubicWeights(fxy.y);
	vec4 c = st.xxyy + vec2(-0.5, 1.5).xyxy;
	vec4 s = vec4(xc.xz + xc.yw, yc.xz + yc.yw);
	vec4 offset = (c + vec4(xc.yw, yc.yw) / s) / size.xxyy;
	vec4 s0 = texture(tex, offset.xz);
	vec4 s1 = texture(tex, offset.yz);
	vec4 s2 = texture(tex, offset.xw);
	vec4 s3 = texture(tex, offset.yw);
	float sx = s.x / (s.x + s.y);
	float sy = s.z / (s.z + s.w);
	return mix(mix(s3, s2, sx), mix(s1, s0, sx), sy);
}

float hash12(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
	vec2 i = floor(p);
	vec2 u = fract(p);
	u = u * u * (3.0 - 2.0 * u);
	float a = hash12(i);
	float b = hash12(i + vec2(1.0, 0.0));
	float c = hash12(i + vec2(0.0, 1.0));
	float d = hash12(i + vec2(1.0, 1.0));
	return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

void main() {
	vec2 uv = gl_FragCoord.xy / uCanvas;
	float aspect = uCanvas.x / uCanvas.y;
	vec2 css = gl_FragCoord.xy / uPixelRatio;
	float calm = 1.0 - uBroken;

	vec2 mask = texture(uMask, uv).rg;
	float contact = mask.r * max(0.0, 1.0 - layerCoord(maskDepth(mask)));
	float nearDark = contact * uFog0 + dot(bicubic(uLayersA, uv, uSizeA), uFogA);
	float dark = nearDark;
	dark += dot(bicubic(uLayersB, uv, uSizeB), uFogB);
	dark += bicubic(uLayersC, uv, uSizeC).r * uFogC;
	dark = clamp(dark, 0.0, 1.0);

	// Backlight behind the pane: brightest a little above centre, falling off toward the corners.
	vec2 q = (uv - vec2(0.46, 0.64)) * vec2(aspect * 0.72, 1.0);
	float light = exp(-dot(q, q) * 1.15);
	float mottle = (valueNoise(css / 210.0) + 0.5 * valueNoise(css / 90.0 + 7.3) - 0.75) * calm;

	// Halo: the glass stays white satin around the pointer, with a soft edge and a faint glow beyond it.
	float haloDistance = length(css - uHalo.xy);
	// Soft Gaussian edge: white at the pointer, about a fifth left at the radius, gone by 1.5 radius.
	float halo = uHalo.w * exp(-haloDistance * haloDistance / max(uHalo.z * uHalo.z * 0.6, 1.0));
	float glow = uHalo.w * exp(-haloDistance * haloDistance / max(uHalo.z * uHalo.z * 2.2, 1.0));
	float red = uRed * (1.0 - halo);
	float white = (1.0 - red) * calm;

	vec3 glass = mix(
		uGlass * (0.86 + 0.14 * light + 0.02 * mottle),
		uRedGlass * (0.52 + 0.48 * light) * (1.0 + 0.05 * mottle),
		red
	);
	glass += red * glow * 0.07 * vec3(1.0, 0.55, 0.55);
	// No glass: red fog, darker toward the edges.
	vec3 fog = uRedFog * (0.5 + 0.5 * light);
	vec3 base = mix(glass, fog, uBroken);

	// Pressed skin reads very slightly warm in the darkest contact (calm white glass only).
	vec3 inkTone = mix(uInk + vec3(0.013, 0.004, -0.002) * contact * white, uRedInk, max(red, uBroken));

	// Near-opaque reads as solid black; the curve keeps faint, far halos luminous.
	vec3 color = mix(base, inkTone, pow(dark, 1.4));
	// Backlit skin: thin, near silhouette edges let a faint warm light through.
	float rim = clamp(nearDark * (1.0 - nearDark) * 4.0, 0.0, 1.0) * (1.0 - dark * 0.5);
	color *= 1.0 + vec3(0.05, 0.016, -0.008) * rim * white;

	// The ink dissolves while the glass turns red, so the frenzy, the halo and the red glass stay visible.
	float inkFade = calm * (1.0 - smoothstep(0.0, 0.85, uRed));
	if (inkFade > 0.0) {
		vec4 ink = inkLayer(css);
		color = mix(color, ink.rgb, ink.a * inkFade);
	}

	float grain = (hash12(gl_FragCoord.xy) - 0.5) * 0.034 + (valueNoise(css / 1.7) - 0.5) * 0.022;
	color += grain * (0.55 + 0.45 * (1.0 - dark)) * calm;
	fragColor = vec4(color, 1.0);
}
`;function ge(e,t,n){let r=1/0,i=1/0,a=-1/0,o=-1/0;for(let n=0;n+3<e.length;n+=4){let s=e[n+2];if(!(s>0))continue;let c=s+Math.max(e[n+3],0)+2+t;r=Math.min(r,e[n]-c),i=Math.min(i,e[n+1]-c),a=Math.max(a,e[n]+c),o=Math.max(o,e[n+1]+c)}return n[0]=r,n[1]=i,n[2]=a,n[3]=o,a>r&&o>i}function _e(e,t,n,r,i){let a=2*t/n,o=2*t/r;return i[0]=Math.max(e[0]*a-1,-1),i[1]=Math.max(e[1]*o-1,-1),i[2]=Math.min(e[2]*a-1,1),i[3]=Math.min(e[3]*o-1,1),i[2]>i[0]&&i[3]>i[1]}var ve={deposit:.2,depositRate:32,yield:.3,diffusion:3,growth:.35,shock:.37,cfl:26},ye=(e,t,n)=>Math.min(n,Math.max(t,e));function be(e,t,n=2048){let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(2048,n),o=ye(Math.round(r/4),64,512),s=Math.max(16,Math.round(o*i/r));return s>a&&(s=a,o=Math.max(16,Math.round(a*r/i))),{width:o,height:s}}function xe(e,t,n=60,r=3){let i=1/n,a=e+Math.max(0,Math.min(t,1)),o=Math.min(r,Math.floor(a/i+1e-9));return a-=o*i,o===r&&(a=Math.min(a,i)),{steps:o,accumulator:Math.max(0,a)}}function Se(e){return ye(420*Math.sqrt(Math.max(1,e)/6e3),180,560)}function Ce(e,t){return Math.min(ve.cfl,t/Se(e)/ve.shock)}var we=`
in vec3 position;
void main() {
	gl_Position = vec4(position.xy, 0.0, 1.0);
}
`,Te=`
float inkHash(vec2 p) {
	vec3 p3 = fract(vec3(p.xyx) * 0.1031);
	p3 += dot(p3, p3.yzx + 33.33);
	return fract((p3.x + p3.y) * p3.z);
}

float inkNoise(vec2 p) {
	vec2 i = floor(p);
	vec2 u = fract(p);
	u = u * u * (3.0 - 2.0 * u);
	return mix(
		mix(inkHash(i), inkHash(i + vec2(1.0, 0.0)), u.x),
		mix(inkHash(i + vec2(0.0, 1.0)), inkHash(i + vec2(1.0, 1.0)), u.x),
		u.y
	);
}
`,Ee=`
precision highp float;
uniform sampler2D uOld;
uniform float uKeep;
uniform vec2 uSize;
uniform vec2 uDoc;
out vec4 fragColor;
${Te}
// Drip lanes: narrow vertical lanes fixed in the document. Stored as 1 - lane (lateral mobility): tar spreads
// sideways outside the lanes and runs down inside them, so drips stay thin.
float inkLane(vec2 p) {
	return smoothstep(0.55, 0.72, inkNoise(vec2(p.x / 9.0, p.y / 700.0) + 17.0));
}
void main() {
	vec2 uv = gl_FragCoord.xy / uSize;
	float h = uKeep > 0.5 ? textureLod(uOld, uv, 0.0).r : 0.0;
	fragColor = vec4(h, 0.0, 0.0, 1.0 - inkLane(uv * uDoc));
}
`,De=`
precision highp float;
uniform sampler2D uState;
uniform sampler2D uMask;
uniform vec2 uSize;
uniform vec2 uDoc;
uniform vec2 uView;
uniform float uScrollY;
uniform float uDt;
uniform float uDeposit;
uniform float uSpread;
uniform float uGravity;
uniform float uDiffusion;
uniform float uGrowth;
uniform float uYield;
uniform float uPrint;
uniform float uPrintRate;
uniform float uTime;
uniform float uSeed;
out vec4 fragColor;
${Te}

// Lateral flux between two cells: mobility h^2 of the thicker cell, zero below a soft yield (degenerate, so fronts
// stay sharp: a cell passes ink on only once it is thick itself), low across drip lanes so drips stay thin.
float face(vec4 a, vec4 b) {
	float m = min(max(a.r, b.r), 1.0); // capped: pooled ink above 1 must not break the explicit step
	return (0.15 + 0.85 * min(a.a, b.a)) * smoothstep(0.2, 0.45, m) * m * m * (b.r - a.r);
}

// Thickness that leaves a cell downward in one step: n (h - yield)^1.5, at most half the cell. Narrow drip lanes
// (fixed in the document) run fast; elsewhere tar barely creeps. A gate that slides down the lane over time makes
// each drip stall and go on (stick-slip), so drips crawl at uneven speeds and new ones start from the masses.
float runoff(vec4 s, vec2 doc) {
	float lane = 1.0 - s.a;
	float e = clamp(s.r - uYield + 0.15 * lane, 0.0, 0.8); // lanes yield earlier: masses drip from their lower edge
	float gate = smoothstep(0.3, 0.62, inkNoise(vec2(doc.x / 9.0 + 3.1, doc.y / 46.0 - uTime * 0.45)));
	float n = 0.3 + lane * (0.1 + 0.9 * gate);
	return min(uGravity * uDt * n * e * sqrt(e), 0.5 * s.r);
}

float maskAt(vec2 view) {
	vec2 uv = view / uView;
	if (any(lessThan(uv, vec2(0.0))) || any(greaterThan(uv, vec2(1.0)))) return 0.0;
	return textureLod(uMask, uv, 0.0).b;
}

void main() {
	ivec2 c = ivec2(gl_FragCoord.xy);
	ivec2 last = ivec2(uSize) - 1;
	vec4 s = texelFetch(uState, c, 0);
	vec4 l = texelFetch(uState, ivec2(max(c.x - 1, 0), c.y), 0);
	vec4 r = texelFetch(uState, ivec2(min(c.x + 1, last.x), c.y), 0);
	vec4 u = texelFetch(uState, ivec2(c.x, max(c.y - 1, 0)), 0);
	vec4 d = texelFetch(uState, ivec2(c.x, min(c.y + 1, last.y)), 0);
	vec2 doc = (vec2(c) + 0.5) / uSize * uDoc;
	float h = s.r;

	if (uSpread > 0.5) {
		float lateral = uDiffusion * uDt * (face(s, l) + face(s, r) + face(s, u) + face(s, d));
		float inflow = c.y > 0 ? runoff(u, doc - vec2(0.0, uDoc.y / uSize.y)) : 0.0;
		float outflow = c.y < last.y ? runoff(s, doc) : 0.0;
		// Pushed logistic growth (slow while thin) toward a slightly uneven carrying thickness.
		float capacity = 1.0 + 0.24 * (inkNoise(doc / 95.0 + 5.3) - 0.5) + 0.1 * (inkNoise(doc / 38.0 + 2.1) - 0.5);
		float growth = uGrowth * uDt * h * h * h / (h * h + 0.09) * (1.0 - h / capacity);
		h += lateral + inflow - outflow + growth;
	}

	if (uDeposit > 0.5) {
		vec2 view = vec2(doc.x, uView.y - (doc.y - uScrollY));
		vec2 q = 0.25 * uDoc / uSize;
		float cover = 0.25 * (
			maskAt(view + vec2(-q.x, -q.y)) + maskAt(view + vec2(q.x, -q.y)) +
			maskAt(view + vec2(-q.x, q.y)) + maskAt(view + vec2(q.x, q.y))
		);
		// Each print breaks up differently (the seed changes every half second): vertical finger streaks, gaps and
		// uneven thickness. Ink lands thicker on drip lanes, so drips leave the masses within seconds. Sparse drops
		// land near the print.
		vec2 seed = vec2(fract(uSeed * 0.6180339) * 97.0, fract(uSeed * 0.4142136) * 61.0);
		float streak = 0.75 * inkNoise(doc / vec2(7.0, 26.0) + seed) + 0.25 * inkNoise(doc / 3.2 + seed.yx);
		float mass = inkNoise(doc / 26.0 + seed * 1.3);
		float keep = smoothstep(0.24, 0.38, streak) * smoothstep(0.12, 0.3, mass);
		float target = uPrint * clamp(cover, 0.0, 1.0) * keep * (0.75 + 0.9 * mass) * (1.0 + 0.9 * (1.0 - s.a));
		float near = 0.25 * (
			maskAt(view + vec2(-14.0, -10.0)) + maskAt(view + vec2(14.0, -10.0)) +
			maskAt(view + vec2(-10.0, 16.0)) + maskAt(view + vec2(10.0, 16.0))
		);
		float drop = step(0.965, inkHash(floor(doc / 7.0) + seed)) * step(0.05, near) * (1.0 - step(0.5, cover));
		target = max(target, 0.26 * drop);
		h += max(target - h, 0.0) * (1.0 - exp(-uPrintRate * uDt));
	}

	fragColor = vec4(clamp(h, 0.0, 1.5), 0.5 * (r.r - l.r), 0.5 * (d.r - u.r), s.a);
}
`;function Oe(e,t){return new u(e,t,{type:l,format:c,minFilter:a,magFilter:a,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1})}function ke(e,t){return new o({glslVersion:i,vertexShader:we,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1})}function X(r){let i={uInkOn:{value:0},uInkField:{value:null},uInkSize:{value:new e(1,1)},uInkDoc:{value:new e(1,1)},uInkView:{value:new e(1,1)},uInkScroll:{value:0},uInkTime:{value:0}},a=new s,o=new n(-1,1,1,-1,0,1),c=new p;c.setAttribute(`position`,new t(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let l=new f(c);l.frustumCulled=!1,a.add(l);let u=new e(1,1),d=new e(1,1),m=ke(Ee,{uOld:{value:null},uKeep:{value:0},uSize:{value:u},uDoc:{value:d}}),h=ke(De,{uState:{value:null},uMask:{value:null},uSize:{value:u},uDoc:{value:d},uView:{value:i.uInkView.value},uScrollY:{value:0},uDt:{value:1/60},uDeposit:{value:0},uSpread:{value:0},uGravity:{value:0},uDiffusion:{value:ve.diffusion},uGrowth:{value:ve.growth},uYield:{value:ve.yield},uPrint:{value:ve.deposit},uPrintRate:{value:ve.depositRate},uTime:{value:0},uSeed:{value:0}}),g=null,_=0,v=!1,y=!1,b=0;function x(e,t){l.material=e,r.setRenderTarget(t),r.render(a,o)}function S(e,t){let n=r.getRenderTarget();x(e,t),r.setRenderTarget(n)}function C(){g.reverse(),i.uInkField.value=g[0].texture}function w(e,t){let n=h.uniforms;n.uState.value=g[0].texture,n.uDeposit.value=+!!e,n.uSpread.value=+!!t,(e||t)&&(b+=1/60),n.uTime.value=b%4096,n.uSeed.value=Math.floor(b*2)%4096,i.uInkTime.value=b%4096,x(h,g[1]),C()}function T(){let e=r.getRenderTarget();w(!1,!1),r.setRenderTarget(e),y=!1}return{uniforms:i,get active(){return v},resize(e,t){d.set(Math.max(1,e),Math.max(1,t)),i.uInkDoc.value.copy(d);let n=be(d.x,d.y,r.capabilities.maxTextureSize);if(h.uniforms.uGravity.value=Ce(d.y,n.height),g&&n.width===u.x&&n.height===u.y)return;let a=g;if(u.set(n.width,n.height),i.uInkSize.value.copy(u),g=[Oe(u.x,u.y),Oe(u.x,u.y)],m.uniforms.uOld.value=a?a[0].texture:null,m.uniforms.uKeep.value=a&&v?1:0,S(m,g[0]),m.uniforms.uOld.value=null,i.uInkField.value=g[0].texture,a)for(let e of a)e.dispose();(v||!a)&&T()},step(e,{mask:t,scrollY:n=0,viewWidth:a=1,viewHeight:o=1,deposit:s=!1,spread:c=!1}={}){if(i.uInkScroll.value=n,i.uInkView.value.set(Math.max(1,a),Math.max(1,o)),!g)return;let l=!!(s&&t),u=!!(c&&v);if(!l&&!u){_=0,y&&T();return}let d=xe(_,e);if(_=d.accumulator,d.steps===0)return;let f=h.uniforms;f.uMask.value=l?t:null,f.uScrollY.value=n;let p=r.getRenderTarget();for(let e=0;e<d.steps;e++)w(l,u);r.setRenderTarget(p),f.uMask.value=null,y=!0,l&&(v=!0),i.uInkOn.value=+!!v},clear(){v=!1,_=0,y=!1,i.uInkOn.value=0,g&&(m.uniforms.uKeep.value=0,S(m,g[0]))},dispose(){if(c.dispose(),m.dispose(),h.dispose(),g)for(let e of g)e.dispose();g=null,i.uInkField.value=null,i.uInkOn.value=0}}}var Z={DURATION:2.2,FADE_SHARE:.3,REDUCED_FADE:.4,PERSPECTIVE:900,MAX_DEPTH:800,GRAVITY:2400,GRAVITY_DELAY:.25,MAX_DELAY:.18,PUSH:700,SOFTEN:80},{DURATION:Ae,FADE_SHARE:je,REDUCED_FADE:Me,PERSPECTIVE:Ne,MAX_DEPTH:Pe,GRAVITY:Fe,GRAVITY_DELAY:Ie,MAX_DELAY:Le,PUSH:Re,SOFTEN:ze}=Z,Be=2,Ve=40,He=20;function Ue({centroid:e},t,n,r=Math.random){let i=e[0]-t.x,a=e[1]-t.y,o=Math.hypot(i,a),s=o>1?Math.atan2(a,i):r()*Math.PI*2,c=Re*ze/(o+ze)+60,l=1-o/n,u=r()*Math.PI*2,d=[Math.cos(u),Math.sin(u),(r()-.5)*1.2],f=Math.hypot(...d);return{delay:o/n*Le,vx:Math.cos(s)*c,vy:Math.sin(s)*c-120*l,vz:200+700*(.5*r()+.5*l),axis:d.map(e=>e/f),spin:(1+r()*3)*(r()<.5?-1:1)}}function We(e,t,n,r=!1){let i=e.cloneNode(!0);i.removeAttribute(`id`);for(let e of i.querySelectorAll(`[id]`))e.removeAttribute(`id`);return Object.assign(i.style,{position:`absolute`,width:`${t.width}px`,margin:`0`,boxSizing:`border-box`,transform:``}),r||Array.from(e.children).forEach((e,t)=>{let r=e.getBoundingClientRect();if(r.bottom>-40&&r.top<n+Ve)return;let a=getComputedStyle(e),o=[`paddingTop`,`paddingBottom`,`borderTopWidth`,`borderBottomWidth`].reduce((e,t)=>e+parseFloat(a[t]),0);Object.assign(i.children[t].style,{contentVisibility:`hidden`,containIntrinsicHeight:`${Math.max(0,r.height-o)}px`})}),i}function Ge({root:e,page:t,cells:n,impact:r}){let i=Math.max(1,...n.map(e=>Math.hypot(e.centroid[0]-r.x,e.centroid[1]-r.y))),a=null,o=[],s=null,c=0,l=!1;function u({polygon:e,centroid:t}){let{dpr:n,pageRect:o,template:s}=a,c=e.map(e=>e[0]),l=e.map(e=>e[1]),u={x:Math.floor(Math.min(...c))-2,y:Math.floor(Math.min(...l))-2};u.width=Math.ceil(Math.max(...c))+2-u.x,u.height=Math.ceil(Math.max(...l))+2-u.y;let d=document.createElement(`div`);d.setAttribute(`aria-hidden`,`true`),d.inert=!0,Object.assign(d.style,{position:`fixed`,left:`${u.x}px`,top:`${u.y}px`,width:`${u.width}px`,height:`${u.height}px`,overflow:`hidden`,visibility:`hidden`,clipPath:`polygon(${e.map(([e,t])=>`${e-u.x}px ${t-u.y}px`).join(`, `)})`,transformOrigin:`${t[0]-u.x}px ${t[1]-u.y}px`,pointerEvents:`none`});let f=document.createElement(`canvas`);f.width=Math.ceil(u.width*n),f.height=Math.ceil(u.height*n),Object.assign(f.style,{position:`absolute`,left:`0`,top:`0`,width:`${u.width}px`,height:`${u.height}px`}),Ke(f,u,e);let p=s.cloneNode(!0);return p.style.left=`${o.left-u.x}px`,p.style.top=`${o.top-u.y}px`,d.append(f,p),{element:d,glass:f,content:p,box:u,cy:t[1],top:Math.min(...l),...Ue({centroid:t},r,i),gone:!1}}function d(e){if(s||l)return!0;if(!a){let e=t.getBoundingClientRect(),n=window.innerHeight;a={width:document.documentElement.clientWidth,height:n,dpr:Math.min(window.devicePixelRatio||1,Be),pageRect:e,template:We(t,e,n)}}for(let r=0;r<e&&o.length<n.length;r++){let e=u(n[o.length]);(o.at(-1)?.element??t).after(e.element),o.push(e)}return o.length>=n.length}function f(){for(let e of o)e.element.remove();o=[],a=null}function p(){if(!l){l=!0,cancelAnimationFrame(c);for(let e of o)e.element.style.willChange=``;f(),s?.resolve()}}function m({canvas:e,reducedMotion:r=!1}){if(s)return s;if(l)return{done:Promise.resolve(),dispose:p};let i=t.getBoundingClientRect();if(a){let e=i.left-a.pageRect.left,t=i.top-a.pageRect.top;if(a.width!==document.documentElement.clientWidth||a.height!==window.innerHeight||Math.abs(i.width-a.pageRect.width)>.5||Math.abs(e)>He||Math.abs(t)>He)f();else if(e||t){a.pageRect=i;for(let e of o)e.content.style.left=`${i.left-e.box.x}px`,e.content.style.top=`${i.top-e.box.y}px`}}d(n.length);let u=e.getBoundingClientRect(),m=e.width/(u.width||1),h=e.height/(u.height||1);for(let{glass:t,box:n,element:r}of o){if(e.width&&e.height){let r=t.getContext(`2d`);r.globalCompositeOperation=`destination-over`,r.drawImage(e,(n.x-u.left)*m,(n.y-u.top)*h,n.width*m,n.height*h,0,0,t.width,t.height)}r.style.visibility=``,r.style.willChange=`transform, opacity`}let g;s={done:new Promise(e=>g=e),dispose:p,resolve:g};let _=a.height,v=0;function y(e){v||=e;let t=(e-v)/1e3;if(r){for(let e of o)e.element.style.opacity=Math.max(0,1-t/Me);if(t>=Me)return p()}else{let e=0;for(let n of o){if(n.gone)continue;let r=t-n.delay;if(r>0){let e=Math.max(0,r-Ie),t=n.vx*r,i=n.vy*r+.5*Fe*e*e,a=Pe*(1-Math.exp(-n.vz*r/Pe)),[o,s,c]=n.axis,{style:l}=n.element;l.transform=`perspective(${Ne}px) translate3d(${t}px, ${i}px, ${a}px) rotate3d(${o}, ${s}, ${c}, ${n.spin*r}rad)`;let u=Ne/(Ne-a);if(r>.3&&n.cy+i+(n.top-n.cy)*u>_){n.gone=!0,l.display=`none`;continue}}let i=(t/Ae-(1-je))/je;n.element.style.opacity=i>0?Math.max(0,1-i):``,e++}if(!e||t>=Ae)return p()}c=requestAnimationFrame(y)}return c=requestAnimationFrame(y),s}return{build:d,fire:m,dispose:p}}function Ke(e,t,n){let r=e.getContext(`2d`);r.save(),r.scale(e.width/t.width,e.height/t.height),r.beginPath(),n.forEach(([e,n],i)=>r[i?`lineTo`:`moveTo`](e-t.x,n-t.y)),r.closePath(),r.lineJoin=`round`,r.strokeStyle=`rgba(0,0,0,0.22)`,r.lineWidth=7,r.stroke(),r.strokeStyle=`rgba(255,255,255,0.6)`,r.lineWidth=3,r.stroke(),r.restore()}var qe=e=>Number.isInteger(e)?`${e}.0`:`${e}`,Je=`
in vec3 position;
in vec2 aCentroid;
in vec4 aMotion;
in vec4 aSpin;
uniform float uTime;
uniform float uMotion;
uniform vec2 uView;
out vec2 vPixel;
out float vEdge;

vec3 rotateAxis(vec3 p, vec3 axis, float angle) {
	float c = cos(angle);
	float s = sin(angle);
	return p * c + cross(axis, p) * s + axis * dot(axis, p) * (1.0 - c);
}

void main() {
	float t = max(uTime - aMotion.w, 0.0) * uMotion;
	float fall = max(t - ${qe(Z.GRAVITY_DELAY)}, 0.0);
	vec3 move = vec3(
		aMotion.x * t,
		aMotion.y * t + 0.5 * ${qe(Z.GRAVITY)} * fall * fall,
		${qe(Z.MAX_DEPTH)} * (1.0 - exp(-aMotion.z * t / ${qe(Z.MAX_DEPTH)}))
	);
	vec3 p = rotateAxis(vec3(position.xy - aCentroid, 0.0), aSpin.xyz, aSpin.w * t) + move;
	float w = max(1.0 - p.z / ${qe(Z.PERSPECTIVE)}, 0.05);
	// screen = centroid + p.xy / w, written in clip space with w so the texture lookups stay perspective-correct.
	vec2 scale = vec2(2.0, -2.0) / uView;
	gl_Position = vec4((aCentroid * scale + vec2(-1.0, 1.0)) * w + p.xy * scale, 0.0, w);
	vPixel = position.xy;
	vEdge = position.z;
}
`,Ye=`
precision highp float;
uniform sampler2D uGlass;
uniform sampler2D uPage;
uniform float uPageOn;
uniform vec2 uPageOffset;
uniform vec2 uPageSize;
uniform vec2 uView;
uniform float uOpacity;
in vec2 vPixel;
in float vEdge;
out vec4 fragColor;

void main() {
	vec3 color = texture(uGlass, vec2(vPixel.x, uView.y - vPixel.y) / uView).rgb;
	float px = max(fwidth(vEdge), 1e-3);
	// The edge of the CSS shards: a 3.5 px dark band (22%) under a 1.5 px bright line (60%), inside the cut.
	color = mix(color, vec3(0.0), 0.22 * (1.0 - smoothstep(3.0, 4.0, vEdge)));
	color = mix(color, vec3(1.0), 0.6 * (1.0 - smoothstep(1.0, 2.0, vEdge)));
	if (uPageOn > 0.0) {
		vec2 at = vPixel - uPageOffset;
		vec4 page = texture(uPage, vec2(at.x, uPageSize.y - at.y) / uPageSize);
		color = mix(color, page.rgb, page.a);
	}
	// Soft outer edge in screen pixels, half covered on the cut: no stair-steps while the shard turns.
	float coverage = clamp(0.5 + vEdge / px, 0.0, 1.0);
	fragColor = vec4(color, uOpacity * coverage);
}
`;function Xe(e,t,n){let r=n[0]-t[0],i=n[1]-t[1],a=Math.hypot(r,i)||1;return Math.abs((e[0]-t[0])*i-(e[1]-t[1])*r)/a}function Ze(e,t,n=Math.random){let r=Math.max(1,...e.map(e=>Math.hypot(e.centroid[0]-t.x,e.centroid[1]-t.y))),i=e.reduce((e,t)=>e+t.polygon.length*3,0),a=new Float32Array(i*3),o=new Float32Array(i*2),s=new Float32Array(i*4),c=new Float32Array(i*4),l=0;for(let i of e){let e=Ue(i,t,r,n),u=i.centroid,{polygon:d}=i;for(let t=0;t<d.length;t++){let n=d[t],r=d[(t+1)%d.length],i=Xe(u,n,r);for(let[t,d,f]of[[u[0],u[1],i],[n[0],n[1],0],[r[0],r[1],0]])a.set([t,d,f],l*3),o.set(u,l*2),s.set([e.vx,e.vy,e.vz,e.delay],l*4),c.set([...e.axis,e.spin],l*4),l++}}return{position:a,centroid:o,motion:s,spin:c}}function Qe(n,r,c){let l=new m;Object.assign(l,{minFilter:a,magFilter:a,generateMipmaps:!1});let u={uTime:{value:0},uMotion:{value:1},uOpacity:{value:1},uView:{value:new e(1,1)},uGlass:{value:c},uPage:{value:l},uPageOn:{value:0},uPageOffset:{value:new e(0,0)},uPageSize:{value:new e(1,1)}},d=new o({glslVersion:i,vertexShader:Je,fragmentShader:Ye,uniforms:u,depthTest:!1,depthWrite:!1,transparent:!0,blending:1,side:2}),h=new p,g=new f(h,d);g.frustumCulled=!1;let _=new s;_.add(g);let v=null,y=-1,b=!1;function x(e){u.uTime.value=e,n.setRenderTarget(null),n.render(_,r)}return{get active(){return y>=0},get hasPage(){return u.uPageOn.value>0},warm(){return n.compileAsync(_,r)},setPage(e,t,r){e?(l.image=e,l.needsUpdate=!0,n.initTexture(l),v={left:t.left,top:t.top},u.uPageSize.value.set(r.width,r.height),u.uPageOn.value=1):(u.uPageOn.value=0,v=null)},prepare(e,r){h.dispose(),h=new p;let i=Ze(e,r);h.setAttribute(`position`,new t(i.position,3)),h.setAttribute(`aCentroid`,new t(i.centroid,2)),h.setAttribute(`aMotion`,new t(i.motion,4)),h.setAttribute(`aSpin`,new t(i.spin,4)),g.geometry=h,u.uOpacity.value=0;let a=n.getScissorTest();n.setScissorTest(!0),n.setScissor(0,0,1,1),x(0),n.setScissor(0,0,n.domElement.width,n.domElement.height),n.setScissorTest(a),u.uOpacity.value=1},fire({reducedMotion:e=!1,pageNow:t=null}={}){b=e,u.uMotion.value=+!b,v&&t&&u.uPageOffset.value.set(t.left-v.left,t.top-v.top),y=performance.now()},render(e,t){if(y<0)return;let n=(performance.now()-y)/1e3;if(n>=(b?Z.REDUCED_FADE:Z.DURATION)){y=-1;return}let r=b?n/Z.REDUCED_FADE:(n/Z.DURATION-(1-Z.FADE_SHARE))/Z.FADE_SHARE;u.uOpacity.value=1-Math.min(1,Math.max(0,r)),u.uView.value.set(e,t),x(n)},stop(){y=-1},resources(){return[h,d,l]},dispose(){y=-1,h.dispose(),d.dispose(),l.dispose()}}}var $e=250,et=64,tt=12,nt=.7,rt=[[2,1.5,1/2],[1.5,1,1/2],[1,.75,1/4]],it={type:l,format:c,minFilter:a,magFilter:a,depthBuffer:!1,stencilBuffer:!1,generateMipmaps:!1},at={x:0,y:0,radius:0,strength:0},ot={deposit:!1,spread:!1};function st(e,t,n=de){return new o({glslVersion:i,vertexShader:n,fragmentShader:e,uniforms:t,depthTest:!1,depthWrite:!1})}function ct(i){let a=new g({canvas:i,antialias:!1,alpha:!1,depth:!1,stencil:!1,powerPreference:`high-performance`});a.autoClear=!1,a.setPixelRatio(1),a.setClearColor(0,0);let o=new s,c=new n(-1,1,1,-1,0,1),l=new p;l.setAttribute(`position`,new t(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));let m=new f(l);m.frustumCulled=!1,o.add(m);let _={value:G.slice()},v=new u(1,1,it),y=st(J(),{uA:{value:new Float32Array(T*4)},uB:{value:new Float32Array(T*4)},uBound:{value:new Float32Array(C.length*4)},uDetail:{value:new Float32Array(8)},uPxToCm:{value:1},uInky:{value:0},uRect:{value:new h(-1,-1,1,1)}},pe);Object.assign(y,{blending:5,blendEquation:104,blendEquationAlpha:104});let b=new p;b.setAttribute(`position`,new t(new Float32Array([0,0,0,1,0,0,0,1,0,1,1,0]),3)),b.setIndex([0,1,2,2,1,3]);let x=new s,S=new f(b,y);S.frustumCulled=!1,x.add(S);let w=new Float32Array(4),E=new Float32Array(4),D={hands:[{rig:null,inky:!1}]},O=ue.map(({layers:t,scale:n})=>{let r=[0,1,2,3].map(e=>t[e]??-1);return{layers:t,scale:n,targets:[new u(1,1,it),new u(1,1,it)],size:new e(1,1),extract:st(Y,{uMask:{value:v.texture},uTarget:{value:new e(1,1)},uTaps:{value:1},uLayer:{value:new h(...r)},uLayerZ:_}),blur:st(me,{uSource:{value:null},uTexel:{value:new e(1,1)},uDirection:{value:new e(1,0)},uSigma:{value:new h(1,1,1,1)},uRadius:{value:1}}),fog:new h(...r.map(e=>e<0?0:K(G[e])))}}),k=X(a),A=st(he,{...k.uniforms,uMask:{value:v.texture},uLayersA:{value:O[0].targets[0].texture},uLayersB:{value:O[1].targets[0].texture},uLayersC:{value:O[2].targets[0].texture},uSizeA:{value:O[0].size},uSizeB:{value:O[1].size},uSizeC:{value:O[2].size},uCanvas:{value:new e(1,1)},uPixelRatio:{value:1},uFog0:{value:K(0)},uFogA:{value:O[0].fog},uFogB:{value:O[1].fog},uFogC:{value:O[2].fog.x},uGlass:{value:new d(.935,.94,.945)},uInk:{value:new d(.028,.03,.034)},uRedGlass:{value:new d(.78,.08,.08)},uRedInk:{value:new d(.05,.008,.01)},uRedFog:{value:new d(.62,.07,.065)},uRed:{value:0},uBroken:{value:0},uHalo:{value:new h(0,0,0,0)},uLayerZ:_}),j=new u(1,1,{...it,type:r}),M=Qe(a,c,j.texture);M.warm().catch(()=>{});let N=new AbortController;i.addEventListener(`webglcontextrestored`,()=>{let e=[v,j,...O.flatMap(e=>e.targets),l,b,y,A,...O.flatMap(e=>[e.extract,e.blur]),...M.resources()];for(let t of e)t._listeners=void 0,t.texture&&(t.texture._listeners=void 0)},{signal:N.signal});let P={width:1,height:1,dpr:1,pxPerCm:1,tier:0,maskScale:1,broken:0,crowd:!1},F={width:0,height:0,pendingWidth:0,pendingHeight:0,since:0},I={mask:null,scrollY:0,viewWidth:1,viewHeight:1,deposit:!1,spread:!1};function L(e,t){m.material=e,a.setRenderTarget(t),a.render(o,c)}function ee(e){let[t,n,r]=rt[e];return`${Math.min(P.dpr,t)}/${Math.min(P.dpr,n)}/${r}`}function R(){let[e,t,n]=rt[P.tier];O[0].scale=n;let r=Math.min(P.dpr,e);P.maskScale=Math.min(P.dpr,t)*(P.crowd?nt:1);let o=Math.max(1,Math.round(P.width*r)),s=Math.max(1,Math.round(P.height*r));(i.width!==o||i.height!==s)&&a.setSize(o,s,!1),j.setSize(o,s),A.uniforms.uCanvas.value.set(o,s),A.uniforms.uPixelRatio.value=r;let c=Math.max(1,Math.round(P.width*P.maskScale)),l=Math.max(1,Math.round(P.height*P.maskScale));v.setSize(c,l);for(let e of O){let t=Math.max(1,Math.ceil(P.width*e.scale)),n=Math.max(1,Math.ceil(P.height*e.scale));e.size.set(t,n);for(let r of e.targets)r.setSize(t,n);e.extract.uniforms.uTarget.value.set(t,n),e.extract.uniforms.uTaps.value=Math.min(8,Math.max(1,Math.ceil(c/t))),e.blur.uniforms.uTexel.value.set(1/t,1/n)}}function z(){let e=P.maskScale*P.pxPerCm;y.uniforms.uPxToCm.value=1/e;for(let e of O){let t=[0,1,2,3].map(t=>{let n=e.layers[t];return n===void 0?1:Math.max(.35,le(G[n],P.broken)*P.pxPerCm*e.scale)}).map(e=>Math.min(e,et/3));e.blur.uniforms.uSigma.value.set(...t),e.radius=Math.ceil(3*Math.max(...t))}}return{canvas:i,get view(){return P},resize(e,t,n,r){Object.assign(P,{width:e,height:t,dpr:n,pxPerCm:r}),R(),z()},degrade(){let e=ee(P.tier);for(;P.tier<rt.length-1;)if(P.tier+=1,ee(P.tier)!==e)return R(),z(),!0;return!1},healthy(){let e=a.getContext();if(e.isContextLost())return!0;if((a.info.programs??[]).some(e=>e.diagnostics?.runnable===!1))return!1;let t=[v,...O.flatMap(e=>e.targets)].every(t=>(a.setRenderTarget(t),e.checkFramebufferStatus(e.FRAMEBUFFER)===e.FRAMEBUFFER_COMPLETE));return a.setRenderTarget(null),t},render(e){let t=e;e.a&&(D.hands[0].rig=e,t=D);let{hands:n=[],red:r=0,broken:i=0,scrollY:o=0,docWidth:s,docHeight:l}=t,u=t.halo??at,{deposit:d=!1,spread:f=!1}=t.ink??ot,p=n.length>(P.crowd?8:tt);p===P.crowd?i!==P.broken&&(P.broken=i,z()):(P.crowd=p,P.broken=i,R(),z()),a.setRenderTarget(v),a.clear(!0,!1,!1);let m=y.uniforms,h=2/(P.maskScale*P.pxPerCm);for(let e of n){let t=e.rig;ge(t.bounds,h,w)&&_e(w,P.pxPerCm,P.width,P.height,E)&&(m.uRect.value.fromArray(E),m.uA.value.set(t.a),m.uB.value.set(t.b),m.uBound.value.set(t.bounds),m.uDetail.value.set(t.detail),m.uInky.value=+!!e.inky,y.uniformsNeedUpdate=!0,a.render(x,c))}if(s>0&&l>0&&(s!==F.width||l!==F.height)){let e=performance.now();(s!==F.pendingWidth||l!==F.pendingHeight)&&(F.pendingWidth=s,F.pendingHeight=l,F.since=e),(!F.width||e-F.since>=$e)&&(F.width=s,F.height=l,k.resize(s,l))}(d||f||k.active)&&(I.mask=v.texture,I.scrollY=o,I.viewWidth=P.width,I.viewHeight=P.height,I.deposit=d,I.spread=f,k.step(t.dt??1/60,I));for(let e of O){let[t,n]=e.targets;L(e.extract,t);let r=e.blur.uniforms;r.uRadius.value=e.radius,r.uSource.value=t.texture,r.uDirection.value.set(1,0),L(e.blur,n),r.uSource.value=n.texture,r.uDirection.value.set(0,1),L(e.blur,t)}let g=A.uniforms;g.uRed.value=r,g.uBroken.value=i,g.uHalo.value.set(u.x,P.height-u.y,u.radius,u.radius>0?u.strength:0),L(A,null),M.render(P.width,P.height)},setPageRaster(e){M.setPage(e?.image??null,e?.rect,e)},get maxTextureSize(){return a.capabilities.maxTextureSize},get canShatter(){return M.hasPage},prepareShatter(e,t){M.prepare(e,t),L(A,j)},shatter({reducedMotion:e=!1,pageNow:t=null}={}){return L(A,j),M.fire({reducedMotion:e,pageNow:t}),{dispose:()=>M.stop()}},get shattering(){return M.active},dispose(){N.abort(),M.dispose(),j.dispose(),k.dispose(),l.dispose(),b.dispose(),y.dispose(),A.dispose(),v.dispose();for(let e of O){e.extract.dispose(),e.blur.dispose();for(let t of e.targets)t.dispose()}a.dispose()}}}var lt=.34,ut=1/240,dt=1.15,ft=.14,pt=.9,mt=.4,ht=3,gt=1.25,_t=3,vt=1.6,yt=[12,19],bt=.75,xt=2,St={amplitude:1.75,hz:[9.5,12.7]},Ct={gap:[.9,2.4],kick:[420,300]},Q={reach:2.2,side:1.8,first:.25,gap:[.9,1.3],hover:.3,peak:1.15,hit:.09,hold:.12,lift:.22,follow:14,calm:.5},wt=[`open`,`press`,`point`,`fist`,`claw`,`grip`];function Tt(e,t,n,r,i,a){let o=Math.max(1,Math.ceil(a/ut)),s=a/o;for(let a=0;a<o;a++)t+=(r*r*(n-e)-2*i*r*t)*s,e+=t*s;return[e,t]}var Et=(e,t,n)=>Math.min(n,Math.max(t,e));function Dt(e,t=gt){if(e<.3)return t*(e/.3)**2;let n=(e-.3)/.7;return t*(1-n*n*(3-2*n))}function Ot(e,t,n=1,r=``,i=0){for(let t of wt)e[t]=0;e[t]=n,r&&(e[r]+=i)}function kt({reducedMotion:e=!1,random:t=Math.random,onImpact:n=()=>{},pickTarget:r=()=>null,trigger:i=null}={}){let a={x:0,y:0,vx:0,vy:0,tx:0,ty:0,press:0,pressV:0,held:!1,pressUntil:0,presence:0,presenceV:0,inside:!1,seen:!1,roll:0,rollV:0,anchor:0,anchorV:0,time:0,sway:0,swayV:0,scroll:0},o={open:1,press:0,point:0,fist:0,claw:0,grip:0},s={...o},c={x:0,y:0,press:0,presence:0,depth:0,roll:0,heading:0,scale:1,shape:o,anchor:0,time:0,liveliness:1},l=e,u=1,d=1,f=1,p=!1,m=0,h=0,g=0,_={on:!1,x:0,y:0,arrived:-1,element:null},v={on:!1,level:0,x:0,y:0,dx:0,dy:1,start:-1/0,next:0,side:1,ox:0,oy:0,knocked:!0,picked:!0,fresh:!1},y={until:-1/0,x:0,y:0},b={start:-1/0,until:-1/0,x:0,y:0,knocks:0},x={on:!1,kind:`drift`,start:0,until:0,x:0,y:0,arrived:-1,knocks:0};function S(){m=a.time,x.on=!1}function C(e,t){return e<0?t:a.time-e<ft?dt:1}function w(e,t,r){e.arrived>=0||Math.hypot(a.x-t,a.y-r)>6||a.anchor<.92||(e.arrived=a.time,n(`tap`,.3))}function T(){v.side=-v.side;let e=Q.reach*f*(.85+.3*t()),n=Q.side*f*v.side*(.7+.5*t());v.ox=v.dx*e-v.dy*n,v.oy=v.dy*e+v.dx*n}function E(e){v.fresh&&(v.fresh=!1,T()),e>=v.next&&(v.start=v.next,v.next+=Q.gap[0]+(Q.gap[1]-Q.gap[0])*t(),v.knocked=!1,v.picked=!1);let r=e-v.start,{hover:i,peak:a,hit:o,hold:s,lift:c}=Q;if(r<o)return i+(a-i)*(r/o)**2;if(v.knocked||(v.knocked=!0,n(`knock`,.6)),r<o+s)return a;if(r<o+s+c){let e=(r-o-s)/c;return a+(i-a)*e*e*(3-2*e)}return v.picked||(v.picked=!0,T()),i}function D(e,t){x.kind=e,x.start=a.time,x.until=a.time+t*(l?1.4:1),x.arrived=-1,x.knocks=0}function O(){if(x.kind!==`drift`){x.x=u*(.2+.6*t()),x.y=d*(.25+.55*t()),D(`drift`,1.5+1.5*t());return}let e=t(),n=e<.5?r():null;if(n){x.x=n.x,x.y=n.y,D(`visit`,6);return}x.x=u*(.15+.7*t()),x.y=d*(.2+.6*t());let i=e<.7?`knock`:e<.85?`drum`:`rest`;D(i,i===`knock`?1.6:i===`drum`?2.2:2.4)}function k(){x.on||(x.on=!0,x.kind=`visit`,O());let e=a.time-x.start;a.tx=x.x,a.ty=x.y;let t=Math.hypot(a.x-x.x,a.y-x.y)<14,r=a.time>x.until;switch(x.kind){case`drift`:return Ot(s,`open`),r&&O(),0;case`visit`:return Ot(s,`point`),w(x,x.x,x.y),(r||x.arrived>=0&&a.time>x.arrived+vt)&&O(),C(x.arrived,.55);case`knock`:{if(Ot(s,`fist`),!t&&x.knocks===0)return x.start=a.time,.3;let i=e*ht,o=Math.floor(i);return o>=2?(r&&O(),.2):(i-o>=.3&&x.knocks===o&&(x.knocks=o+1,n(`knock`,.6)),Dt(i-o,1.1))}case`drum`:return Ot(s,`claw`,.6,`open`,.4),r&&O(),t?.92+.1*Math.sin(e*Math.PI*2*7):.3;default:return Ot(s,`press`),r&&O(),t?1:.3}}let A={get state(){return a},get pointing(){return _.on},get acting(){return x.on},setReducedMotion(e){l=e},setTouch(e){p=e},resize(e,t,n=f){u=e,d=t,f=n},rest(e,t){a.seen||(a.x=a.tx=e,a.y=a.ty=t)},move(e,t){a.seen||(a.x=e,a.y=t),a.seen=!0,a.inside=!0,a.tx=e,a.ty=t,S()},down(e,t){A.move(e,t),a.held=!0,a.pressUntil=a.time+lt},up(){a.held=!1},leave(){a.inside=!1,a.held=!1},point(e,t=null){let n=e?.element??null,r=!!e&&n===i&&i!==null;if(r&&!v.on&&(v.next=a.time+Q.first,v.fresh=!0),v.on=r,!e||r){if(_.on=!1,_.element=null,r){let n=t??e,r=e.x-n.x,i=e.y-n.y,a=Math.hypot(r,i);v.x=n.x,v.y=n.y,v.dx=a>1?r/a:0,v.dy=a>1?i/a:1}return}(!_.on||n!==_.element)&&(_.arrived=-1),_.on||S(),_.on=!0,_.element=n;let o=bt*f+xt;e.source===`hover`&&t?(_.x=t.x+yt[0]/3,_.y=t.y+yt[1]+o):(_.x=e.x,_.y=e.y+(e.height??0)/2+o)},notice(e,t){y.until=a.time+pt,y.x=e,y.y=t},pound(e,t,n){b.start=a.time,b.until=a.time+n,b.x=e,b.y=t,b.knocks=0,x.on=!1},setAgitation(e){h=Et(e,0,1)},scroll(e){a.scroll=e},step(e){a.time+=e;let r=a.time,i=r<b.until,u=r<y.until,d=a.held||r<a.pressUntil?1:0,f=0,S=a.tx,T=a.ty,D=l?60:22,O=0,A=0,j=10;if(i){Ot(s,`fist`),S=b.x,T=b.y;let e=(r-b.start)*ht*(l?.6:1),t=Math.floor(e);e-t>=.3&&b.knocks<=t&&(b.knocks=t+1,n(`pound`,1)),a.press=Dt(e-t),a.pressV=0,d=a.press,D=30,O=Math.sin(t*2.7)*10,A=Math.cos(t*1.9)*8,j=24}else if(_.on)Ot(s,`point`),f=1,S=_.x,T=_.y,w(_,_.x,_.y),d=Math.max(d,C(_.arrived,.6)),j=14;else if(p&&h===0&&!a.held&&r-m>_t)d=k(),S=a.tx,T=a.ty,f=+(x.kind===`visit`),D=l?8:x.kind===`drift`?3:7;else if(v.on){a.press=E(r),a.pressV=0,d=a.press,S=v.x+v.ox,T=v.y+v.oy;let e=Et((a.press-Q.hover)/(Q.peak-Q.hover),0,1);Ot(s,`open`,1-e,`press`,e),D=Q.follow,j=18}else{u&&(S=y.x,T=y.y,d=Math.max(d,mt));let e=Et(a.press,0,1);if(h>0){let t=.5+.5*Math.sin(r*1.7+Math.sin(r*.6)*2);Ot(s,`fist`,t*h,`claw`,(1-t)*h),s.open=(1-h)*(1-e),s.press=(1-h)*e,d=d>0?d+.35*h:.6*h}else Ot(s,`open`,1-e,`press`,e)}let M=v.on&&!i;v.level+=(+!!M-v.level)*(1-Math.exp(-(M?20:8/Q.calm)*e));let N=l?0:h*(1-v.level);if(N>.01&&!M){if(r>g){let[e,n]=Ct.gap;g=r+(e+t()*(n-e))/(.4+.6*N),a.vx+=(t()-.5)*Ct.kick[0]*N,a.vy+=(t()-.5)*Ct.kick[1]*N}i||(D=Math.max(D,22+14*N))}[a.x,a.vx]=Tt(a.x,a.vx,S+O,D,1,e),[a.y,a.vy]=Tt(a.y,a.vy,T+A,D,1,e),[a.anchor,a.anchorV]=Tt(a.anchor,a.anchorV,f,l?30:16,1,e);let P=d>=.95;if(!i&&!v.on){let[t,n]=l?[30,1]:P?[17,.55]:[10,1];[a.press,a.pressV]=Tt(a.press,a.pressV,d,t,n,e),a.press=Math.max(0,a.press)}let F=a.inside||d>.3||_.on||x.on||i||v.on?1:a.seen?.4:.85,I=l||P||i||u?12:3.4;[a.presence,a.presenceV]=Tt(a.presence,a.presenceV,F,I,1,e);let L=l?0:Et(a.vx*18e-5,-.3,.3);[a.roll,a.rollV]=Tt(a.roll,a.rollV,L,9,.8,e);let ee=l?0:Et(-a.scroll*.012,-36,36);[a.sway,a.swayV]=Tt(a.sway,a.swayV,ee,6,.6,e);let R=1-Math.exp(-j*e);for(let e of wt)o[e]+=(s[e]-o[e])*R;let z=l||M?0:St.amplitude*h*(1-v.level),[B,V]=St.hz;return c.x=a.x+z*(.7*Math.sin(r*Math.PI*2*B)+.3*Math.sin(r*Math.PI*2*V+1.7)),c.y=a.y+a.sway+z*(.7*Math.sin(r*Math.PI*2*V)+.3*Math.sin(r*Math.PI*2*B+.4)),c.press=a.press,c.presence=a.presence,c.roll=a.roll+a.sway*.004,c.anchor=Et(a.anchor,0,1),c.time=r,c.liveliness=+!l,c}};return A}var At={ramp:4,hold:12,peak:1,tail:1/6,decay:2},jt={fine:6,touch:3},Mt={fine:10,touch:6},Nt=5,Pt=45,$={far:40,farScale:.5,wait:[.1,.9],approach:[.5,.85],hunt:.4,hold:[.2,.5],retreat:[.6,1]},Ft=[`open`,`press`,`point`,`fist`,`claw`,`grip`],It=(e,t,n)=>Math.min(n,Math.max(t,e)),Lt=e=>{let t=It(e,0,1);return t*t*(3-2*t)};function Rt(e){let{ramp:t,hold:n,peak:r,tail:i,decay:a}=At;return e<=0?0:e<t?r*e/t:e<n?r:i+(r-i)*Math.exp(-(e-n)/a)}var zt=e=>e?jt.touch:jt.fine;function Bt(e,t){let n=e?Mt.touch:Mt.fine;return t?Math.ceil(n/2):n}function Vt(e,t,n,r,i=3){return t.press<=.85||(e.contact??(t.press>=.95?0:1))>.1?!1:Math.hypot(t.x-n,t.y-r)<=i}function Ht(e,t,n,r,i,a,o){let s=Math.max(1,Math.ceil(o*240)),c=o/s,l=e[t],u=e[n];for(let e=0;e<s;e++)u+=(i*i*(r-l)-2*a*i*u)*c,l+=u*c;e[t]=l,e[n]=u}function Ut(e,t,n=1,r=``,i=0){for(let t of Ft)e[t]=0;e[t]=n,r&&(e[r]+=i)}function Wt(){return{rig:null,owned:!0,side:1,kind:`slam`,behaviour:``,result:null,inky:!1,t:0,dur:0,hold:0,withdraw:0,impacted:!1,x:0,y:0,vx:0,vy:0,tx:0,ty:0,bx:0,by:0,sx:0,sy:0,cx:0,cy:0,press:0,pressV:0,presence:0,presenceV:0,depth:0,depthV:0,heading:0,scale:1,baseScale:1,roll:0,time:0,cscale:1,fixedShoulder:null,ownShoulder:{x:0,y:0,z:58},shape:{open:0,press:1,point:0,fist:0,claw:0,grip:0},pose:{x:0,y:0,press:0,presence:0,depth:0,roll:0,heading:0,scale:1,shape:null,anchor:0,time:0,liveliness:1,shoulder:null}}}function Gt({createRig:e,random:t=Math.random,onImpact:n=()=>{}}){let r=[],i=[],a=new Map([[1,[]],[-1,[]]]),o=1,s=1,c=1,l=!1,u=`off`,d=0,f=0,p=!1,m=null,h=null,g={press:1,grip:0,depth:0,tremor:0,scale:1,presence:1,vx:0,vy:0},_=()=>l?1.4:1,v=(e,n)=>e+(n-e)*t();function y(n,o){let s=i.pop()??Wt();return s.rig=a.get(n).pop()??e(n),s.owned=!0,s.side=n,s.kind=o,s.fixedShoulder=null,s.result=null,s.inky=!1,s.t=0,s.time=t()*10,s.vx=s.vy=s.pressV=s.presenceV=s.depthV=0,s.roll=0,r.push(s),s}function b(e){let t=r[e];t.owned&&a.get(t.side).push(t.rig),t===m&&(m=null),t===h&&(h=null),t.rig=null,r[e]=r[r.length-1],r.pop(),i.push(t)}function x(){return t()<.85?v(-.45,.45):(t()<.5?1:-1)*(Math.PI/2+v(-.3,.3))}function S(e){let t=It(e.press,0,1);Ut(e.shape,`open`,1-t,`press`,t)}function C(){let e=y(t()<.5?1:-1,`slam`);e.behaviour=`slam`,e.x=e.tx=o*v(.06,.94),e.y=e.ty=s*v(.08,.92),e.heading=x(),e.scale=v(.88,1.12),Ut(e.shape,`open`),e.dur=v(.35,.6)*_(),e.hold=v(.25,.6)*_(),e.withdraw=v(.5,.8)*_(),e.impacted=!1;let n=t()<.5?v(.5,2)*c:0,r=t()*Math.PI*2;e.sx=Math.cos(r)*n,e.sy=Math.sin(r)*n,e.bx=e.x,e.by=e.y,e.presence=0,e.depth=25,e.press=0}function w(e){let t=e.t,r=e.dur,i=e.hold;if(t<r){let n=t/r,i=1-(1-n)*(1-n);e.presence=i,e.depth=25*(1-i),e.press=n*n}else if(t<r+i){e.impacted||(e.impacted=!0,p=!0,n(`slam`,1));let a=(t-r)/i;e.presence=1,e.depth=0,e.press=1;let o=Lt(a);e.x=e.bx+e.sx*o,e.y=e.by+e.sy*o}else if(t<r+i+e.withdraw){let n=Lt((t-r-i)/e.withdraw);e.press=1-n,e.presence=1-n,e.depth=40*n}else return!1;return S(e),!0}function T(e,n){let r=e.attraction*t();return n.x=It(o*v(.06,.94)*(1-r)+e.halo.x*r,0,o),n.y=It(s*v(.08,.92)*(1-r)+e.halo.y*r,0,s),n}let E={x:0,y:0};function D(e,t,n){t===`out`&&(e.outFrom=It(e.press,0,1)),e.behaviour=t,e.t=0,e.dur=n*(t===`far`?1:_())}function O(e,t,r){let i=Math.min(1,e.t/e.dur),a=0,o=-1;switch(e.behaviour){case`far`:if(i>=1||e===m&&e.t>.05){let t=e===m?r.pointer:T(r,E);e.x=e.tx=t.x,e.y=e.ty=t.y,e.heading=e===m?e.heading:x(),e.impacted=!1,D(e,`in`,e===m?$.hunt:v($.approach[0],$.approach[1]))}break;case`in`:a=i*i,i>=1&&(n(`frenzy`,.6),D(e,`hold`,v($.hold[0],$.hold[1])));break;case`hold`:a=1,i>=1&&D(e,`out`,v($.retreat[0],$.retreat[1]));break;default:a=(1-i)*(1-i),o=a*e.outFrom,i>=1&&D(e,`far`,v($.wait[0],$.wait[1]))}e.depth=$.far*(1-a),e.scale=e.baseScale*($.farScale+(1-$.farScale)*a),e.press=o<0?a:o,e.presence=Math.min(1,e.presence+t*1.5),S(e)}function k(e,t){switch(e.behaviour){case`withdraw`:if(e.t>e.dur)return!1;Ht(e,`depth`,`depthV`,Pt,7,1,t),Ht(e,`presence`,`presenceV`,0,7,1,t),Ht(e,`press`,`pressV`,0,12,1,t),e.press=Math.max(0,e.press),e.presence=It(e.presence,0,1),S(e);break;case`captor`:{let{press:n,grip:r,depth:i,tremor:a,scale:o,presence:s,vx:l,vy:u}=g;Ut(e.shape,`press`,1-r,`grip`,r);let d=Math.min(1,o);e.tx=l+(e.cx-l)*d+Math.sin(e.time*41)*a*c,e.ty=u+(e.cy-u)*d+Math.sin(e.time*37+1.3)*a*c,Ht(e,`x`,`vx`,e.tx,30,.9,t),Ht(e,`y`,`vy`,e.ty,30,.9,t),e.scale=e.cscale*o,e.press=n,e.presence=s,e.depth=i;break}default:return!0}return!0}function A(e){e.kind=`frenzy`,e.behaviour=`withdraw`,e.t=0,e.dur=v(.8,1.4),e.depthV=e.presenceV=e.pressV=0}function j(e){let n=y(t()<.5?1:-1,`frenzy`);n.heading=x(),n.baseScale=v(.9,1.1),T(e,E),n.x=n.tx=E.x,n.y=n.ty=E.y,n.presence=0,n.depth=$.far,n.press=0,D(n,`far`,v(0,1.2))}function M(e){let t=e.pose;t.x=e.x/c,t.y=(s-e.y)/c,t.press=e.press,t.presence=e.presence,t.depth=e.depth,t.roll=e.roll,t.heading=e.heading,t.scale=e.scale,t.shape=e.shape,t.anchor=0,t.time=e.time,t.liveliness=+!l,t.thickness=e===h?Math.min(1,1/Math.max(e.scale,.001)):1;let n=e.ownShoulder;if(t.shoulder=n,e.fixedShoulder&&e===h){let t=Math.min(1,g.scale),r=g.vx/c,i=(s-g.vy)/c;n.x=r+(e.fixedShoulder.x-r)*t,n.y=i+(e.fixedShoulder.y-i)*t,n.z=e.fixedShoulder.z}else e.fixedShoulder?t.shoulder=e.fixedShoulder:(n.x=t.x+e.side*12*e.scale,n.y=t.y-34*e.scale,n.z=58);e.result=e.rig.pose(t),e.inky=e.kind===`slam`&&e.press>.8}return{agents:r,get slammed(){return p},get captor(){return h},get hunter(){return m},resize(e,t,n){o=e,s=t,c=n},setReducedMotion(e){l=e},setMode(e){e!==u&&(u=e,d=0,f=0)},adopt(e,t,n){let a=i.pop()??Wt();return r.push(a),Object.assign(a,{rig:e,owned:!1,side:1,kind:`frenzy`,result:null,inky:!1,t:0,time:t.time??0,x:t.x,y:t.y,tx:t.x,ty:t.y,vx:0,vy:0,press:t.press,pressV:0,presence:t.presence,presenceV:0,depth:0,depthV:0,heading:0,scale:1,baseScale:1,roll:0,fixedShoulder:n}),D(a,`out`,v($.retreat[0],$.retreat[1])),a},capture(e,t,n){h=e,m=null,e.kind=`frenzy`,e.behaviour=`captor`,e.cx=t,e.cy=n,e.cscale=e.scale,e.t=0;for(let t of r)t!==e&&t.behaviour!==`withdraw`&&A(t);u=`off`},hold(e,t,n){g.press=e.press,g.grip=e.grip,g.depth=e.depth,g.tremor=e.tremor,g.scale=e.scale??1,g.presence=e.presence??1,g.vx=t,g.vy=n},findTrap(e,t){let n=e/c,i=(s-t)/c;for(let e of r)if(e.result&&e.behaviour!==`withdraw`&&Vt(e.result,e.pose,n,i))return e;return null},clear(){for(let e=r.length-1;e>=0;e--)b(e)},step(e,t){d+=e;let n=30-(t.reserved??0);if(u===`slam`){f+=t.rate*e;let i=0;for(let e of r)e.kind===`slam`&&i++;for(;f>=1&&i<t.cap&&r.length<n;)C(),i++,--f;f=Math.min(f,1)}else if(u===`frenzy`){f+=Nt*(l?.5:1)*e;let i=0;for(let e of r)e.kind===`frenzy`&&e.behaviour!==`withdraw`&&i++;for(;f>=1&&i<t.count&&r.length<n;)j(t),i++,--f;if(f=Math.min(f,1),t.hunt&&!m&&!h){let e=1/0;for(let n of r){if(n.kind!==`frenzy`||n.behaviour===`withdraw`)continue;let r=Math.hypot(n.x-t.pointer.x,n.y-t.pointer.y)+(n.owned?1e6:0);r<e&&(e=r,m=n)}}}for(let n=r.length-1;n>=0;n--){let i=r[n];i.t+=e,i.time+=e;let a=!0;i.kind===`slam`?a=w(i):i.behaviour===`withdraw`||i.behaviour===`captor`?a=k(i,e):O(i,e,t),a&&(i.roll=l?0:Math.sin(i.time*1.3)*.05),a?M(i):b(n)}}}}var Kt={pound:2.8,minAngry:1,calmDown:25,twitchy:.3,redRise:1.2,trapFrom:5,hunter:11,pullBack:.2,pullDepth:6,stomp:.35,impactShake:12,impactPulse:40,lunge:.7,lungeScale:2.6,grip:.3,gripHide:.6,recede:3.2,recedeScale:.22,recedeDepth:16,fade:.6,vanish:[.5,.4]},qt=.5,Jt=[`calm`,`angry`,`frenzy`,`trapped`,`broken`,`empty`],Yt=(e,t,n)=>Math.min(n,Math.max(t,e)),Xt=e=>{let t=Yt(e,0,1);return t*t*(3-2*t)};function Zt({touch:e=!1,reducedMotion:t=!1}={}){let n=Kt,r=`calm`,i=0,a=!1,o=t,s=!1,c={stage:r,time:0,entered:!1,crowd:`off`,rate:0,cap:0,count:0,attraction:0,hunt:!1,agitation:0,red:0,halo:0,broken:0,cursor:1,ink:{deposit:!1,spread:!1},captor:{press:1,grip:0,depth:0,tremor:0,scale:1,presence:1},classes:{angry:!1,frenzy:!1,trapped:!1,broken:!1,empty:!1}};function l(e){r=e,i=0,a=!0}let u=e=>Jt.indexOf(r)>=Jt.indexOf(e);return{get stage(){return r},get time(){return i},setReducedMotion(e){o=e},setTouch(t){e=t},trigger(){if(r===`calm`)l(`angry`);else if(r===`angry`&&i>=n.minAngry)l(`frenzy`);else return!1;return!0},trap(){return r!==`frenzy`||i<n.trapFrom?!1:(l(`trapped`),!0)},step(t,{inkyContact:d=!1,slammed:f=!1}={}){i+=t;let p=n.lunge+n.grip+n.recede;r===`trapped`&&i>=n.stomp?l(`broken`):r===`broken`&&i>=p&&l(`empty`),f&&(s=!0);let m=r===`angry`,h=r===`frenzy`,g=o?.5:1,_=e?qt:1;c.stage=r,c.time=i,c.entered=a,a=!1,c.crowd=m?`slam`:h?`frenzy`:`off`,c.rate=m?Rt(i)*g*_:0,c.cap=o?Math.ceil(zt(e)/2):zt(e),c.count=Bt(e,o),c.attraction=h?Math.min(1,.15+i/12):0,c.hunt=h&&i>=n.hunter,c.agitation=m?i<n.pound?1:n.twitchy+(1-n.twitchy)*(1-Xt((i-n.pound)/(n.calmDown-n.pound))):0,c.red=h?Xt(i/n.redRise):+!!u(`trapped`),c.broken=+!!u(`broken`);let v=c.captor;if(v.grip=0,v.depth=0,v.tremor=0,v.press=1,v.scale=1,v.presence=1,c.cursor=1,r===`trapped`){if(i<n.pullBack){let e=1-(1-i/n.pullBack)**2;v.depth=n.pullDepth*e,v.press=1-.6*e}else{let e=Yt((i-n.pullBack)/(n.stomp-n.pullBack),0,1)**2;v.depth=n.pullDepth*(1-e),v.press=.4+.6*e}}else if(r===`broken`||r===`empty`){let e=r===`empty`,t=e?1:1-(1-Yt(i/n.lunge,0,1))**2,a=e?1:Yt((i-n.lunge)/n.grip,0,1),o=e?1:Xt((i-n.lunge-n.grip)/n.recede);v.grip=Xt(a),v.scale=1+(n.lungeScale-1)*t+(n.recedeScale-n.lungeScale)*o,v.depth=n.recedeDepth*o**3,v.presence=e?0:1-Xt((i-p+n.fade)/n.fade),c.cursor=+(a<n.gripHide)}c.halo=h?c.red:u(`trapped`)&&r!==`empty`?c.cursor:0,c.ink.deposit=m&&d,c.ink.spread=m&&s;let y=c.classes;return y.angry=u(`angry`),y.frenzy=u(`frenzy`),y.trapped=u(`trapped`),y.broken=u(`broken`),y.empty=r===`empty`,c}}}var Qt=70;function $t({reducedMotion:e=!1,random:t=Math.random,now:n=()=>performance.now(),vibrator:r=typeof navigator>`u`?null:navigator}={}){let i=e,a=0,o=-1/0,s=!1,c={x:0,y:0,amplitude:0},l=typeof r?.vibrate==`function`;return{setReducedMotion(e){i=e,i&&(a=0)},shake(e){i||(a=Math.max(a,e))},pulse(e){if(!l||r.userActivation?.hasBeenActive===!1)return;let t=n();t-o<Qt||(o=t,s=r.vibrate(Math.round(e))||s)},step(e,n=0){a*=Math.exp(-9*e),a<.05&&(a=0);let r=i?0:Math.max(a,n),o=t()*Math.PI*2;return c.x=Math.cos(o)*r,c.y=Math.sin(o)*r,c.amplitude=r,c},stop(){a=0,l&&s&&r.vibrate(0)}}}var en=`http://www.w3.org/2000/svg`,tn=12,nn=19,rn=.05;function an({root:e}){let t=document.createElementNS(en,`svg`);t.setAttribute(`viewBox`,`0 0 ${tn} ${nn}`),t.setAttribute(`width`,String(tn)),t.setAttribute(`height`,String(nn)),t.setAttribute(`aria-hidden`,`true`),t.setAttribute(`focusable`,`false`);let n=document.createElementNS(en,`path`);return n.setAttribute(`d`,`M.5 .5V16.3L4.4 12.6L7 18.5L9.5 17.4L6.9 11.6H11.5Z`),n.setAttribute(`fill`,`#fff`),n.setAttribute(`stroke`,`#000`),n.setAttribute(`stroke-width`,`1`),n.setAttribute(`stroke-linejoin`,`round`),t.append(n),Object.assign(t.style,{position:`fixed`,left:`0`,top:`0`,width:`${tn}px`,height:`${nn}px`,overflow:`visible`,pointerEvents:`none`,zIndex:`2147483000`,transformOrigin:`0 0`,willChange:`transform`,display:`none`}),e.append(t),{show(){t.style.display=`block`},hide(){t.style.display=`none`},set(e,n,{scale:r=1,blur:i=0,opacity:a=1}={}){t.style.transform=`translate3d(${e}px, ${n}px, 0) scale(${r})`,t.style.filter=i>rn?`blur(${i}px)`:``,t.style.opacity=String(Math.min(1,Math.max(0,a)))},dispose(){t.remove()}}}var on=`http://www.w3.org/1999/xhtml`,sn=2,cn=350,ln=`glass-hand`,un=null,dn=e=>new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(r.result),r.onerror=()=>n(r.error),r.readAsDataURL(e)});function fn(e){if(e instanceof CSSStyleRule){let t=e.selectorText;return!t.includes(`.`)||t.includes(ln)}return!(e instanceof CSSKeyframesRule)}function pn(e){if(e instanceof CSSStyleRule)return e.cssText.replace(/:root\b/g,`:root, html`);if(e.cssRules&&!(e instanceof CSSFontFaceRule)){if(e instanceof CSSMediaRule&&!window.matchMedia(e.media.mediaText).matches)return``;let t=Array.from(e.cssRules).filter(fn).map(pn).join(`
`);return!t||e instanceof CSSMediaRule?t:`${e.cssText.slice(0,e.cssText.indexOf(`{`))}{\n${t}\n}`}return e.cssText}var mn=e=>e.split(`,`).map(e=>e.trim().replace(/^["']|["']$/g,``).toLowerCase());function hn(e){return un??=(async()=>{document.readyState!==`complete`&&await new Promise(e=>window.addEventListener(`load`,e,{once:!0})),await document.fonts?.ready;let t=new Set;for(let n of[e,...e.querySelectorAll(`*`)])for(let e of mn(getComputedStyle(n).fontFamily))t.add(e);let n=[],r=[];for(let e of Array.from(document.styleSheets)){let i;try{i=e.cssRules}catch{continue}for(let e of Array.from(i))e instanceof CSSFontFaceRule?t.has(mn(e.style.getPropertyValue(`font-family`))[0])&&r.push(e):fn(e)&&n.push(pn(e))}let i=await Promise.all(r.map(async e=>{let t=e.cssText,n=[...t.matchAll(/url\((['"]?)([^'")]+)\1\)/g)].map(e=>e[2]);for(let r of new Set(n)){if(r.startsWith(`data:`))continue;let n=await fetch(new URL(r,e.parentStyleSheet?.href??document.baseURI));if(!n.ok)throw Error(`font ${r}: ${n.status}`);t=t.split(r).join(await dn(await n.blob()))}return t}));if(!i.length)throw Error(`page fonts not found in the stylesheets`);let a=e=>e.filter(Boolean).join(`
`).replaceAll(`]]>`,`]]\\>`);return{faces:a(i),rules:a(n)}})(),un.catch(()=>un=null),un}var gn=()=>new Promise(e=>requestAnimationFrame(e)),_n=(e,t)=>e.replace(/(-?\d*\.?\d+)(?:s|d|l)?vh\b/g,(e,n)=>`${(Number(n)*t/100).toFixed(3)}px`);async function vn({root:e,page:t,maxSize:n=8192,signal:r=null}){let i=()=>!!r?.aborted;try{let r=await hn(t);if(await document.fonts?.ready,i())return null;let a=t.getBoundingClientRect(),o={left:a.left+window.scrollX,top:a.top+window.scrollY,width:a.width},s=document.documentElement.clientWidth,c=Math.ceil(o.top+a.height),l=Math.min(window.devicePixelRatio||1,sn,n/s,n/c);if(l<.75)return null;let u=We(t,a,c,!0);Object.assign(u.style,{left:`${o.left}px`,top:`${o.top}px`});let d=document.createElementNS(on,`html`);d.className=document.documentElement.className;let f=document.createElementNS(on,`body`);f.className=document.body.className,f.setAttribute(`style`,`margin:0!important;width:${s}px;height:${c}px;overflow:hidden;background:transparent!important`);let p=document.createElementNS(on,`div`);p.className=`${e.className} ${ln}--frenzy`,p.setAttribute(`style`,`position:relative!important;width:${s}px;height:${c}px;min-height:0!important;overflow:hidden;background:transparent!important`),p.append(u),f.append(p),d.append(f),d.setAttribute(`style`,`background:transparent!important`);let m=`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${c}" style="font-size:${getComputedStyle(document.documentElement).fontSize}"><style><![CDATA[${r.faces}\n${_n(r.rules,window.innerHeight)}]]></style><foreignObject x="0" y="0" width="${s}" height="${c}">${new XMLSerializer().serializeToString(d)}</foreignObject></svg>`;if(i())return null;let h=new Image;if(h.decoding=`async`,h.src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(m)}`,await h.decode(),i())return null;let g=document.createElement(`canvas`);if(g.width=1,g.height=1,g.getContext(`2d`).drawImage(h,0,0,1,1),await new Promise(e=>setTimeout(e,cn)),await gn(),i())return null;let _=document.createElement(`canvas`);_.width=Math.round(s*l),_.height=Math.round(c*l);let v=_.getContext(`2d`);return v.drawImage(h,0,0,_.width,_.height),v.getImageData(0,0,1,1),{image:_,rect:o,width:s,height:c}}catch{return null}}var yn=.4,bn=1.7,xn=.06,Sn=.15,Cn=.5,wn=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1]);function Tn(e,t,n,r,i=Math.random){let a=[],o=(e,r)=>e>=0&&e<=t&&r>=0&&r<=n,s=r>=28?4:3,c=Math.max(4,Math.round(r*yn/s)),l=Math.min(t,n)*xn,u=i()*Math.PI*2,d=Array.from({length:c},(e,t)=>u+(t+(i()-.5)*.6)/c*Math.PI*2);for(let t=0;t<s;t++){let n=l*bn**t;for(let t of d){let s=t+(i()-.5)*.12,c=n*(1+(i()-.5)*.16),l=e.x+Math.cos(s)*c,u=e.y+Math.sin(s)*c;o(l,u)&&a.length<r&&a.push([l,u])}}let f=.2*Math.sqrt(t*n/r),p=Math.max(Math.hypot(e.x,e.y),Math.hypot(t-e.x,e.y),Math.hypot(e.x,n-e.y),Math.hypot(t-e.x,n-e.y)),m=l*bn**(s-1)*1.15,h=(e,t)=>o(e,t)&&a.every(n=>Math.hypot(n[0]-e,n[1]-t)>=f);for(let o=0;a.length<r&&o<r*80;o++){let r,o;if(i()<Sn){let e=Math.min(t,n)*.1,a=()=>-Math.log(1-i()*.95)*e;r=i()<.5?a():t-a(),o=i()<.5?a():n-a()}else{let t=m+(p-m)*i()**1.7,n=i()*Math.PI*2;r=e.x+Math.cos(n)*t,o=e.y+Math.sin(n)*t}h(r,o)&&a.push([r,o])}for(;a.length<r;){let e=i()*t,r=i()*n;a.some(t=>t[0]===e&&t[1]===r)||a.push([e,r])}return a}function En(e,t,n,r){let i=[];for(let a=0;a<e.length;a++){let o=e[a],s=e[(a+1)%e.length],c=t*o[0]+n*o[1]-r,l=t*s[0]+n*s[1]-r;if(c<=0&&i.push(o),c<0!=l<0&&c!==0&&l!==0){let e=c/(c-l);i.push([o[0]+(s[0]-o[0])*e,o[1]+(s[1]-o[1])*e])}}return i}function Dn(e){let t=0,n=0,r=0;for(let i=0;i<e.length;i++){let[a,o]=e[i],[s,c]=e[(i+1)%e.length],l=a*c-s*o;t+=l,n+=(a+s)*l,r+=(o+c)*l}return t/=2,{area:t,centroid:t?[n/(6*t),r/(6*t)]:e[0]}}function On(e,t,n){let r=[];for(let i of e){let a=[[0,0],[t,0],[t,n],[0,n]];for(let t of e){if(t===i)continue;let e=t[0]-i[0],n=t[1]-i[1];if(a=En(a,e,n,(t[0]**2+t[1]**2-i[0]**2-i[1]**2)/2),a.length<3)break}if(a=a.filter((e,t)=>wn(e,a[(t+1)%a.length])>1e-7),a.length<3)continue;let{area:o,centroid:s}=Dn(a);o>=Cn&&r.push({site:i,polygon:a,centroid:s})}return r}var kn={angry:`glass-hand--angry`,frenzy:`glass-hand--frenzy`,trapped:`glass-hand--trapped`,broken:`glass-hand--broken`,empty:`glass-hand--empty`},An=`glass-hand--cursorless`,jn={fine:30,touch:18},Mn=3;function Nn({root:e,canvas:t,dragScroll:n,renderer:r}){let i=e.querySelector(`.glass-hand__page`),a=new Set,o={x:0,y:0},s=1,c=1,l=null,u=!1,d=!1,f=null,p=null,m=null,h=0,g=null,_={busy:!1,failed:!1,alive:!0,abort:null},v=!1,y=!1,b={scale:1,blur:0,opacity:1};function x(t,n){n!==a.has(t)&&(e.classList.toggle(t,n),n?a.add(t):a.delete(t))}let S=()=>!!r?.canShatter;function C(){cancelAnimationFrame(h),m?.dispose();let t=m=Ge({root:e,page:i,cells:f,impact:o}),n=()=>{h=t.build(Mn)?0:requestAnimationFrame(n)};h=requestAnimationFrame(n)}function w(e){u=e;let t=e?jn.touch:jn.fine;f=On(Tn(o,s,c,t,Math.random),s,c),p=null,S()?(r.prepareShatter(f,o),p=f):(!_.busy||_.failed)&&C()}async function T(){if(!i||!r||g)return;_.abort?.abort();let t=_.abort=new AbortController;_.busy=!0;let n=await vn({root:e,page:i,signal:t.signal,maxSize:Math.min(8192,r.maxTextureSize||4096)});t===_.abort&&(_.busy=!1,_.abort=null,!(!_.alive||g||t.signal.aborted)&&(r.setPageRaster(n),n?(_.failed=!1,f&&p!==f&&(cancelAnimationFrame(h),m?.dispose(),m=null,r.prepareShatter(f,o),p=f)):(_.failed=!0,f&&!m&&C())))}function E(){_.abort?.abort(),_.abort=null,_.busy=!1,_.failed=!0,r?.setPageRaster(null),f&&!g&&!m&&C()}return{trapPoint:o,preload:T,dropRaster:E,resize(e,t){let n=e!==s||t!==c;s=e,c=t,n&&f&&!g&&w(u)},frenzy(t){d=t,t&&!l&&(x(An,!0),l=an({root:e}),l.show())},trap(e,t,r=!d){o.x=e,o.y=t,n?.setLocked(!0),v=!0,i&&!g&&w(r)},shatter(e,n=!1){(!f||n!==u)&&w(n),y=!1,t.style.transform=``,i&&(i.style.transform=``),cancelAnimationFrame(h),S()?(p!==f&&r.prepareShatter(f,o),m?.dispose(),m=null,g=r.shatter({reducedMotion:e,pageNow:i?.getBoundingClientRect()??null})):(m||C(),g=m.fire({canvas:t,reducedMotion:e})),x(kn.broken,!0)},cursor(e,t,n,r){l&&(e?(b.scale=r,l.set(t,n,b)):l.hide())},shake(e,n,r){if(r<=0){if(!y)return;y=!1,t.style.transform=``,i&&(i.style.transform=``);return}y=!0;let a=1+Math.min(.03,2.2*r/Math.min(s,c)),o=`translate(${e.toFixed(2)}px, ${n.toFixed(2)}px)`;t.style.transform=`${o} scale(${a.toFixed(4)})`,i&&(i.style.transform=o)},classes(e){for(let t of[`angry`,`frenzy`,`trapped`,`empty`])x(kn[t],e[t])},dispose(){this.shake(0,0,0),_.alive=!1,_.abort?.abort(),cancelAnimationFrame(h),l?.dispose(),g?.dispose(),m?.dispose(),l=g=m=null,v&&n?.setLocked(!1),v=!1;for(let t of a)e.classList.remove(t);a.clear()}}}var Pn=350,Fn=400,In=`glass-hand__loader--on`;function Ln(e){let t=e.querySelector(`[data-glass-hand-loader]`),n=t?.querySelector(`[data-glass-hand-loader-status]`),r=0,i=0,a=!1;function o(){clearTimeout(r),clearTimeout(i),a=!1,e.removeAttribute(`aria-busy`),t?.classList.remove(In)}return{begin(o=Pn){t&&!a&&(clearTimeout(r),clearTimeout(i),r=setTimeout(()=>{a=!0,t.hidden=!1,e.setAttribute(`aria-busy`,`true`),requestAnimationFrame(()=>{t.classList.add(In),n&&(n.textContent=`Preparing the glass`)})},o))},end(){let e=a;o(),e&&t&&(n&&(n.textContent=``),i=setTimeout(()=>t.hidden=!0,Fn))},dispose(){o(),t&&(t.hidden=!0)}}}var Rn=1400;function zn({root:e,selector:t=`.glass-hand__button, button`}){let n=new AbortController,{signal:r}=n,i={hover:null,focus:null,touch:null},a=0,o=0,s=-1,c=!1,l=n=>{let r=n instanceof Element?n.closest(t):null;return r&&e.contains(r)?r:null},u=(e,t)=>{i[e]=t?{element:t,order:++a}:null},d=()=>{clearTimeout(o),s=-1,u(`touch`,null)};e.addEventListener(`pointerover`,t=>{if(t.pointerType===`touch`||e.hasAttribute(`data-dragging`))return;let n=l(t.target);n&&u(`hover`,n)},{signal:r}),e.addEventListener(`pointerout`,e=>{let t=l(e.target);t&&t===i.hover?.element&&!t.contains(e.relatedTarget)&&u(`hover`,null)},{signal:r}),e.addEventListener(`pointerdown`,e=>{if(e.pointerType!==`touch`)return;d();let t=l(e.target);t&&(u(`touch`,t),s=e.pointerId,c=!1)},{signal:r}),e.addEventListener(`pointermove`,t=>{t.pointerId===s&&e.hasAttribute(`data-dragging`)&&(c=!0)},{signal:r});let f=t=>{t.pointerId===s&&(s=-1,c||e.hasAttribute(`data-dragging`)?d():o=setTimeout(d,Rn))};return e.addEventListener(`pointerup`,f,{signal:r}),e.addEventListener(`pointercancel`,f,{signal:r}),e.addEventListener(`focusin`,e=>{let t=l(e.target);u(`focus`,t?.matches(`:focus-visible`)?t:null)},{signal:r}),e.addEventListener(`focusout`,e=>{l(e.target)===i.focus?.element&&u(`focus`,null)},{signal:r}),{current(){let t=Object.entries(i).filter(([,e])=>e).sort((e,t)=>t[1].order-e[1].order);for(let[n,{element:r}]of t){if(n===`hover`&&e.hasAttribute(`data-dragging`)||!r.isConnected||r.matches(`:disabled, [aria-disabled="true"]`))continue;let t=r.getBoundingClientRect();if(!(t.right<=0||t.bottom<=0||t.left>=window.innerWidth||t.top>=window.innerHeight||t.width===0&&t.height===0))return{element:r,x:t.left+t.width/2,y:t.top+t.height/2,width:t.width,height:t.height,source:n}}return null},dispose(){n.abort(),clearTimeout(o),i.hover=i.focus=i.touch=null}}}var Bn=.5,Vn=18.8,Hn=14,Un=40,Wn=12e3,Gn=4,Kn=24,qn=25,Jn=800,Yn=[.8,-1.4],Xn={fine:156,touch:130};function Zn(e,t){return Math.min(t*Bn/Vn,e*.85/Hn)}function Qn(e,t,{dragScroll:n}={}){let r=ct(t),i=e.querySelector(`[data-glass-hand-trigger]`),a=window.matchMedia(`(prefers-reduced-motion: reduce)`),o=window.matchMedia(`(hover: none)`),s=window.matchMedia(`(pointer: fine)`),c=a.matches,l=o.matches,u=$t({reducedMotion:c}),d=ne({side:1,body:!0}),f=kt({reducedMotion:c,onImpact:te,pickTarget:re,trigger:i}),p=Gt({createRig:e=>ne({side:e,body:`arm`}),onImpact:W}),m=Zt({touch:l,reducedMotion:c}),h=zn({root:e}),g=Nn({root:e,canvas:t,dragScroll:n,renderer:r}),_=new AbortController,v=!1,y=0,b={frames:0,steady:0},x=0,S=Ln(e),C=(e,t,n,r={})=>e.addEventListener(t,n,{...r,signal:_.signal}),w=1,T=1,E=1,D=0,O=0,k=!1,A=!1,j=!1,M=0,N=0,P=window.scrollY,F=null,I={x:0,y:0,seen:!1},L={x:0,y:0,seen:!1},ee={x:0,y:0},R={x:0,y:0,z:58},z={x:0,y:0,z:58},B={x:0,y:0,press:0,presence:0,depth:0,roll:0,heading:0,scale:1,shape:null,anchor:0,time:0,liveliness:1,shoulder:null},V={rate:0,cap:0,count:0,reserved:1,attraction:0,hunt:!1,halo:{x:0,y:0},pointer:{x:0,y:0}},H=[],U={hands:[],red:0,halo:{x:0,y:0,radius:0,strength:0},broken:0,scrollY:0,docWidth:1,docHeight:1,ink:{deposit:!1,spread:!1},dt:0};function te(e){e===`pound`?(u.shake(4),u.pulse(15)):e===`knock`?(u.shake(1.2),u.pulse(10)):u.pulse(6)}function W(e,t){u.shake(e===`slam`?2+Math.random():1+t),u.pulse(10)}function re(){let t=[];for(let n of e.querySelectorAll(`.glass-hand__button, button`)){let e=n.getBoundingClientRect();e.width===0||e.bottom<24||e.top>T-24||e.right<0||e.left>w||t.push({element:n,x:e.left+e.width/2,y:e.top+e.height/2})}if(t.length===0)return null;let n=t.find(e=>e.element===i);return n&&Math.random()<.5?n:t[Math.floor(Math.random()*t.length)]}function ie(){let e=i?.getBoundingClientRect(),t=e?e.left+e.width/2:w/2,n=e?e.top+e.height/2:T/2,r=t>=0&&t<=w&&n>=0&&n<=T;return ee.x=r?t:w/2,ee.y=r?n:T/2,ee}function ae(){return l?L.seen?L:ie():I.seen?I:ie()}function G(){let e=t.getBoundingClientRect();w=Math.max(1,e.width||window.innerWidth),T=Math.max(1,e.height||window.innerHeight),E=Zn(w,T),r.resize(w,T,window.devicePixelRatio||1,E),f.resize(w,T,E),f.rest(w*.64,T*.56),p.resize(w,T,E),g.resize(w,T,E),R.x=w*.5/E+15,R.y=T*.16/E}function oe(e){e>100||(M+=(e-M)*.05,N=M>Un?N+1:0,N>90&&(N=0,M=0,r.degrade()))}function se(e,t){let n=window.scrollY;f.scroll(e>0?(n-P)/e:0),P=n,f.setAgitation(t.agitation);let r=t.stage===`calm`||t.stage===`angry`?h.current():null,a=t.stage===`calm`||r?.element===i?r:null;if(f.point(a,I.seen?I:null),t.entered&&t.stage===`angry`){let e=ie();f.pound(e.x+Yn[0]*E,e.y+Yn[1]*E,Kt.pound)}let o=f.step(e);return B.x=o.x/E,B.y=(T-o.y)/E,B.press=o.press,B.presence=o.presence,B.depth=o.depth,B.roll=o.roll,B.heading=o.heading,z.x=R.x+(B.x-R.x)*o.anchor,z.y=R.y,z.z=R.z,B.shoulder=z,B.scale=o.scale,B.shape=o.shape,B.anchor=o.anchor,B.time=o.time,B.liveliness=o.liveliness,d.pose(B)}function ce(e,t){let n=U.hands.length,r=H[n]??(H[n]={rig:null,inky:!1});r.rig=e,r.inky=t,U.hands.push(r)}function K(e){let t=m.step(e,{inkyContact:le(),slammed:p.slammed}),n=ae();if(t.entered&&t.stage===`frenzy`&&!F){let e=f.state;V.halo.x=n.x,V.halo.y=n.y,F=p.adopt(d,e,R),g.frenzy(!l&&s.matches)}U.hands.length=0,F||ce(se(e,t),!1),p.setMode(t.crowd),V.rate=t.rate,V.cap=t.cap,V.count=t.count,V.reserved=+!F,V.attraction=t.attraction,V.hunt=t.hunt,V.halo.x=V.pointer.x=n.x,V.halo.y=V.pointer.y=n.y;let i=t.captor;p.hold(i,w*Kt.vanish[0],T*Kt.vanish[1]),p.step(e,V);for(let e of p.agents)ce(e.result,e.inky);if(t.stage===`frenzy`){let e=p.findTrap(n.x,n.y);e&&m.trap()&&(p.capture(e,n.x,n.y),g.trap(n.x,n.y))}t.entered&&t.stage===`empty`&&(p.clear(),U.hands.length=0);let a=U.halo,o=t.stage===`trapped`||t.stage===`broken`,h=o?g.trapPoint.x:n.x,_=o?g.trapPoint.y:n.y,v=t.stage===`broken`?i.scale:1;a.x=h,a.y=_,a.radius=(l?Xn.touch:Xn.fine)*v,a.strength=t.stage===`broken`&&!l?0:t.halo,g.cursor(t.stage!==`empty`&&t.cursor>0,h,_,v),U.red=t.red,U.scrollY=window.scrollY,U.docWidth=document.documentElement.scrollWidth,U.docHeight=document.documentElement.scrollHeight,U.ink.deposit=t.ink.deposit,U.ink.spread=t.ink.spread,U.dt=e;let y=t.entered&&t.stage===`broken`,b=u.step(e);g.shake(y?0:b.x,y?0:b.y,y?0:b.amplitude),U.broken=y?0:t.broken,r.render(U),y&&(g.shatter(c,l),U.broken=1,U.dt=0,r.render(U),u.shake(Kt.impactShake),u.pulse(Kt.impactPulse)),g.classes(t.classes),t.stage===`empty`&&(j=!0)}function le(){for(let e of p.agents)if(e.inky&&(e.result?.contact??0)<=.1)return!0;return!1}function ue(t){if(D=0,A||document.hidden)return;let n=O?Math.min((t-O)/1e3,1/20):1/60;O&&oe(t-O),b.frames>0&&(b.steady=O&&t-O<qn?b.steady+1:0,(--b.frames===0||b.steady>=Gn)&&(b.frames=0,S.end())),O=t,K(n),k||(k=!0,e.classList.add(`glass-hand--live`)),j||(D=requestAnimationFrame(ue))}function q(){!v||D||A||document.hidden||(O=0,D=requestAnimationFrame(ue))}function de(){D&&cancelAnimationFrame(D),D=0,g.shake(0,0,0)}let fe=()=>m.stage===`calm`||m.stage===`angry`,pe=e=>t=>{t.isPrimary&&(I.x=t.clientX,I.y=t.clientY,I.seen=!0,t.pointerType===`touch`&&(L.x=t.clientX,L.y=t.clientY,L.seen=!0),e(t))};C(window,`pointermove`,pe(e=>{fe()&&f.move(e.clientX,e.clientY)}),{passive:!0}),C(window,`pointerdown`,pe(e=>{(e.pointerType!==`mouse`||e.button===0)&&fe()&&f.down(e.clientX,e.clientY)}),{passive:!0}),C(window,`pointerup`,pe(()=>f.up()),{passive:!0}),C(window,`pointercancel`,pe(()=>f.up()),{passive:!0}),C(document,`mouseout`,e=>{e.relatedTarget||f.leave()},{passive:!0}),C(window,`blur`,()=>f.leave()),C(window,`wheel`,e=>{e.defaultPrevented&&!e.ctrlKey&&m.stage===`calm`&&f.notice(I.seen?I.x:e.clientX,I.seen?I.y:e.clientY)},{passive:!0}),i&&C(i,`click`,()=>{m.trigger()}),C(window,`resize`,()=>{G(),q(),clearTimeout(x),m.stage===`calm`?x=setTimeout(()=>m.stage===`calm`?Y(0):g.dropRaster(),Jn):g.dropRaster()},{passive:!0}),C(document,`visibilitychange`,()=>document.hidden?de():q()),C(a,`change`,e=>{c=e.matches,f.setReducedMotion(c),p.setReducedMotion(c),m.setReducedMotion(c),u.setReducedMotion(c)}),C(o,`change`,e=>{l=e.matches,f.setTouch(l),m.setTouch(l)}),C(t,`webglcontextlost`,t=>{t.preventDefault(),A=!0,de(),k=!1,e.classList.remove(`glass-hand--live`)}),C(t,`webglcontextrestored`,()=>{A=!1,G(),q()}),f.setTouch(l),p.setReducedMotion(c);function J(){y++,clearTimeout(x),S.dispose(),de(),_.abort(),h.dispose(),g.dispose(),u.stop(),r.dispose()}try{if(G(),K(1/60),!r.healthy())throw Error(`Glass Hand: the GPU could not build the glass passes.`)}catch(e){throw J(),e}function Y(e){let t=++y;v=!1,de(),S.begin(e);let n=!1,r=0,i=new Promise(e=>r=setTimeout(()=>e(n=!0),Wn));Promise.race([g.preload(),i]).then(()=>{clearTimeout(r),!(t!==y||_.signal.aborted)&&(n&&g.dropRaster(),v=!0,b.frames=Kn,b.steady=0,q())})}return Y(),()=>{J(),e.classList.remove(`glass-hand--live`)}}export{Qn as mountGlassHand};