var gf=0,Su=1,xf=2;var Os=1,_f=2,Lr=3,fi=0,dn=1,It=2,Fs=0,Nr=1,Tu=2,Eu=3,wu=4,yf=5;var Bs=100,vf=101,Mf=102,bf=103,Sf=104,Tf=200,Ef=201,wf=202,Af=203,Au=204,Ru=205,Rf=206,Cf=207,If=208,Pf=209,Lf=210,Nf=211,Df=212,Uf=213,Of=214,Ba=0,ka=1,Ha=2,mr=3,za=4,Va=5,Ga=6,Wa=7,mc=0,Ff=1,Bf=2,pi=0,Cu=1,Iu=2,Pu=3,Ho=4,Lu=5,Nu=6,Du=7,uu="attached",kf="detached",Uu=300,ks=301,Dr=302,gc=303,xc=304,es=1e3,zn=1001,gr=1002,kt=1003,_c=1004;var Hs=1005;var Zt=1006,Ur=1007;var Wn=1008;var Pn=1009,Ou=1010,Fu=1011,Or=1012,yc=1013,ni=1014,Bn=1015,ii=1016,vc=1017,Mc=1018,zs=1020,Bu=35902,ku=35899,Hu=1021,zu=1022,Xn=1023,Ci=1026,Bi=1027,bc=1028,Sc=1029,ls=1030,Tc=1031;var Ec=1033,zo=33776,Vo=33777,Go=33778,Wo=33779,wc=35840,Ac=35841,Rc=35842,Cc=35843,Ic=36196,Pc=37492,Lc=37496,Nc=37488,Dc=37489,Xo=37490,Uc=37491,Oc=37808,Fc=37809,Bc=37810,kc=37811,Hc=37812,zc=37813,Vc=37814,Gc=37815,Wc=37816,Xc=37817,qc=37818,Kc=37819,Yc=37820,Zc=37821,Jc=36492,$c=36494,jc=36495,Qc=36283,el=36284,qo=36285,tl=36286;var Es=2300,ws=2301,Oa=2302,hu=2303,du=2400,fu=2401,pu=2402,Hf=2500;var Vu=0,Ko=1,Fr=2,zf=3200;var Yo=0,Vf=1,ki="",Rt="srgb",wn="srgb-linear",mo="linear",vt="srgb";var Fa=7680;var Gf=519,Wf=512,Xf=513,qf=514,Gu=515,Kf=516,Yf=517,Wu=518,Xu=519,qu=35044;var Ku="300 es",Vn=2e3,xr=2001;function Ym(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Zm(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function _r(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Zf(){let i=_r("canvas");return i.style.display="block",i}var Td={},yr=null;function go(...i){let e="THREE."+i.shift();yr?yr("log",e,...i):console.log(e,...i)}function Jf(i){let e=i[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=i[1];t&&t.isStackTrace?i[0]+=" "+t.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function Je(...i){i=Jf(i);let e="THREE."+i.shift();if(yr)yr("warn",e,...i);else{let t=i[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...i)}}function it(...i){i=Jf(i);let e="THREE."+i.shift();if(yr)yr("error",e,...i);else{let t=i[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...i)}}function Ts(...i){let e=i.join(" ");e in Td||(Td[e]=!0,Je(...i))}function $f(i,e,t){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(e,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var jf={[Ba]:Ba,[Ha]:Ga,[za]:za,[mr]:Va,[ka]:ka,[Ga]:Ha,[Wa]:Wa,[Va]:mr},ai=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let s=n[e];if(s!==void 0){let r=s.indexOf(t);r!==-1&&s.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,e);e.target=null}}},_n=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ed=1234567,uo=Math.PI/180,As=180/Math.PI;function mi(){let i=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(_n[i&255]+_n[i>>8&255]+_n[i>>16&255]+_n[i>>24&255]+"-"+_n[e&255]+_n[e>>8&255]+"-"+_n[e>>16&15|64]+_n[e>>24&255]+"-"+_n[t&63|128]+_n[t>>8&255]+"-"+_n[t>>16&255]+_n[t>>24&255]+_n[n&255]+_n[n>>8&255]+_n[n>>16&255]+_n[n>>24&255]).toLowerCase()}function at(i,e,t){return Math.max(e,Math.min(t,i))}function Yu(i,e){return(i%e+e)%e}function Jm(i,e,t,n,s){return n+(i-e)*(s-n)/(t-e)}function $m(i,e,t){return i!==e?(t-i)/(e-i):0}function ho(i,e,t){return(1-t)*i+t*e}function jm(i,e,t,n){return ho(i,e,1-Math.exp(-t*n))}function Qm(i,e=1){return e-Math.abs(Yu(i,e*2)-e)}function eg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*(3-2*i))}function tg(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e),i*i*i*(i*(i*6-15)+10))}function ng(i,e){return i+Math.floor(Math.random()*(e-i+1))}function ig(i,e){return i+Math.random()*(e-i)}function sg(i){return i*(.5-Math.random())}function rg(i){i!==void 0&&(Ed=i);let e=Ed+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function og(i){return i*uo}function ag(i){return i*As}function cg(i){return i>0&&Number.isInteger(i)&&2**Math.round(Math.log2(i))===i}function lg(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))}function Zu(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function ug(i,e,t,n,s){let r=Math.cos,o=Math.sin,a=r(t/2),c=o(t/2),l=r((e+n)/2),u=o((e+n)/2),f=r((e-n)/2),h=o((e-n)/2),d=r((n-e)/2),x=o((n-e)/2);switch(s){case"XYX":i.set(a*u,c*f,c*h,a*l);break;case"YZY":i.set(c*h,a*u,c*f,a*l);break;case"ZXZ":i.set(c*f,c*h,a*u,a*l);break;case"XZX":i.set(a*u,c*x,c*d,a*l);break;case"YXY":i.set(c*d,a*u,c*x,a*l);break;case"ZYZ":i.set(c*x,c*d,a*u,a*l);break;default:Je("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+s)}}function nl(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Ju(i,e){if(e.constructor===Float32Array)return i;let t=nl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/t,-1)}function $u(i,e){if(e.constructor===Float32Array)return i;let t=nl(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*t)}var et={DEG2RAD:uo,RAD2DEG:As,generateUUID:mi,clamp:at,euclideanModulo:Yu,mapLinear:Jm,inverseLerp:$m,lerp:ho,damp:jm,pingpong:Qm,smoothstep:eg,smootherstep:tg,randInt:ng,randFloat:ig,randFloatSpread:sg,seededRandom:rg,degToRad:og,radToDeg:ag,isPowerOfTwo:cg,ceilPowerOfTwo:lg,floorPowerOfTwo:Zu,setQuaternionFromProperEuler:ug,normalize:$u,denormalize:Ju},Ye=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6],this.y=s[1]*t+s[4]*n+s[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(at(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),s=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*s+e.x,this.y=r*s+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Jt=class{constructor(e=0,t=0,n=0,s=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=s}static slerpFlat(e,t,n,s,r,o,a){let c=n[s+0],l=n[s+1],u=n[s+2],f=n[s+3],h=r[o+0],d=r[o+1],x=r[o+2],y=r[o+3];if(f!==y||c!==h||l!==d||u!==x){let g=c*h+l*d+u*x+f*y;g<0&&(h=-h,d=-d,x=-x,y=-y,g=-g);let m=1-a;if(g<.9995){let M=Math.acos(g),b=Math.sin(M);m=Math.sin(m*M)/b,a=Math.sin(a*M)/b,c=c*m+h*a,l=l*m+d*a,u=u*m+x*a,f=f*m+y*a}else{c=c*m+h*a,l=l*m+d*a,u=u*m+x*a,f=f*m+y*a;let M=1/Math.sqrt(c*c+l*l+u*u+f*f);c*=M,l*=M,u*=M,f*=M}}e[t]=c,e[t+1]=l,e[t+2]=u,e[t+3]=f}static multiplyQuaternionsFlat(e,t,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],u=n[s+3],f=r[o],h=r[o+1],d=r[o+2],x=r[o+3];return e[t]=a*x+u*f+c*d-l*h,e[t+1]=c*x+u*h+l*f-a*d,e[t+2]=l*x+u*d+a*h-c*f,e[t+3]=u*x-a*f-c*h-l*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,s){return this._x=e,this._y=t,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,s=e._y,r=e._z,o=e._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(s/2),f=a(r/2),h=c(n/2),d=c(s/2),x=c(r/2);switch(o){case"XYZ":this._x=h*u*f+l*d*x,this._y=l*d*f-h*u*x,this._z=l*u*x+h*d*f,this._w=l*u*f-h*d*x;break;case"YXZ":this._x=h*u*f+l*d*x,this._y=l*d*f-h*u*x,this._z=l*u*x-h*d*f,this._w=l*u*f+h*d*x;break;case"ZXY":this._x=h*u*f-l*d*x,this._y=l*d*f+h*u*x,this._z=l*u*x+h*d*f,this._w=l*u*f-h*d*x;break;case"ZYX":this._x=h*u*f-l*d*x,this._y=l*d*f+h*u*x,this._z=l*u*x-h*d*f,this._w=l*u*f+h*d*x;break;case"YZX":this._x=h*u*f+l*d*x,this._y=l*d*f+h*u*x,this._z=l*u*x-h*d*f,this._w=l*u*f-h*d*x;break;case"XZY":this._x=h*u*f-l*d*x,this._y=l*d*f-h*u*x,this._z=l*u*x+h*d*f,this._w=l*u*f+h*d*x;break;default:Je("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,s=Math.sin(n);return this._x=e.x*s,this._y=e.y*s,this._z=e.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],s=t[4],r=t[8],o=t[1],a=t[5],c=t[9],l=t[2],u=t[6],f=t[10],h=n+a+f;if(h>0){let d=.5/Math.sqrt(h+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>f){let d=2*Math.sqrt(1+n-a-f);this._w=(u-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>f){let d=2*Math.sqrt(1+a-n-f);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+f-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(at(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let s=Math.min(1,t/n);return this.slerp(e,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=t._x,c=t._y,l=t._z,u=t._w;return this._x=n*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-s*a,this._w=o*u-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(e,t){let n=e._x,s=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,s=-s,r=-r,o=-o,a=-a);let c=1-t;if(a<.9995){let l=Math.acos(a),u=Math.sin(l);c=Math.sin(c*l)/u,t=Math.sin(t*l)/u,this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this._onChangeCallback()}else this._x=this._x*c+n*t,this._y=this._y*c+s*t,this._z=this._z*c+r*t,this._w=this._w*c+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(e),s*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},D=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(wd.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(wd.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*s,this.y=r[1]*t+r[4]*n+r[7]*s,this.z=r[2]*t+r[5]*n+r[8]*s,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,s=this.z,r=e.x,o=e.y,a=e.z,c=e.w,l=2*(o*s-a*n),u=2*(a*t-r*s),f=2*(r*n-o*t);return this.x=t+c*l+o*f-a*u,this.y=n+c*u+a*l-r*f,this.z=s+c*f+r*u-o*l,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,s=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*s,this.y=r[1]*t+r[5]*n+r[9]*s,this.z=r[2]*t+r[6]*n+r[10]*s,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,s=e.y,r=e.z,o=t.x,a=t.y,c=t.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Fl.copy(this).projectOnVector(e),this.sub(Fl)}reflect(e){return this.sub(Fl.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(at(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,s=this.z-e.z;return t*t+n*n+s*s}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let s=Math.sin(t)*e;return this.x=s*Math.sin(n),this.y=Math.cos(t)*e,this.z=s*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),s=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=s,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Fl=new D,wd=new Jt,st=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,s,r,o,a,c,l){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l)}set(e,t,n,s,r,o,a,c,l){let u=this.elements;return u[0]=e,u[1]=s,u[2]=a,u[3]=t,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],f=n[7],h=n[2],d=n[5],x=n[8],y=s[0],g=s[3],m=s[6],M=s[1],b=s[4],_=s[7],T=s[2],S=s[5],p=s[8];return r[0]=o*y+a*M+c*T,r[3]=o*g+a*b+c*S,r[6]=o*m+a*_+c*p,r[1]=l*y+u*M+f*T,r[4]=l*g+u*b+f*S,r[7]=l*m+u*_+f*p,r[2]=h*y+d*M+x*T,r[5]=h*g+d*b+x*S,r[8]=h*m+d*_+x*p,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8];return t*o*u-t*a*l-n*r*u+n*a*c+s*r*l-s*o*c}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],f=u*o-a*l,h=a*c-u*r,d=l*r-o*c,x=t*f+n*h+s*d;if(x===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/x;return e[0]=f*y,e[1]=(s*l-u*n)*y,e[2]=(a*n-s*o)*y,e[3]=h*y,e[4]=(u*t-s*c)*y,e[5]=(s*r-a*t)*y,e[6]=d*y,e[7]=(n*c-l*t)*y,e[8]=(o*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+e,-s*l,s*c,-s*(-l*o+c*a)+a+t,0,0,1),this}scale(e,t){return Ts("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Bl.makeScale(e,t)),this}rotate(e){return Ts("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Bl.makeRotation(-e)),this}translate(e,t){return Ts("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Bl.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<9;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Bl=new st,Ad=new st().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Rd=new st().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function hg(){let i={enabled:!0,workingColorSpace:wn,spaces:{},convert:function(s,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===vt&&(s.r=Ri(s.r),s.g=Ri(s.g),s.b=Ri(s.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===vt&&(s.r=pr(s.r),s.g=pr(s.g),s.b=pr(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===ki?mo:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,o){return s.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[wn]:{primaries:e,whitePoint:n,transfer:mo,toXYZ:Ad,fromXYZ:Rd,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:Rt},outputColorSpaceConfig:{drawingBufferColorSpace:Rt}},[Rt]:{primaries:e,whitePoint:n,transfer:vt,toXYZ:Ad,fromXYZ:Rd,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:Rt}}}),i}var ut=hg();function Ri(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function pr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var er,Xa=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{er===void 0&&(er=_r("canvas")),er.width=e.width,er.height=e.height;let s=er.getContext("2d");e instanceof ImageData?s.putImageData(e,0,0):s.drawImage(e,0,0,e.width,e.height),n=er}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=_r("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let s=n.getImageData(0,0,e.width,e.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ri(r[o]/255)*255;return n.putImageData(s,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ri(t[n]/255)*255):t[n]=Ri(t[n]);return{data:t,width:e.width,height:e.height}}else return Je("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},dg=0,vr=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:dg++}),this.uuid=mi(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(kl(s[o].image)):r.push(kl(s[o]))}else r=kl(s);n.url=r}return t||(e.images[this.uuid]=n),n}};function kl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?Xa.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(Je("Texture: Unable to serialize Texture."),{})}var fg=0,Hl=new D,$t=class i extends ai{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=zn,s=zn,r=Zt,o=Wn,a=Xn,c=Pn,l=i.DEFAULT_ANISOTROPY,u=ki){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:fg++}),this.uuid=mi(),this.name="",this.source=new vr(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ye(0,0),this.repeat=new Ye(1,1),this.center=new Ye(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new st,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Hl).x}get height(){return this.source.getSize(Hl).y}get depth(){return this.source.getSize(Hl).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Je(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Je(`Texture.setValues(): property '${t}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Uu)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case es:e.x=e.x-Math.floor(e.x);break;case zn:e.x=e.x<0?0:1;break;case gr:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case es:e.y=e.y-Math.floor(e.y);break;case zn:e.y=e.y<0?0:1;break;case gr:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};$t.DEFAULT_IMAGE=null;$t.DEFAULT_MAPPING=Uu;$t.DEFAULT_ANISOTROPY=1;var Tt=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,s=1){this.x=e,this.y=t,this.z=n,this.w=s}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,s){return this.x=e,this.y=t,this.z=n,this.w=s,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,s=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*s+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,s,r,c=e.elements,l=c[0],u=c[4],f=c[8],h=c[1],d=c[5],x=c[9],y=c[2],g=c[6],m=c[10];if(Math.abs(u-h)<.01&&Math.abs(f-y)<.01&&Math.abs(x-g)<.01){if(Math.abs(u+h)<.1&&Math.abs(f+y)<.1&&Math.abs(x+g)<.1&&Math.abs(l+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(l+1)/2,_=(d+1)/2,T=(m+1)/2,S=(u+h)/4,p=(f+y)/4,v=(x+g)/4;return b>_&&b>T?b<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(b),s=S/n,r=p/n):_>T?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=S/s,r=v/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=p/r,s=v/r),this.set(n,s,r,t),this}let M=Math.sqrt((g-x)*(g-x)+(f-y)*(f-y)+(h-u)*(h-u));return Math.abs(M)<.001&&(M=1),this.x=(g-x)/M,this.y=(f-y)/M,this.z=(h-u)/M,this.w=Math.acos((l+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=at(this.x,e.x,t.x),this.y=at(this.y,e.y,t.y),this.z=at(this.z,e.z,t.z),this.w=at(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=at(this.x,e,t),this.y=at(this.y,e,t),this.z=at(this.z,e,t),this.w=at(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(at(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},qa=class extends ai{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Zt,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Tt(0,0,e,t),this.scissorTest=!1,this.viewport=new Tt(0,0,e,t),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new $t({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Zt,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=e,this.textures[s].image.height=t,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let s=Object.assign({},e.textures[t].image);this.textures[t].source=new vr(s)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Fn=class extends qa{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},xo=class extends $t{constructor(e=null,t=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=kt,this.minFilter=kt,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Ka=class extends $t{constructor(e=null,t=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:s},this.magFilter=kt,this.minFilter=kt,this.wrapR=zn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var rt=class i{static{this.prototype.isMatrix4=!0}constructor(e,t,n,s,r,o,a,c,l,u,f,h,d,x,y,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,s,r,o,a,c,l,u,f,h,d,x,y,g)}set(e,t,n,s,r,o,a,c,l,u,f,h,d,x,y,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=c,m[2]=l,m[6]=u,m[10]=f,m[14]=h,m[3]=d,m[7]=x,m[11]=y,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,s=1/tr.setFromMatrixColumn(e,0).length(),r=1/tr.setFromMatrixColumn(e,1).length(),o=1/tr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*s,t[1]=n[1]*s,t[2]=n[2]*s,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,s=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),f=Math.sin(r);if(e.order==="XYZ"){let h=o*u,d=o*f,x=a*u,y=a*f;t[0]=c*u,t[4]=-c*f,t[8]=l,t[1]=d+x*l,t[5]=h-y*l,t[9]=-a*c,t[2]=y-h*l,t[6]=x+d*l,t[10]=o*c}else if(e.order==="YXZ"){let h=c*u,d=c*f,x=l*u,y=l*f;t[0]=h+y*a,t[4]=x*a-d,t[8]=o*l,t[1]=o*f,t[5]=o*u,t[9]=-a,t[2]=d*a-x,t[6]=y+h*a,t[10]=o*c}else if(e.order==="ZXY"){let h=c*u,d=c*f,x=l*u,y=l*f;t[0]=h-y*a,t[4]=-o*f,t[8]=x+d*a,t[1]=d+x*a,t[5]=o*u,t[9]=y-h*a,t[2]=-o*l,t[6]=a,t[10]=o*c}else if(e.order==="ZYX"){let h=o*u,d=o*f,x=a*u,y=a*f;t[0]=c*u,t[4]=x*l-d,t[8]=h*l+y,t[1]=c*f,t[5]=y*l+h,t[9]=d*l-x,t[2]=-l,t[6]=a*c,t[10]=o*c}else if(e.order==="YZX"){let h=o*c,d=o*l,x=a*c,y=a*l;t[0]=c*u,t[4]=y-h*f,t[8]=x*f+d,t[1]=f,t[5]=o*u,t[9]=-a*u,t[2]=-l*u,t[6]=d*f+x,t[10]=h-y*f}else if(e.order==="XZY"){let h=o*c,d=o*l,x=a*c,y=a*l;t[0]=c*u,t[4]=-f,t[8]=l*u,t[1]=h*f+y,t[5]=o*u,t[9]=d*f-x,t[2]=x*f-d,t[6]=a*u,t[10]=y*f+h}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(pg,e,mg)}lookAt(e,t,n){let s=this.elements;return Un.subVectors(e,t),Un.lengthSq()===0&&(Un.z=1),Un.normalize(),Ki.crossVectors(n,Un),Ki.lengthSq()===0&&(Math.abs(n.z)===1?Un.x+=1e-4:Un.z+=1e-4,Un.normalize(),Ki.crossVectors(n,Un)),Ki.normalize(),ha.crossVectors(Un,Ki),s[0]=Ki.x,s[4]=ha.x,s[8]=Un.x,s[1]=Ki.y,s[5]=ha.y,s[9]=Un.y,s[2]=Ki.z,s[6]=ha.z,s[10]=Un.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,s=t.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],f=n[5],h=n[9],d=n[13],x=n[2],y=n[6],g=n[10],m=n[14],M=n[3],b=n[7],_=n[11],T=n[15],S=s[0],p=s[4],v=s[8],A=s[12],C=s[1],w=s[5],U=s[9],O=s[13],I=s[2],z=s[6],W=s[10],K=s[14],te=s[3],q=s[7],F=s[11],G=s[15];return r[0]=o*S+a*C+c*I+l*te,r[4]=o*p+a*w+c*z+l*q,r[8]=o*v+a*U+c*W+l*F,r[12]=o*A+a*O+c*K+l*G,r[1]=u*S+f*C+h*I+d*te,r[5]=u*p+f*w+h*z+d*q,r[9]=u*v+f*U+h*W+d*F,r[13]=u*A+f*O+h*K+d*G,r[2]=x*S+y*C+g*I+m*te,r[6]=x*p+y*w+g*z+m*q,r[10]=x*v+y*U+g*W+m*F,r[14]=x*A+y*O+g*K+m*G,r[3]=M*S+b*C+_*I+T*te,r[7]=M*p+b*w+_*z+T*q,r[11]=M*v+b*U+_*W+T*F,r[15]=M*A+b*O+_*K+T*G,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[12],o=e[1],a=e[5],c=e[9],l=e[13],u=e[2],f=e[6],h=e[10],d=e[14],x=e[3],y=e[7],g=e[11],m=e[15],M=c*d-l*h,b=a*d-l*f,_=a*h-c*f,T=o*d-l*u,S=o*h-c*u,p=o*f-a*u;return t*(y*M-g*b+m*_)-n*(x*M-g*T+m*S)+s*(x*b-y*T+m*p)-r*(x*_-y*S+g*p)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],s=e[8],r=e[1],o=e[5],a=e[9],c=e[2],l=e[6],u=e[10];return t*(o*u-a*l)-n*(r*u-a*c)+s*(r*l-o*c)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let s=this.elements;return e.isVector3?(s[12]=e.x,s[13]=e.y,s[14]=e.z):(s[12]=e,s[13]=t,s[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],s=e[2],r=e[3],o=e[4],a=e[5],c=e[6],l=e[7],u=e[8],f=e[9],h=e[10],d=e[11],x=e[12],y=e[13],g=e[14],m=e[15],M=t*a-n*o,b=t*c-s*o,_=t*l-r*o,T=n*c-s*a,S=n*l-r*a,p=s*l-r*c,v=u*y-f*x,A=u*g-h*x,C=u*m-d*x,w=f*g-h*y,U=f*m-d*y,O=h*m-d*g,I=M*O-b*U+_*w+T*C-S*A+p*v;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let z=1/I;return e[0]=(a*O-c*U+l*w)*z,e[1]=(s*U-n*O-r*w)*z,e[2]=(y*p-g*S+m*T)*z,e[3]=(h*S-f*p-d*T)*z,e[4]=(c*C-o*O-l*A)*z,e[5]=(t*O-s*C+r*A)*z,e[6]=(g*_-x*p-m*b)*z,e[7]=(u*p-h*_+d*b)*z,e[8]=(o*U-a*C+l*v)*z,e[9]=(n*C-t*U-r*v)*z,e[10]=(x*S-y*_+m*M)*z,e[11]=(f*_-u*S-d*M)*z,e[12]=(a*A-o*w-c*v)*z,e[13]=(t*w-n*A+s*v)*z,e[14]=(y*b-x*T-g*M)*z,e[15]=(u*T-f*b+h*M)*z,this}scale(e){let t=this.elements,n=e.x,s=e.y,r=e.z;return t[0]*=n,t[4]*=s,t[8]*=r,t[1]*=n,t[5]*=s,t[9]*=r,t[2]*=n,t[6]*=s,t[10]*=r,t[3]*=n,t[7]*=s,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],s=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,s))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),s=Math.sin(t),r=1-n,o=e.x,a=e.y,c=e.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+n,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,s,r,o){return this.set(1,n,r,0,e,1,o,0,t,s,1,0,0,0,0,1),this}compose(e,t,n){let s=this.elements,r=t._x,o=t._y,a=t._z,c=t._w,l=r+r,u=o+o,f=a+a,h=r*l,d=r*u,x=r*f,y=o*u,g=o*f,m=a*f,M=c*l,b=c*u,_=c*f,T=n.x,S=n.y,p=n.z;return s[0]=(1-(y+m))*T,s[1]=(d+_)*T,s[2]=(x-b)*T,s[3]=0,s[4]=(d-_)*S,s[5]=(1-(h+m))*S,s[6]=(g+M)*S,s[7]=0,s[8]=(x+b)*p,s[9]=(g-M)*p,s[10]=(1-(h+y))*p,s[11]=0,s[12]=e.x,s[13]=e.y,s[14]=e.z,s[15]=1,this}decompose(e,t,n){let s=this.elements;e.x=s[12],e.y=s[13],e.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=tr.set(s[0],s[1],s[2]).length(),a=tr.set(s[4],s[5],s[6]).length(),c=tr.set(s[8],s[9],s[10]).length();r<0&&(o=-o),Qn.copy(this);let l=1/o,u=1/a,f=1/c;return Qn.elements[0]*=l,Qn.elements[1]*=l,Qn.elements[2]*=l,Qn.elements[4]*=u,Qn.elements[5]*=u,Qn.elements[6]*=u,Qn.elements[8]*=f,Qn.elements[9]*=f,Qn.elements[10]*=f,t.setFromRotationMatrix(Qn),n.x=o,n.y=a,n.z=c,this}makePerspective(e,t,n,s,r,o,a=Vn,c=!1){let l=this.elements,u=2*r/(t-e),f=2*r/(n-s),h=(t+e)/(t-e),d=(n+s)/(n-s),x,y;if(c)x=r/(o-r),y=o*r/(o-r);else if(a===Vn)x=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===xr)x=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=h,l[12]=0,l[1]=0,l[5]=f,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=x,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,s,r,o,a=Vn,c=!1){let l=this.elements,u=2/(t-e),f=2/(n-s),h=-(t+e)/(t-e),d=-(n+s)/(n-s),x,y;if(c)x=1/(o-r),y=o/(o-r);else if(a===Vn)x=-2/(o-r),y=-(o+r)/(o-r);else if(a===xr)x=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return l[0]=u,l[4]=0,l[8]=0,l[12]=h,l[1]=0,l[5]=f,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=x,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let s=0;s<16;s++)if(t[s]!==n[s])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},tr=new D,Qn=new rt,pg=new D(0,0,0),mg=new D(1,1,1),Ki=new D,ha=new D,Un=new D,Cd=new rt,Id=new Jt,ci=class i{constructor(e=0,t=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=s}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,s=this._order){return this._x=e,this._y=t,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let s=e.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],f=s[2],h=s[6],d=s[10];switch(t){case"XYZ":this._y=Math.asin(at(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(h,l),this._z=0);break;case"YXZ":this._x=Math.asin(-at(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(at(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(-f,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-at(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(h,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(at(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-at(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(h,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:Je("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Cd.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Cd,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Id.setFromEuler(this),this.setFromQuaternion(Id,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ci.DEFAULT_ORDER="XYZ";var Mr=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},gg=0,Pd=new D,nr=new Jt,bi=new rt,da=new D,to=new D,xg=new D,_g=new Jt,Ld=new D(1,0,0),Nd=new D(0,1,0),Dd=new D(0,0,1),Ud={type:"added"},yg={type:"removed"},ir={type:"childadded",child:null},zl={type:"childremoved",child:null},Ct=class i extends ai{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:gg++}),this.uuid=mi(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new D,t=new ci,n=new Jt,s=new D(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new rt},normalMatrix:{value:new st}}),this.matrix=new rt,this.matrixWorld=new rt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Mr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.multiply(nr),this}rotateOnWorldAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.premultiply(nr),this}rotateX(e){return this.rotateOnAxis(Ld,e)}rotateY(e){return this.rotateOnAxis(Nd,e)}rotateZ(e){return this.rotateOnAxis(Dd,e)}translateOnAxis(e,t){return Pd.copy(e).applyQuaternion(this.quaternion),this.position.add(Pd.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Ld,e)}translateY(e){return this.translateOnAxis(Nd,e)}translateZ(e){return this.translateOnAxis(Dd,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(bi.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?da.copy(e):da.set(e,t,n);let s=this.parent;this.updateWorldMatrix(!0,!1),to.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bi.lookAt(to,da,this.up):bi.lookAt(da,to,this.up),this.quaternion.setFromRotationMatrix(bi),s&&(bi.extractRotation(s.matrixWorld),nr.setFromRotationMatrix(bi),this.quaternion.premultiply(nr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(it("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Ud),ir.child=e,this.dispatchEvent(ir),ir.child=null):it("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(yg),zl.child=e,this.dispatchEvent(zl),zl.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),bi.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),bi.multiply(e.parent.matrixWorld)),e.applyMatrix4(bi),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Ud),ir.child=e,this.dispatchEvent(ir),ir.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(to,e,xg),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(to,_g,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,s=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*s,r[13]+=n-r[1]*t-r[5]*n-r[9]*s,r[14]+=s-r[2]*t-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,s=t.length;n<s;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let s=this.parent;if(e===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(a=>({...a})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(e),s.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(e)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let f=c[l];r(e.shapes,f)}else r(e.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(e.materials,this.material[c]));s.material=a}else s.material=r(e.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(e.animations,c))}}if(t){let a=o(e.geometries),c=o(e.materials),l=o(e.textures),u=o(e.images),f=o(e.shapes),h=o(e.skeletons),d=o(e.animations),x=o(e.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),f.length>0&&(n.shapes=f),h.length>0&&(n.skeletons=h),d.length>0&&(n.animations=d),x.length>0&&(n.nodes=x)}return n.object=s,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let s=e.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Ct.DEFAULT_UP=new D(0,1,0);Ct.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ct.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var _t=class extends Ct{constructor(){super(),this.isGroup=!0,this.type="Group"}},vg={type:"move"},br=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new _t,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new _t,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new D,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new D),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new _t,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new D,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new D,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(l&&e.hand){o=!0;for(let y of e.hand.values()){let g=t.getJointPose(y,n),m=this._getHandJoint(l,y);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let u=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],h=u.position.distanceTo(f.position),d=.02,x=.005;l.inputState.pinching&&h>d+x?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!l.inputState.pinching&&h<=d-x&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else c!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(s=t.getPose(e.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(vg)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new _t;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Qf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Yi={h:0,s:0,l:0},fa={h:0,s:0,l:0};function Vl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+(e-i)*6*t:t<1/2?e:t<2/3?i+(e-i)*6*(2/3-t):i}var Qe=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let s=e;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=Rt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ut.colorSpaceToWorking(this,t),this}setRGB(e,t,n,s=ut.workingColorSpace){return this.r=e,this.g=t,this.b=n,ut.colorSpaceToWorking(this,s),this}setHSL(e,t,n,s=ut.workingColorSpace){if(e=Yu(e,1),t=at(t,0,1),n=at(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Vl(o,r,e+1/3),this.g=Vl(o,r,e),this.b=Vl(o,r,e-1/3)}return ut.colorSpaceToWorking(this,s),this}setStyle(e,t=Rt){function n(r){r!==void 0&&parseFloat(r)<1&&Je("Color: Alpha component of "+e+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Je("Color: Unknown color model "+e)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Je("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=Rt){let n=Qf[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Je("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ri(e.r),this.g=Ri(e.g),this.b=Ri(e.b),this}copyLinearToSRGB(e){return this.r=pr(e.r),this.g=pr(e.g),this.b=pr(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=Rt){return ut.workingToColorSpace(yn.copy(this),e),Math.round(at(yn.r*255,0,255))*65536+Math.round(at(yn.g*255,0,255))*256+Math.round(at(yn.b*255,0,255))}getHexString(e=Rt){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ut.workingColorSpace){ut.workingToColorSpace(yn.copy(this),t);let n=yn.r,s=yn.g,r=yn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let f=o-a;switch(l=u<=.5?f/(o+a):f/(2-o-a),o){case n:c=(s-r)/f+(s<r?6:0);break;case s:c=(r-n)/f+2;break;case r:c=(n-s)/f+4;break}c/=6}return e.h=c,e.s=l,e.l=u,e}getRGB(e,t=ut.workingColorSpace){return ut.workingToColorSpace(yn.copy(this),t),e.r=yn.r,e.g=yn.g,e.b=yn.b,e}getStyle(e=Rt){ut.workingToColorSpace(yn.copy(this),e);let t=yn.r,n=yn.g,s=yn.b;return e!==Rt?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(e,t,n){return this.getHSL(Yi),this.setHSL(Yi.h+e,Yi.s+t,Yi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Yi),e.getHSL(fa);let n=ho(Yi.h,fa.h,t),s=ho(Yi.s,fa.s,t),r=ho(Yi.l,fa.l,t);return this.setHSL(n,s,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,s=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*s,this.g=r[1]*t+r[4]*n+r[7]*s,this.b=r[2]*t+r[5]*n+r[8]*s,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},yn=new Qe;Qe.NAMES=Qf;var Rs=class extends Ct{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ci,this.environmentIntensity=1,this.environmentRotation=new ci,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},ei=new D,Si=new D,Gl=new D,Ti=new D,sr=new D,rr=new D,Od=new D,Wl=new D,Xl=new D,ql=new D,Kl=new Tt,Yl=new Tt,Zl=new Tt,Qi=class i{constructor(e=new D,t=new D,n=new D){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,s){s.subVectors(n,t),ei.subVectors(e,t),s.cross(ei);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(e,t,n,s,r){ei.subVectors(s,t),Si.subVectors(n,t),Gl.subVectors(e,t);let o=ei.dot(ei),a=ei.dot(Si),c=ei.dot(Gl),l=Si.dot(Si),u=Si.dot(Gl),f=o*l-a*a;if(f===0)return r.set(0,0,0),null;let h=1/f,d=(l*c-a*u)*h,x=(o*u-a*c)*h;return r.set(1-d-x,x,d)}static containsPoint(e,t,n,s){return this.getBarycoord(e,t,n,s,Ti)===null?!1:Ti.x>=0&&Ti.y>=0&&Ti.x+Ti.y<=1}static getInterpolation(e,t,n,s,r,o,a,c){return this.getBarycoord(e,t,n,s,Ti)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ti.x),c.addScaledVector(o,Ti.y),c.addScaledVector(a,Ti.z),c)}static getInterpolatedAttribute(e,t,n,s,r,o){return Kl.setScalar(0),Yl.setScalar(0),Zl.setScalar(0),Kl.fromBufferAttribute(e,t),Yl.fromBufferAttribute(e,n),Zl.fromBufferAttribute(e,s),o.setScalar(0),o.addScaledVector(Kl,r.x),o.addScaledVector(Yl,r.y),o.addScaledVector(Zl,r.z),o}static isFrontFacing(e,t,n,s){return ei.subVectors(n,t),Si.subVectors(e,t),ei.cross(Si).dot(s)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,s){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[s]),this}setFromAttributeAndIndices(e,t,n,s){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,s),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return ei.subVectors(this.c,this.b),Si.subVectors(this.a,this.b),ei.cross(Si).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,s,r){return i.getInterpolation(e,this.a,this.b,this.c,t,n,s,r)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,s=this.b,r=this.c,o,a;sr.subVectors(s,n),rr.subVectors(r,n),Wl.subVectors(e,n);let c=sr.dot(Wl),l=rr.dot(Wl);if(c<=0&&l<=0)return t.copy(n);Xl.subVectors(e,s);let u=sr.dot(Xl),f=rr.dot(Xl);if(u>=0&&f<=u)return t.copy(s);let h=c*f-u*l;if(h<=0&&c>=0&&u<=0&&c-u>0)return o=c/(c-u),t.copy(n).addScaledVector(sr,o);ql.subVectors(e,r);let d=sr.dot(ql),x=rr.dot(ql);if(x>=0&&d<=x)return t.copy(r);let y=d*l-c*x;if(y<=0&&l>=0&&x<=0)return a=l/(l-x),t.copy(n).addScaledVector(rr,a);let g=u*x-d*f;if(g<=0&&f-u>=0&&d-x>=0)return Od.subVectors(r,s),a=(f-u)/(f-u+(d-x)),t.copy(s).addScaledVector(Od,a);let m=1/(g+y+h);return o=y*m,a=h*m,t.copy(n).addScaledVector(sr,o).addScaledVector(rr,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Dt=class{constructor(e=new D(1/0,1/0,1/0),t=new D(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ti.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ti.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ti.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,ti):ti.fromBufferAttribute(r,o),ti.applyMatrix4(e.matrixWorld),this.expandByPoint(ti);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),pa.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),pa.copy(n.boundingBox)),pa.applyMatrix4(e.matrixWorld),this.union(pa)}let s=e.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,ti),ti.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(no),ma.subVectors(this.max,no),or.subVectors(e.a,no),ar.subVectors(e.b,no),cr.subVectors(e.c,no),Zi.subVectors(ar,or),Ji.subVectors(cr,ar),vs.subVectors(or,cr);let t=[0,-Zi.z,Zi.y,0,-Ji.z,Ji.y,0,-vs.z,vs.y,Zi.z,0,-Zi.x,Ji.z,0,-Ji.x,vs.z,0,-vs.x,-Zi.y,Zi.x,0,-Ji.y,Ji.x,0,-vs.y,vs.x,0];return!Jl(t,or,ar,cr,ma)||(t=[1,0,0,0,1,0,0,0,1],!Jl(t,or,ar,cr,ma))?!1:(ga.crossVectors(Zi,Ji),t=[ga.x,ga.y,ga.z],Jl(t,or,ar,cr,ma))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ti).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(ti).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(Ei[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Ei[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Ei[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Ei[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Ei[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Ei[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Ei[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Ei[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Ei),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Ei=[new D,new D,new D,new D,new D,new D,new D,new D],ti=new D,pa=new Dt,or=new D,ar=new D,cr=new D,Zi=new D,Ji=new D,vs=new D,no=new D,ma=new D,ga=new D,Ms=new D;function Jl(i,e,t,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ms.fromArray(i,r);let a=s.x*Math.abs(Ms.x)+s.y*Math.abs(Ms.y)+s.z*Math.abs(Ms.z),c=e.dot(Ms),l=t.dot(Ms),u=n.dot(Ms);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Wt=new D,xa=new Ye,Mg=0,on=class extends ai{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Mg++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=qu,this.updateRanges=[],this.gpuType=Bn,this.version=0,this._normalizationScale=e!==void 0?nl(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[e+s]=t.array[n+s];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)xa.fromBufferAttribute(this,t),xa.applyMatrix3(e),this.setXY(t,xa.x,xa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyMatrix3(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyMatrix4(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.applyNormalMatrix(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Wt.fromBufferAttribute(this,t),Wt.transformDirection(e),this.setXYZ(t,Wt.x,Wt.y,Wt.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,s){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=s,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Ju(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):$u(e,this.array)}};var _o=class extends on{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var yo=class extends on{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Mt=class extends on{constructor(e,t,n){super(new Float32Array(e),t,n)}},bg=new Dt,io=new D,$l=new D,Cn=class{constructor(e=new D,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):bg.setFromPoints(e).getCenter(n);let s=0;for(let r=0,o=e.length;r<o;r++)s=Math.max(s,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(s),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;io.subVectors(e,this.center);let t=io.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),s=(n-this.radius)*.5;this.center.addScaledVector(io,s/n),this.radius+=s}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):($l.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(io.copy(e.center).add($l)),this.expandByPoint(io.copy(e.center).sub($l))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},Sg=0,Hn=new rt,jl=new Ct,lr=new D,On=new Dt,so=new Dt,rn=new D,Ot=class i extends ai{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Sg++}),this.uuid=mi(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Ym(e)?yo:_o)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new st().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(e),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Hn.makeRotationFromQuaternion(e),this.applyMatrix4(Hn),this}rotateX(e){return Hn.makeRotationX(e),this.applyMatrix4(Hn),this}rotateY(e){return Hn.makeRotationY(e),this.applyMatrix4(Hn),this}rotateZ(e){return Hn.makeRotationZ(e),this.applyMatrix4(Hn),this}translate(e,t,n){return Hn.makeTranslation(e,t,n),this.applyMatrix4(Hn),this}scale(e,t,n){return Hn.makeScale(e,t,n),this.applyMatrix4(Hn),this}lookAt(e){return jl.lookAt(e),jl.updateMatrix(),this.applyMatrix4(jl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(lr).negate(),this.translate(lr.x,lr.y,lr.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let s=0,r=e.length;s<r;s++){let o=e[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Mt(n,3))}else{let n=Math.min(e.length,t.count);for(let s=0;s<n;s++){let r=e[s];t.setXYZ(s,r.x,r.y,r.z||0)}e.length>t.count&&Je("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Dt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new D(-1/0,-1/0,-1/0),new D(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,s=t.length;n<s;n++){let r=t[n];On.setFromBufferAttribute(r),this.morphTargetsRelative?(rn.addVectors(this.boundingBox.min,On.min),this.boundingBox.expandByPoint(rn),rn.addVectors(this.boundingBox.max,On.max),this.boundingBox.expandByPoint(rn)):(this.boundingBox.expandByPoint(On.min),this.boundingBox.expandByPoint(On.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&it('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){it("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new D,1/0);return}if(e){let n=this.boundingSphere.center;if(On.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];so.setFromBufferAttribute(a),this.morphTargetsRelative?(rn.addVectors(On.min,so.min),On.expandByPoint(rn),rn.addVectors(On.max,so.max),On.expandByPoint(rn)):(On.expandByPoint(so.min),On.expandByPoint(so.max))}On.getCenter(n);let s=0;for(let r=0,o=e.count;r<o;r++)rn.fromBufferAttribute(e,r),s=Math.max(s,n.distanceToSquared(rn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)rn.fromBufferAttribute(a,l),c&&(lr.fromBufferAttribute(e,l),rn.add(lr)),s=Math.max(s,n.distanceToSquared(rn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&it('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){it("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,s=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new on(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],c=[],l=new Uint8Array(n.count);for(let A=0;A<n.count;A++)a[A]=new D,c[A]=new D;let u=new D,f=new D,h=new D,d=new Ye,x=new Ye,y=new Ye,g=new D,m=new D;function M(A,C,w){l[A]=l[C]=l[w]=1,u.fromBufferAttribute(n,A),f.fromBufferAttribute(n,C),h.fromBufferAttribute(n,w),d.fromBufferAttribute(r,A),x.fromBufferAttribute(r,C),y.fromBufferAttribute(r,w),f.sub(u),h.sub(u),x.sub(d),y.sub(d);let U=1/(x.x*y.y-y.x*x.y);isFinite(U)&&(g.copy(f).multiplyScalar(y.y).addScaledVector(h,-x.y).multiplyScalar(U),m.copy(h).multiplyScalar(x.x).addScaledVector(f,-y.x).multiplyScalar(U),a[A].add(g),a[C].add(g),a[w].add(g),c[A].add(m),c[C].add(m),c[w].add(m))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let A=0,C=b.length;A<C;++A){let w=b[A],U=w.start,O=w.count;for(let I=U,z=U+O;I<z;I+=3)M(e.getX(I+0),e.getX(I+1),e.getX(I+2))}let _=new D,T=new D,S=new D,p=new D;function v(A){S.fromBufferAttribute(s,A),p.copy(S);let C=a[A];_.copy(C),_.sub(S.multiplyScalar(S.dot(C))).normalize(),T.crossVectors(p,C);let U=T.dot(c[A])<0?-1:1;o.setXYZW(A,_.x,_.y,_.z,U)}for(let A=0,C=n.count;A<C;++A)l[A]&&v(A);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new on(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let h=0,d=n.count;h<d;h++)n.setXYZ(h,0,0,0);let s=new D,r=new D,o=new D,a=new D,c=new D,l=new D,u=new D,f=new D;if(e)for(let h=0,d=e.count;h<d;h+=3){let x=e.getX(h+0),y=e.getX(h+1),g=e.getX(h+2);s.fromBufferAttribute(t,x),r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,g),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),a.fromBufferAttribute(n,x),c.fromBufferAttribute(n,y),l.fromBufferAttribute(n,g),a.add(u),c.add(u),l.add(u),n.setXYZ(x,a.x,a.y,a.z),n.setXYZ(y,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let h=0,d=t.count;h<d;h+=3)s.fromBufferAttribute(t,h+0),r.fromBufferAttribute(t,h+1),o.fromBufferAttribute(t,h+2),u.subVectors(o,r),f.subVectors(s,r),u.cross(f),n.setXYZ(h+0,u.x,u.y,u.z),n.setXYZ(h+1,u.x,u.y,u.z),n.setXYZ(h+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)rn.fromBufferAttribute(e,t),rn.normalize(),e.setXYZ(t,rn.x,rn.y,rn.z)}toNonIndexed(){function e(a,c){let l=a.array,u=a.itemSize,f=a.normalized,h=new l.constructor(c.length*u),d=0,x=0;for(let y=0,g=c.length;y<g;y++){a.isInterleavedBufferAttribute?d=c[y]*a.data.stride+a.offset:d=c[y]*u;for(let m=0;m<u;m++)h[x++]=l[d++]}return new on(h,u,f)}if(this.index===null)return Je("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=e(c,n);t.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,f=l.length;u<f;u++){let h=l[u],d=e(h,n);c.push(d)}t.morphAttributes[a]=c}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];t.addGroup(l.start,l.count,l.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(e[l]=c[l]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let c in n){let l=n[c];e.data.attributes[c]=l.toJSON(e.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let f=0,h=l.length;f<h;f++){let d=l[f];u.push(d.toJSON(e.data))}u.length>0&&(s[c]=u,r=!0)}r&&(e.data.morphAttributes=s,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let s=e.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(t))}let r=e.morphAttributes;for(let l in r){let u=[],f=r[l];for(let h=0,d=f.length;h<d;h++)u.push(f[h].clone(t));this.morphAttributes[l]=u}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let l=0,u=o.length;l<u;l++){let f=o[l];this.addGroup(f.start,f.count,f.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=e.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},Sr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=qu,this.updateRanges=[],this.version=0,this.uuid=mi()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let s=0,r=this.stride;s<r;s++)this.array[e+s]=t.array[n+s];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Fd(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),s=new this.constructor(n,this.stride);return s.setUsage(this.usage),s}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Fd(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Fd(i){return i.buffer._uuid===void 0&&(i.buffer._uuid=mi()),i.byteOffset===0&&i.byteLength===i.buffer.byteLength?i.buffer._uuid:i.buffer._uuid+":"+i.byteOffset+":"+i.byteLength}var En=new D,Tr=class i{constructor(e,t,n,s=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=s,this._normalizationScale=e!==void 0?nl(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)En.fromBufferAttribute(this,t),En.applyMatrix4(e),this.setXYZ(t,En.x,En.y,En.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)En.fromBufferAttribute(this,t),En.applyNormalMatrix(e),this.setXYZ(t,En.x,En.y,En.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)En.fromBufferAttribute(this,t),En.transformDirection(e),this.setXYZ(t,En.x,En.y,En.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this}setXYZW(e,t,n,s,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=s,this.data.array[e+3]=r,this}clone(e){if(e===void 0){go("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return new on(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){go("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let s=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[s+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Ju(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):$u(e,this.data.array)}},Ql=new D,Tg=new D,Eg=new st,un=class{constructor(e=new D(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,s){return this.normal.set(e,t,n),this.constant=s,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let s=Ql.subVectors(n,t).cross(Tg.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(s,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let s=e.delta(Ql),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(s,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Eg.getNormalMatrix(e),s=this.coplanarPoint(Ql).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},wg=0,An=class extends ai{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:wg++}),this.uuid=mi(),this.name="",this.type="Material",this.blending=Nr,this.side=fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Au,this.blendDst=Ru,this.blendEquation=Bs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Qe(0,0,0),this.blendAlpha=0,this.depthFunc=mr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Gf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Fa,this.stencilZFail=Fa,this.stencilZPass=Fa,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Je(`Material: parameter '${t}' has value of undefined.`);continue}let s=this[t];if(s===void 0){Je(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(t){let r=s(e.textures),o=s(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Qe().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new un().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ye().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ye().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let s=t.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}};var wi=new D,eu=new D,_a=new D,ya=new D,ts=class{constructor(e=new D,t=new D(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,wi)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=wi.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(wi.copy(this.origin).addScaledVector(this.direction,t),wi.distanceToSquared(e))}distanceSqToSegment(e,t,n,s){eu.copy(e).add(t).multiplyScalar(.5),_a.copy(t).sub(e).normalize(),ya.copy(this.origin).sub(eu);let r=e.distanceTo(t)*.5,o=-this.direction.dot(_a),a=ya.dot(this.direction),c=-ya.dot(_a),l=ya.lengthSq(),u=Math.abs(1-o*o),f,h,d,x;if(u>0)if(f=o*c-a,h=o*a-c,x=r*u,f>=0)if(h>=-x)if(h<=x){let y=1/u;f*=y,h*=y,d=f*(f+o*h+2*a)+h*(o*f+h+2*c)+l}else h=r,f=Math.max(0,-(o*h+a)),d=-f*f+h*(h+2*c)+l;else h=-r,f=Math.max(0,-(o*h+a)),d=-f*f+h*(h+2*c)+l;else h<=-x?(f=Math.max(0,-(-o*r+a)),h=f>0?-r:Math.min(Math.max(-r,-c),r),d=-f*f+h*(h+2*c)+l):h<=x?(f=0,h=Math.min(Math.max(-r,-c),r),d=h*(h+2*c)+l):(f=Math.max(0,-(o*r+a)),h=f>0?r:Math.min(Math.max(-r,-c),r),d=-f*f+h*(h+2*c)+l);else h=o>0?-r:r,f=Math.max(0,-(o*h+a)),d=-f*f+h*(h+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(eu).addScaledVector(_a,h),d}intersectSphere(e,t){if(e.radius<0)return null;wi.subVectors(e.center,this.origin);let n=wi.dot(this.direction),s=wi.dot(wi)-n*n,r=e.radius*e.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,f=1/this.direction.z,h=this.origin;return l>=0?(n=(e.min.x-h.x)*l,s=(e.max.x-h.x)*l):(n=(e.max.x-h.x)*l,s=(e.min.x-h.x)*l),u>=0?(r=(e.min.y-h.y)*u,o=(e.max.y-h.y)*u):(r=(e.max.y-h.y)*u,o=(e.min.y-h.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(e.min.z-h.z)*f,c=(e.max.z-h.z)*f):(a=(e.max.z-h.z)*f,c=(e.min.z-h.z)*f),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,t)}intersectsBox(e){return this.intersectBox(e,wi)!==null}intersectTriangle(e,t,n,s,r){let o=this.origin,a=this.direction,c=a.x,l=a.y,u=a.z,f=e.x-o.x,h=e.y-o.y,d=e.z-o.z,x=t.x-o.x,y=t.y-o.y,g=t.z-o.z,m=n.x-o.x,M=n.y-o.y,b=n.z-o.z,_=Math.abs(c),T=Math.abs(l),S=Math.abs(u),p,v,A,C,w,U,O,I,z,W,K,te;if(_>=T&&_>=S?(A=c,U=f,z=x,te=m,c>=0?(p=l,v=u,C=h,w=d,O=y,I=g,W=M,K=b):(p=u,v=l,C=d,w=h,O=g,I=y,W=b,K=M)):T>=S?(A=l,U=h,z=y,te=M,l>=0?(p=u,v=c,C=d,w=f,O=g,I=x,W=b,K=m):(p=c,v=u,C=f,w=d,O=x,I=g,W=m,K=b)):(A=u,U=d,z=g,te=b,u>=0?(p=c,v=l,C=f,w=h,O=x,I=y,W=m,K=M):(p=l,v=c,C=h,w=f,O=y,I=x,W=M,K=m)),A===0)return null;let q=p/A,F=v/A,G=1/A,ce=C-q*U,Te=w-F*U,ae=O-q*z,be=I-F*z,Ae=W-q*te,Y=K-F*te,J=Ae*be-Y*ae,ve=ce*Y-Te*Ae,Ne=ae*Te-be*ce;if(s){if(J<0||ve<0||Ne<0)return null}else if((J<0||ve<0||Ne<0)&&(J>0||ve>0||Ne>0))return null;let j=J+ve+Ne;if(j===0)return null;let Ve=G*(J*U+ve*z+Ne*te);return(j>0?Ve<0:Ve>0)?null:this.at(Ve/j,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},bt=class extends An{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ci,this.combine=mc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Bd=new rt,bs=new ts,va=new Cn,kd=new D,Ma=new D,ba=new D,Sa=new D,tu=new D,Ta=new D,Hd=new D,Ea=new D,je=class extends Ct{constructor(e=new Ot,t=new bt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(s,e);let a=this.morphTargetInfluences;if(r&&a){Ta.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],f=r[c];u!==0&&(tu.fromBufferAttribute(f,e),o?Ta.addScaledVector(tu,u):Ta.addScaledVector(tu.sub(t),u))}t.add(Ta)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),va.copy(n.boundingSphere),va.applyMatrix4(r),bs.copy(e.ray).recast(e.near),!(va.containsPoint(bs.origin)===!1&&(bs.intersectSphere(va,kd)===null||bs.origin.distanceToSquared(kd)>(e.far-e.near)**2))&&(Bd.copy(r).invert(),bs.copy(e.ray).applyMatrix4(Bd),!(n.boundingBox!==null&&bs.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,bs)))}_computeIntersections(e,t,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,f=r.attributes.normal,h=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let x=0,y=h.length;x<y;x++){let g=h[x],m=o[g.materialIndex],M=Math.max(g.start,d.start),b=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let _=M,T=b;_<T;_+=3){let S=a.getX(_),p=a.getX(_+1),v=a.getX(_+2);s=wa(this,m,e,n,l,u,f,S,p,v),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,d.start),y=Math.min(a.count,d.start+d.count);for(let g=x,m=y;g<m;g+=3){let M=a.getX(g),b=a.getX(g+1),_=a.getX(g+2);s=wa(this,o,e,n,l,u,f,M,b,_),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let x=0,y=h.length;x<y;x++){let g=h[x],m=o[g.materialIndex],M=Math.max(g.start,d.start),b=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let _=M,T=b;_<T;_+=3){let S=_,p=_+1,v=_+2;s=wa(this,m,e,n,l,u,f,S,p,v),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=g.materialIndex,t.push(s))}}else{let x=Math.max(0,d.start),y=Math.min(c.count,d.start+d.count);for(let g=x,m=y;g<m;g+=3){let M=g,b=g+1,_=g+2;s=wa(this,o,e,n,l,u,f,M,b,_),s&&(s.faceIndex=Math.floor(g/3),t.push(s))}}}};function Ag(i,e,t,n,s,r,o,a){let c;if(e.side===dn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,e.side===fi,a),c===null)return null;Ea.copy(a),Ea.applyMatrix4(i.matrixWorld);let l=t.ray.origin.distanceTo(Ea);return l<t.near||l>t.far?null:{distance:l,point:Ea.clone(),object:i}}function wa(i,e,t,n,s,r,o,a,c,l){i.getVertexPosition(a,Ma),i.getVertexPosition(c,ba),i.getVertexPosition(l,Sa);let u=Ag(i,e,t,n,Ma,ba,Sa,Hd);if(u){let f=new D;Qi.getBarycoord(Hd,Ma,ba,Sa,f),s&&(u.uv=Qi.getInterpolatedAttribute(s,a,c,l,f,new Ye)),r&&(u.uv1=Qi.getInterpolatedAttribute(r,a,c,l,f,new Ye)),o&&(u.normal=Qi.getInterpolatedAttribute(o,a,c,l,f,new D),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let h={a,b:c,c:l,normal:new D,materialIndex:0};Qi.getNormal(Ma,ba,Sa,h.normal),u.face=h,u.barycoord=f}return u}var ro=new Tt,zd=new Tt,Vd=new Tt,Rg=new Tt,Gd=new rt,Aa=new D,nu=new Cn,Wd=new rt,iu=new ts,vo=class extends je{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=uu,this.bindMatrix=new rt,this.bindMatrixInverse=new rt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Dt),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Aa),this.boundingBox.expandByPoint(Aa)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new Cn),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,Aa),this.boundingSphere.expandByPoint(Aa)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,s=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),nu.copy(this.boundingSphere),nu.applyMatrix4(s),e.ray.intersectsSphere(nu)!==!1&&(Wd.copy(s).invert(),iu.copy(e.ray).applyMatrix4(Wd),!(this.boundingBox!==null&&iu.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,iu)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new Tt,t=this.geometry.attributes.skinWeight;for(let n=0,s=t.count;n<s;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===uu?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===kf?this.bindMatrixInverse.copy(this.bindMatrix).invert():Je("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,s=this.geometry;zd.fromBufferAttribute(s.attributes.skinIndex,e),Vd.fromBufferAttribute(s.attributes.skinWeight,e),t.isVector4?(ro.copy(t),t.set(0,0,0,0)):(ro.set(t.x,t.y,t.z,1),t.set(0,0,0)),ro.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=Vd.getComponent(r);if(o!==0){let a=zd.getComponent(r);Gd.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(Rg.copy(ro).applyMatrix4(Gd),o)}}return t.isVector4&&(t.w=ro.w),t.applyMatrix4(this.bindMatrixInverse)}},Er=class extends Ct{constructor(){super(),this.isBone=!0,this.type="Bone"}},wr=class extends $t{constructor(e=null,t=1,n=1,s,r,o,a,c,l=kt,u=kt,f,h){super(null,o,a,c,l,u,s,r,f,h),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Xd=new rt,Cg=new rt,Mo=class i{constructor(e=[],t=[]){this.uuid=mi(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Je("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,s=this.bones.length;n<s;n++)this.boneInverses.push(new rt)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new rt;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,s=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:Cg;Xd.multiplyMatrices(a,t[r]),Xd.toArray(n,r*16)}s!==null&&(s.needsUpdate=!0)}clone(){return new i(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new wr(t,e,e,Xn,Bn);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let s=this.bones[t];if(s.name===e)return s}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,s=e.bones.length;n<s;n++){let r=e.bones[n],o=t[r];o===void 0&&(Je("Skeleton: No bone found with UUID:",r),o=new Er),this.bones.push(o),this.boneInverses.push(new rt().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let s=0,r=t.length;s<r;s++){let o=t[s];e.bones.push(o.uuid);let a=n[s];e.boneInverses.push(a.toArray())}return e}},Ii=class extends on{constructor(e,t,n,s=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ur=new rt,qd=new rt,Ra=[],Kd=new Dt,Ig=new rt,oo=new je,ao=new Cn,Cs=class extends je{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ii(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Ig)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Dt),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ur),Kd.copy(e.boundingBox).applyMatrix4(ur),this.boundingBox.union(Kd)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Cn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ur),ao.copy(e.boundingSphere).applyMatrix4(ur),this.boundingSphere.union(ao)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(e,t){let n=this.matrixWorld,s=this.count;if(oo.geometry=this.geometry,oo.material=this.material,oo.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ao.copy(this.boundingSphere),ao.applyMatrix4(n),e.ray.intersectsSphere(ao)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,ur),qd.multiplyMatrices(n,ur),oo.matrixWorld=qd,oo.raycast(e,Ra);for(let o=0,a=Ra.length;o<a;o++){let c=Ra[o];c.instanceId=r,c.object=this,t.push(c)}Ra.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ii(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new wr(new Float32Array(s*this.count),s,this.count,bc,Bn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*e;return r[c]=a,r.set(n,c+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},Ss=new Cn,Pg=new Ye(.5,.5),Ca=new D,ns=class{constructor(e=new un,t=new un,n=new un,s=new un,r=new un,o=new un){this.planes=[e,t,n,s,r,o]}set(e,t,n,s,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Vn,n=!1){let s=this.planes,r=e.elements,o=r[0],a=r[1],c=r[2],l=r[3],u=r[4],f=r[5],h=r[6],d=r[7],x=r[8],y=r[9],g=r[10],m=r[11],M=r[12],b=r[13],_=r[14],T=r[15];if(s[0].setComponents(l-o,d-u,m-x,T-M).normalize(),s[1].setComponents(l+o,d+u,m+x,T+M).normalize(),s[2].setComponents(l+a,d+f,m+y,T+b).normalize(),s[3].setComponents(l-a,d-f,m-y,T-b).normalize(),n)s[4].setComponents(c,h,g,_).normalize(),s[5].setComponents(l-c,d-h,m-g,T-_).normalize();else if(s[4].setComponents(l-c,d-h,m-g,T-_).normalize(),t===Vn)s[5].setComponents(l+c,d+h,m+g,T+_).normalize();else if(t===xr)s[5].setComponents(c,h,g,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ss.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ss.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ss)}intersectsSprite(e){Ss.center.set(0,0,0);let t=Pg.distanceTo(e.center);return Ss.radius=.7071067811865476+t,Ss.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ss)}intersectsSphere(e){let t=this.planes,n=e.center,s=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let s=t[n];if(Ca.x=s.normal.x>0?e.max.x:e.min.x,Ca.y=s.normal.y>0?e.max.y:e.min.y,Ca.z=s.normal.z>0?e.max.z:e.min.z,s.distanceToPoint(Ca)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Yd=new rt,Ya=class i{constructor(){this.coordinateSystem=Vn,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let s=0;s<t.length;s++){let r=t[s];Yd.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new ns),n[s].setFromProjectionMatrix(Yd,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let s=0;s<e._count;s++)t[s]===void 0&&(t[s]=new ns),t[s].copy(n[s]);return this._count=e._count,this}clone(){return new i().copy(this)}};var Ar=class extends An{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new Qe(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Za=new D,Ja=new D,Zd=new rt,co=new ts,Ia=new Cn,su=new D,Jd=new D,Is=class extends Ct{constructor(e=new Ot,t=new Ar){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let s=1,r=t.count;s<r;s++)Za.fromBufferAttribute(t,s-1),Ja.fromBufferAttribute(t,s),n[s]=n[s-1],n[s]+=Za.distanceTo(Ja);e.setAttribute("lineDistance",new Mt(n,1))}else Je("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ia.copy(n.boundingSphere),Ia.applyMatrix4(s),Ia.radius+=r,e.ray.intersectsSphere(Ia)===!1)return;Zd.copy(s).invert(),co.copy(e.ray).applyMatrix4(Zd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,u=n.index,h=n.attributes.position;if(u!==null){let d=Math.max(0,o.start),x=Math.min(u.count,o.start+o.count);for(let y=d,g=x-1;y<g;y+=l){let m=u.getX(y),M=u.getX(y+1),b=Pa(this,e,co,c,m,M,y);b&&t.push(b)}if(this.isLineLoop){let y=u.getX(x-1),g=u.getX(d),m=Pa(this,e,co,c,y,g,x-1);m&&t.push(m)}}else{let d=Math.max(0,o.start),x=Math.min(h.count,o.start+o.count);for(let y=d,g=x-1;y<g;y+=l){let m=Pa(this,e,co,c,y,y+1,y);m&&t.push(m)}if(this.isLineLoop){let y=Pa(this,e,co,c,x-1,d,x-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Pa(i,e,t,n,s,r,o){let a=i.geometry.attributes.position;if(Za.fromBufferAttribute(a,s),Ja.fromBufferAttribute(a,r),t.distanceSqToSegment(Za,Ja,su,Jd)>n)return;su.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(su);if(!(l<e.near||l>e.far))return{distance:l,point:Jd.clone().applyMatrix4(i.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:i}}var $d=new D,jd=new D,bo=class extends Is{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let s=0,r=t.count;s<r;s+=2)$d.fromBufferAttribute(t,s),jd.fromBufferAttribute(t,s+1),n[s]=s===0?0:n[s-1],n[s+1]=n[s]+$d.distanceTo(jd);e.setAttribute("lineDistance",new Mt(n,1))}else Je("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},So=class extends Is{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Rr=class extends An{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Qe(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Qd=new rt,mu=new ts,La=new Cn,Na=new D,To=class extends Ct{constructor(e=new Ot,t=new Rr){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,s=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),La.copy(n.boundingSphere),La.applyMatrix4(s),La.radius+=r,e.ray.intersectsSphere(La)===!1)return;Qd.copy(s).invert(),mu.copy(e.ray).applyMatrix4(Qd);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,f=n.attributes.position;if(l!==null){let h=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let x=h,y=d;x<y;x++){let g=l.getX(x);Na.fromBufferAttribute(f,g),ef(Na,g,c,s,e,t,this)}}else{let h=Math.max(0,o.start),d=Math.min(f.count,o.start+o.count);for(let x=h,y=d;x<y;x++)Na.fromBufferAttribute(f,x),ef(Na,x,c,s,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let s=t[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function ef(i,e,t,n,s,r,o){let a=mu.distanceSqToPoint(i);if(a<t){let c=new D;mu.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Eo=class extends $t{constructor(e=[],t=ks,n,s,r,o,a,c,l,u){super(e,t,n,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},is=class extends $t{constructor(e,t,n,s,r,o,a,c,l){super(e,t,n,s,r,o,a,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Pi=class extends $t{constructor(e,t,n=ni,s,r,o,a=kt,c=kt,l,u=Ci,f=1){if(u!==Ci&&u!==Bi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let h={width:e,height:t,depth:f};super(h,s,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new vr(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},wo=class extends Pi{constructor(e,t=ni,n=ks,s,r,o=kt,a=kt,c,l=Ci){let u={width:e,height:e,depth:1},f=[u,u,u,u,u,u];super(e,e,t,n,s,r,o,a,c,l),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Ao=class extends $t{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},hn=class i extends Ot{constructor(e=1,t=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],f=[],h=0,d=0;x("z","y","x",-1,-1,n,t,e,o,r,0),x("z","y","x",1,-1,n,t,-e,o,r,1),x("x","z","y",1,1,e,n,t,s,o,2),x("x","z","y",1,-1,e,n,-t,s,o,3),x("x","y","z",1,-1,e,t,n,s,r,4),x("x","y","z",-1,-1,e,t,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Mt(l,3)),this.setAttribute("normal",new Mt(u,3)),this.setAttribute("uv",new Mt(f,2));function x(y,g,m,M,b,_,T,S,p,v,A){let C=_/p,w=T/v,U=_/2,O=T/2,I=S/2,z=p+1,W=v+1,K=0,te=0,q=new D;for(let F=0;F<W;F++){let G=F*w-O;for(let ce=0;ce<z;ce++){let Te=ce*C-U;q[y]=Te*M,q[g]=G*b,q[m]=I,l.push(q.x,q.y,q.z),q[y]=0,q[g]=0,q[m]=S>0?1:-1,u.push(q.x,q.y,q.z),f.push(ce/p),f.push(1-F/v),K+=1}}for(let F=0;F<v;F++)for(let G=0;G<p;G++){let ce=h+G+z*F,Te=h+G+z*(F+1),ae=h+(G+1)+z*(F+1),be=h+(G+1)+z*F;c.push(ce,Te,be),c.push(Te,ae,be),te+=6}a.addGroup(d,te,A),d+=te,h+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var ss=class i extends Ot{constructor(e=1,t=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],f=[],h=[],d=[],x=0,y=[],g=n/2,m=0;M(),o===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(u),this.setAttribute("position",new Mt(f,3)),this.setAttribute("normal",new Mt(h,3)),this.setAttribute("uv",new Mt(d,2));function M(){let _=new D,T=new D,S=0,p=(t-e)/n;for(let v=0;v<=r;v++){let A=[],C=v/r,w=C*(t-e)+e;for(let U=0;U<=s;U++){let O=U/s,I=O*c+a,z=Math.sin(I),W=Math.cos(I);T.x=w*z,T.y=-C*n+g,T.z=w*W,f.push(T.x,T.y,T.z),_.set(z,p,W).normalize(),h.push(_.x,_.y,_.z),d.push(O,1-C),A.push(x++)}y.push(A)}for(let v=0;v<s;v++)for(let A=0;A<r;A++){let C=y[A][v],w=y[A+1][v],U=y[A+1][v+1],O=y[A][v+1];(e>0||A!==0)&&(u.push(C,w,O),S+=3),(t>0||A!==r-1)&&(u.push(w,U,O),S+=3)}l.addGroup(m,S,0),m+=S}function b(_){let T=x,S=new Ye,p=new D,v=0,A=_===!0?e:t,C=_===!0?1:-1;for(let U=1;U<=s;U++)f.push(0,g*C,0),h.push(0,C,0),d.push(.5,.5),x++;let w=x;for(let U=0;U<=s;U++){let I=U/s*c+a,z=Math.cos(I),W=Math.sin(I);p.x=A*W,p.y=g*C,p.z=A*z,f.push(p.x,p.y,p.z),h.push(0,C,0),S.x=z*.5+.5,S.y=W*.5*C+.5,d.push(S.x,S.y),x++}for(let U=0;U<s;U++){let O=T+U,I=w+U;_===!0?u.push(I,I+1,O):u.push(I+1,I,O),v+=3}l.addGroup(m,v,_===!0?1:2),m+=v}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}};var Gn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Je("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,s=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(s),t.push(r),s=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),s=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let u=n[s],h=n[s+1]-u,d=(o-u)/h;return(s+d)/(r-1)}getTangent(e,t){let s=e-1e-4,r=e+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=t||(o.isVector2?new Ye:new D);return c.copy(a).sub(o).normalize(),c}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new D,s=[],r=[],o=[],a=new D,c=new rt;for(let d=0;d<=e;d++){let x=d/e;s[d]=this.getTangentAt(x,new D)}r[0]=new D,o[0]=new D;let l=Number.MAX_VALUE,u=Math.abs(s[0].x),f=Math.abs(s[0].y),h=Math.abs(s[0].z);u<=l&&(l=u,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),h<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let x=Math.acos(at(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,x))}o[d].crossVectors(s[d],r[d])}if(t===!0){let d=Math.acos(at(r[0].dot(r[e]),-1,1));d/=e,s[0].dot(a.crossVectors(r[0],r[e]))>0&&(d=-d);for(let x=1;x<=e;x++)r[x].applyMatrix4(c.makeRotationAxis(s[x],d*x)),o[x].crossVectors(s[x],r[x])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Ro=class extends Gn{constructor(e=0,t=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(e,t=new Ye){let n=t,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+e*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),f=Math.sin(this.aRotation),h=c-this.aX,d=l-this.aY;c=h*u-d*f+this.aX,l=h*f+d*u+this.aY}return n.set(c,l)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},$a=class extends Ro{constructor(e,t,n,s,r,o){super(e,t,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function ju(){let i=0,e=0,t=0,n=0;function s(r,o,a,c){i=r,e=a,t=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,f){let h=(o-r)/l-(a-r)/(l+u)+(a-o)/u,d=(a-o)/u-(c-o)/(u+f)+(c-a)/f;h*=u,d*=u,s(o,a,h,d)},calc:function(r){let o=r*r,a=o*r;return i+e*r+t*o+n*a}}}var tf=new D,nf=new D,ru=new ju,ou=new ju,au=new ju,li=class extends Gn{constructor(e=[],t=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=s}getPoint(e,t=new D){let n=t,s=this.points,r=s.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=s[(a-1)%r]:(nf.subVectors(s[0],s[1]).add(s[0]),l=nf);let f=s[a%r],h=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(tf.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=tf),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,x=Math.pow(l.distanceToSquared(f),d),y=Math.pow(f.distanceToSquared(h),d),g=Math.pow(h.distanceToSquared(u),d);y<1e-4&&(y=1),x<1e-4&&(x=y),g<1e-4&&(g=y),ru.initNonuniformCatmullRom(l.x,f.x,h.x,u.x,x,y,g),ou.initNonuniformCatmullRom(l.y,f.y,h.y,u.y,x,y,g),au.initNonuniformCatmullRom(l.z,f.z,h.z,u.z,x,y,g)}else this.curveType==="catmullrom"&&(ru.initCatmullRom(l.x,f.x,h.x,u.x,this.tension),ou.initCatmullRom(l.y,f.y,h.y,u.y,this.tension),au.initCatmullRom(l.z,f.z,h.z,u.z,this.tension));return n.set(ru.calc(c),ou.calc(c),au.calc(c)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new D().fromArray(s))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function sf(i,e,t,n,s){let r=(n-e)*.5,o=(s-t)*.5,a=i*i,c=i*a;return(2*t-2*n+r+o)*c+(-3*t+3*n-2*r-o)*a+r*i+t}function Lg(i,e){let t=1-i;return t*t*e}function Ng(i,e){return 2*(1-i)*i*e}function Dg(i,e){return i*i*e}function fo(i,e,t,n){return Lg(i,e)+Ng(i,t)+Dg(i,n)}function Ug(i,e){let t=1-i;return t*t*t*e}function Og(i,e){let t=1-i;return 3*t*t*i*e}function Fg(i,e){return 3*(1-i)*i*i*e}function Bg(i,e){return i*i*i*e}function po(i,e,t,n,s){return Ug(i,e)+Og(i,t)+Fg(i,n)+Bg(i,s)}var ja=class extends Gn{constructor(e=new Ye,t=new Ye,n=new Ye,s=new Ye){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new Ye){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(po(e,s.x,r.x,o.x,a.x),po(e,s.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Qa=class extends Gn{constructor(e=new D,t=new D,n=new D,s=new D){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=s}getPoint(e,t=new D){let n=t,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(po(e,s.x,r.x,o.x,a.x),po(e,s.y,r.y,o.y,a.y),po(e,s.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ec=class extends Gn{constructor(e=new Ye,t=new Ye){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ye){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ye){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},tc=class extends Gn{constructor(e=new D,t=new D){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new D){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new D){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},nc=class extends Gn{constructor(e=new Ye,t=new Ye,n=new Ye){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Ye){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(fo(e,s.x,r.x,o.x),fo(e,s.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Co=class extends Gn{constructor(e=new D,t=new D,n=new D){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new D){let n=t,s=this.v0,r=this.v1,o=this.v2;return n.set(fo(e,s.x,r.x,o.x),fo(e,s.y,r.y,o.y),fo(e,s.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ic=class extends Gn{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ye){let n=t,s=this.points,r=(s.length-1)*e,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],u=s[o>s.length-2?s.length-1:o+1],f=s[o>s.length-3?s.length-1:o+2];return n.set(sf(a,c.x,l.x,u.x,f.x),sf(a,c.y,l.y,u.y,f.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(s.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let s=this.points[t];e.points.push(s.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let s=e.points[t];this.points.push(new Ye().fromArray(s))}return this}},kg=Object.freeze({__proto__:null,ArcCurve:$a,CatmullRomCurve3:li,CubicBezierCurve:ja,CubicBezierCurve3:Qa,EllipseCurve:Ro,LineCurve:ec,LineCurve3:tc,QuadraticBezierCurve:nc,QuadraticBezierCurve3:Co,SplineCurve:ic});var vn=class i extends Ot{constructor(e=1,t=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:s};let r=e/2,o=t/2,a=Math.floor(n),c=Math.floor(s),l=a+1,u=c+1,f=e/a,h=t/c,d=[],x=[],y=[],g=[];for(let m=0;m<u;m++){let M=m*h-o;for(let b=0;b<l;b++){let _=b*f-r;x.push(_,-M,0),y.push(0,0,1),g.push(b/a),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let M=0;M<a;M++){let b=M+l*m,_=M+l*(m+1),T=M+1+l*(m+1),S=M+1+l*m;d.push(b,_,S),d.push(_,T,S)}this.setIndex(d),this.setAttribute("position",new Mt(x,3)),this.setAttribute("normal",new Mt(y,3)),this.setAttribute("uv",new Mt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},rs=class i extends Ot{constructor(e=.5,t=1,n=32,s=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:s,thetaStart:r,thetaLength:o},n=Math.max(3,n),s=Math.max(1,s);let a=[],c=[],l=[],u=[],f=e,h=(t-e)/s,d=new D,x=new Ye;for(let y=0;y<=s;y++){for(let g=0;g<=n;g++){let m=r+g/n*o;d.x=f*Math.cos(m),d.y=f*Math.sin(m),c.push(d.x,d.y,d.z),l.push(0,0,1),x.x=(d.x/t+1)/2,x.y=(d.y/t+1)/2,u.push(x.x,x.y)}f+=h}for(let y=0;y<s;y++){let g=y*(n+1);for(let m=0;m<n;m++){let M=m+g,b=M,_=M+n+1,T=M+n+2,S=M+1;a.push(b,_,S),a.push(_,T,S)}}this.setIndex(a),this.setAttribute("position",new Mt(c,3)),this.setAttribute("normal",new Mt(l,3)),this.setAttribute("uv",new Mt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}};var Io=class i extends Ot{constructor(e=1,t=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],f=new D,h=new D,d=[],x=[],y=[],g=[];for(let m=0;m<=n;m++){let M=[],b=m/n,_=o+b*a,T=e*Math.cos(_),S=Math.sqrt(e*e-T*T),p=0;m===0&&o===0?p=.5/t:m===n&&c===Math.PI&&(p=-.5/t);for(let v=0;v<=t;v++){let A=v/t,C=s+A*r;f.x=-S*Math.cos(C),f.y=T,f.z=S*Math.sin(C),x.push(f.x,f.y,f.z),h.copy(f).normalize(),y.push(h.x,h.y,h.z),g.push(A+p,1-b),M.push(l++)}u.push(M)}for(let m=0;m<n;m++)for(let M=0;M<t;M++){let b=u[m][M+1],_=u[m][M],T=u[m+1][M],S=u[m+1][M+1];(m!==0||o>0)&&d.push(b,_,S),(m!==n-1||c<Math.PI)&&d.push(_,T,S)}this.setIndex(d),this.setAttribute("position",new Mt(x,3)),this.setAttribute("normal",new Mt(y,3)),this.setAttribute("uv",new Mt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Ps=class i extends Ot{constructor(e=1,t=.4,n=12,s=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:s,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),s=Math.floor(s);let c=[],l=[],u=[],f=[],h=new D,d=new D,x=new D;for(let y=0;y<=n;y++){let g=o+y/n*a;for(let m=0;m<=s;m++){let M=m/s*r;d.x=(e+t*Math.cos(g))*Math.cos(M),d.y=(e+t*Math.cos(g))*Math.sin(M),d.z=t*Math.sin(g),l.push(d.x,d.y,d.z),h.x=e*Math.cos(M),h.y=e*Math.sin(M),x.subVectors(d,h).normalize(),u.push(x.x,x.y,x.z),f.push(m/s),f.push(y/n)}}for(let y=1;y<=n;y++)for(let g=1;g<=s;g++){let m=(s+1)*y+g-1,M=(s+1)*(y-1)+g-1,b=(s+1)*(y-1)+g,_=(s+1)*y+g;c.push(m,M,_),c.push(M,b,_)}this.setIndex(c),this.setAttribute("position",new Mt(l,3)),this.setAttribute("normal",new Mt(u,3)),this.setAttribute("uv",new Mt(f,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var Li=class i extends Ot{constructor(e=new Co(new D(-1,-1,0),new D(-1,1,0),new D(1,1,0)),t=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:s,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new D,c=new D,l=new Ye,u=new D,f=[],h=[],d=[],x=[];y(),this.setIndex(x),this.setAttribute("position",new Mt(f,3)),this.setAttribute("normal",new Mt(h,3)),this.setAttribute("uv",new Mt(d,2));function y(){for(let b=0;b<t;b++)g(b);g(r===!1?t:0),M(),m()}function g(b){u=e.getPointAt(b/t,u);let _=o.normals[b],T=o.binormals[b];for(let S=0;S<=s;S++){let p=S/s*Math.PI*2,v=Math.sin(p),A=-Math.cos(p);c.x=A*_.x+v*T.x,c.y=A*_.y+v*T.y,c.z=A*_.z+v*T.z,c.normalize(),h.push(c.x,c.y,c.z),a.x=u.x+n*c.x,a.y=u.y+n*c.y,a.z=u.z+n*c.z,f.push(a.x,a.y,a.z)}}function m(){for(let b=1;b<=t;b++)for(let _=1;_<=s;_++){let T=(s+1)*(b-1)+(_-1),S=(s+1)*b+(_-1),p=(s+1)*b+_,v=(s+1)*(b-1)+_;x.push(T,S,v),x.push(S,p,v)}}function M(){for(let b=0;b<=t;b++)for(let _=0;_<=s;_++)l.x=b/t,l.y=_/s,d.push(l.x,l.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new kg[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Vs(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let s=i[t][n];if(rf(s))s.isRenderTargetTexture?(Je("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=s.clone();else if(Array.isArray(s))if(rf(s[0])){let r=[];for(let o=0,a=s.length;o<a;o++)r[o]=s[o].clone();e[t][n]=r}else e[t][n]=s.slice();else e[t][n]=s}}return e}function Mn(i){let e={};for(let t=0;t<i.length;t++){let n=Vs(i[t]);for(let s in n)e[s]=n[s]}return e}function rf(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Hg(i){let e=[];for(let t=0;t<i.length;t++)e.push(i[t].clone());return e}function Qu(i){let e=i.getRenderTarget();return e===null?i.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:ut.workingColorSpace}var ep={clone:Vs,merge:Mn},zg=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vg=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,ui=class extends An{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=zg,this.fragmentShader=Vg,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Vs(e.uniforms),this.uniformsGroups=Hg(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?t.uniforms[s]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[s]={type:"m4",value:o.toArray()}:t.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let s=e.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=t[s.value]||null;break;case"c":this.uniforms[n].value=new Qe().setHex(s.value);break;case"v2":this.uniforms[n].value=new Ye().fromArray(s.value);break;case"v3":this.uniforms[n].value=new D().fromArray(s.value);break;case"v4":this.uniforms[n].value=new Tt().fromArray(s.value);break;case"m3":this.uniforms[n].value=new st().fromArray(s.value);break;case"m4":this.uniforms[n].value=new rt().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},sc=class extends ui{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Lt=class extends An{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Qe(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yo,this.normalScale=new Ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ci,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Rn=class extends Lt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ye(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return at(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new Qe(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new Qe(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new Qe(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return Ts('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){Ts('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Po=class extends An{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Qe(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Qe(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Yo,this.normalScale=new Ye(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ci,this.combine=mc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},rc=class extends An{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=zf,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},oc=class extends An{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function ji(i,e){return!i||i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function lo(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}function Gg(i){function e(s,r){return i[s]-i[r]}let t=i.length,n=new Array(t);for(let s=0;s!==t;++s)n[s]=s;return n.sort(e),n}function of(i,e,t){let n=i.length,s=new i.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let c=0;c!==e;++c)s[o++]=i[a+c]}return s}function Wg(i,e,t,n){let s=1,r=i[0];for(;r!==void 0&&r[n]===void 0;)r=i[s++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=i[s++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=i[s++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=i[s++];while(r!==void 0)}var hi=class{constructor(e,t,n,s){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,s=t[n],r=t[n-1];n:{e:{let o;t:{i:if(!(e<s)){for(let a=n+2;;){if(s===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=t[++n],e<s)break e}o=t.length;break t}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=t[--n-1],e>=r)break e}o=n,n=0;break t}break n}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(s=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,e,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s;for(let o=0;o!==s;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},ac=class extends hi{constructor(e,t,n,s){super(e,t,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:du,endingEnd:du}}intervalChanged_(e,t,n){let s=this.parameterPositions,r=e-2,o=e+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case fu:r=e,a=2*t-n;break;case pu:r=s.length-2,a=t+s[r]-s[r+1];break;default:r=e,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case fu:o=e,c=2*n-t;break;case pu:o=1,c=n+s[1]-s[0];break;default:o=e-1,c=t}let l=(n-t)*.5,u=this.valueSize;this._weightPrev=l/(t-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this._offsetPrev,f=this._offsetNext,h=this._weightPrev,d=this._weightNext,x=(n-t)/(s-t),y=x*x,g=y*x,m=-h*g+2*h*y-h*x,M=(1+h)*g+(-1.5-2*h)*y+(-.5+h)*x+1,b=(-1-d)*g+(1.5+d)*y+.5*x,_=d*g-d*y;for(let T=0;T!==a;++T)r[T]=m*o[u+T]+M*o[l+T]+b*o[c+T]+_*o[f+T];return r}},cc=class extends hi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=(n-t)/(s-t),f=1-u;for(let h=0;h!==a;++h)r[h]=o[l+h]*f+o[c+h]*u;return r}},lc=class extends hi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e){return this.copySampleValue_(e-1)}},uc=class extends hi{interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=e*a,l=c-a,u=this.inTangents,f=this.outTangents;if(!u||!f){let x=(n-t)/(s-t),y=1-x;for(let g=0;g!==a;++g)r[g]=o[l+g]*y+o[c+g]*x;return r}let h=a*2,d=e-1;for(let x=0;x!==a;++x){let y=o[l+x],g=o[c+x],m=d*h+x*2,M=f[m],b=f[m+1],_=e*h+x*2,T=u[_],S=u[_+1],p=qg(n,t,M,T,s);r[x]=tp(p,y,b,S,g)}return r}};function tp(i,e,t,n,s){let r=1-i;return r*r*r*e+3*r*r*i*t+3*r*i*i*n+i*i*i*s}function Xg(i,e,t,n,s){let r=1-i;return 3*r*r*(t-e)+6*r*i*(n-t)+3*i*i*(s-n)}function qg(i,e,t,n,s){let r=(i-e)/(s-e);for(let o=0;o<8;o++){let a=tp(r,e,t,n,s)-i;if(Math.abs(a)<1e-10)break;let c=Xg(r,e,t,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-a/c))}return r}var In=class{constructor(e,t,n,s){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=ji(t,this.TimeBufferType),this.values=ji(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:ji(e.times,Array),values:ji(e.values,Array)};let s=e.getInterpolation();s!==e.DefaultInterpolation&&(n.interpolation=s),lo(e.settings)&&(n.settings={inTangents:ji(e.settings.inTangents,Array),outTangents:ji(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new lc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new cc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ac(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new uc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case Es:t=this.InterpolantFactoryMethodDiscrete;break;case ws:t=this.InterpolantFactoryMethodLinear;break;case Oa:t=this.InterpolantFactoryMethodSmooth;break;case hu:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Je("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Es;case this.InterpolantFactoryMethodLinear:return ws;case this.InterpolantFactoryMethodSmooth:return Oa;case this.InterpolantFactoryMethodBezier:return hu}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]+=e;lo(this.settings)&&(af(this.settings.inTangents,e),af(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,s=t.length;n!==s;++n)t[n]*=e;lo(this.settings)&&(cf(this.settings.inTangents,e),cf(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(it("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,s=this.values,r=n.length;r===0&&(it("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){it("KeyframeTrack: Time is not a valid number.",this,a,c),e=!1;break}if(o!==null&&o>c){it("KeyframeTrack: Out of order keys.",this,a,c,o),e=!1;break}o=c}if(s!==void 0&&Zm(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){it("KeyframeTrack: Value is not a valid number.",this,a,l),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Oa,r=e.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=e[a],u=e[a+1];if(l!==u&&(a!==1||l!==e[0]))if(s)c=!0;else{let f=a*n,h=f-n,d=f+n;for(let x=0;x!==n;++x){let y=t[f+x];if(y!==t[h+x]||y!==t[d+x]){c=!0;break}}}if(c){if(a!==o){e[o]=e[a];let f=a*n,h=o*n;for(let d=0;d!==n;++d)t[h+d]=t[f+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)t[c+l]=t[a+l];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,s=new n(this.name,e,t);return s.createInterpolant=this.createInterpolant,lo(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function af(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]+=e}function cf(i,e){for(let t=0,n=i.length;t!==n;t+=2)i[t]*=e}In.prototype.ValueTypeName="";In.prototype.TimeBufferType=Float32Array;In.prototype.ValueBufferType=Float32Array;In.prototype.DefaultInterpolation=ws;var Ni=class extends In{constructor(e,t,n){super(e,t,n)}};Ni.prototype.ValueTypeName="bool";Ni.prototype.ValueBufferType=Array;Ni.prototype.DefaultInterpolation=Es;Ni.prototype.InterpolantFactoryMethodLinear=void 0;Ni.prototype.InterpolantFactoryMethodSmooth=void 0;var Lo=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};Lo.prototype.ValueTypeName="color";var Di=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};Di.prototype.ValueTypeName="number";var hc=class extends hi{constructor(e,t,n,s){super(e,t,n,s)}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-t)/(s-t),l=e*a;for(let u=l+a;l!==u;l+=4)Jt.slerpFlat(r,0,o,l-a,o,l,c);return r}},Ui=class extends In{constructor(e,t,n,s){super(e,t,n,s)}InterpolantFactoryMethodLinear(e){return new hc(this.times,this.values,this.getValueSize(),e)}};Ui.prototype.ValueTypeName="quaternion";Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Oi=class extends In{constructor(e,t,n){super(e,t,n)}};Oi.prototype.ValueTypeName="string";Oi.prototype.ValueBufferType=Array;Oi.prototype.DefaultInterpolation=Es;Oi.prototype.InterpolantFactoryMethodLinear=void 0;Oi.prototype.InterpolantFactoryMethodSmooth=void 0;var os=class extends In{constructor(e,t,n,s){super(e,t,n,s)}};os.prototype.ValueTypeName="vector";var No=class{constructor(e="",t=-1,n=[],s=Hf){this.name=e,this.tracks=n,this.duration=t,this.blendMode=s,this.uuid=mi(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,s=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(Yg(n[o]).scale(s));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,s={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(In.toJSON(n[r]));return s}static CreateFromMorphTargetSequence(e,t,n,s){let r=t.length,o=[];for(let a=0;a<r;a++){let c=[],l=[];c.push((a+r-1)%r,a,(a+1)%r),l.push(0,1,0);let u=Gg(c);c=of(c,1,u),l=of(l,1,u),!s&&c[0]===0&&(c.push(r),l.push(l[0])),o.push(new Di(".morphTargetInfluences["+t[a].name+"]",c,l).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let s=e;n=s.geometry&&s.geometry.animations||s.animations}for(let s=0;s<n.length;s++)if(n[s].name===t)return n[s];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let s={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,c=e.length;a<c;a++){let l=e[a],u=l.name.match(r);if(u&&u.length>1){let f=u[1],h=s[f];h||(s[f]=h=[]),h.push(l)}}let o=[];for(let a in s)o.push(this.CreateFromMorphTargetSequence(a,s[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,s=e.length;n!==s;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Kg(i){switch(i.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Di;case"vector":case"vector2":case"vector3":case"vector4":return os;case"color":return Lo;case"quaternion":return Ui;case"bool":case"boolean":return Ni;case"string":return Oi}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+i)}function Yg(i){if(i.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Kg(i.type);if(i.times===void 0){let n=[],s=[];Wg(i.keys,n,s,"value"),i.times=n,i.values=s}let t;return e.parse!==void 0?t=e.parse(i):t=new e(i.name,i.times,i.values,i.interpolation),lo(i.settings)&&(t.settings={inTangents:ji(i.settings.inTangents,Float32Array),outTangents:ji(i.settings.outTangents,Float32Array)}),t}var oi={enabled:!1,files:{},add:function(i,e){this.enabled!==!1&&(lf(i)||(this.files[i]=e))},get:function(i){if(this.enabled!==!1&&!lf(i))return this.files[i]},remove:function(i){delete this.files[i]},clear:function(){this.files={}}};function lf(i){try{let e=i.slice(i.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var dc=class{constructor(e,t,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return u=u.normalize("NFC"),c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,f){return l.push(u,f),this},this.removeHandler=function(u){let f=l.indexOf(u);return f!==-1&&l.splice(f,2),this},this.getHandler=function(u){for(let f=0,h=l.length;f<h;f+=2){let d=l[f],x=l[f+1];if(d.global&&(d.lastIndex=0),d.test(u))return x}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},np=new dc,di=class{constructor(e){this.manager=e!==void 0?e:np,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(s,r){n.load(e,s,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};di.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ai={},gu=class extends Error{constructor(e,t){super(e),this.response=t}},Cr=class extends di{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=oi.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(Ai[e]!==void 0){Ai[e].push({onLoad:t,onProgress:n,onError:s});return}Ai[e]=[],Ai[e].push({onLoad:t,onProgress:n,onError:s});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,c=this.responseType;fetch(o).then(l=>{if(l.status===200||l.status===0){if(l.status===0&&Je("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||l.body===void 0||l.body.getReader===void 0)return l;let u=Ai[e],f=l.body.getReader(),h=l.headers.get("X-File-Size")||l.headers.get("Content-Length"),d=h?parseInt(h):0,x=d!==0,y=0,g=new ReadableStream({start(m){M();function M(){f.read().then(({done:b,value:_})=>{if(b)m.close();else{y+=_.byteLength;let T=new ProgressEvent("progress",{lengthComputable:x,loaded:y,total:d});for(let S=0,p=u.length;S<p;S++){let v=u[S];v.onProgress&&v.onProgress(T)}m.enqueue(_),M()}},b=>{m.error(b)})}}});return new Response(g)}else throw new gu(`fetch for "${l.url}" responded with ${l.status}: ${l.statusText}`,l)}).then(l=>{switch(c){case"arraybuffer":return l.arrayBuffer();case"blob":return l.blob();case"document":return l.text().then(u=>new DOMParser().parseFromString(u,a));case"json":return l.json();default:if(a==="")return l.text();{let f=/charset="?([^;"\s]*)"?/i.exec(a),h=f&&f[1]?f[1].toLowerCase():void 0,d=new TextDecoder(h);return l.arrayBuffer().then(x=>d.decode(x))}}}).then(l=>{oi.add(`file:${e}`,l);let u=Ai[e];delete Ai[e];for(let f=0,h=u.length;f<h;f++){let d=u[f];d.onLoad&&d.onLoad(l)}}).catch(l=>{let u=Ai[e];if(u===void 0)throw this.manager.itemError(e),l;delete Ai[e];for(let f=0,h=u.length;f<h;f++){let d=u[f];d.onError&&d.onError(l)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var hr=new WeakMap,fc=class extends di{constructor(e){super(e)}load(e,t,n,s){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=oi.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let f=hr.get(o);f===void 0&&(f=[],hr.set(o,f)),f.push({onLoad:t,onError:s})}return o}let a=_r("img");function c(){u(),t&&t(this);let f=hr.get(this)||[];for(let h=0;h<f.length;h++){let d=f[h];d.onLoad&&d.onLoad(this)}hr.delete(this),r.manager.itemEnd(e)}function l(f){u(),s&&s(f),oi.remove(`image:${e}`);let h=hr.get(this)||[];for(let d=0;d<h.length;d++){let x=h[d];x.onError&&x.onError(f)}hr.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function u(){a.removeEventListener("load",c,!1),a.removeEventListener("error",l,!1)}return a.addEventListener("load",c,!1),a.addEventListener("error",l,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),oi.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var Do=class extends di{constructor(e){super(e)}load(e,t,n,s){let r=new $t,o=new fc(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,s),r}},Ls=class extends Ct{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new Qe(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Uo=class extends Ls{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Qe(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},cu=new rt,uf=new D,hf=new D,Ir=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ye(512,512),this.mapType=Pn,this.map=null,this.mapPass=null,this.matrix=new rt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ns,this._frameExtents=new Ye(1,1),this._viewportCount=1,this._viewports=[new Tt(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;uf.setFromMatrixPosition(e.matrixWorld),t.position.copy(uf),hf.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(hf),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,s){cu.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(cu,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=s?s.z/r.x:1,a=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;e.coordinateSystem===xr||e.reversedDepth?t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+c,0,.5*a,0,.5*a+l,0,0,.5,.5,0,0,0,1),t.multiply(cu)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Da=new D,Ua=new Jt,ri=new D,Oo=class extends Ct{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new rt,this.projectionMatrix=new rt,this.projectionMatrixInverse=new rt,this.coordinateSystem=Vn,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Da,Ua,ri),ri.x===1&&ri.y===1&&ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Da,Ua,ri.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Da,Ua,ri),ri.x===1&&ri.y===1&&ri.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Da,Ua,ri.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},$i=new D,df=new Ye,ff=new Ye,Yt=class extends Oo{constructor(e=50,t=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=As*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(uo*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return As*2*Math.atan(Math.tan(uo*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){$i.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set($i.x,$i.y).multiplyScalar(-e/$i.z),$i.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set($i.x,$i.y).multiplyScalar(-e/$i.z)}getViewSize(e,t){return this.getViewBounds(e,df,ff),t.subVectors(ff,df)}setViewOffset(e,t,n,s,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(uo*.5*this.fov)/this.zoom,n=2*t,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,t-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},xu=class extends Ir{constructor(){super(new Yt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=As*2*e.angle*this.focus,s=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||s!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=s,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Ns=class extends Ls{constructor(e,t,n=0,s=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.target=new Ct,this.distance=n,this.angle=s,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new xu}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},_u=class extends Ir{constructor(){super(new Yt(90,1,.5,500)),this.isPointLightShadow=!0}},Ds=class extends Ls{constructor(e,t,n=0,s=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new _u}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Us=class extends Oo{constructor(e=-1,t=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-e,o=n+e,a=s+t,c=s-t;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},yu=class extends Ir{constructor(){super(new Us(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},as=class extends Ls{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ct.DEFAULT_UP),this.updateMatrix(),this.target=new Ct,this.shadow=new yu}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Fi=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var lu=new WeakMap,Fo=class extends di{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Je("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Je("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,s){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=oi.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(l=>{lu.has(o)===!0?(s&&s(lu.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(l),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let c=fetch(e,a).then(function(l){return l.blob()}).then(function(l){return createImageBitmap(l,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(l){return oi.add(`image-bitmap:${e}`,l),t&&t(l),r.manager.itemEnd(e),l}).catch(function(l){s&&s(l),lu.set(c,l),oi.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});oi.add(`image-bitmap:${e}`,c),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var dr=-90,fr=1,Pr=class extends Ct{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Yt(dr,fr,e,t);s.layers=this.layers,this.add(s);let r=new Yt(dr,fr,e,t);r.layers=this.layers,this.add(r);let o=new Yt(dr,fr,e,t);o.layers=this.layers,this.add(o);let a=new Yt(dr,fr,e,t);a.layers=this.layers,this.add(a);let c=new Yt(dr,fr,e,t);c.layers=this.layers,this.add(c);let l=new Yt(dr,fr,e,t);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,s,r,o,a,c]=t;for(let l of t)this.remove(l);if(e===Vn)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(e===xr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let l of t)this.add(l),l.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,f=e.getRenderTarget(),h=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),x=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),e.setRenderTarget(n,4,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),n.texture.mipmapsAutoUpdate=y,e.setRenderTarget(n,5,s),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,u),e.setRenderTarget(f,h,d),e.xr.enabled=x,n.texture.needsPMREMUpdate=!0}},pc=class extends Yt{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}};var eh="\\[\\]\\.:\\/",Zg=new RegExp("["+eh+"]","g"),th="[^"+eh+"]",Jg="[^"+eh.replace("\\.","")+"]",$g=/((?:WC+[\/:])*)/.source.replace("WC",th),jg=/(WCOD+)?/.source.replace("WCOD",Jg),Qg=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",th),e0=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",th),t0=new RegExp("^"+$g+jg+Qg+e0+"$"),n0=["material","materials","bones","map"],vu=class{constructor(e,t,n){let s=n||St.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,s)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},St=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Zg,"")}static parseTrackName(e){let t=t0.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);n0.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let c=n(a.children);if(c)return c}return null},s=n(e.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)e[t++]=n[s]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,s=t.propertyName,r=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Je("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=t.objectIndex;switch(n){case"materials":if(!e.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){it("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){it("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let u=0;u<e.length;u++)if(e[u].name===l){l=u;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){it("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){it("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){it("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(l!==void 0){if(e[l]===void 0){it("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[l]}}let o=e[s];if(o===void 0){let l=t.nodeName;it("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!e.geometry){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){it("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};St.Composite=vu;St.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};St.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};St.prototype.GetterByBindingType=[St.prototype._getValue_direct,St.prototype._getValue_array,St.prototype._getValue_arrayElement,St.prototype._getValue_toArray];St.prototype.SetterByBindingTypeAndVersioning=[[St.prototype._setValue_direct,St.prototype._setValue_direct_setNeedsUpdate,St.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[St.prototype._setValue_array,St.prototype._setValue_array_setNeedsUpdate,St.prototype._setValue_array_setMatrixWorldNeedsUpdate],[St.prototype._setValue_arrayElement,St.prototype._setValue_arrayElement_setNeedsUpdate,St.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[St.prototype._setValue_fromArray,St.prototype._setValue_fromArray_setNeedsUpdate,St.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var qM=new Float32Array(1);var pf=new rt,cs=class{constructor(e,t,n=0,s=1/0){this.ray=new ts(e,t),this.near=n,this.far=s,this.camera=null,this.layers=new Mr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):it("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return pf.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(pf),this}intersectObject(e,t=!0,n=[]){return Mu(e,this,n,t),n.sort(mf),n}intersectObjects(e,t=!0,n=[]){for(let s=0,r=e.length;s<r;s++)Mu(e[s],this,n,t);return n.sort(mf),n}};function mf(i,e){return i.distance-e.distance}function Mu(i,e,t,n){let s=!0;if(i.layers.test(e.layers)&&i.raycast(e,t)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)Mu(r[o],e,t,!0)}}var Bo=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1,Je("Clock: This module has been deprecated. Please use THREE.Timer instead.")}start(){this.startTime=performance.now(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=performance.now();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}},ko=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=at(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(at(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var bu=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,s){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,s){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=s,this}};function nh(i,e,t,n){let s=i0(n);switch(t){case Hu:return i*e;case bc:return i*e/s.components*s.byteLength;case Sc:return i*e/s.components*s.byteLength;case ls:return i*e*2/s.components*s.byteLength;case Tc:return i*e*2/s.components*s.byteLength;case zu:return i*e*3/s.components*s.byteLength;case Xn:return i*e*4/s.components*s.byteLength;case Ec:return i*e*4/s.components*s.byteLength;case zo:case Vo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Go:case Wo:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Ac:case Cc:return Math.max(i,16)*Math.max(e,8)/4;case wc:case Rc:return Math.max(i,8)*Math.max(e,8)/2;case Ic:case Pc:case Nc:case Dc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*8;case Lc:case Xo:case Uc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Oc:return Math.floor((i+3)/4)*Math.floor((e+3)/4)*16;case Fc:return Math.floor((i+4)/5)*Math.floor((e+3)/4)*16;case Bc:return Math.floor((i+4)/5)*Math.floor((e+4)/5)*16;case kc:return Math.floor((i+5)/6)*Math.floor((e+4)/5)*16;case Hc:return Math.floor((i+5)/6)*Math.floor((e+5)/6)*16;case zc:return Math.floor((i+7)/8)*Math.floor((e+4)/5)*16;case Vc:return Math.floor((i+7)/8)*Math.floor((e+5)/6)*16;case Gc:return Math.floor((i+7)/8)*Math.floor((e+7)/8)*16;case Wc:return Math.floor((i+9)/10)*Math.floor((e+4)/5)*16;case Xc:return Math.floor((i+9)/10)*Math.floor((e+5)/6)*16;case qc:return Math.floor((i+9)/10)*Math.floor((e+7)/8)*16;case Kc:return Math.floor((i+9)/10)*Math.floor((e+9)/10)*16;case Yc:return Math.floor((i+11)/12)*Math.floor((e+9)/10)*16;case Zc:return Math.floor((i+11)/12)*Math.floor((e+11)/12)*16;case Jc:case $c:case jc:return Math.ceil(i/4)*Math.ceil(e/4)*16;case Qc:case el:return Math.ceil(i/4)*Math.ceil(e/4)*8;case qo:case tl:return Math.ceil(i/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function i0(i){switch(i){case Pn:case Ou:return{byteLength:1,components:1};case Or:case Fu:case ii:return{byteLength:2,components:1};case vc:case Mc:return{byteLength:2,components:4};case ni:case yc:case Bn:return{byteLength:4,components:1};case Bu:case ku:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Je("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function Tp(){let i=null,e=!1,t=null,n=null;function s(r,o){n=i.requestAnimationFrame(s),t(r,o)}return{start:function(){e!==!0&&t!==null&&i!==null&&(n=i.requestAnimationFrame(s),e=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){i=r}}}function r0(i){let e=new WeakMap;function t(a,c){let l=a.array,u=a.usage,f=l.byteLength,h=i.createBuffer();i.bindBuffer(c,h),i.bufferData(c,l,u),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=i.HALF_FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:h,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,c,l){let u=c.array,f=c.updateRanges;if(i.bindBuffer(l,a),f.length===0)i.bufferSubData(l,0,u);else{f.sort((d,x)=>d.start-x.start);let h=0;for(let d=1;d<f.length;d++){let x=f[h],y=f[d];y.start<=x.start+x.count+1?x.count=Math.max(x.count,y.start+y.count-x.start):(++h,f[h]=y)}f.length=h+1;for(let d=0,x=f.length;d<x;d++){let y=f[d];i.bufferSubData(l,y.start*u.BYTES_PER_ELEMENT,u,y.start,y.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=e.get(a);c&&(i.deleteBuffer(c.buffer),e.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=e.get(a);(!u||u.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=e.get(a);if(l===void 0)e.set(a,t(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var o0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,a0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,c0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,l0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,u0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,h0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,d0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,f0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,p0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,m0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,g0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,x0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,_0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,y0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,v0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,M0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,b0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,S0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,T0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,E0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,w0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,A0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,R0=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,C0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,I0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,P0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,L0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,N0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,D0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,U0="gl_FragColor = linearToOutputTexel( gl_FragColor );",O0=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,F0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,B0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,k0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,H0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,z0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,V0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,G0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,W0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,X0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,q0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,K0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Y0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Z0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,J0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,$0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,j0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Q0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,ex=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tx=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,nx=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,ix=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,sx=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,rx=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,ox=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,ax=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,cx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,lx=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,ux=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,hx=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,dx=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,fx=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,px=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,mx=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,gx=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,xx=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,_x=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,yx=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,vx=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Mx=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,bx=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Sx=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,Tx=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Ex=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wx=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Ax=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,Rx=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Cx=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Ix=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Px=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Lx=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Nx=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Dx=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Ux=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Ox=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Fx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Bx=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,kx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,Hx=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,zx=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Vx=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Gx=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Wx=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Xx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,qx=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Kx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Yx=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Zx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Jx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,$x=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,jx=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,Qx=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,e_=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,t_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,n_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,i_=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,s_=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,r_=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,o_=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,a_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,c_=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,l_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,u_=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,h_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,d_=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,f_=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,p_=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,m_=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,g_=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,x_=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,__=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,y_=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,v_=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,M_=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,b_=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,S_=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,T_=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,E_=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,w_=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,A_=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,R_=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,C_=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,I_=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,P_=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,L_=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,N_=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,D_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,U_=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,O_=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,F_=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,B_=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ct={alphahash_fragment:o0,alphahash_pars_fragment:a0,alphamap_fragment:c0,alphamap_pars_fragment:l0,alphatest_fragment:u0,alphatest_pars_fragment:h0,aomap_fragment:d0,aomap_pars_fragment:f0,batching_pars_vertex:p0,batching_vertex:m0,begin_vertex:g0,beginnormal_vertex:x0,bsdfs:_0,iridescence_fragment:y0,bumpmap_pars_fragment:v0,clipping_planes_fragment:M0,clipping_planes_pars_fragment:b0,clipping_planes_pars_vertex:S0,clipping_planes_vertex:T0,color_fragment:E0,color_pars_fragment:w0,color_pars_vertex:A0,color_vertex:R0,common:C0,defaultnormal_vertex:I0,displacementmap_pars_vertex:P0,displacementmap_vertex:L0,emissivemap_fragment:N0,emissivemap_pars_fragment:D0,colorspace_fragment:U0,colorspace_pars_fragment:O0,envmap_fragment:F0,envmap_common_pars_fragment:B0,envmap_pars_fragment:k0,envmap_pars_vertex:H0,envmap_physical_pars_fragment:$0,envmap_vertex:z0,fog_vertex:V0,fog_pars_vertex:G0,fog_fragment:W0,fog_pars_fragment:X0,gradientmap_pars_fragment:q0,lightmap_pars_fragment:K0,lights_lambert_fragment:Y0,lights_lambert_pars_fragment:Z0,lights_pars_begin:J0,lights_toon_fragment:j0,lights_toon_pars_fragment:Q0,lights_phong_fragment:ex,lights_phong_pars_fragment:tx,lights_physical_fragment:nx,lights_physical_pars_fragment:ix,lights_fragment_begin:sx,lights_fragment_maps:rx,lights_fragment_end:ox,lightprobes_pars_fragment:ax,logdepthbuf_fragment:cx,logdepthbuf_pars_fragment:lx,logdepthbuf_pars_vertex:ux,logdepthbuf_vertex:hx,map_fragment:dx,map_pars_fragment:fx,map_particle_fragment:px,map_particle_pars_fragment:mx,metalnessmap_fragment:gx,metalnessmap_pars_fragment:xx,morphinstance_vertex:_x,morphcolor_vertex:yx,morphnormal_vertex:vx,morphtarget_pars_vertex:Mx,morphtarget_vertex:bx,normal_fragment_begin:Sx,normal_fragment_maps:Tx,normal_pars_fragment:Ex,normal_pars_vertex:wx,normal_vertex:Ax,normalmap_pars_fragment:Rx,clearcoat_normal_fragment_begin:Cx,clearcoat_normal_fragment_maps:Ix,clearcoat_pars_fragment:Px,iridescence_pars_fragment:Lx,opaque_fragment:Nx,packing:Dx,premultiplied_alpha_fragment:Ux,project_vertex:Ox,dithering_fragment:Fx,dithering_pars_fragment:Bx,roughnessmap_fragment:kx,roughnessmap_pars_fragment:Hx,shadowmap_pars_fragment:zx,shadowmap_pars_vertex:Vx,shadowmap_vertex:Gx,shadowmask_pars_fragment:Wx,skinbase_vertex:Xx,skinning_pars_vertex:qx,skinning_vertex:Kx,skinnormal_vertex:Yx,specularmap_fragment:Zx,specularmap_pars_fragment:Jx,tonemapping_fragment:$x,tonemapping_pars_fragment:jx,transmission_fragment:Qx,transmission_pars_fragment:e_,uv_pars_fragment:t_,uv_pars_vertex:n_,uv_vertex:i_,worldpos_vertex:s_,background_vert:r_,background_frag:o_,backgroundCube_vert:a_,backgroundCube_frag:c_,cube_vert:l_,cube_frag:u_,depth_vert:h_,depth_frag:d_,distance_vert:f_,distance_frag:p_,equirect_vert:m_,equirect_frag:g_,linedashed_vert:x_,linedashed_frag:__,meshbasic_vert:y_,meshbasic_frag:v_,meshlambert_vert:M_,meshlambert_frag:b_,meshmatcap_vert:S_,meshmatcap_frag:T_,meshnormal_vert:E_,meshnormal_frag:w_,meshphong_vert:A_,meshphong_frag:R_,meshphysical_vert:C_,meshphysical_frag:I_,meshtoon_vert:P_,meshtoon_frag:L_,points_vert:N_,points_frag:D_,shadow_vert:U_,shadow_frag:O_,sprite_vert:F_,sprite_frag:B_},He={common:{diffuse:{value:new Qe(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new st}},envmap:{envMap:{value:null},envMapRotation:{value:new st},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new st}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new st}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new st},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new st},normalScale:{value:new Ye(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new st},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new st}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new st}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new st}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Qe(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Qe(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0},uvTransform:{value:new st}},sprite:{diffuse:{value:new Qe(16777215)},opacity:{value:1},center:{value:new Ye(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new st},alphaMap:{value:null},alphaMapTransform:{value:new st},alphaTest:{value:0}}},xi={basic:{uniforms:Mn([He.common,He.specularmap,He.envmap,He.aomap,He.lightmap,He.fog]),vertexShader:ct.meshbasic_vert,fragmentShader:ct.meshbasic_frag},lambert:{uniforms:Mn([He.common,He.specularmap,He.envmap,He.aomap,He.lightmap,He.emissivemap,He.bumpmap,He.normalmap,He.displacementmap,He.fog,He.lights,{emissive:{value:new Qe(0)},envMapIntensity:{value:1}}]),vertexShader:ct.meshlambert_vert,fragmentShader:ct.meshlambert_frag},phong:{uniforms:Mn([He.common,He.specularmap,He.envmap,He.aomap,He.lightmap,He.emissivemap,He.bumpmap,He.normalmap,He.displacementmap,He.fog,He.lights,{emissive:{value:new Qe(0)},specular:{value:new Qe(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ct.meshphong_vert,fragmentShader:ct.meshphong_frag},standard:{uniforms:Mn([He.common,He.envmap,He.aomap,He.lightmap,He.emissivemap,He.bumpmap,He.normalmap,He.displacementmap,He.roughnessmap,He.metalnessmap,He.fog,He.lights,{emissive:{value:new Qe(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ct.meshphysical_vert,fragmentShader:ct.meshphysical_frag},toon:{uniforms:Mn([He.common,He.aomap,He.lightmap,He.emissivemap,He.bumpmap,He.normalmap,He.displacementmap,He.gradientmap,He.fog,He.lights,{emissive:{value:new Qe(0)}}]),vertexShader:ct.meshtoon_vert,fragmentShader:ct.meshtoon_frag},matcap:{uniforms:Mn([He.common,He.bumpmap,He.normalmap,He.displacementmap,He.fog,{matcap:{value:null}}]),vertexShader:ct.meshmatcap_vert,fragmentShader:ct.meshmatcap_frag},points:{uniforms:Mn([He.points,He.fog]),vertexShader:ct.points_vert,fragmentShader:ct.points_frag},dashed:{uniforms:Mn([He.common,He.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ct.linedashed_vert,fragmentShader:ct.linedashed_frag},depth:{uniforms:Mn([He.common,He.displacementmap]),vertexShader:ct.depth_vert,fragmentShader:ct.depth_frag},normal:{uniforms:Mn([He.common,He.bumpmap,He.normalmap,He.displacementmap,{opacity:{value:1}}]),vertexShader:ct.meshnormal_vert,fragmentShader:ct.meshnormal_frag},sprite:{uniforms:Mn([He.sprite,He.fog]),vertexShader:ct.sprite_vert,fragmentShader:ct.sprite_frag},background:{uniforms:{uvTransform:{value:new st},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ct.background_vert,fragmentShader:ct.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new st}},vertexShader:ct.backgroundCube_vert,fragmentShader:ct.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ct.cube_vert,fragmentShader:ct.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ct.equirect_vert,fragmentShader:ct.equirect_frag},distance:{uniforms:Mn([He.common,He.displacementmap,{referencePosition:{value:new D},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ct.distance_vert,fragmentShader:ct.distance_frag},shadow:{uniforms:Mn([He.lights,He.fog,{color:{value:new Qe(0)},opacity:{value:1}}]),vertexShader:ct.shadow_vert,fragmentShader:ct.shadow_frag}};xi.physical={uniforms:Mn([xi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new st},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new st},clearcoatNormalScale:{value:new Ye(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new st},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new st},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new st},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new st},sheen:{value:0},sheenColor:{value:new Qe(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new st},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new st},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new st},transmissionSamplerSize:{value:new Ye},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new st},attenuationDistance:{value:0},attenuationColor:{value:new Qe(0)},specularColor:{value:new Qe(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new st},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new st},anisotropyVector:{value:new Ye},anisotropyMap:{value:null},anisotropyMapTransform:{value:new st}}]),vertexShader:ct.meshphysical_vert,fragmentShader:ct.meshphysical_frag};var il={r:0,b:0,g:0},k_=new rt,Ep=new st;Ep.set(-1,0,0,0,1,0,0,0,1);function H_(i,e,t,n,s,r){let o=new Qe(0),a=s===!0?0:1,c,l,u=null,f=0,h=null;function d(M){let b=M.isScene===!0?M.background:null;if(b&&b.isTexture){let _=M.backgroundBlurriness>0;b=e.get(b,_)}return b}function x(M){let b=!1,_=d(M);_===null?g(o,a):_&&_.isColor&&(g(_,1),b=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?t.buffers.color.setClear(0,0,0,1,r):T==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(i.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(M,b){let _=d(b);_&&_.isCubeTexture?(l===void 0&&(l=new je(new hn(1,1,1),new ui({name:"BackgroundCubeMaterial",uniforms:Vs(xi.backgroundCube.uniforms),vertexShader:xi.backgroundCube.vertexShader,fragmentShader:xi.backgroundCube.fragmentShader,side:dn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(T,S,p){this.matrixWorld.copyPosition(p.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=_,l.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(k_.makeRotationFromEuler(b.backgroundRotation)).transpose(),_.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Ep),l.material.toneMapped=ut.getTransfer(_.colorSpace)!==vt,(u!==_||f!==_.version||h!==i.toneMapping)&&(l.material.needsUpdate=!0,u=_,f=_.version,h=i.toneMapping),l.layers.enableAll(),M.unshift(l,l.geometry,l.material,0,0,null)):_&&_.isTexture&&(c===void 0&&(c=new je(new vn(2,2),new ui({name:"BackgroundMaterial",uniforms:Vs(xi.background.uniforms),vertexShader:xi.background.vertexShader,fragmentShader:xi.background.fragmentShader,side:fi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=_,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.toneMapped=ut.getTransfer(_.colorSpace)!==vt,_.matrixAutoUpdate===!0&&_.updateMatrix(),c.material.uniforms.uvTransform.value.copy(_.matrix),(u!==_||f!==_.version||h!==i.toneMapping)&&(c.material.needsUpdate=!0,u=_,f=_.version,h=i.toneMapping),c.layers.enableAll(),M.unshift(c,c.geometry,c.material,0,0,null))}function g(M,b){M.getRGB(il,Qu(i)),t.buffers.color.setClear(il.r,il.g,il.b,b,r)}function m(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(M,b=1){o.set(M),a=b,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(M){a=M,g(o,a)},render:x,addToRenderList:y,dispose:m}}function z_(i,e){let t=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=h(null),r=s,o=!1;function a(w,U,O,I,z){let W=!1,K=f(w,I,O,U);r!==K&&(r=K,l(r.object)),W=d(w,I,O,z),W&&x(w,I,O,z),z!==null&&e.update(z,i.ELEMENT_ARRAY_BUFFER),(W||o)&&(o=!1,_(w,U,O,I),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,e.get(z).buffer))}function c(){return i.createVertexArray()}function l(w){return i.bindVertexArray(w)}function u(w){return i.deleteVertexArray(w)}function f(w,U,O,I){let z=I.wireframe===!0,W=n[U.id];W===void 0&&(W={},n[U.id]=W);let K=w.isInstancedMesh===!0?w.id:0,te=W[K];te===void 0&&(te={},W[K]=te);let q=te[O.id];q===void 0&&(q={},te[O.id]=q);let F=q[z];return F===void 0&&(F=h(c()),q[z]=F),F}function h(w){let U=[],O=[],I=[];for(let z=0;z<t;z++)U[z]=0,O[z]=0,I[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:U,enabledAttributes:O,attributeDivisors:I,object:w,attributes:{},index:null}}function d(w,U,O,I){let z=r.attributes,W=U.attributes,K=0,te=O.getAttributes();for(let q in te)if(te[q].location>=0){let G=z[q],ce=W[q];if(ce===void 0&&(q==="instanceMatrix"&&w.instanceMatrix&&(ce=w.instanceMatrix),q==="instanceColor"&&w.instanceColor&&(ce=w.instanceColor)),G===void 0||G.attribute!==ce||ce&&G.data!==ce.data)return!0;K++}return r.attributesNum!==K||r.index!==I}function x(w,U,O,I){let z={},W=U.attributes,K=0,te=O.getAttributes();for(let q in te)if(te[q].location>=0){let G=W[q];G===void 0&&(q==="instanceMatrix"&&w.instanceMatrix&&(G=w.instanceMatrix),q==="instanceColor"&&w.instanceColor&&(G=w.instanceColor));let ce={};ce.attribute=G,G&&G.data&&(ce.data=G.data),z[q]=ce,K++}r.attributes=z,r.attributesNum=K,r.index=I}function y(){let w=r.newAttributes;for(let U=0,O=w.length;U<O;U++)w[U]=0}function g(w){m(w,0)}function m(w,U){let O=r.newAttributes,I=r.enabledAttributes,z=r.attributeDivisors;O[w]=1,I[w]===0&&(i.enableVertexAttribArray(w),I[w]=1),z[w]!==U&&(i.vertexAttribDivisor(w,U),z[w]=U)}function M(){let w=r.newAttributes,U=r.enabledAttributes;for(let O=0,I=U.length;O<I;O++)U[O]!==w[O]&&(i.disableVertexAttribArray(O),U[O]=0)}function b(w,U,O,I,z,W,K){K===!0?i.vertexAttribIPointer(w,U,O,z,W):i.vertexAttribPointer(w,U,O,I,z,W)}function _(w,U,O,I){y();let z=I.attributes,W=O.getAttributes(),K=U.defaultAttributeValues;for(let te in W){let q=W[te];if(q.location>=0){let F=z[te];if(F===void 0&&(te==="instanceMatrix"&&w.instanceMatrix&&(F=w.instanceMatrix),te==="instanceColor"&&w.instanceColor&&(F=w.instanceColor)),F!==void 0){let G=F.normalized,ce=F.itemSize,Te=e.get(F);if(Te===void 0)continue;let ae=Te.buffer,be=Te.type,Ae=Te.bytesPerElement,Y=be===i.INT||be===i.UNSIGNED_INT||F.gpuType===yc;if(F.isInterleavedBufferAttribute){let J=F.data,ve=J.isInterleavedBuffer===!0?J.stride:J.itemSize,Ne=F.offset;if(J.isInstancedInterleavedBuffer||J.isInstancedBufferAttribute){for(let j=0;j<q.locationSize;j++)m(q.location+j,J.meshPerAttribute);w.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=J.meshPerAttribute*J.count)}else for(let j=0;j<q.locationSize;j++)g(q.location+j);i.bindBuffer(i.ARRAY_BUFFER,ae);for(let j=0;j<q.locationSize;j++)b(q.location+j,ce/q.locationSize,be,G,ve*Ae,(Ne+ce/q.locationSize*j)*Ae,Y)}else{if(F.isInstancedBufferAttribute){for(let J=0;J<q.locationSize;J++)m(q.location+J,F.meshPerAttribute);w.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=F.meshPerAttribute*F.count)}else for(let J=0;J<q.locationSize;J++)g(q.location+J);i.bindBuffer(i.ARRAY_BUFFER,ae);for(let J=0;J<q.locationSize;J++)b(q.location+J,ce/q.locationSize,be,G,ce*Ae,ce/q.locationSize*J*Ae,Y)}}else if(K!==void 0){let G=K[te];if(G!==void 0)switch(G.length){case 2:i.vertexAttrib2fv(q.location,G);break;case 3:i.vertexAttrib3fv(q.location,G);break;case 4:i.vertexAttrib4fv(q.location,G);break;default:i.vertexAttrib1fv(q.location,G)}}}}M()}function T(){A();for(let w in n){let U=n[w];for(let O in U){let I=U[O];for(let z in I){let W=I[z];for(let K in W)u(W[K].object),delete W[K];delete I[z]}}delete n[w]}}function S(w){if(n[w.id]===void 0)return;let U=n[w.id];for(let O in U){let I=U[O];for(let z in I){let W=I[z];for(let K in W)u(W[K].object),delete W[K];delete I[z]}}delete n[w.id]}function p(w){for(let U in n){let O=n[U];for(let I in O){let z=O[I];if(z[w.id]===void 0)continue;let W=z[w.id];for(let K in W)u(W[K].object),delete W[K];delete z[w.id]}}}function v(w){for(let U in n){let O=n[U],I=w.isInstancedMesh===!0?w.id:0,z=O[I];if(z!==void 0){for(let W in z){let K=z[W];for(let te in K)u(K[te].object),delete K[te];delete z[W]}delete O[I],Object.keys(O).length===0&&delete n[U]}}}function A(){C(),o=!0,r!==s&&(r=s,l(r.object))}function C(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:A,resetDefaultState:C,dispose:T,releaseStatesOfGeometry:S,releaseStatesOfObject:v,releaseStatesOfProgram:p,initAttributes:y,enableAttribute:g,disableUnusedAttributes:M}}function V_(i,e,t){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),t.update(l,n,1)}function o(c,l,u){u!==0&&(i.drawArraysInstanced(n,c,l,u),t.update(l,n,u))}function a(c,l,u){if(u===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,u);let h=0;for(let d=0;d<u;d++)h+=l[d];t.update(h,n,1)}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function G_(i,e,t,n){let s;function r(){if(s!==void 0)return s;if(e.has("EXT_texture_filter_anisotropic")===!0){let p=e.get("EXT_texture_filter_anisotropic");s=i.getParameter(p.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(p){return!(p!==Xn&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(p){let v=p===ii&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(p!==Pn&&p!==Bn&&!v&&n.convert(p)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(p){if(p==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";p="mediump"}return p==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=t.precision!==void 0?t.precision:"highp",u=c(l);u!==l&&(Je("WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let f=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),h=t.logarithmicDepthBuffer===!0&&f===!1;t.reversedDepthBuffer===!0&&f===!1&&Je("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&f===!0&&Je("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),M=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),b=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=i.getParameter(i.MAX_SAMPLES),S=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reversedDepthBuffer:f,maxTextures:d,maxVertexTextures:x,maxTextureSize:y,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:M,maxVaryings:b,maxFragmentUniforms:_,maxSamples:T,samples:S}}function W_(i){let e=this,t=null,n=0,s=!1,r=!1,o=new un,a=new st,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(f,h){let d=f.length!==0||h||n!==0||s;return s=h,n=f.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,h){t=u(f,h,0)},this.setState=function(f,h,d){let x=f.clippingPlanes,y=f.clipIntersection,g=f.clipShadows,m=i.get(f);if(!s||x===null||x.length===0||r&&!g)r?u(null):l();else{let M=r?0:n,b=M*4,_=m.clippingState||null;c.value=_,_=u(x,h,b,d);for(let T=0;T!==b;++T)_[T]=t[T];m.clippingState=_,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=M}};function l(){c.value!==t&&(c.value=t,c.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function u(f,h,d,x){let y=f!==null?f.length:0,g=null;if(y!==0){if(g=c.value,x!==!0||g===null){let m=d+y*4,M=h.matrixWorldInverse;a.getNormalMatrix(M),(g===null||g.length<m)&&(g=new Float32Array(m));for(let b=0,_=d;b!==y;++b,_+=4)o.copy(f[b]).applyMatrix4(M,a),o.normal.toArray(g,_),g[_+3]=o.constant}c.value=g,c.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,g}}var $o=class extends Fn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},s=[n,n,n,n,n,n];this.texture=new Eo(s),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new hn(5,5,5),r=new ui({name:"CubemapFromEquirect",uniforms:Vs(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:dn,blending:Fs});r.uniforms.tEquirect.value=t;let o=new je(s,r),a=t.minFilter;return t.minFilter===Wn&&(t.minFilter=Zt),new Pr(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,s=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,s);e.setRenderTarget(r)}},ip=256,X_=3,q_=20,wp=256,Ap=16,K_=3,Y_=new D,Z_=new Qe,kr=class i{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Pr(1,10,null),this._boxMesh=new je(new hn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,s=100,r={}){let{size:o=256,position:a=Y_}=r,c=this._renderer;this._setSize(o);let l=this._allocateTarget(),u=this._getSourceTarget(!0);t>0&&(u.texture.mipmapsAutoUpdate=!1);let f=c.autoClear,h=c.autoClearColor,d=c.autoClearDepth,x=c.autoClearStencil,y=e.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,y===null&&(e.background=c.getClearColor(Z_));let g=new Pr(n,s,u);return g.position.copy(a),g.update(c,e),c.autoClear=f,c.autoClearColor=h,c.autoClearDepth=d,c.autoClearStencil=x,e.background=y,t>0&&(u.texture.mipmapsAutoUpdate=!0,this._blur(l,t)),this._applyPMREM(l),l}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=op(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=rp(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ip,Zu(e))}_fromTexture(e,t){e.mapping===ks||e.mapping===Dr?this._setSize(e.image.length===0?ip:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=sp(e,!1,!1),n=Math.log2(e)-X_;for(let s=0;s<=n;s++)t.texture.mipmaps.push({width:e>>s,height:e>>s});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=sp(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,s),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===ks||e.mapping===Dr?(this._cubemapMaterial===null&&(this._cubemapMaterial=op()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=rp()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=J_(),this._integrationMaterial=$_());let t=this._cubeSize,n=e.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Ap);for(let o=0;o<=n;o++){let a=i.lodToRoughness(o,n);if(o>n-K_)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let c=a>0?Math.log2(t)+.5*Math.log2(6/(wp*Math.pow(a,4)))+.5:0;s.roughness.value=a,s.lodBias.value=c,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=j_());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(e,0,n),s.envMap.value=e.texture,this._renderCube(r,0,n)}};function sp(i,e,t){return new $o(i,{minFilter:Wn,generateMipmaps:e,type:ii,colorSpace:wn,depthBuffer:t})}function jo(i,e,t){return new ui({name:i,uniforms:e,vertexShader:ct.cube_vert,fragmentShader:t,side:dn,blending:Fs,depthTest:!1,depthWrite:!1})}function J_(){return jo("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${wp}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function $_(){return jo("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ap}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function j_(){return jo("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${q_}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function rp(){return jo("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function op(){return jo("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Q_(i){let e=new WeakMap,t=new WeakMap,n=null;function s(h,d=!1){return h==null?null:d?o(h):r(h)}function r(h){if(h&&h.isTexture){let d=h.mapping;if(d===gc||d===xc)if(e.has(h)){let x=e.get(h).texture;return a(x,h.mapping)}else{let x=h.image;if(x&&x.height>0){let y=new $o(x.height);return y.fromEquirectangularTexture(i,h),e.set(h,y),h.addEventListener("dispose",l),a(y.texture,h.mapping)}else return null}}return h}function o(h){if(h&&h.isTexture&&h.isPMREMTexture!==!0){let d=h.mapping,x=d===gc||d===xc,y=d===ks||d===Dr;if(x||y){let g=t.get(h),m=g!==void 0?g.texture.pmremVersion:0;if(h.isRenderTargetTexture&&h.pmremVersion!==m)return n===null&&(n=new kr(i)),g=x?n.fromEquirectangular(h,g):n.fromCubemap(h,g),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),g.texture;if(g!==void 0)return g.texture;{let M=h.image;return x&&M&&M.height>0||y&&M&&c(M)?(n===null&&(n=new kr(i)),g=x?n.fromEquirectangular(h):n.fromCubemap(h),g.texture.pmremVersion=h.pmremVersion,t.set(h,g),h.addEventListener("dispose",u),g.texture):null}}}return h}function a(h,d){return d===gc?h.mapping=ks:d===xc&&(h.mapping=Dr),h}function c(h){let d=0,x=6;for(let y=0;y<x;y++)h[y]!==void 0&&d++;return d===x}function l(h){let d=h.target;d.removeEventListener("dispose",l);let x=e.get(d);x!==void 0&&(e.delete(d),x.dispose())}function u(h){let d=h.target;d.removeEventListener("dispose",u);let x=t.get(d);x!==void 0&&(t.delete(d),x.dispose())}function f(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:f}}function ey(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let s=i.getExtension(n);return e[n]=s,s}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let s=t(n);return s===null&&Ts("WebGLRenderer: "+n+" extension not supported."),s}}}function ty(i,e,t,n){let s={},r=new WeakMap,o=new FinalizationRegistry(x=>delete s[x]);function a(x){c(x.target)}function c(x){x.index!==null&&e.remove(x.index);for(let g in x.attributes)e.remove(x.attributes[g]);x.removeEventListener("dispose",a),delete s[x.id],o.unregister(x);let y=r.get(x);y&&(e.remove(y),r.delete(x)),n.releaseStatesOfGeometry(x),x.isInstancedBufferGeometry===!0&&delete x._maxInstanceCount,t.memory.geometries--}function l(x,y){return s[y.id]!==void 0||(y.addEventListener("dispose",a),s[y.id]=new WeakRef(y),o.register(y,y.id,y),t.memory.geometries++),y}function u(x){let y=x.attributes;for(let g in y)e.update(y[g],i.ARRAY_BUFFER)}function f(x){let y=x.index,g=x.attributes.position,m=0;if(g===void 0)return;let M=y!==null?y.array.length:g.array.length/3-1,b=g.count>=65535?yo:_o,_=new b(Math.ceil(M/3)*6,1),T=_.array;if(y!==null){let p=y.array;m=y.version;for(let v=0,A=0;v<M;v+=3){let C=p[v+0],w=p[v+1],U=p[v+2];T[A++]=C,T[A++]=w,T[A++]=w,T[A++]=U,T[A++]=U,T[A++]=C}}else{m=g.version;for(let p=0,v=0;p<M;p+=3){let A=p+0,C=p+1,w=p+2;T[v++]=A,T[v++]=C,T[v++]=C,T[v++]=w,T[v++]=w,T[v++]=A}}_.version=m;let S=r.get(x);S&&e.remove(S),r.set(x,_)}function h(x){let y=r.get(x);if(y){let g=x.index;g!==null&&y.version<g.version&&f(x)}else f(x);return r.get(x)}function d(){for(let x in s){let y=s[x].deref();y!==void 0&&c(y)}}return{get:l,update:u,getWireframeAttribute:h,dispose:d}}function ny(i,e,t){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,h){i.drawElements(n,h,r,f*o),t.update(h,n,1)}function l(f,h,d){d!==0&&(i.drawElementsInstanced(n,h,r,f*o,d),t.update(h,n,d))}function u(f,h,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,h,0,r,f,0,d);let y=0;for(let g=0;g<d;g++)y+=h[g];t.update(y,n,1)}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u}function iy(i){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case i.TRIANGLES:t.triangles+=a*(r/3);break;case i.LINES:t.lines+=a*(r/2);break;case i.LINE_STRIP:t.lines+=a*(r-1);break;case i.LINE_LOOP:t.lines+=a*r;break;case i.POINTS:t.points+=a*r;break;default:it("WebGLInfo: Unknown draw mode:",o);break}}function s(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:s,update:n}}function sy(i,e,t){let n=new WeakMap,s=new Tt;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=u!==void 0?u.length:0,h=n.get(a);if(h===void 0||h.count!==f){let A=function(){p.dispose(),n.delete(a),a.removeEventListener("dispose",A)};h!==void 0&&h.texture.dispose();let d=a.morphAttributes.position!==void 0,x=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],M=a.morphAttributes.color||[],b=0;d===!0&&(b=1),x===!0&&(b=2),y===!0&&(b=3);let _=a.attributes.position.count*b,T=1;_>e.maxTextureSize&&(T=Math.ceil(_/e.maxTextureSize),_=e.maxTextureSize);let S=new Float32Array(_*T*4*f),p=new xo(S,_,T,f);p.type=Bn,p.needsUpdate=!0;let v=b*4;for(let C=0;C<f;C++){let w=g[C],U=m[C],O=M[C],I=_*T*4*C;for(let z=0;z<w.count;z++){let W=z*v;d===!0&&(s.fromBufferAttribute(w,z),S[I+W+0]=s.x,S[I+W+1]=s.y,S[I+W+2]=s.z,S[I+W+3]=0),x===!0&&(s.fromBufferAttribute(U,z),S[I+W+4]=s.x,S[I+W+5]=s.y,S[I+W+6]=s.z,S[I+W+7]=0),y===!0&&(s.fromBufferAttribute(O,z),S[I+W+8]=s.x,S[I+W+9]=s.y,S[I+W+10]=s.z,S[I+W+11]=O.itemSize===4?s.w:1)}}h={count:f,texture:p,size:new Ye(_,T)},n.set(a,h),a.addEventListener("dispose",A)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,t);else{let d=0;for(let y=0;y<l.length;y++)d+=l[y];let x=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",x),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",h.texture,t),c.getUniforms().setValue(i,"morphTargetsTextureSize",h.size)}return{update:r}}function ry(i,e,t,n,s){let r=new WeakMap;function o(l){let u=s.render.frame,f=l.geometry,h=e.get(l,f);if(r.get(h)!==u&&(e.update(h),r.set(h,u)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==u&&(t.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&t.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,u))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==u&&(d.update(),r.set(d,u))}return h}function a(){r=new WeakMap}function c(l){let u=l.target;u.removeEventListener("dispose",c),n.releaseStatesOfObject(u),t.remove(u.instanceMatrix),u.instanceColor!==null&&t.remove(u.instanceColor)}return{update:o,dispose:a}}var oy={[Cu]:"LINEAR_TONE_MAPPING",[Iu]:"REINHARD_TONE_MAPPING",[Pu]:"CINEON_TONE_MAPPING",[Ho]:"ACES_FILMIC_TONE_MAPPING",[Nu]:"AGX_TONE_MAPPING",[Du]:"NEUTRAL_TONE_MAPPING",[Lu]:"CUSTOM_TONE_MAPPING"};function ay(i,e,t,n,s,r){let o=new Fn(e,t,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,c=null,l=null,u=new Ot;u.setAttribute("position",new Mt([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute("uv",new Mt([0,2,0,0,2,0],2));let f=new sc({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new je(u,f),d=new Us(-1,1,1,-1,0,1),x=null,y=null,g=!1,m,M=null,b=[],_=!1;this.setSize=function(T,S){o.setSize(T,S),a!==null&&a.setSize(T,S),c!==null&&c.setSize(T,S);for(let p=0;p<b.length;p++){let v=b[p];v.setSize&&v.setSize(T,S)}},this.setEffects=function(T){b=T,_=b.length>0&&b[0].isRenderPass===!0;let S=o.width,p=o.height;b.length>0&&a===null&&(a=new Fn(S,p,{type:ii,depthBuffer:!1,stencilBuffer:!1}),c=new Fn(S,p,{type:ii,depthBuffer:!1,stencilBuffer:!1}));let v=s===!0&&b.some(A=>A.needsDepthTexture===!0);v!==(o.depthTexture!==null)&&(v===!0&&l===null&&(l=new Pi(S,p),r===!0&&(l.format=Bi,l.type=zs)),o.dispose(),o.depthTexture=v?l:null,o.resolveDepthBuffer=v,o.storeMultisampledDepthBuffer=v);for(let A=0;A<b.length;A++){let C=b[A];C.setSize&&C.setSize(S,p),v&&C.needsDepthTexture===!0&&C.setDepthTexture&&C.setDepthTexture(l)}},this.begin=function(T,S){if(g||T.toneMapping===pi&&b.length===0)return!1;if(M=S,S!==null){let p=S.width,v=S.height;(o.width!==p||o.height!==v)&&this.setSize(p,v)}return _===!1&&T.setRenderTarget(o),m=T.toneMapping,T.toneMapping=pi,!0},this.hasRenderPass=function(){return _},this.end=function(T,S){T.toneMapping=m,g=!0;let p=o,v=a;for(let A=0;A<b.length;A++){let C=b[A];C.enabled!==!1&&(C.render(T,v,p,S),C.needsSwap!==!1&&(p=v,v=v===a?c:a))}if(x!==T.outputColorSpace||y!==T.toneMapping){x=T.outputColorSpace,y=T.toneMapping,f.defines={},ut.getTransfer(x)===vt&&(f.defines.SRGB_TRANSFER="");let A=oy[y];A&&(f.defines[A]=""),f.needsUpdate=!0}f.uniforms.tDiffuse.value=p.texture,T.setRenderTarget(M),T.render(h,d),M=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),c!==null&&c.dispose(),u.dispose(),f.dispose()}}var Rp=new $t,Cp=new Pi(1,1),Ip=new wo(1),Pp=new xo,Lp=new Ka,Np=new Eo,ap=[],cp=[],lp=new Float32Array(16),up=new Float32Array(9),hp=new Float32Array(4);function Hr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let s=e*t,r=ap[s];if(r===void 0&&(r=new Float32Array(s),ap[s]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,i[o].toArray(r,a)}return r}function jt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Qt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function ol(i,e){let t=cp[e];t===void 0&&(t=new Int32Array(e),cp[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function cy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function ly(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;i.uniform2fv(this.addr,e),Qt(t,e)}}function uy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(jt(t,e))return;i.uniform3fv(this.addr,e),Qt(t,e)}}function hy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;i.uniform4fv(this.addr,e),Qt(t,e)}}function dy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(jt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,n))return;hp.set(n),i.uniformMatrix2fv(this.addr,!1,hp),Qt(t,n)}}function fy(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(jt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,n))return;up.set(n),i.uniformMatrix3fv(this.addr,!1,up),Qt(t,n)}}function py(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(jt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Qt(t,e)}else{if(jt(t,n))return;lp.set(n),i.uniformMatrix4fv(this.addr,!1,lp),Qt(t,n)}}function my(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function gy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;i.uniform2iv(this.addr,e),Qt(t,e)}}function xy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(jt(t,e))return;i.uniform3iv(this.addr,e),Qt(t,e)}}function _y(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;i.uniform4iv(this.addr,e),Qt(t,e)}}function yy(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function vy(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(jt(t,e))return;i.uniform2uiv(this.addr,e),Qt(t,e)}}function My(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(jt(t,e))return;i.uniform3uiv(this.addr,e),Qt(t,e)}}function by(i,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(jt(t,e))return;i.uniform4uiv(this.addr,e),Qt(t,e)}}function al(i){return i.version===0&&(i.compareFunction=Xu,i.needsUpdate=!0),i}function Sy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=al(Cp):r=Rp,t.setTexture2D(e||r,s)}function Ty(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture3D(e||Lp,s)}function Ey(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=al(Ip):r=Np,t.setTextureCube(e||r,s)}function wy(i,e,t){let n=this.cache,s=t.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),t.setTexture2DArray(e||Pp,s)}function Ay(i){switch(i){case 5126:return cy;case 35664:return ly;case 35665:return uy;case 35666:return hy;case 35674:return dy;case 35675:return fy;case 35676:return py;case 5124:case 35670:return my;case 35667:case 35671:return gy;case 35668:case 35672:return xy;case 35669:case 35673:return _y;case 5125:return yy;case 36294:return vy;case 36295:return My;case 36296:return by;case 35678:case 36198:case 36298:case 36306:case 35682:return Sy;case 35679:case 36299:case 36307:return Ty;case 35680:case 36300:case 36308:case 36293:return Ey;case 36289:case 36303:case 36311:case 36292:return wy}}function Ry(i,e){i.uniform1fv(this.addr,e)}function Cy(i,e){let t=Hr(e,this.size,2);i.uniform2fv(this.addr,t)}function Iy(i,e){let t=Hr(e,this.size,3);i.uniform3fv(this.addr,t)}function Py(i,e){let t=Hr(e,this.size,4);i.uniform4fv(this.addr,t)}function Ly(i,e){let t=Hr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function Ny(i,e){let t=Hr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function Dy(i,e){let t=Hr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function Uy(i,e){i.uniform1iv(this.addr,e)}function Oy(i,e){i.uniform2iv(this.addr,e)}function Fy(i,e){i.uniform3iv(this.addr,e)}function By(i,e){i.uniform4iv(this.addr,e)}function ky(i,e){i.uniform1uiv(this.addr,e)}function Hy(i,e){i.uniform2uiv(this.addr,e)}function zy(i,e){i.uniform3uiv(this.addr,e)}function Vy(i,e){i.uniform4uiv(this.addr,e)}function Gy(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));let o;this.type===i.SAMPLER_2D_SHADOW?o=al(Cp):o=Rp;for(let a=0;a!==s;++a)t.setTexture2D(e[a]||o,r[a])}function Wy(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));for(let o=0;o!==s;++o)t.setTexture3D(e[o]||Lp,r[o])}function Xy(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));let o;this.type===i.SAMPLER_CUBE_SHADOW?o=al(Ip):o=Np;for(let a=0;a!==s;++a)t.setTextureCube(e[a]||o,r[a])}function qy(i,e,t){let n=this.cache,s=e.length,r=ol(t,s);jt(n,r)||(i.uniform1iv(this.addr,r),Qt(n,r));for(let o=0;o!==s;++o)t.setTexture2DArray(e[o]||Pp,r[o])}function Ky(i){switch(i){case 5126:return Ry;case 35664:return Cy;case 35665:return Iy;case 35666:return Py;case 35674:return Ly;case 35675:return Ny;case 35676:return Dy;case 5124:case 35670:return Uy;case 35667:case 35671:return Oy;case 35668:case 35672:return Fy;case 35669:case 35673:return By;case 5125:return ky;case 36294:return Hy;case 36295:return zy;case 36296:return Vy;case 35678:case 36198:case 36298:case 36306:case 35682:return Gy;case 35679:case 36299:case 36307:return Wy;case 35680:case 36300:case 36308:case 36293:return Xy;case 36289:case 36303:case 36311:case 36292:return qy}}var rh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ay(t.type)}},oh=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ky(t.type)}},ah=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(e,t[a.id],n)}}},ih=/(\w+)(\])?(\[|\.)?/g;function dp(i,e){i.seq.push(e),i.map[e.id]=e}function Yy(i,e,t){let n=i.name,s=n.length;for(ih.lastIndex=0;;){let r=ih.exec(n),o=ih.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){dp(t,l===void 0?new rh(a,i,e):new oh(a,i,e));break}else{let f=t.map[a];f===void 0&&(f=new ah(a),dp(t,f)),t=f}}}var Br=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),c=e.getUniformLocation(t,a.name);Yy(a,c,this)}let s=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?s.push(o):r.push(o);s.length>0&&(this.seq=s.concat(r))}setValue(e,t,n,s){let r=this.map[t];r!==void 0&&r.setValue(e,n,s)}setOptional(e,t,n){let s=t[n];s!==void 0&&this.setValue(e,n,s)}static upload(e,t,n,s){for(let r=0,o=t.length;r!==o;++r){let a=t[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(e,c.value,s)}}static seqWithValue(e,t){let n=[];for(let s=0,r=e.length;s!==r;++s){let o=e[s];o.id in t&&n.push(o)}return n}};function fp(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Zy=37297,Jy=0;function $y(i,e){let t=i.split(`
`),n=[],s=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var pp=new st;function jy(i){ut._getMatrix(pp,ut.workingColorSpace,i);let e=`mat3( ${pp.elements.map(t=>t.toFixed(4))} )`;switch(ut.getTransfer(i)){case mo:return[e,"LinearTransferOETF"];case vt:return[e,"sRGBTransferOETF"];default:return Je("WebGLProgram: Unsupported color space: ",i),[e,"LinearTransferOETF"]}}function mp(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=(i.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+$y(i.getShaderSource(e),a)}else return r}function Qy(i,e){let t=jy(e);return[`vec4 ${i}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var ev={[Cu]:"Linear",[Iu]:"Reinhard",[Pu]:"Cineon",[Ho]:"ACESFilmic",[Nu]:"AgX",[Du]:"Neutral",[Lu]:"Custom"};function tv(i,e){let t=ev[e];return t===void 0?(Je("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var sl=new D;function nv(){ut.getLuminanceCoefficients(sl);let i=sl.x.toFixed(4),e=sl.y.toFixed(4),t=sl.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function iv(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Jo).join(`
`)}function sv(i){let e=[];for(let t in i){let n=i[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function rv(i,e){let t={},n=i.getProgramParameter(e,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(e,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:i.getAttribLocation(e,o),locationSize:a}}return t}function Jo(i){return i!==""}function gp(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function xp(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var ov=/^[ \t]*#include +<([\w\d./]+)>/gm;function ch(i){return i.replace(ov,av)}function av(i,e){let t=ct[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return ch(t)}var cv=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function _p(i){return i.replace(cv,lv)}function lv(i,e,t,n){let s="";for(let r=parseInt(e);r<parseInt(t);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function yp(i){let e=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var uv={[Os]:"SHADOWMAP_TYPE_PCF",[Lr]:"SHADOWMAP_TYPE_VSM"};function hv(i){return uv[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var dv={[Dr]:"ENVMAP_MODE_REFRACTION"};function fv(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":dv[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var pv={[mc]:"ENVMAP_BLENDING_MULTIPLY",[Ff]:"ENVMAP_BLENDING_MIX",[Bf]:"ENVMAP_BLENDING_ADD"};function mv(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":pv[i.combine]||"ENVMAP_BLENDING_NONE"}function gv(i,e,t,n){let s=i.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,c=hv(t),l=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",u=fv(t),f=mv(t),h=iv(t),d=sv(r),x=s.createProgram(),y,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Jo).join(`
`),y.length>0&&(y+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(Jo).join(`
`),g.length>0&&(g+=`
`)):(y=[yp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+u:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Jo).join(`
`),g=[yp(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+l:"",t.envMap?"#define "+u:"",t.envMap?"#define "+f:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+c:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==pi?"#define TONE_MAPPING":"",t.toneMapping!==pi?ct.tonemapping_pars_fragment:"",t.toneMapping!==pi?tv("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",ct.colorspace_pars_fragment,Qy("linearToOutputTexel",t.outputColorSpace),nv(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(Jo).join(`
`)),o=ch(o),o=gp(o,t),o=xp(o,t),a=ch(a),a=gp(a,t),a=xp(a,t),o=_p(o),a=_p(a),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,y=[h,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,g=["#define varying in",t.glslVersion===Ku?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Ku?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let M=m+y+o,b=m+g+a,_=fp(s,s.VERTEX_SHADER,M),T=fp(s,s.FRAGMENT_SHADER,b);s.attachShader(x,_),s.attachShader(x,T),t.index0AttributeName!==void 0?s.bindAttribLocation(x,0,t.index0AttributeName):t.hasPositionAttribute===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function S(C){if(i.debug.checkShaderErrors){let w=s.getProgramInfoLog(x)||"",U=s.getShaderInfoLog(_)||"",O=s.getShaderInfoLog(T)||"",I=w.trim(),z=U.trim(),W=O.trim(),K=!0,te=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(K=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,_,T);else{let q=mp(s,_,"vertex"),F=mp(s,T,"fragment");it("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+C.name+`
Material Type: `+C.type+`

Program Info Log: `+I+`
`+q+`
`+F)}else I!==""?Je("WebGLProgram: Program Info Log:",I):(z===""||W==="")&&(te=!1);te&&(C.diagnostics={runnable:K,programLog:I,vertexShader:{log:z,prefix:y},fragmentShader:{log:W,prefix:g}})}s.deleteShader(_),s.deleteShader(T),p=new Br(s,x),v=rv(s,x)}let p;this.getUniforms=function(){return p===void 0&&S(this),p};let v;this.getAttributes=function(){return v===void 0&&S(this),v};let A=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return A===!1&&(A=s.getProgramParameter(x,Zy)),A},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Jy++,this.cacheKey=e,this.usedTimes=1,this.program=x,this.vertexShader=_,this.fragmentShader=T,this}var xv=0,lh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let s=this._getShaderCacheForMaterial(e);return s.has(t)===!1&&(s.add(t),t.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new uh(e),t.set(e,n)),n}},uh=class{constructor(e){this.id=xv++,this.code=e,this.usedTimes=0}};function _v(i){return i===ls||i===Xo||i===qo}function yv(i,e,t,n,s,r){let o=new Mr,a=new lh,c=new Set,l=[],u=new Map,f=n.logarithmicDepthBuffer,h={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(p){return c.add(p),p===0?"uv":`uv${p}`}function x(p,v,A,C,w,U){let O=C.fog,I=w.geometry,z=p.isMeshStandardMaterial||p.isMeshLambertMaterial||p.isMeshPhongMaterial?C.environment:null,W=p.isMeshStandardMaterial||p.isMeshLambertMaterial&&!p.envMap||p.isMeshPhongMaterial&&!p.envMap,K=e.get(p.envMap||z,W),te=h[p.type],q=n.precision;p.precision!==null&&(q=n.getMaxPrecision(p.precision),q!==p.precision&&Je("WebGLProgram.getParameters:",p.precision,"not supported, using",q,"instead."));let F=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,G=F!==void 0?F.length:0,ce=0;I.morphAttributes.position!==void 0&&(ce=1),I.morphAttributes.normal!==void 0&&(ce=2),I.morphAttributes.color!==void 0&&(ce=3);let Te,ae,be,Ae;if(te){let fe=xi[te];Te=fe.vertexShader,ae=fe.fragmentShader}else{Te=p.vertexShader,ae=p.fragmentShader;let fe=a.getVertexShaderStage(p),Fe=a.getFragmentShaderStage(p);a.update(p,fe,Fe),be=fe.id,Ae=Fe.id}let Y=i.getRenderTarget(),J=i.state.buffers.depth.getReversed(),ve=w.isInstancedMesh===!0,Ne=w.isBatchedMesh===!0,j=!!p.map,Ve=!!p.matcap,$e=!!K,Xe=$e&&K.isPMREMTexture===!0,le=!!p.aoMap,L=!!p.lightMap,oe=!!p.bumpMap&&p.wireframe===!1,_e=!!p.normalMap,Re=!!p.displacementMap,Pe=!!p.emissiveMap,ke=!!p.metalnessMap,Ge=!!p.roughnessMap,Be=p.anisotropy>0,B=p.clearcoat>0,lt=p.diffuseRoughness>0,H=p.dispersion>0,Me=p.retroreflectivity>0,$=p.iridescence>0,ye=p.sheen>0,Se=p.transmission>0,Le=Be&&!!p.anisotropyMap,P=B&&!!p.clearcoatMap,E=B&&!!p.clearcoatNormalMap,ee=B&&!!p.clearcoatRoughnessMap,me=lt&&!!p.diffuseRoughnessMap,pe=$&&!!p.iridescenceMap,Ce=$&&!!p.iridescenceThicknessMap,Ie=ye&&!!p.sheenColorMap,he=ye&&!!p.sheenRoughnessMap,de=!!p.specularMap,Z=!!p.specularColorMap,N=!!p.specularIntensityMap,se=Se&&!!p.transmissionMap,Q=Se&&!!p.thicknessMap,xe=!!p.gradientMap,ge=!!p.alphaMap,Ee=p.alphaTest>0,Ue=!!p.alphaHash,V=!!p.extensions,k=pi;p.toneMapped&&(Y===null||Y.isXRRenderTarget===!0)&&(k=i.toneMapping);let re=Xe?K.isCompressedCubeTexture?K.image[0].mipmaps:K.mipmaps:null,we={shaderID:te,shaderType:p.type,shaderName:p.name,vertexShader:Te,fragmentShader:ae,defines:p.defines,customVertexShaderID:be,customFragmentShaderID:Ae,isRawShaderMaterial:p.isRawShaderMaterial===!0,glslVersion:p.glslVersion,precision:q,batching:Ne,batchingColor:Ne&&w._colorsTexture!==null,instancing:ve,instancingColor:ve&&w.instanceColor!==null,instancingMorph:ve&&w.morphTexture!==null,outputColorSpace:Y===null?i.outputColorSpace:Y.isXRRenderTarget===!0?Y.texture.colorSpace:ut.workingColorSpace,alphaToCoverage:!!p.alphaToCoverage,map:j,matcap:Ve,envMap:$e,envMapMode:$e&&K.mapping,envMapPMREM:Xe,envMapMaxLod:Xe?re.length-1:null,envMapSize:Xe?re[0].width:null,aoMap:le,lightMap:L,bumpMap:oe,normalMap:_e,displacementMap:Re,emissiveMap:Pe,normalMapObjectSpace:_e&&p.normalMapType===Vf,normalMapTangentSpace:_e&&p.normalMapType===Yo,packedNormalMap:_e&&p.normalMapType===Yo&&_v(p.normalMap.format),metalnessMap:ke,roughnessMap:Ge,anisotropy:Be,anisotropyMap:Le,clearcoat:B,clearcoatMap:P,clearcoatNormalMap:E,clearcoatRoughnessMap:ee,diffuseRoughness:lt,diffuseRoughnessMap:me,dispersion:H,retroreflection:Me,iridescence:$,iridescenceMap:pe,iridescenceThicknessMap:Ce,sheen:ye,sheenColorMap:Ie,sheenRoughnessMap:he,specularMap:de,specularColorMap:Z,specularIntensityMap:N,transmission:Se,transmissionMap:se,thicknessMap:Q,gradientMap:xe,opaque:p.transparent===!1&&p.blending===Nr&&p.alphaToCoverage===!1,alphaMap:ge,alphaTest:Ee,alphaHash:Ue,combine:p.combine,mapUv:j&&d(p.map.channel),aoMapUv:le&&d(p.aoMap.channel),lightMapUv:L&&d(p.lightMap.channel),bumpMapUv:oe&&d(p.bumpMap.channel),normalMapUv:_e&&d(p.normalMap.channel),displacementMapUv:Re&&d(p.displacementMap.channel),emissiveMapUv:Pe&&d(p.emissiveMap.channel),metalnessMapUv:ke&&d(p.metalnessMap.channel),roughnessMapUv:Ge&&d(p.roughnessMap.channel),anisotropyMapUv:Le&&d(p.anisotropyMap.channel),clearcoatMapUv:P&&d(p.clearcoatMap.channel),clearcoatNormalMapUv:E&&d(p.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ee&&d(p.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:me&&d(p.diffuseRoughnessMap.channel),iridescenceMapUv:pe&&d(p.iridescenceMap.channel),iridescenceThicknessMapUv:Ce&&d(p.iridescenceThicknessMap.channel),sheenColorMapUv:Ie&&d(p.sheenColorMap.channel),sheenRoughnessMapUv:he&&d(p.sheenRoughnessMap.channel),specularMapUv:de&&d(p.specularMap.channel),specularColorMapUv:Z&&d(p.specularColorMap.channel),specularIntensityMapUv:N&&d(p.specularIntensityMap.channel),transmissionMapUv:se&&d(p.transmissionMap.channel),thicknessMapUv:Q&&d(p.thicknessMap.channel),alphaMapUv:ge&&d(p.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(_e||Be),vertexNormals:!!I.attributes.normal,vertexColors:p.vertexColors,vertexAlphas:p.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:w.isPoints===!0&&!!I.attributes.uv&&(j||ge),fog:!!O,useFog:p.fog===!0,fogExp2:!!O&&O.isFogExp2,flatShading:p.wireframe===!1&&(p.flatShading===!0||I.attributes.normal===void 0&&_e===!1&&(p.isMeshLambertMaterial||p.isMeshPhongMaterial||p.isMeshStandardMaterial||p.isMeshPhysicalMaterial)),sizeAttenuation:p.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:J,skinning:w.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:G,morphTextureStride:ce,numSunLights:v.sun.length,numDirLights:v.directional.length,numPointLights:v.point.length,numSpotLights:v.spot.length,numSpotLightMaps:v.spotLightMap.length,numRectAreaLights:v.rectArea.length,numHemiLights:v.hemi.length,numSunLightShadows:v.sunShadowMap.length,numDirLightShadows:v.directionalShadowMap.length,numPointLightShadows:v.pointShadowMap.length,numSpotLightShadows:v.spotShadowMap.length,numSpotLightShadowsWithMaps:v.numSpotLightShadowsWithMaps,numLightProbes:v.numLightProbes,numLightProbeGrids:U.filter(fe=>fe.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:p.dithering,shadowMapEnabled:i.shadowMap.enabled&&A.length>0,shadowMapType:i.shadowMap.type,toneMapping:k,decodeVideoTexture:j&&p.map.isVideoTexture===!0&&ut.getTransfer(p.map.colorSpace)===vt,decodeVideoTextureEmissive:Pe&&p.emissiveMap.isVideoTexture===!0&&ut.getTransfer(p.emissiveMap.colorSpace)===vt,premultipliedAlpha:p.premultipliedAlpha,doubleSided:p.side===It,flipSided:p.side===dn,useDepthPacking:p.depthPacking>=0,depthPacking:p.depthPacking||0,index0AttributeName:p.index0AttributeName,extensionClipCullDistance:V&&p.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(V&&p.extensions.multiDraw===!0||Ne)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:p.customProgramCacheKey()};return we.vertexUv1s=c.has(1),we.vertexUv2s=c.has(2),we.vertexUv3s=c.has(3),c.clear(),we}function y(p){let v=[];if(p.shaderID?v.push(p.shaderID):(v.push(p.customVertexShaderID),v.push(p.customFragmentShaderID)),p.defines!==void 0)for(let A in p.defines)v.push(A),v.push(p.defines[A]);return p.isRawShaderMaterial===!1&&(g(v,p),m(v,p),v.push(i.outputColorSpace)),v.push(p.customProgramCacheKey),v.join()}function g(p,v){p.push(v.precision),p.push(v.outputColorSpace),p.push(v.envMapMode),p.push(v.envMapPMREM),p.push(v.envMapMaxLod),p.push(v.envMapSize),p.push(v.mapUv),p.push(v.alphaMapUv),p.push(v.lightMapUv),p.push(v.aoMapUv),p.push(v.bumpMapUv),p.push(v.normalMapUv),p.push(v.displacementMapUv),p.push(v.emissiveMapUv),p.push(v.metalnessMapUv),p.push(v.roughnessMapUv),p.push(v.anisotropyMapUv),p.push(v.clearcoatMapUv),p.push(v.clearcoatNormalMapUv),p.push(v.clearcoatRoughnessMapUv),p.push(v.diffuseRoughnessMapUv),p.push(v.iridescenceMapUv),p.push(v.iridescenceThicknessMapUv),p.push(v.sheenColorMapUv),p.push(v.sheenRoughnessMapUv),p.push(v.specularMapUv),p.push(v.specularColorMapUv),p.push(v.specularIntensityMapUv),p.push(v.transmissionMapUv),p.push(v.thicknessMapUv),p.push(v.combine),p.push(v.fogExp2),p.push(v.sizeAttenuation),p.push(v.morphTargetsCount),p.push(v.numSunLights),p.push(v.numDirLights),p.push(v.numPointLights),p.push(v.numSpotLights),p.push(v.numSpotLightMaps),p.push(v.numHemiLights),p.push(v.numRectAreaLights),p.push(v.numSunLightShadows),p.push(v.numDirLightShadows),p.push(v.numPointLightShadows),p.push(v.numSpotLightShadows),p.push(v.numSpotLightShadowsWithMaps),p.push(v.numLightProbes),p.push(v.numLightProbeGrids),p.push(v.shadowMapType),p.push(v.toneMapping),p.push(v.numClippingPlanes),p.push(v.numClipIntersection),p.push(v.depthPacking)}function m(p,v){o.disableAll(),v.instancing&&o.enable(0),v.instancingColor&&o.enable(1),v.instancingMorph&&o.enable(2),v.matcap&&o.enable(3),v.envMap&&o.enable(4),v.normalMapObjectSpace&&o.enable(5),v.normalMapTangentSpace&&o.enable(6),v.clearcoat&&o.enable(7),v.iridescence&&o.enable(8),v.alphaTest&&o.enable(9),v.vertexColors&&o.enable(10),v.vertexAlphas&&o.enable(11),v.vertexUv1s&&o.enable(12),v.vertexUv2s&&o.enable(13),v.vertexUv3s&&o.enable(14),v.vertexTangents&&o.enable(15),v.anisotropy&&o.enable(16),v.alphaHash&&o.enable(17),v.batching&&o.enable(18),v.dispersion&&o.enable(19),v.retroreflection&&o.enable(24),v.diffuseRoughness&&o.enable(25),v.batchingColor&&o.enable(20),v.gradientMap&&o.enable(21),v.packedNormalMap&&o.enable(22),v.vertexNormals&&o.enable(23),p.push(o.mask),o.disableAll(),v.fog&&o.enable(0),v.useFog&&o.enable(1),v.flatShading&&o.enable(2),v.logarithmicDepthBuffer&&o.enable(3),v.reversedDepthBuffer&&o.enable(4),v.skinning&&o.enable(5),v.morphTargets&&o.enable(6),v.morphNormals&&o.enable(7),v.morphColors&&o.enable(8),v.premultipliedAlpha&&o.enable(9),v.shadowMapEnabled&&o.enable(10),v.doubleSided&&o.enable(11),v.flipSided&&o.enable(12),v.useDepthPacking&&o.enable(13),v.dithering&&o.enable(14),v.transmission&&o.enable(15),v.sheen&&o.enable(16),v.opaque&&o.enable(17),v.pointsUvs&&o.enable(18),v.decodeVideoTexture&&o.enable(19),v.decodeVideoTextureEmissive&&o.enable(20),v.alphaToCoverage&&o.enable(21),v.numLightProbeGrids>0&&o.enable(22),v.hasPositionAttribute&&o.enable(23),p.push(o.mask)}function M(p){let v=h[p.type],A;if(v){let C=xi[v];A=ep.clone(C.uniforms)}else A=p.uniforms;return A}function b(p,v){let A=u.get(v);return A!==void 0?++A.usedTimes:(A=new gv(i,v,p,s),l.push(A),u.set(v,A)),A}function _(p){if(--p.usedTimes===0){let v=l.indexOf(p);l[v]=l[l.length-1],l.pop(),u.delete(p.cacheKey),p.destroy()}}function T(p){a.remove(p)}function S(){a.dispose()}return{getParameters:x,getProgramCacheKey:y,getUniforms:M,acquireProgram:b,releaseProgram:_,releaseShaderCache:T,programs:l,dispose:S}}function vv(){let i=new WeakMap;function e(o){return i.has(o)}function t(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:e,get:t,remove:n,update:s,dispose:r}}function Mv(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.materialVariant!==e.materialVariant?i.materialVariant-e.materialVariant:i.z!==e.z?i.z-e.z:i.id-e.id}function vp(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Mp(){let i=[],e=0,t=[],n=[],s=[];function r(){e=0,t.length=0,n.length=0,s.length=0}function o(h){let d=0;return h.isInstancedMesh&&(d+=2),h.isSkinnedMesh&&(d+=1),d}function a(h,d,x,y,g,m){let M=i[e];return M===void 0?(M={id:h.id,object:h,geometry:d,material:x,materialVariant:o(h),groupOrder:y,renderOrder:h.renderOrder,z:g,group:m},i[e]=M):(M.id=h.id,M.object=h,M.geometry=d,M.material=x,M.materialVariant=o(h),M.groupOrder=y,M.renderOrder=h.renderOrder,M.z=g,M.group=m),e++,M}function c(h,d,x,y,g,m,M){M.reversedDepth===!0&&(g=-g);let b=a(h,d,x,y,g,m);x.transmission>0?n.push(b):x.transparent===!0?s.push(b):t.push(b)}function l(h,d,x,y,g,m){let M=a(h,d,x,y,g,m);x.transmission>0?n.unshift(M):x.transparent===!0?s.unshift(M):t.unshift(M)}function u(h,d){t.length>1&&t.sort(h||Mv),n.length>1&&n.sort(d||vp),s.length>1&&s.sort(d||vp)}function f(){for(let h=e,d=i.length;h<d;h++){let x=i[h];if(x.id===null)break;x.id=null,x.object=null,x.geometry=null,x.material=null,x.group=null}}return{opaque:t,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:f,sort:u}}function bv(){let i=new WeakMap;function e(n,s){let r=i.get(n),o;return r===void 0?(o=new Mp,i.set(n,[o])):s>=r.length?(o=new Mp,r.push(o)):o=r[s],o}function t(){i=new WeakMap}return{get:e,dispose:t}}function Sv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new D,color:new Qe};break;case"SpotLight":t={position:new D,direction:new D,color:new Qe,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new D,color:new Qe,distance:0,decay:0};break;case"HemisphereLight":t={direction:new D,skyColor:new Qe,groundColor:new Qe};break;case"RectAreaLight":t={color:new Qe,position:new D,halfWidth:new D,halfHeight:new D};break}return i[e.id]=t,t}}}function Tv(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ye,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[e.id]=t,t}}}var Ev=0;function wv(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Av(i){let e=new Sv,t=Tv(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new D);let s=new D,r=new rt,o=new rt;function a(l){let u=0,f=0,h=0;for(let U=0;U<9;U++)n.probe[U].set(0,0,0);let d=0,x=0,y=0,g=0,m=0,M=0,b=0,_=0,T=0,S=0,p=0,v=0,A=0,C=0;l.sort(wv);for(let U=0,O=l.length;U<O;U++){let I=l[U],z=I.color,W=I.intensity,K=I.distance,te=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===ls?te=I.shadow.map.texture:te=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)u+=z.r*W,f+=z.g*W,h+=z.b*W;else if(I.isLightProbe){for(let q=0;q<9;q++)n.probe[q].addScaledVector(I.sh.coefficients[q],W);C++}else if(I.isSunLight){let q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let F=I.shadow,G=t.get(I);G.shadowIntensity=F.intensity,G.shadowBias=F.bias,G.shadowNormalBias=F.normalBias,G.shadowRadius=F.radius,G.shadowMapSize.copy(F.mapSize).multiply(F.getFrameExtents()),n.sunShadow[x]=G,n.sunShadowMap[x]=te;let ce=F.getViewportCount();for(let Te=0;Te<ce;Te++)n.sunShadowMatrix[y+Te]=F.getMatrix(Te),n.sunShadowCascade[y+Te]=F._cascadeData[Te];y+=ce,x++}n.sun[d]=q,d++}else if(I.isDirectionalLight){let q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let F=I.shadow,G=t.get(I);G.shadowIntensity=F.intensity,G.shadowBias=F.bias,G.shadowNormalBias=F.normalBias,G.shadowRadius=F.radius,G.shadowMapSize=F.mapSize,n.directionalShadow[g]=G,n.directionalShadowMap[g]=te,n.directionalShadowMatrix[g]=I.shadow.matrix,T++}n.directional[g]=q,g++}else if(I.isSpotLight){let q=e.get(I);q.position.setFromMatrixPosition(I.matrixWorld),q.color.copy(z).multiplyScalar(W),q.distance=K,q.coneCos=Math.cos(I.angle),q.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),q.decay=I.decay,n.spot[M]=q;let F=I.shadow;if(I.map&&(n.spotLightMap[v]=I.map,v++,F.updateMatrices(I),I.castShadow&&A++),n.spotLightMatrix[M]=F.matrix,I.castShadow){let G=t.get(I);G.shadowIntensity=F.intensity,G.shadowBias=F.bias,G.shadowNormalBias=F.normalBias,G.shadowRadius=F.radius,G.shadowMapSize=F.mapSize,n.spotShadow[M]=G,n.spotShadowMap[M]=te,p++}M++}else if(I.isRectAreaLight){let q=e.get(I);q.color.copy(z).multiplyScalar(W),q.halfWidth.set(I.width*.5,0,0),q.halfHeight.set(0,I.height*.5,0),n.rectArea[b]=q,b++}else if(I.isPointLight){let q=e.get(I);if(q.color.copy(I.color).multiplyScalar(I.intensity),q.distance=I.distance,q.decay=I.decay,I.castShadow){let F=I.shadow,G=t.get(I);G.shadowIntensity=F.intensity,G.shadowBias=F.bias,G.shadowNormalBias=F.normalBias,G.shadowRadius=F.radius,G.shadowMapSize=F.mapSize,G.shadowCameraNear=F.camera.near,G.shadowCameraFar=F.camera.far,n.pointShadow[m]=G,n.pointShadowMap[m]=te,n.pointShadowMatrix[m]=I.shadow.matrix,S++}n.point[m]=q,m++}else if(I.isHemisphereLight){let q=e.get(I);q.skyColor.copy(I.color).multiplyScalar(W),q.groundColor.copy(I.groundColor).multiplyScalar(W),n.hemi[_]=q,_++}}b>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=He.LTC_FLOAT_1,n.rectAreaLTC2=He.LTC_FLOAT_2):(n.rectAreaLTC1=He.LTC_HALF_1,n.rectAreaLTC2=He.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=f,n.ambient[2]=h;let w=n.hash;(w.sunLength!==d||w.directionalLength!==g||w.pointLength!==m||w.spotLength!==M||w.rectAreaLength!==b||w.hemiLength!==_||w.numSunShadows!==x||w.numDirectionalShadows!==T||w.numPointShadows!==S||w.numSpotShadows!==p||w.numSpotMaps!==v||w.numLightProbes!==C)&&(n.sun.length=d,n.directional.length=g,n.spot.length=M,n.rectArea.length=b,n.point.length=m,n.hemi.length=_,n.sunShadow.length=x,n.sunShadowMap.length=x,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=T,n.directionalShadowMap.length=T,n.directionalShadowMatrix.length=T,n.pointShadow.length=S,n.pointShadowMap.length=S,n.pointShadowMatrix.length=S,n.spotShadow.length=p,n.spotShadowMap.length=p,n.spotLightMatrix.length=p+v-A,n.spotLightMap.length=v,n.numSpotLightShadowsWithMaps=A,n.numLightProbes=C,w.sunLength=d,w.directionalLength=g,w.pointLength=m,w.spotLength=M,w.rectAreaLength=b,w.hemiLength=_,w.numSunShadows=x,w.numDirectionalShadows=T,w.numPointShadows=S,w.numSpotShadows=p,w.numSpotMaps=v,w.numLightProbes=C,n.version=Ev++)}function c(l,u){let f=0,h=0,d=0,x=0,y=0,g=0,m=u.matrixWorldInverse;for(let M=0,b=l.length;M<b;M++){let _=l[M];if(_.isSunLight){let T=n.sun[f];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(m),f++}else if(_.isDirectionalLight){let T=n.directional[h];T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),h++}else if(_.isSpotLight){let T=n.spot[x];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),T.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),T.direction.sub(s),T.direction.transformDirection(m),x++}else if(_.isRectAreaLight){let T=n.rectArea[y];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),o.identity(),r.copy(_.matrixWorld),r.premultiply(m),o.extractRotation(r),T.halfWidth.set(_.width*.5,0,0),T.halfHeight.set(0,_.height*.5,0),T.halfWidth.applyMatrix4(o),T.halfHeight.applyMatrix4(o),y++}else if(_.isPointLight){let T=n.point[d];T.position.setFromMatrixPosition(_.matrixWorld),T.position.applyMatrix4(m),d++}else if(_.isHemisphereLight){let T=n.hemi[g];T.direction.setFromMatrixPosition(_.matrixWorld),T.direction.transformDirection(m),g++}}}return{setup:a,setupView:c,state:n}}function bp(i){let e=new Av(i),t=[],n=[],s=[];function r(f){u.camera=f,t.length=0,n.length=0,s.length=0}function o(f){f.isLightProbeGrid?s.push(f):t.push(f)}function a(f){n.push(f)}function c(){e.setup(t),s.sort((f,h)=>f.priority-h.priority||f.id-h.id)}function l(f){e.setupView(t,f)}let u={lightsArray:t,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:a}}function Rv(i){let e=new WeakMap;function t(s,r=0){let o=e.get(s),a;return o===void 0?(a=new bp(i),e.set(s,[a])):r>=o.length?(a=new bp(i),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var Cv=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Iv=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,Pv=[new D(1,0,0),new D(-1,0,0),new D(0,1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1)],Lv=[new D(0,-1,0),new D(0,-1,0),new D(0,0,1),new D(0,0,-1),new D(0,-1,0),new D(0,-1,0)],Sp=new rt,Zo=new D,sh=new D;function Nv(i,e,t){let n=new ns,s=new Ye,r=new Ye,o=new Tt,a=new rc,c=new oc,l={},u=t.maxTextureSize,f={[fi]:dn,[dn]:fi,[It]:It},h=new ui({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ye},radius:{value:4}},vertexShader:Cv,fragmentShader:Iv}),d=h.clone();d.defines.HORIZONTAL_PASS=1;let x=new Ot;x.setAttribute("position",new on(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new je(x,h),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Os;let m=this.type;this.render=function(S,p,v){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||S.length===0)return;this.type===_f&&(Je("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Os);let A=i.getRenderTarget(),C=i.getActiveCubeFace(),w=i.getActiveMipmapLevel(),U=i.state;U.setBlending(Fs),U.buffers.depth.getReversed()===!0?U.buffers.color.setClear(0,0,0,0):U.buffers.color.setClear(1,1,1,1),U.buffers.depth.setTest(!0),U.setScissorTest(!1);let O=m!==this.type;O&&p.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(z=>z.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,z=S.length;I<z;I++){let W=S[I],K=W.shadow;if(K===void 0){Je("WebGLShadowMap:",W,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;s.copy(K.mapSize);let te=K.getFrameExtents();s.multiply(te),r.copy(K.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/te.x),s.x=r.x*te.x,K.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/te.y),s.y=r.y*te.y,K.mapSize.y=r.y));let q=i.state.buffers.depth.getReversed();if(K.camera._reversedDepth=q,K.map===null||O===!0){if(K.map!==null&&(K.map.depthTexture!==null&&(K.map.depthTexture.dispose(),K.map.depthTexture=null),K.map.dispose()),this.type===Lr){if(W.isPointLight){Je("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}K.map=new Fn(s.x,s.y,{format:ls,type:ii,minFilter:Zt,magFilter:Zt,generateMipmaps:!1}),K.map.texture.name=W.name+".shadowMap",K.map.depthTexture=new Pi(s.x,s.y,Bn),K.map.depthTexture.name=W.name+".shadowMapDepth",K.map.depthTexture.format=Ci,K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=kt,K.map.depthTexture.magFilter=kt}else W.isPointLight?(K.map=new $o(s.x),K.map.depthTexture=new wo(s.x,ni)):(K.map=new Fn(s.x,s.y),K.map.depthTexture=new Pi(s.x,s.y,ni)),K.map.depthTexture.name=W.name+".shadowMap",K.map.depthTexture.format=Ci,this.type===Os?(K.map.depthTexture.compareFunction=q?Wu:Gu,K.map.depthTexture.minFilter=Zt,K.map.depthTexture.magFilter=Zt):(K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=kt,K.map.depthTexture.magFilter=kt);K.camera.updateProjectionMatrix()}K.map.isWebGLCubeRenderTarget!==!0&&(K.map.width!==s.x||K.map.height!==s.y)&&K.map.setSize(s.x,s.y);let F=K.map.isWebGLCubeRenderTarget?6:K.getViewportCount();W.isPointLight!==!0&&K.updateMatrices(W,v);let G=(K.camera.layers.mask&4294967294)!==0?K.camera.layers:v.layers;for(let ce=0;ce<F;ce++){let Te=K.getCamera(ce);if(W.isPointLight){let ae=K.camera,be=K.matrix,Ae=W.distance||ae.far;Ae!==ae.far&&(ae.far=Ae,ae.updateProjectionMatrix()),Zo.setFromMatrixPosition(W.matrixWorld),ae.position.copy(Zo),sh.copy(ae.position),sh.add(Pv[ce]),ae.up.copy(Lv[ce]),ae.lookAt(sh),ae.updateMatrixWorld(),be.makeTranslation(-Zo.x,-Zo.y,-Zo.z),Sp.multiplyMatrices(ae.projectionMatrix,ae.matrixWorldInverse),K._frustum.setFromProjectionMatrix(Sp,ae.coordinateSystem,ae.reversedDepth)}if(K.map.isWebGLCubeRenderTarget)i.setRenderTarget(K.map,ce),i.clear();else{ce===0&&(i.setRenderTarget(K.map),i.clear());let ae=K.getViewport(ce);o.set(r.x*ae.x,r.y*ae.y,r.x*ae.z,r.y*ae.w),U.viewport(o)}n=K.getFrustum(ce),_(p,v,Te,W,G,this.type)}K.isPointLightShadow!==!0&&this.type===Lr&&M(K,v),K.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(A,C,w)};function M(S,p){let v=e.update(y);h.defines.VSM_SAMPLES!==S.blurSamples&&(h.defines.VSM_SAMPLES=S.blurSamples,d.defines.VSM_SAMPLES=S.blurSamples,h.needsUpdate=!0,d.needsUpdate=!0),S.mapPass===null?S.mapPass=new Fn(s.x,s.y,{format:ls,type:ii}):(S.mapPass.width!==S.map.width||S.mapPass.height!==S.map.height)&&S.mapPass.setSize(S.map.width,S.map.height),h.uniforms.shadow_pass.value=S.map.depthTexture,h.uniforms.resolution.value.set(S.map.width,S.map.height),h.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(p,null,v,h,y,null),d.uniforms.shadow_pass.value=S.mapPass.texture,d.uniforms.resolution.value.set(S.map.width,S.map.height),d.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(p,null,v,d,y,null)}function b(S,p,v,A){let C=null,w=v.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(w!==void 0)C=w;else if(C=v.isPointLight===!0?c:a,i.localClippingEnabled&&p.clipShadows===!0&&Array.isArray(p.clippingPlanes)&&p.clippingPlanes.length!==0||p.displacementMap&&p.displacementScale!==0||p.alphaMap&&p.alphaTest>0||p.map&&p.alphaTest>0||p.alphaToCoverage===!0){let U=C.uuid,O=p.uuid,I=l[U];I===void 0&&(I={},l[U]=I);let z=I[O];z===void 0&&(z=C.clone(),I[O]=z,p.addEventListener("dispose",T)),C=z}if(C.visible=p.visible,C.wireframe=p.wireframe,A===Lr?C.side=p.shadowSide!==null?p.shadowSide:p.side:C.side=p.shadowSide!==null?p.shadowSide:f[p.side],C.alphaMap=p.alphaMap,C.alphaTest=p.alphaToCoverage===!0?.5:p.alphaTest,C.map=p.map,C.clipShadows=p.clipShadows,C.clippingPlanes=p.clippingPlanes,C.clipIntersection=p.clipIntersection,C.displacementMap=p.displacementMap,C.displacementScale=p.displacementScale,C.displacementBias=p.displacementBias,C.wireframeLinewidth=p.wireframeLinewidth,C.linewidth=p.linewidth,v.isPointLight===!0&&C.isMeshDistanceMaterial===!0){let U=i.properties.get(C);U.light=v}return C}function _(S,p,v,A,C,w){if(S.visible===!1)return;if(S.layers.test(C)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&w===Lr)&&(!S.frustumCulled||S.intersectsFrustum(n))){S.modelViewMatrix.multiplyMatrices(v.matrixWorldInverse,S.matrixWorld);let I=e.update(S),z=S.material;if(Array.isArray(z)){let W=I.groups;for(let K=0,te=W.length;K<te;K++){let q=W[K],F=z[q.materialIndex];if(F&&F.visible){let G=b(S,F,A,w);S.onBeforeShadow(i,S,p,v,I,G,q),i.renderBufferDirect(v,null,I,G,S,q),S.onAfterShadow(i,S,p,v,I,G,q)}}}else if(z.visible){let W=b(S,z,A,w);S.onBeforeShadow(i,S,p,v,I,W,null),i.renderBufferDirect(v,null,I,W,S,null),S.onAfterShadow(i,S,p,v,I,W,null)}}let O=S.children;for(let I=0,z=O.length;I<z;I++)_(O[I],p,v,A,C,w)}function T(S){S.target.removeEventListener("dispose",T);for(let v in l){let A=l[v],C=S.target.uuid;C in A&&(A[C].dispose(),delete A[C])}}}function Dv(i,e){function t(){let N=!1,se=new Tt,Q=null,xe=new Tt(0,0,0,0);return{setMask:function(ge){Q!==ge&&!N&&(i.colorMask(ge,ge,ge,ge),Q=ge)},setLocked:function(ge){N=ge},setClear:function(ge,Ee,Ue,V,k){k===!0&&(ge*=V,Ee*=V,Ue*=V),se.set(ge,Ee,Ue,V),xe.equals(se)===!1&&(i.clearColor(ge,Ee,Ue,V),xe.copy(se))},reset:function(){N=!1,Q=null,xe.set(-1,0,0,0)}}}function n(){let N=!1,se=!1,Q=null,xe=null,ge=null;return{setReversed:function(Ee){if(se!==Ee){let Ue=e.get("EXT_clip_control");Ee?Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.ZERO_TO_ONE_EXT):Ue.clipControlEXT(Ue.LOWER_LEFT_EXT,Ue.NEGATIVE_ONE_TO_ONE_EXT),se=Ee;let V=ge;ge=null,this.setClear(V)}},getReversed:function(){return se},setTest:function(Ee){Ee?J(i.DEPTH_TEST):ve(i.DEPTH_TEST)},setMask:function(Ee){Q!==Ee&&!N&&(i.depthMask(Ee),Q=Ee)},setFunc:function(Ee){if(se&&(Ee=jf[Ee]),xe!==Ee){switch(Ee){case Ba:i.depthFunc(i.NEVER);break;case ka:i.depthFunc(i.ALWAYS);break;case Ha:i.depthFunc(i.LESS);break;case mr:i.depthFunc(i.LEQUAL);break;case za:i.depthFunc(i.EQUAL);break;case Va:i.depthFunc(i.GEQUAL);break;case Ga:i.depthFunc(i.GREATER);break;case Wa:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}xe=Ee}},setLocked:function(Ee){N=Ee},setClear:function(Ee){ge!==Ee&&(ge=Ee,se&&(Ee=1-Ee),i.clearDepth(Ee))},reset:function(){N=!1,Q=null,xe=null,ge=null,se=!1}}}function s(){let N=!1,se=null,Q=null,xe=null,ge=null,Ee=null,Ue=null,V=null,k=null;return{setTest:function(re){N||(re?J(i.STENCIL_TEST):ve(i.STENCIL_TEST))},setMask:function(re){se!==re&&!N&&(i.stencilMask(re),se=re)},setFunc:function(re,we,fe){(Q!==re||xe!==we||ge!==fe)&&(i.stencilFunc(re,we,fe),Q=re,xe=we,ge=fe)},setOp:function(re,we,fe){(Ee!==re||Ue!==we||V!==fe)&&(i.stencilOp(re,we,fe),Ee=re,Ue=we,V=fe)},setLocked:function(re){N=re},setClear:function(re){k!==re&&(i.clearStencil(re),k=re)},reset:function(){N=!1,se=null,Q=null,xe=null,ge=null,Ee=null,Ue=null,V=null,k=null}}}let r=new t,o=new n,a=new s,c={},l=new WeakMap,u={},f={},h={},d=new WeakMap,x=[],y=null,g=!1,m=null,M=null,b=null,_=null,T=null,S=null,p=null,v=new Qe(0,0,0),A=0,C=!1,w=null,U=null,O=null,I=null,z=null,W=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),K=!1,te=0,q=i.getParameter(i.VERSION);q.indexOf("WebGL")!==-1?(te=parseFloat(/^WebGL (\d)/.exec(q)[1]),K=te>=1):q.indexOf("OpenGL ES")!==-1&&(te=parseFloat(/^OpenGL ES (\d)/.exec(q)[1]),K=te>=2);let F=null,G={},ce=i.getParameter(i.SCISSOR_BOX),Te=i.getParameter(i.VIEWPORT),ae=new Tt().fromArray(ce),be=new Tt().fromArray(Te);function Ae(N,se,Q,xe){let ge=new Uint8Array(4),Ee=i.createTexture();i.bindTexture(N,Ee),i.texParameteri(N,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(N,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ue=0;Ue<Q;Ue++)N===i.TEXTURE_3D||N===i.TEXTURE_2D_ARRAY?i.texImage3D(se,0,i.RGBA,1,1,xe,0,i.RGBA,i.UNSIGNED_BYTE,ge):i.texImage2D(se+Ue,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,ge);return Ee}let Y={};Y[i.TEXTURE_2D]=Ae(i.TEXTURE_2D,i.TEXTURE_2D,1),Y[i.TEXTURE_CUBE_MAP]=Ae(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Y[i.TEXTURE_2D_ARRAY]=Ae(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Y[i.TEXTURE_3D]=Ae(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),J(i.DEPTH_TEST),o.setFunc(mr),oe(!1),_e(Su),J(i.CULL_FACE),le(Fs);function J(N){u[N]!==!0&&(i.enable(N),u[N]=!0)}function ve(N){u[N]!==!1&&(i.disable(N),u[N]=!1)}function Ne(N,se){return h[N]!==se?(i.bindFramebuffer(N,se),h[N]=se,N===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=se),N===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=se),!0):!1}function j(N,se){let Q=x,xe=!1;if(N){Q=d.get(se),Q===void 0&&(Q=[],d.set(se,Q));let ge=N.textures;if(Q.length!==ge.length||Q[0]!==i.COLOR_ATTACHMENT0){for(let Ee=0,Ue=ge.length;Ee<Ue;Ee++)Q[Ee]=i.COLOR_ATTACHMENT0+Ee;Q.length=ge.length,xe=!0}}else Q[0]!==i.BACK&&(Q[0]=i.BACK,xe=!0);xe&&i.drawBuffers(Q)}function Ve(N){return y!==N?(i.useProgram(N),y=N,!0):!1}let $e={[Bs]:i.FUNC_ADD,[vf]:i.FUNC_SUBTRACT,[Mf]:i.FUNC_REVERSE_SUBTRACT};$e[bf]=i.MIN,$e[Sf]=i.MAX;let Xe={[Tf]:i.ZERO,[Ef]:i.ONE,[wf]:i.SRC_COLOR,[Au]:i.SRC_ALPHA,[Lf]:i.SRC_ALPHA_SATURATE,[If]:i.DST_COLOR,[Rf]:i.DST_ALPHA,[Af]:i.ONE_MINUS_SRC_COLOR,[Ru]:i.ONE_MINUS_SRC_ALPHA,[Pf]:i.ONE_MINUS_DST_COLOR,[Cf]:i.ONE_MINUS_DST_ALPHA,[Nf]:i.CONSTANT_COLOR,[Df]:i.ONE_MINUS_CONSTANT_COLOR,[Uf]:i.CONSTANT_ALPHA,[Of]:i.ONE_MINUS_CONSTANT_ALPHA};function le(N,se,Q,xe,ge,Ee,Ue,V,k,re){if(N===Fs){g===!0&&(ve(i.BLEND),g=!1);return}if(g===!1&&(J(i.BLEND),g=!0),N!==yf){if(N!==m||re!==C){if((M!==Bs||T!==Bs)&&(i.blendEquation(i.FUNC_ADD),M=Bs,T=Bs),re)switch(N){case Nr:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Tu:i.blendFunc(i.ONE,i.ONE);break;case Eu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case wu:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:it("WebGLState: Invalid blending: ",N);break}else switch(N){case Nr:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Tu:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case Eu:it("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case wu:it("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:it("WebGLState: Invalid blending: ",N);break}b=null,_=null,S=null,p=null,v.set(0,0,0),A=0,m=N,C=re}return}ge=ge||se,Ee=Ee||Q,Ue=Ue||xe,(se!==M||ge!==T)&&(i.blendEquationSeparate($e[se],$e[ge]),M=se,T=ge),(Q!==b||xe!==_||Ee!==S||Ue!==p)&&(i.blendFuncSeparate(Xe[Q],Xe[xe],Xe[Ee],Xe[Ue]),b=Q,_=xe,S=Ee,p=Ue),(V.equals(v)===!1||k!==A)&&(i.blendColor(V.r,V.g,V.b,k),v.copy(V),A=k),m=N,C=!1}function L(N,se){N.side===It?ve(i.CULL_FACE):J(i.CULL_FACE);let Q=N.side===dn;se&&(Q=!Q),oe(Q),N.blending===Nr&&N.transparent===!1?le(Fs):le(N.blending,N.blendEquation,N.blendSrc,N.blendDst,N.blendEquationAlpha,N.blendSrcAlpha,N.blendDstAlpha,N.blendColor,N.blendAlpha,N.premultipliedAlpha),o.setFunc(N.depthFunc),o.setTest(N.depthTest),o.setMask(N.depthWrite),r.setMask(N.colorWrite);let xe=N.stencilWrite;a.setTest(xe),xe&&(a.setMask(N.stencilWriteMask),a.setFunc(N.stencilFunc,N.stencilRef,N.stencilFuncMask),a.setOp(N.stencilFail,N.stencilZFail,N.stencilZPass)),Pe(N.polygonOffset,N.polygonOffsetFactor,N.polygonOffsetUnits),N.alphaToCoverage===!0?J(i.SAMPLE_ALPHA_TO_COVERAGE):ve(i.SAMPLE_ALPHA_TO_COVERAGE)}function oe(N){w!==N&&(N?i.frontFace(i.CW):i.frontFace(i.CCW),w=N)}function _e(N){N!==gf?(J(i.CULL_FACE),N!==U&&(N===Su?i.cullFace(i.BACK):N===xf?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):ve(i.CULL_FACE),U=N}function Re(N){N!==O&&(K&&i.lineWidth(N),O=N)}function Pe(N,se,Q){N?(J(i.POLYGON_OFFSET_FILL),(I!==se||z!==Q)&&(I=se,z=Q,o.getReversed()&&(se=-se,Q=-Q),i.polygonOffset(se,Q))):ve(i.POLYGON_OFFSET_FILL)}function ke(N){N?J(i.SCISSOR_TEST):ve(i.SCISSOR_TEST)}function Ge(N){N===void 0&&(N=i.TEXTURE0+W-1),F!==N&&(i.activeTexture(N),F=N)}function Be(N,se,Q){Q===void 0&&(F===null?Q=i.TEXTURE0+W-1:Q=F);let xe=G[Q];xe===void 0&&(xe={type:void 0,texture:void 0},G[Q]=xe),(xe.type!==N||xe.texture!==se)&&(F!==Q&&(i.activeTexture(Q),F=Q),i.bindTexture(N,se||Y[N]),xe.type=N,xe.texture=se)}function B(){let N=G[F];N!==void 0&&N.type!==void 0&&(i.bindTexture(N.type,null),N.type=void 0,N.texture=void 0)}function lt(){try{i.compressedTexImage2D(...arguments)}catch(N){it("WebGLState:",N)}}function H(){try{i.compressedTexImage3D(...arguments)}catch(N){it("WebGLState:",N)}}function Me(){try{i.texSubImage2D(...arguments)}catch(N){it("WebGLState:",N)}}function $(){try{i.texSubImage3D(...arguments)}catch(N){it("WebGLState:",N)}}function ye(){try{i.compressedTexSubImage2D(...arguments)}catch(N){it("WebGLState:",N)}}function Se(){try{i.compressedTexSubImage3D(...arguments)}catch(N){it("WebGLState:",N)}}function Le(){try{i.texStorage2D(...arguments)}catch(N){it("WebGLState:",N)}}function P(){try{i.texStorage3D(...arguments)}catch(N){it("WebGLState:",N)}}function E(){try{i.texImage2D(...arguments)}catch(N){it("WebGLState:",N)}}function ee(){try{i.texImage3D(...arguments)}catch(N){it("WebGLState:",N)}}function me(N){return f[N]!==void 0?f[N]:i.getParameter(N)}function pe(N,se){f[N]!==se&&(i.pixelStorei(N,se),f[N]=se)}function Ce(N){ae.equals(N)===!1&&(i.scissor(N.x,N.y,N.z,N.w),ae.copy(N))}function Ie(N){be.equals(N)===!1&&(i.viewport(N.x,N.y,N.z,N.w),be.copy(N))}function he(N,se){let Q=l.get(se);Q===void 0&&(Q=new WeakMap,l.set(se,Q));let xe=Q.get(N);xe===void 0&&(xe=i.getUniformBlockIndex(se,N.name),i.uniformBlockBinding(se,xe,xe),Q.set(N,xe))}function de(N,se,Q){let ge=l.get(se).get(N);c[ge]!==Q&&(i.bindBufferBase(i.UNIFORM_BUFFER,ge,Q),c[ge]=Q)}function Z(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),u={},f={},F=null,G={},h={},c={},d=new WeakMap,x=[],y=null,g=!1,m=null,M=null,b=null,_=null,T=null,S=null,p=null,v=new Qe(0,0,0),A=0,C=!1,w=null,U=null,O=null,I=null,z=null,ae.set(0,0,i.canvas.width,i.canvas.height),be.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:J,disable:ve,bindFramebuffer:Ne,drawBuffers:j,useProgram:Ve,setBlending:le,setMaterial:L,setFlipSided:oe,setCullFace:_e,setLineWidth:Re,setPolygonOffset:Pe,setScissorTest:ke,activeTexture:Ge,bindTexture:Be,unbindTexture:B,compressedTexImage2D:lt,compressedTexImage3D:H,texImage2D:E,texImage3D:ee,pixelStorei:pe,getParameter:me,updateUBOMapping:he,uniformBlockBinding:de,texStorage2D:Le,texStorage3D:P,texSubImage2D:Me,texSubImage3D:$,compressedTexSubImage2D:ye,compressedTexSubImage3D:Se,scissor:Ce,viewport:Ie,reset:Z}}function Uv(i,e,t,n,s,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ye,u=new WeakMap,f=new Set,h,d=new WeakMap,x=new Set,y=new FinalizationRegistry(P=>x.delete(P)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,E){return g?new OffscreenCanvas(P,E):_r("canvas")}function M(P,E,ee){let me=1,pe=Le(P);if((pe.width>ee||pe.height>ee)&&(me=ee/Math.max(pe.width,pe.height)),me<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let Ce=Math.floor(me*pe.width),Ie=Math.floor(me*pe.height);h===void 0&&(h=m(Ce,Ie));let he=E?m(Ce,Ie):h;return he.width=Ce,he.height=Ie,he.getContext("2d").drawImage(P,0,0,Ce,Ie),Je("WebGLRenderer: Texture has been resized from ("+pe.width+"x"+pe.height+") to ("+Ce+"x"+Ie+")."),he}else return"data"in P&&Je("WebGLRenderer: Image in DataTexture is too big ("+pe.width+"x"+pe.height+")."),P;return P}function b(P){return P.generateMipmaps}function _(P){i.generateMipmap(P)}function T(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function S(P,E,ee,me,pe,Ce=!1){if(P!==null){if(i[P]!==void 0)return i[P];Je("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Ie;me&&(Ie=e.get("EXT_texture_norm16"),Ie||Je("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let he=E;if(E===i.RED&&(ee===i.FLOAT&&(he=i.R32F),ee===i.HALF_FLOAT&&(he=i.R16F),ee===i.UNSIGNED_BYTE&&(he=i.R8),ee===i.UNSIGNED_SHORT&&Ie&&(he=Ie.R16_EXT),ee===i.SHORT&&Ie&&(he=Ie.R16_SNORM_EXT)),E===i.RED_INTEGER&&(ee===i.UNSIGNED_BYTE&&(he=i.R8UI),ee===i.UNSIGNED_SHORT&&(he=i.R16UI),ee===i.UNSIGNED_INT&&(he=i.R32UI),ee===i.BYTE&&(he=i.R8I),ee===i.SHORT&&(he=i.R16I),ee===i.INT&&(he=i.R32I)),E===i.RG&&(ee===i.FLOAT&&(he=i.RG32F),ee===i.HALF_FLOAT&&(he=i.RG16F),ee===i.UNSIGNED_BYTE&&(he=i.RG8),ee===i.UNSIGNED_SHORT&&Ie&&(he=Ie.RG16_EXT),ee===i.SHORT&&Ie&&(he=Ie.RG16_SNORM_EXT)),E===i.RG_INTEGER&&(ee===i.UNSIGNED_BYTE&&(he=i.RG8UI),ee===i.UNSIGNED_SHORT&&(he=i.RG16UI),ee===i.UNSIGNED_INT&&(he=i.RG32UI),ee===i.BYTE&&(he=i.RG8I),ee===i.SHORT&&(he=i.RG16I),ee===i.INT&&(he=i.RG32I)),E===i.RGB_INTEGER&&(ee===i.UNSIGNED_BYTE&&(he=i.RGB8UI),ee===i.UNSIGNED_SHORT&&(he=i.RGB16UI),ee===i.UNSIGNED_INT&&(he=i.RGB32UI),ee===i.BYTE&&(he=i.RGB8I),ee===i.SHORT&&(he=i.RGB16I),ee===i.INT&&(he=i.RGB32I)),E===i.RGBA_INTEGER&&(ee===i.UNSIGNED_BYTE&&(he=i.RGBA8UI),ee===i.UNSIGNED_SHORT&&(he=i.RGBA16UI),ee===i.UNSIGNED_INT&&(he=i.RGBA32UI),ee===i.BYTE&&(he=i.RGBA8I),ee===i.SHORT&&(he=i.RGBA16I),ee===i.INT&&(he=i.RGBA32I)),E===i.RGB&&(ee===i.UNSIGNED_SHORT&&Ie&&(he=Ie.RGB16_EXT),ee===i.SHORT&&Ie&&(he=Ie.RGB16_SNORM_EXT),ee===i.UNSIGNED_INT_5_9_9_9_REV&&(he=i.RGB9_E5),ee===i.UNSIGNED_INT_10F_11F_11F_REV&&(he=i.R11F_G11F_B10F)),E===i.RGBA){let de=Ce?mo:ut.getTransfer(pe);ee===i.FLOAT&&(he=i.RGBA32F),ee===i.HALF_FLOAT&&(he=i.RGBA16F),ee===i.UNSIGNED_BYTE&&(he=de===vt?i.SRGB8_ALPHA8:i.RGBA8),ee===i.UNSIGNED_SHORT&&Ie&&(he=Ie.RGBA16_EXT),ee===i.SHORT&&Ie&&(he=Ie.RGBA16_SNORM_EXT),ee===i.UNSIGNED_SHORT_4_4_4_4&&(he=i.RGBA4),ee===i.UNSIGNED_SHORT_5_5_5_1&&(he=i.RGB5_A1)}return(he===i.R16F||he===i.R32F||he===i.RG16F||he===i.RG32F||he===i.RGBA16F||he===i.RGBA32F)&&e.get("EXT_color_buffer_float"),he}function p(P,E){let ee;return P?E===null||E===ni||E===zs?ee=i.DEPTH24_STENCIL8:E===Bn?ee=i.DEPTH32F_STENCIL8:E===Or&&(ee=i.DEPTH24_STENCIL8,Je("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):E===null||E===ni||E===zs?ee=i.DEPTH_COMPONENT24:E===Bn?ee=i.DEPTH_COMPONENT32F:E===Or&&(ee=i.DEPTH_COMPONENT16),ee}function v(P,E){return b(P)===!0||P.isFramebufferTexture&&P.minFilter!==kt&&P.minFilter!==Zt?Math.log2(Math.max(E.width,E.height))+1:P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?E.mipmaps.length:1}function A(P){let E=new WeakRef(P);n.get(P).__ref=E,x.add(E),y.register(P,E,E)}function C(P){let E=n.get(P).__ref;E!==void 0&&(x.delete(E),y.unregister(E))}function w(P){O(P.target)}function U(P){I(P.target)}function O(P){P.removeEventListener("dispose",w),C(P),W(P),P.isVideoTexture&&u.delete(P),P.isHTMLTexture&&f.delete(P)}function I(P){P.removeEventListener("dispose",U),C(P),te(P)}function z(){for(let P of x){let E=P.deref();E!==void 0&&(E.isRenderTarget===!0?I(E):O(E))}x.clear(),f.clear()}function W(P){let E=n.get(P);if(E.__webglInit===void 0)return;let ee=P.source,me=d.get(ee);if(me){let pe=me[E.__cacheKey];pe.usedTimes--,pe.usedTimes===0&&K(P),Object.keys(me).length===0&&d.delete(ee)}n.remove(P)}function K(P){let E=n.get(P);i.deleteTexture(E.__webglTexture);let ee=P.source,me=d.get(ee);delete me[E.__cacheKey],o.memory.textures--}function te(P){let E=n.get(P);E.__depthDisposeCallback&&E.__depthDisposeCallback();let ee=P.depthTexture;if(ee&&ee.renderTarget===P&&O(ee),P.isWebGLCubeRenderTarget)for(let pe=0;pe<6;pe++){if(Array.isArray(E.__webglFramebuffer[pe]))for(let Ce=0;Ce<E.__webglFramebuffer[pe].length;Ce++)i.deleteFramebuffer(E.__webglFramebuffer[pe][Ce]);else i.deleteFramebuffer(E.__webglFramebuffer[pe]);E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer[pe])}else{if(Array.isArray(E.__webglFramebuffer))for(let pe=0;pe<E.__webglFramebuffer.length;pe++)i.deleteFramebuffer(E.__webglFramebuffer[pe]);else i.deleteFramebuffer(E.__webglFramebuffer);if(E.__webglDepthbuffer&&i.deleteRenderbuffer(E.__webglDepthbuffer),E.__webglMultisampledFramebuffer&&i.deleteFramebuffer(E.__webglMultisampledFramebuffer),E.__webglColorRenderbuffer)for(let pe=0;pe<E.__webglColorRenderbuffer.length;pe++)E.__webglColorRenderbuffer[pe]&&i.deleteRenderbuffer(E.__webglColorRenderbuffer[pe]);E.__webglDepthRenderbuffer&&i.deleteRenderbuffer(E.__webglDepthRenderbuffer)}let me=P.textures;for(let pe=0,Ce=me.length;pe<Ce;pe++){let Ie=n.get(me[pe]);Ie.__webglTexture&&(i.deleteTexture(Ie.__webglTexture),o.memory.textures--),n.remove(me[pe])}n.remove(P)}let q=0;function F(){q=0}function G(){return q}function ce(P){q=P}function Te(){let P=q;return P>=s.maxTextures&&Je("WebGLTextures: Trying to use "+(P+1)+" texture units while this GPU supports only "+s.maxTextures),q+=1,P}function ae(P){let E=[];return E.push(P.wrapS),E.push(P.wrapT),E.push(P.wrapR||0),E.push(P.magFilter),E.push(P.minFilter),E.push(P.anisotropy),E.push(P.internalFormat),E.push(P.format),E.push(P.type),E.push(P.generateMipmaps),E.push(P.mipmapsAutoUpdate),E.push(P.premultiplyAlpha),E.push(P.flipY),E.push(P.unpackAlignment),E.push(P.colorSpace),E.join()}function be(P,E){let ee=n.get(P);if(P.isVideoTexture&&ye(P),P.isRenderTargetTexture===!1&&P.isExternalTexture!==!0&&P.version>0&&ee.__version!==P.version){let me=P.image;if(me===null)Je("WebGLRenderer: Texture marked for update but no image data found.");else if(me.complete===!1)Je("WebGLRenderer: Texture marked for update but image is incomplete");else{L(ee,P,E);return}}else P.isExternalTexture&&(ee.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D,ee.__webglTexture,i.TEXTURE0+E)}function Ae(P,E){let ee=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&ee.__version!==P.version){L(ee,P,E);return}else P.isExternalTexture&&(ee.__webglTexture=P.sourceTexture?P.sourceTexture:null);t.bindTexture(i.TEXTURE_2D_ARRAY,ee.__webglTexture,i.TEXTURE0+E)}function Y(P,E){let ee=n.get(P);if(P.isRenderTargetTexture===!1&&P.version>0&&ee.__version!==P.version){L(ee,P,E);return}t.bindTexture(i.TEXTURE_3D,ee.__webglTexture,i.TEXTURE0+E)}function J(P,E){let ee=n.get(P);if(P.version>0&&ee.__version!==P.version){oe(ee,P,E);return}t.bindTexture(i.TEXTURE_CUBE_MAP,ee.__webglTexture,i.TEXTURE0+E)}let ve={[es]:i.REPEAT,[zn]:i.CLAMP_TO_EDGE,[gr]:i.MIRRORED_REPEAT},Ne={[kt]:i.NEAREST,[_c]:i.NEAREST_MIPMAP_NEAREST,[Hs]:i.NEAREST_MIPMAP_LINEAR,[Zt]:i.LINEAR,[Ur]:i.LINEAR_MIPMAP_NEAREST,[Wn]:i.LINEAR_MIPMAP_LINEAR},j={[Wf]:i.NEVER,[Xu]:i.ALWAYS,[Xf]:i.LESS,[Gu]:i.LEQUAL,[qf]:i.EQUAL,[Wu]:i.GEQUAL,[Kf]:i.GREATER,[Yf]:i.NOTEQUAL};function Ve(P,E){if(E.type===Bn&&e.has("OES_texture_float_linear")===!1&&(E.magFilter===Zt||E.magFilter===Ur||E.magFilter===Hs||E.magFilter===Wn||E.minFilter===Zt||E.minFilter===Ur||E.minFilter===Hs||E.minFilter===Wn)&&Je("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,ve[E.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,ve[E.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,ve[E.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,Ne[E.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,Ne[E.minFilter]),E.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,j[E.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(E.magFilter===kt||E.minFilter!==Hs&&E.minFilter!==Wn||E.type===Bn&&e.has("OES_texture_float_linear")===!1)return;if(E.anisotropy>1||n.get(E).__currentAnisotropy){let ee=e.get("EXT_texture_filter_anisotropic");i.texParameterf(P,ee.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(E.anisotropy,s.getMaxAnisotropy())),n.get(E).__currentAnisotropy=E.anisotropy}}}function $e(P,E){let ee=!1;P.__webglInit===void 0&&(P.__webglInit=!0,E.addEventListener("dispose",w),A(E));let me=E.source,pe=d.get(me);pe===void 0&&(pe={},d.set(me,pe));let Ce=ae(E);if(Ce!==P.__cacheKey){pe[Ce]===void 0&&(pe[Ce]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,ee=!0),pe[Ce].usedTimes++;let Ie=pe[P.__cacheKey];Ie!==void 0&&(pe[P.__cacheKey].usedTimes--,Ie.usedTimes===0&&K(E)),P.__cacheKey=Ce,P.__webglTexture=pe[Ce].texture}return ee}function Xe(P,E,ee){return Math.floor(Math.floor(P/ee)/E)}function le(P,E,ee,me){let Ce=P.updateRanges;if(Ce.length===0)t.texSubImage2D(i.TEXTURE_2D,0,0,0,E.width,E.height,ee,me,E.data);else{Ce.sort((N,se)=>N.start-se.start);let Ie=0;for(let N=1;N<Ce.length;N++){let se=Ce[Ie],Q=Ce[N],xe=se.start+se.count,ge=Xe(Q.start,E.width,4),Ee=Xe(se.start,E.width,4);Q.start<=xe+1&&ge===Ee&&Xe(Q.start+Q.count-1,E.width,4)===ge?se.count=Math.max(se.count,Q.start+Q.count-se.start):(++Ie,Ce[Ie]=Q)}Ce.length=Ie+1;let he=t.getParameter(i.UNPACK_ROW_LENGTH),de=t.getParameter(i.UNPACK_SKIP_PIXELS),Z=t.getParameter(i.UNPACK_SKIP_ROWS);t.pixelStorei(i.UNPACK_ROW_LENGTH,E.width);for(let N=0,se=Ce.length;N<se;N++){let Q=Ce[N],xe=Math.floor(Q.start/4),ge=Math.ceil(Q.count/4),Ee=xe%E.width,Ue=Math.floor(xe/E.width),V=ge,k=1;t.pixelStorei(i.UNPACK_SKIP_PIXELS,Ee),t.pixelStorei(i.UNPACK_SKIP_ROWS,Ue),t.texSubImage2D(i.TEXTURE_2D,0,Ee,Ue,V,k,ee,me,E.data)}P.clearUpdateRanges(),t.pixelStorei(i.UNPACK_ROW_LENGTH,he),t.pixelStorei(i.UNPACK_SKIP_PIXELS,de),t.pixelStorei(i.UNPACK_SKIP_ROWS,Z)}}function L(P,E,ee){let me=i.TEXTURE_2D;(E.isDataArrayTexture||E.isCompressedArrayTexture)&&(me=i.TEXTURE_2D_ARRAY),E.isData3DTexture&&(me=i.TEXTURE_3D);let pe=$e(P,E),Ce=E.source;t.bindTexture(me,P.__webglTexture,i.TEXTURE0+ee);let Ie=n.get(Ce);if(Ce.version!==Ie.__version||pe===!0){if(t.activeTexture(i.TEXTURE0+ee),(typeof ImageBitmap<"u"&&E.image instanceof ImageBitmap)===!1){let k=ut.getPrimaries(ut.workingColorSpace),re=E.colorSpace===ki?null:ut.getPrimaries(E.colorSpace),we=E.colorSpace===ki||k===re?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we)}t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment);let de=M(E.image,!1,s.maxTextureSize);de=Se(E,de);let Z=r.convert(E.format,E.colorSpace),N=r.convert(E.type),se=S(E.internalFormat,Z,N,E.normalized,E.colorSpace,E.isVideoTexture);Ve(me,E);let Q,xe=E.mipmaps,ge=E.isVideoTexture!==!0,Ee=Ie.__version===void 0||pe===!0,Ue=Ce.dataReady,V=v(E,de);if(E.isDepthTexture)se=p(E.format===Bi,E.type),Ee&&(ge?t.texStorage2D(i.TEXTURE_2D,1,se,de.width,de.height):t.texImage2D(i.TEXTURE_2D,0,se,de.width,de.height,0,Z,N,null));else if(E.isDataTexture)if(xe.length>0){ge&&Ee&&t.texStorage2D(i.TEXTURE_2D,V,se,xe[0].width,xe[0].height);for(let k=0,re=xe.length;k<re;k++)Q=xe[k],ge?Ue&&t.texSubImage2D(i.TEXTURE_2D,k,0,0,Q.width,Q.height,Z,N,Q.data):t.texImage2D(i.TEXTURE_2D,k,se,Q.width,Q.height,0,Z,N,Q.data);E.generateMipmaps=!1}else ge?(Ee&&t.texStorage2D(i.TEXTURE_2D,V,se,de.width,de.height),Ue&&le(E,de,Z,N)):t.texImage2D(i.TEXTURE_2D,0,se,de.width,de.height,0,Z,N,de.data);else if(E.isCompressedTexture)if(E.isCompressedArrayTexture){ge&&Ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,V,se,xe[0].width,xe[0].height,de.depth);for(let k=0,re=xe.length;k<re;k++)if(Q=xe[k],E.format!==Xn)if(Z!==null)if(ge){if(Ue)if(E.layerUpdates.size>0){let we=nh(Q.width,Q.height,E.format,E.type);for(let fe of E.layerUpdates){let Fe=Q.data.subarray(fe*we/Q.data.BYTES_PER_ELEMENT,(fe+1)*we/Q.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,k,0,0,fe,Q.width,Q.height,1,Z,Fe)}}else t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,k,0,0,0,Q.width,Q.height,de.depth,Z,Q.data)}else t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,k,se,Q.width,Q.height,de.depth,0,Q.data,0,0);else Je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ge?Ue&&t.texSubImage3D(i.TEXTURE_2D_ARRAY,k,0,0,0,Q.width,Q.height,de.depth,Z,N,Q.data):t.texImage3D(i.TEXTURE_2D_ARRAY,k,se,Q.width,Q.height,de.depth,0,Z,N,Q.data);E.layerUpdates.size>0&&E.clearLayerUpdates()}else{ge&&Ee&&t.texStorage2D(i.TEXTURE_2D,V,se,xe[0].width,xe[0].height);for(let k=0,re=xe.length;k<re;k++)Q=xe[k],E.format!==Xn?Z!==null?ge?Ue&&t.compressedTexSubImage2D(i.TEXTURE_2D,k,0,0,Q.width,Q.height,Z,Q.data):t.compressedTexImage2D(i.TEXTURE_2D,k,se,Q.width,Q.height,0,Q.data):Je("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ge?Ue&&t.texSubImage2D(i.TEXTURE_2D,k,0,0,Q.width,Q.height,Z,N,Q.data):t.texImage2D(i.TEXTURE_2D,k,se,Q.width,Q.height,0,Z,N,Q.data)}else if(E.isDataArrayTexture)if(ge){if(Ee&&t.texStorage3D(i.TEXTURE_2D_ARRAY,V,se,de.width,de.height,de.depth),Ue)if(E.layerUpdates.size>0){let k=nh(de.width,de.height,E.format,E.type);for(let re of E.layerUpdates){let we=de.data.subarray(re*k/de.data.BYTES_PER_ELEMENT,(re+1)*k/de.data.BYTES_PER_ELEMENT);t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,re,de.width,de.height,1,Z,N,we)}E.clearLayerUpdates()}else t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,de.width,de.height,de.depth,Z,N,de.data)}else t.texImage3D(i.TEXTURE_2D_ARRAY,0,se,de.width,de.height,de.depth,0,Z,N,de.data);else if(E.isData3DTexture)ge?(Ee&&t.texStorage3D(i.TEXTURE_3D,V,se,de.width,de.height,de.depth),Ue&&t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,de.width,de.height,de.depth,Z,N,de.data)):t.texImage3D(i.TEXTURE_3D,0,se,de.width,de.height,de.depth,0,Z,N,de.data);else if(E.isFramebufferTexture){if(Ee)if(ge)t.texStorage2D(i.TEXTURE_2D,V,se,de.width,de.height);else{let k=de.width,re=de.height;for(let we=0;we<V;we++)t.texImage2D(i.TEXTURE_2D,we,se,k,re,0,Z,N,null),k>>=1,re>>=1}}else if(E.isHTMLTexture){if("texElementImage2D"in i){let k=i.canvas;if(k.hasAttribute("layoutsubtree")||k.setAttribute("layoutsubtree","true"),de.parentNode!==k){k.appendChild(de),f.add(E),k.onpaint=re=>{let we=re.changedElements;for(let fe of f)we.includes(fe.image)&&(fe.needsUpdate=!0)},k.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,de);else{let we=i.RGBA,fe=i.RGBA,Fe=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,we,fe,Fe,de)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(xe.length>0){if(ge&&Ee){let k=Le(xe[0]);t.texStorage2D(i.TEXTURE_2D,V,se,k.width,k.height)}for(let k=0,re=xe.length;k<re;k++)Q=xe[k],ge?Ue&&t.texSubImage2D(i.TEXTURE_2D,k,0,0,Z,N,Q):t.texImage2D(i.TEXTURE_2D,k,se,Z,N,Q);E.generateMipmaps=!1}else if(ge){if(Ee){let k=Le(de);t.texStorage2D(i.TEXTURE_2D,V,se,k.width,k.height)}Ue&&t.texSubImage2D(i.TEXTURE_2D,0,0,0,Z,N,de)}else t.texImage2D(i.TEXTURE_2D,0,se,Z,N,de);b(E)&&E.mipmapsAutoUpdate===!0&&_(me),Ie.__version=Ce.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function oe(P,E,ee){if(E.image.length!==6)return;let me=$e(P,E),pe=E.source;t.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+ee);let Ce=n.get(pe);if(pe.version!==Ce.__version||me===!0){t.activeTexture(i.TEXTURE0+ee);let Ie=ut.getPrimaries(ut.workingColorSpace),he=E.colorSpace===ki?null:ut.getPrimaries(E.colorSpace),de=E.colorSpace===ki||Ie===he?i.NONE:i.BROWSER_DEFAULT_WEBGL;t.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,E.flipY),t.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,E.premultiplyAlpha),t.pixelStorei(i.UNPACK_ALIGNMENT,E.unpackAlignment),t.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,de);let Z=E.isCompressedTexture||E.image[0].isCompressedTexture,N=E.image[0]&&E.image[0].isDataTexture,se=[];for(let fe=0;fe<6;fe++)!Z&&!N?se[fe]=M(E.image[fe],!0,s.maxCubemapSize):se[fe]=N?E.image[fe].image:E.image[fe],se[fe]=Se(E,se[fe]);let Q=se[0],xe=r.convert(E.format,E.colorSpace),ge=r.convert(E.type),Ee=S(E.internalFormat,xe,ge,E.normalized,E.colorSpace),Ue=E.isVideoTexture!==!0,V=Ce.__version===void 0||me===!0,k=pe.dataReady,re=v(E,Q);Ve(i.TEXTURE_CUBE_MAP,E);let we;if(E.isDepthTexture){if(Ee=p(E.format===Bi,E.type),V)if(Ue)t.texStorage2D(i.TEXTURE_CUBE_MAP,1,Ee,Q.width,Q.height);else for(let fe=0;fe<6;fe++)t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,Ee,Q.width,Q.height,0,xe,ge,null)}else if(Z){Ue&&V&&t.texStorage2D(i.TEXTURE_CUBE_MAP,re,Ee,Q.width,Q.height);for(let fe=0;fe<6;fe++){we=se[fe].mipmaps;for(let Fe=0;Fe<we.length;Fe++){let tt=we[Fe];E.format!==Xn?xe!==null?Ue?k&&t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe,0,0,tt.width,tt.height,xe,tt.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe,Ee,tt.width,tt.height,0,tt.data):Je("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ue?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe,0,0,tt.width,tt.height,xe,ge,tt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe,Ee,tt.width,tt.height,0,xe,ge,tt.data)}}}else{if(we=E.mipmaps,Ue&&V){we.length>0&&re++;let fe=Le(se[0]);t.texStorage2D(i.TEXTURE_CUBE_MAP,re,Ee,fe.width,fe.height)}for(let fe=0;fe<6;fe++)if(N){Ue?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,se[fe].width,se[fe].height,xe,ge,se[fe].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,Ee,se[fe].width,se[fe].height,0,xe,ge,se[fe].data);for(let Fe=0;Fe<we.length;Fe++){let gt=we[Fe].image[fe].image;Ue?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe+1,0,0,gt.width,gt.height,xe,ge,gt.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe+1,Ee,gt.width,gt.height,0,xe,ge,gt.data)}}else{Ue?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,0,0,xe,ge,se[fe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,0,Ee,xe,ge,se[fe]);for(let Fe=0;Fe<we.length;Fe++){let tt=we[Fe];Ue?k&&t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe+1,0,0,xe,ge,tt.image[fe]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+fe,Fe+1,Ee,xe,ge,tt.image[fe])}}}b(E)&&E.mipmapsAutoUpdate===!0&&_(i.TEXTURE_CUBE_MAP),Ce.__version=pe.version,E.onUpdate&&E.onUpdate(E)}P.__version=E.version}function _e(P,E,ee,me,pe,Ce){let Ie=r.convert(ee.format,ee.colorSpace),he=r.convert(ee.type),de=S(ee.internalFormat,Ie,he,ee.normalized,ee.colorSpace),Z=n.get(E),N=n.get(ee);if(N.__renderTarget=E,!Z.__hasExternalTextures){let se=Math.max(1,E.width>>Ce),Q=Math.max(1,E.height>>Ce);pe===i.TEXTURE_3D||pe===i.TEXTURE_2D_ARRAY?t.texImage3D(pe,Ce,de,se,Q,E.depth,0,Ie,he,null):t.texImage2D(pe,Ce,de,se,Q,0,Ie,he,null)}t.bindFramebuffer(i.FRAMEBUFFER,P),$(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,me,pe,N.__webglTexture,0,Me(E)):(pe===i.TEXTURE_2D||pe>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&pe<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,me,pe,N.__webglTexture,Ce),t.bindFramebuffer(i.FRAMEBUFFER,null)}function Re(P,E,ee){if(i.bindRenderbuffer(i.RENDERBUFFER,P),E.depthBuffer){let me=E.depthTexture,pe=me&&me.isDepthTexture?me.type:null,Ce=p(E.stencilBuffer,pe),Ie=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;$(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Me(E),Ce,E.width,E.height):ee?i.renderbufferStorageMultisample(i.RENDERBUFFER,Me(E),Ce,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,Ce,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ie,i.RENDERBUFFER,P)}else{let me=E.textures;for(let pe=0;pe<me.length;pe++){let Ce=me[pe],Ie=r.convert(Ce.format,Ce.colorSpace),he=r.convert(Ce.type),de=S(Ce.internalFormat,Ie,he,Ce.normalized,Ce.colorSpace);$(E)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Me(E),de,E.width,E.height):ee?i.renderbufferStorageMultisample(i.RENDERBUFFER,Me(E),de,E.width,E.height):i.renderbufferStorage(i.RENDERBUFFER,de,E.width,E.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function Pe(P,E,ee){let me=E.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(i.FRAMEBUFFER,P),!(E.depthTexture&&E.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let pe=n.get(E.depthTexture);pe.__renderTarget=E;let Ce=me?E.depthTexture.image[0]:E.depthTexture.image;(!pe.__webglTexture||Ce.width!==E.width||Ce.height!==E.height)&&(Ce.width=E.width,Ce.height=E.height,E.depthTexture.needsUpdate=!0),me?J(E.depthTexture,0):be(E.depthTexture,0);let Ie=pe.__webglTexture,he=Me(E),de=me?i.TEXTURE_CUBE_MAP_POSITIVE_X+ee:i.TEXTURE_2D,Z=E.depthTexture.format===Bi?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(E.depthTexture.format===Ci)$(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,de,Ie,0,he):i.framebufferTexture2D(i.FRAMEBUFFER,Z,de,Ie,0);else if(E.depthTexture.format===Bi)$(E)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,de,Ie,0,he):i.framebufferTexture2D(i.FRAMEBUFFER,Z,de,Ie,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function ke(P){let E=n.get(P),ee=P.isWebGLCubeRenderTarget===!0;if(E.__boundDepthTexture!==P.depthTexture){let me=P.depthTexture;if(E.__depthDisposeCallback&&E.__depthDisposeCallback(),me){let pe=()=>{delete E.__boundDepthTexture,delete E.__depthDisposeCallback,me.removeEventListener("dispose",pe)};me.addEventListener("dispose",pe),E.__depthDisposeCallback=pe}E.__boundDepthTexture=me}if(P.depthTexture&&!E.__autoAllocateDepthBuffer)if(ee)for(let me=0;me<6;me++)Pe(E.__webglFramebuffer[me],P,me);else P.texture.mipmaps.length>0?Pe(E.__webglFramebuffer[0],P,0):Pe(E.__webglFramebuffer,P,0);else if(ee){E.__webglDepthbuffer=[];for(let me=0;me<6;me++)if(t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[me]),E.__webglDepthbuffer[me]===void 0)E.__webglDepthbuffer[me]=i.createRenderbuffer(),Re(E.__webglDepthbuffer[me],P,!1);else{let pe=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ce=E.__webglDepthbuffer[me];i.bindRenderbuffer(i.RENDERBUFFER,Ce),i.framebufferRenderbuffer(i.FRAMEBUFFER,pe,i.RENDERBUFFER,Ce)}}else if(P.texture.mipmaps.length>0?t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer[0]):t.bindFramebuffer(i.FRAMEBUFFER,E.__webglFramebuffer),E.__webglDepthbuffer===void 0)E.__webglDepthbuffer=i.createRenderbuffer(),Re(E.__webglDepthbuffer,P,!1);else{let pe=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ce=E.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Ce),i.framebufferRenderbuffer(i.FRAMEBUFFER,pe,i.RENDERBUFFER,Ce)}t.bindFramebuffer(i.FRAMEBUFFER,null)}function Ge(P,E,ee){let me=n.get(P);E!==void 0&&_e(me.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),ee!==void 0&&ke(P)}function Be(P){let E=P.texture,ee=n.get(P),me=n.get(E);P.addEventListener("dispose",U),A(P);let pe=P.textures,Ce=P.isWebGLCubeRenderTarget===!0,Ie=pe.length>1;if(Ie||(me.__webglTexture===void 0&&(me.__webglTexture=i.createTexture()),me.__version=E.version,o.memory.textures++),Ce){ee.__webglFramebuffer=[];for(let he=0;he<6;he++)if(E.mipmaps.length>0){ee.__webglFramebuffer[he]=[];for(let de=0;de<E.mipmaps.length;de++)ee.__webglFramebuffer[he][de]=i.createFramebuffer()}else ee.__webglFramebuffer[he]=i.createFramebuffer()}else{if(E.mipmaps.length>0){ee.__webglFramebuffer=[];for(let he=0;he<E.mipmaps.length;he++)ee.__webglFramebuffer[he]=i.createFramebuffer()}else ee.__webglFramebuffer=i.createFramebuffer();if(Ie)for(let he=0,de=pe.length;he<de;he++){let Z=n.get(pe[he]);Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&$(P)===!1){ee.__webglMultisampledFramebuffer=i.createFramebuffer(),ee.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,ee.__webglMultisampledFramebuffer);for(let he=0;he<pe.length;he++){let de=pe[he];ee.__webglColorRenderbuffer[he]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,ee.__webglColorRenderbuffer[he]);let Z=r.convert(de.format,de.colorSpace),N=r.convert(de.type),se=S(de.internalFormat,Z,N,de.normalized,de.colorSpace,P.isXRRenderTarget===!0),Q=Me(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Q,se,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+he,i.RENDERBUFFER,ee.__webglColorRenderbuffer[he])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(ee.__webglDepthRenderbuffer=i.createRenderbuffer(),Re(ee.__webglDepthRenderbuffer,P,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Ce){t.bindTexture(i.TEXTURE_CUBE_MAP,me.__webglTexture),Ve(i.TEXTURE_CUBE_MAP,E);for(let he=0;he<6;he++)if(E.mipmaps.length>0)for(let de=0;de<E.mipmaps.length;de++)_e(ee.__webglFramebuffer[he][de],P,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+he,de);else _e(ee.__webglFramebuffer[he],P,E,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+he,0);b(E)?_(i.TEXTURE_CUBE_MAP):E.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}else if(Ie){for(let he=0,de=pe.length;he<de;he++){let Z=pe[he],N=n.get(Z),se=i.TEXTURE_2D;(P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(se=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(se,N.__webglTexture),Ve(se,Z),_e(ee.__webglFramebuffer,P,Z,i.COLOR_ATTACHMENT0+he,se,0),b(Z)&&_(se)}t.unbindTexture()}else{let he=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(he=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),t.bindTexture(he,me.__webglTexture),Ve(he,E),E.mipmaps.length>0)for(let de=0;de<E.mipmaps.length;de++)_e(ee.__webglFramebuffer[de],P,E,i.COLOR_ATTACHMENT0,he,de);else _e(ee.__webglFramebuffer,P,E,i.COLOR_ATTACHMENT0,he,0);b(E)?_(he):E.mipmaps.length>0&&i.texParameteri(he,i.TEXTURE_MAX_LEVEL,E.mipmaps.length-1),t.unbindTexture()}P.depthBuffer&&ke(P)}function B(P){let E=P.textures;for(let ee=0,me=E.length;ee<me;ee++){let pe=E[ee];if(b(pe)&&pe.mipmapsAutoUpdate===!0){let Ce=T(P),Ie=n.get(pe).__webglTexture;t.bindTexture(Ce,Ie),_(Ce),t.unbindTexture()}}}let lt=[];function H(P){if(P.samples>0){if($(P)===!1){let E=P.textures,ee=P.width,me=P.height,pe=i.COLOR_BUFFER_BIT,Ce=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ie=n.get(P),he=E.length>1;if(he)for(let Z=0;Z<E.length;Z++)t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),P.texture.mipmaps.length>0?t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer[0]):t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglFramebuffer);for(let Z=0;Z<E.length;Z++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(pe|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(pe|=i.STENCIL_BUFFER_BIT)),he){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Z]);let N=n.get(E[Z]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,N,0)}i.blitFramebuffer(0,0,ee,me,0,0,ee,me,pe,i.NEAREST),c===!0&&(lt.length=0,lt.push(i.COLOR_ATTACHMENT0+Z),P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&lt.push(Ce),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,lt))}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),he)for(let Z=0;Z<E.length;Z++){t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.RENDERBUFFER,Ie.__webglColorRenderbuffer[Z]);let N=n.get(E[Z]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,Ie.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+Z,i.TEXTURE_2D,N,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ie.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.storeMultisampledDepthBuffer===!1&&c){let E=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[E])}}}function Me(P){return Math.min(s.maxSamples,P.samples)}function $(P){let E=n.get(P);return P.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&E.__useRenderToTexture!==!1}function ye(P){let E=o.render.frame;u.get(P)!==E&&(u.set(P,E),P.update())}function Se(P,E){let ee=P.colorSpace,me=P.format,pe=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||ee!==wn&&ee!==ki&&(ut.getTransfer(ee)===vt?(me!==Xn||pe!==Pn)&&Je("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):it("WebGLTextures: Unsupported texture color space:",ee)),E}function Le(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=Te,this.resetTextureUnits=F,this.getTextureUnits=G,this.setTextureUnits=ce,this.setTexture2D=be,this.setTexture2DArray=Ae,this.setTexture3D=Y,this.setTextureCube=J,this.rebindTextures=Ge,this.setupRenderTarget=Be,this.updateRenderTargetMipmap=B,this.updateMultisampleRenderTarget=H,this.setupDepthRenderbuffer=ke,this.setupFrameBufferTexture=_e,this.useMultisampledRTT=$,this.dispose=z}function Ov(i,e){function t(n,s=ki){let r,o=ut.getTransfer(s);if(n===Pn)return i.UNSIGNED_BYTE;if(n===vc)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Mc)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Bu)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ku)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ou)return i.BYTE;if(n===Fu)return i.SHORT;if(n===Or)return i.UNSIGNED_SHORT;if(n===yc)return i.INT;if(n===ni)return i.UNSIGNED_INT;if(n===Bn)return i.FLOAT;if(n===ii)return i.HALF_FLOAT;if(n===Hu)return i.ALPHA;if(n===zu)return i.RGB;if(n===Xn)return i.RGBA;if(n===Ci)return i.DEPTH_COMPONENT;if(n===Bi)return i.DEPTH_STENCIL;if(n===bc)return i.RED;if(n===Sc)return i.RED_INTEGER;if(n===ls)return i.RG;if(n===Tc)return i.RG_INTEGER;if(n===Ec)return i.RGBA_INTEGER;if(n===zo||n===Vo||n===Go||n===Wo)if(o===vt)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===zo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Vo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Go)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Wo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===zo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Vo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Go)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Wo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===wc||n===Ac||n===Rc||n===Cc)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===wc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Ac)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Rc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Cc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ic||n===Pc||n===Lc||n===Nc||n===Dc||n===Xo||n===Uc)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ic||n===Pc)return o===vt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Lc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===Nc)return r.COMPRESSED_R11_EAC;if(n===Dc)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Xo)return r.COMPRESSED_RG11_EAC;if(n===Uc)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Oc||n===Fc||n===Bc||n===kc||n===Hc||n===zc||n===Vc||n===Gc||n===Wc||n===Xc||n===qc||n===Kc||n===Yc||n===Zc)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Oc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Bc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===kc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Hc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===zc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Gc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Wc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Xc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===qc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Kc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Yc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Zc)return o===vt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Jc||n===$c||n===jc)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Jc)return o===vt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===$c)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===jc)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Qc||n===el||n===qo||n===tl)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Qc)return r.COMPRESSED_RED_RGTC1_EXT;if(n===el)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===qo)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===tl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===zs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:t}}var Fv=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Bv=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,hh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Ao(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new ui({vertexShader:Fv,fragmentShader:Bv,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new je(new vn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},dh=class extends ai{constructor(e,t){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,f=null,h=null,d=null,x=null,y=typeof XRWebGLBinding<"u",g=new hh,m={},M=t.getContextAttributes(),b=null,_=null,T=[],S=[],p=new Ye,v=null,A=null,C=new Yt;C.viewport=new Tt;let w=new Yt;w.viewport=new Tt;let U=[C,w],O=new pc,I=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ae){let be=T[ae];return be===void 0&&(be=new br,T[ae]=be),be.getTargetRaySpace()},this.getControllerGrip=function(ae){let be=T[ae];return be===void 0&&(be=new br,T[ae]=be),be.getGripSpace()},this.getHand=function(ae){let be=T[ae];return be===void 0&&(be=new br,T[ae]=be),be.getHandSpace()};function W(ae){let be=S.indexOf(ae.inputSource);if(be===-1)return;let Ae=T[be];Ae!==void 0&&(Ae.update(ae.inputSource,ae.frame,l||o),Ae.dispatchEvent({type:ae.type,data:ae.inputSource}))}function K(){s.removeEventListener("select",W),s.removeEventListener("selectstart",W),s.removeEventListener("selectend",W),s.removeEventListener("squeeze",W),s.removeEventListener("squeezestart",W),s.removeEventListener("squeezeend",W),s.removeEventListener("end",K),s.removeEventListener("inputsourceschange",te);for(let ae=0;ae<T.length;ae++){let be=S[ae];be!==null&&(S[ae]=null,T[ae].disconnect(be))}I=null,z=null,g.reset();for(let ae in m)delete m[ae];if(e.setRenderTarget(b),d=null,h=null,f=null,s=null,_=null,Te.stop(),n.isPresenting=!1,e.setPixelRatio(v),e.setSize(p.width,p.height,!1),A!==null){let ae=A.camera;ae.fov=A.fov,ae.zoom=A.zoom,ae.updateProjectionMatrix(),A=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ae){r=ae,n.isPresenting===!0&&Je("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ae){a=ae,n.isPresenting===!0&&Je("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(ae){l=ae},this.getBaseLayer=function(){return h!==null?h:d},this.getBinding=function(){return f===null&&y&&(f=new XRWebGLBinding(s,t)),f},this.getFrame=function(){return x},this.getSession=function(){return s},this.setSession=async function(ae){if(s=ae,s!==null){if(b=e.getRenderTarget(),s.addEventListener("select",W),s.addEventListener("selectstart",W),s.addEventListener("selectend",W),s.addEventListener("squeeze",W),s.addEventListener("squeezestart",W),s.addEventListener("squeezeend",W),s.addEventListener("end",K),s.addEventListener("inputsourceschange",te),M.xrCompatible!==!0&&await t.makeXRCompatible(),v=e.getPixelRatio(),e.getSize(p),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let Ae=null,Y=null,J=null;M.depth&&(J=M.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Ae=M.stencil?Bi:Ci,Y=M.stencil?zs:ni);let ve={colorFormat:t.RGBA8,depthFormat:J,scaleFactor:r};f=this.getBinding(),h=f.createProjectionLayer(ve),s.updateRenderState({layers:[h]}),e.setPixelRatio(1),e.setSize(h.textureWidth,h.textureHeight,!1),_=new Fn(h.textureWidth,h.textureHeight,{format:Xn,type:Pn,depthTexture:new Pi(h.textureWidth,h.textureHeight,Y,void 0,void 0,void 0,void 0,void 0,void 0,Ae),stencilBuffer:M.stencil,colorSpace:e.outputColorSpace,samples:M.antialias?4:0,resolveDepthBuffer:h.ignoreDepthValues===!1,resolveStencilBuffer:h.ignoreDepthValues===!1,storeMultisampledDepthBuffer:h.ignoreDepthValues===!1,storeMultisampledStencilBuffer:h.ignoreDepthValues===!1})}else{let Ae={antialias:M.antialias,alpha:!0,depth:M.depth,stencil:M.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,t,Ae),s.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new Fn(d.framebufferWidth,d.framebufferHeight,{format:Xn,type:Pn,colorSpace:e.outputColorSpace,stencilBuffer:M.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),Te.setContext(s),Te.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function te(ae){for(let be=0;be<ae.removed.length;be++){let Ae=ae.removed[be],Y=S.indexOf(Ae);Y>=0&&(S[Y]=null,T[Y].disconnect(Ae))}for(let be=0;be<ae.added.length;be++){let Ae=ae.added[be],Y=S.indexOf(Ae);if(Y===-1){for(let ve=0;ve<T.length;ve++)if(ve>=S.length){S.push(Ae),Y=ve;break}else if(S[ve]===null){S[ve]=Ae,Y=ve;break}if(Y===-1)break}let J=T[Y];J&&J.connect(Ae)}}function q(ae,be){be===null?ae.matrixWorld.copy(ae.matrix):ae.matrixWorld.multiplyMatrices(be.matrixWorld,ae.matrix),ae.matrixWorldInverse.copy(ae.matrixWorld).invert()}this.updateCamera=function(ae){if(s===null)return;let be=ae.near,Ae=ae.far;g.texture!==null&&(g.depthNear>0&&(be=g.depthNear),g.depthFar>0&&(Ae=g.depthFar)),O.near=w.near=C.near=be,O.far=w.far=C.far=Ae,(I!==O.near||z!==O.far)&&(s.updateRenderState({depthNear:O.near,depthFar:O.far}),I=O.near,z=O.far),O.layers.mask=ae.layers.mask|6,C.layers.mask=O.layers.mask&-5,w.layers.mask=O.layers.mask&-3;let Y=ae.parent,J=O.cameras;q(O,Y);for(let ve=0;ve<J.length;ve++)q(J[ve],Y);O.projectionMatrix.copy(C.projectionMatrix),O.projectionMatrixInverse.copy(C.projectionMatrixInverse),A===null&&ae.isPerspectiveCamera&&(A={camera:ae,fov:ae.fov,zoom:ae.zoom}),F(ae,O,Y)};function F(ae,be,Ae){Ae===null?ae.matrix.copy(be.matrixWorld):(ae.matrix.copy(Ae.matrixWorld),ae.matrix.invert(),ae.matrix.multiply(be.matrixWorld)),ae.matrix.decompose(ae.position,ae.quaternion,ae.scale),ae.updateMatrixWorld(!0),ae.projectionMatrix.copy(be.projectionMatrix),ae.projectionMatrixInverse.copy(be.projectionMatrixInverse),ae.isPerspectiveCamera&&(ae.fov=As*2*Math.atan(1/ae.projectionMatrix.elements[5]),ae.zoom=1)}this.getCamera=function(){return O},this.getFoveation=function(){if(!(h===null&&d===null))return c},this.setFoveation=function(ae){c=ae,h!==null&&(h.fixedFoveation=ae),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=ae)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(O)},this.getCameraTexture=function(ae){return m[ae]};let G=null;function ce(ae,be){if(u=be.getViewerPose(l||o),x=be,u!==null){let Ae=u.views;d!==null&&(e.setRenderTargetFramebuffer(_,d.framebuffer),e.setRenderTarget(_));let Y=!1;Ae.length!==O.cameras.length&&(O.cameras.length=0,Y=!0);for(let j=0;j<Ae.length;j++){let Ve=Ae[j],$e=null;if(d!==null)$e=d.getViewport(Ve);else{let le=f.getViewSubImage(h,Ve);$e=le.viewport,j===0&&(e.setRenderTargetTextures(_,le.colorTexture,le.depthStencilTexture),e.setRenderTarget(_))}let Xe=U[j];Xe===void 0&&(Xe=new Yt,Xe.layers.enable(j),Xe.viewport=new Tt,U[j]=Xe),Xe.matrix.fromArray(Ve.transform.matrix),Xe.matrix.decompose(Xe.position,Xe.quaternion,Xe.scale),Xe.projectionMatrix.fromArray(Ve.projectionMatrix),Xe.projectionMatrixInverse.copy(Xe.projectionMatrix).invert(),Xe.viewport.set($e.x,$e.y,$e.width,$e.height),j===0&&(O.matrix.copy(Xe.matrix),O.matrix.decompose(O.position,O.quaternion,O.scale)),Y===!0&&O.cameras.push(Xe)}let J=s.enabledFeatures;if(J&&J.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){f=n.getBinding();let j=f.getDepthInformation(Ae[0]);j&&j.isValid&&j.texture&&g.init(j,s.renderState)}if(J&&J.includes("camera-access")&&y){e.state.unbindTexture(),f=n.getBinding();for(let j=0;j<Ae.length;j++){let Ve=Ae[j].camera;if(Ve){let $e=m[Ve];$e||($e=new Ao,m[Ve]=$e);let Xe=f.getCameraImage(Ve);$e.sourceTexture=Xe}}}}for(let Ae=0;Ae<T.length;Ae++){let Y=S[Ae],J=T[Ae];Y!==null&&J!==void 0&&J.update(Y,be,l||o)}G&&G(ae,be),be.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:be}),x=null}let Te=new Tp;Te.setAnimationLoop(ce),this.setAnimationLoop=function(ae){G=ae},this.dispose=function(){}}},kv=new rt,Dp=new st;Dp.set(-1,0,0,0,1,0,0,0,1);function Hv(i,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Qu(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,M,b,_){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),f(g,m)):m.isMeshPhongMaterial?(r(g,m),u(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),h(g,m),m.isMeshPhysicalMaterial&&d(g,m,_)):m.isMeshMatcapMaterial?(r(g,m),x(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),y(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?c(g,m,M,b):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===dn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===dn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let M=e.get(m),b=M.envMap,_=M.envMapRotation;b&&(g.envMap.value=b,g.envMapRotation.value.setFromMatrix4(kv.makeRotationFromEuler(_)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(Dp),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,M,b){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*M,g.scale.value=b*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function f(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function h(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,M){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===dn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=M.texture,g.transmissionSamplerSize.value.set(M.width,M.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function x(g,m){m.matcap&&(g.matcap.value=m.matcap)}function y(g,m){let M=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(M.matrixWorld),g.nearDistance.value=M.shadow.camera.near,g.farDistance.value=M.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function zv(i,e,t,n){let s={},r={};function o(M,b){let _=b.program;n.uniformBlockBinding(M,_,s[M.id])}function a(M,b){let _=s[M.id];_===void 0&&(x(M),_=c(M),s[M.id]=_,M.addEventListener("dispose",g));let T=b.program;n.updateUBOMapping(M,T);let S=e.render.frame;r[M.id]!==S&&(l(M),r[M.id]=S)}function c(M){let b=i.createBuffer(),_=M.__size,T=M.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,_,T),i.bindBuffer(i.UNIFORM_BUFFER,null),b}function l(M){let b=s[M.id],_=M.uniforms,T=M.__cache;i.bindBuffer(i.UNIFORM_BUFFER,b);for(let S=0,p=_.length;S<p;S++){let v=_[S];if(Array.isArray(v))for(let A=0,C=v.length;A<C;A++)u(v[A],S,A,T);else u(v,S,0,T)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(M,b,_,T){if(h(M,b,_,T)===!0){let S=M.__offset,p=M.value;if(Array.isArray(p)){let v=0;for(let A=0;A<p.length;A++){let C=p[A],w=y(C,!0);f(C,M.__data,v),v+=w.storage/Float32Array.BYTES_PER_ELEMENT}}else f(p,M.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,S,M.__data)}}function f(M,b,_){typeof M=="number"||typeof M=="boolean"?b[_]=M:M.isMatrix3?(b[_]=M.elements[0],b[_+1]=M.elements[1],b[_+2]=M.elements[2],b[_+3]=0,b[_+4]=M.elements[3],b[_+5]=M.elements[4],b[_+6]=M.elements[5],b[_+7]=0,b[_+8]=M.elements[6],b[_+9]=M.elements[7],b[_+10]=M.elements[8],b[_+11]=0):ArrayBuffer.isView(M)?b.set(M.subarray(0,b.length-_),_):M.toArray(b,_)}function h(M,b,_,T){let S=M.value,p=b+"_"+_;if(Array.isArray(S)){T[p]===void 0&&(T[p]=[]);let v=T[p],A=!1;for(let C=0;C<S.length;C++)d(S[C],v,C)===!0&&(A=!0);return A}return d(S,T,p)}function d(M,b,_){if(b[_]===void 0)return typeof M=="number"||typeof M=="boolean"?b[_]=M:ArrayBuffer.isView(M)?b[_]=M.slice():b[_]=M.clone(),!0;{let T=b[_];if(typeof M=="number"||typeof M=="boolean"){if(T!==M)return b[_]=M,!0}else{if(ArrayBuffer.isView(M))return!0;if(T.equals(M)===!1)return T.copy(M),!0}}return!1}function x(M){let b=M.uniforms,_=0,T=16;for(let p=0,v=b.length;p<v;p++){let A=Array.isArray(b[p])?b[p]:[b[p]];for(let C=0,w=A.length;C<w;C++){let U=A[C],O=Array.isArray(U.value)?U.value:[U.value],I=Array.isArray(b[p])||Array.isArray(U.value),z=_;for(let K=0,te=O.length;K<te;K++){let q=O[K],F=y(q,I),G=_%T,ce=G%F.boundary,Te=G+ce;_+=ce,Te!==0&&T-Te<F.storage&&(_+=T-Te),K===0&&(z=_),_+=F.storage}let W=U.type==="int"?Int32Array:U.type==="uint"?Uint32Array:Float32Array;U.__data=new W((_-z)/Float32Array.BYTES_PER_ELEMENT),U.__offset=z}}let S=_%T;return S>0&&(_+=T-S),M.__size=_,M.__cache={},this}function y(M,b){let _={boundary:0,storage:0};return typeof M=="number"||typeof M=="boolean"?(_.boundary=4,_.storage=4):M.isVector2?(_.boundary=8,_.storage=8):M.isVector3||M.isColor?(_.boundary=16,_.storage=12):M.isVector4?(_.boundary=16,_.storage=16):M.isMatrix3?(_.boundary=16,_.storage=48):M.isMatrix4?(_.boundary=16,_.storage=64):M.isTexture?Je("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(M)?(_.boundary=16,_.storage=M.byteLength):Je("WebGLRenderer: Unsupported uniform value type.",M),b===!0&&(_.boundary=16,_.storage=Math.ceil(_.storage/16)*16),_}function g(M){let b=M.target;b.removeEventListener("dispose",g),i.deleteBuffer(s[b.id]),delete s[b.id],delete r[b.id]}function m(){for(let M in s)i.deleteBuffer(s[M]);s={},r={}}return{bind:o,update:a,dispose:m}}var Vv=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),gi=null;function Gv(){return gi===null&&(gi=new wr(Vv,16,16,ls,ii),gi.name="DFG_LUT",gi.minFilter=Zt,gi.magFilter=Zt,gi.wrapS=zn,gi.wrapT=zn,gi.generateMipmaps=!1,gi.needsUpdate=!0),gi}var rl=class{constructor(e={}){let{canvas:t=Zf(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:h=!1,outputBufferType:d=Pn}=e;this.isWebGLRenderer=!0;let x;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");x=n.getContextAttributes().alpha}else x=o;let y=d,g=new Set([Ec,Tc,Sc]),m=new Set([Pn,ni,Or,zs,vc,Mc]),M=new Uint32Array(4),b=new Int32Array(4),_={textures:[],min:[],max:[],resolution:[]},T=null,S=null,p=[],v=[],A=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=pi,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let C=this,w=!1,U=null,O=null,I=null,z=null;this._outputColorSpace=Rt;let W=0,K=0,te=null,q=-1,F=null,G=new Tt,ce=new Tt,Te=null,ae=new Qe(0),be=0,Ae=t.width,Y=t.height,J=1,ve=null,Ne=null,j=new Tt(0,0,Ae,Y),Ve=new Tt(0,0,Ae,Y),$e=!1,Xe=new ns,le=new Ya,L=!1,oe=!1,_e=new rt,Re=new D,Pe=new Tt,ke={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ge=!1;function Be(){return te===null?J:1}let B=n;function lt(R,X){return t.getContext(R,X)}let H,Me,$,ye,Se,Le,P,E,ee,me,pe,Ce,Ie,he,de,Z,N,se,Q,xe,ge,Ee,Ue;try{let R={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:f};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",re,!1),t.addEventListener("webglcontextrestored",we,!1),t.addEventListener("webglcontextcreationerror",fe,!1),B===null){let X="webgl2";if(B=lt(X,R),B===null)throw lt(X)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}V()}catch(R){throw t.removeEventListener("webglcontextlost",re,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),it("WebGLRenderer: "+R.message),R}function V(){H=new ey(B),H.init(),ge=new Ov(B,H),Me=new G_(B,H,e,ge),$=new Dv(B,H),Me.reversedDepthBuffer&&h&&$.buffers.depth.setReversed(!0),O=B.createFramebuffer(),I=B.createFramebuffer(),z=B.createFramebuffer(),ye=new iy(B),Se=new vv,Le=new Uv(B,H,$,Se,Me,ge,ye),P=new Q_(C),E=new r0(B),Ee=new z_(B,E),ee=new ty(B,E,ye,Ee),me=new ry(B,ee,E,Ee,ye),se=new sy(B,Me,Le),de=new W_(Se),pe=new yv(C,P,H,Me,Ee,de),Ce=new Hv(C,Se),Ie=new bv,he=new Rv(H),N=new H_(C,P,$,me,x,c),Z=new Nv(C,me,Me),Ue=new zv(B,ye,Me,$),Q=new V_(B,H,ye),xe=new ny(B,H,ye),ye.programs=pe.programs,C.capabilities=Me,C.extensions=H,C.properties=Se,C.renderLists=Ie,C.shadowMap=Z,C.state=$,C.info=ye}y!==Pn&&(A=new ay(y,t.width,t.height,a,s,r));let k=new dh(C,B);this.xr=k,this.getContext=function(){return B},this.getContextAttributes=function(){return B.getContextAttributes()},this.forceContextLoss=function(){let R=H.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=H.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return J},this.setPixelRatio=function(R){R!==void 0&&(J=R,this.setSize(Ae,Y,!1))},this.getSize=function(R){return R.set(Ae,Y)},this.setSize=function(R,X,ue=!0){if(k.isPresenting){Je("WebGLRenderer: Can't change size while VR device is presenting.");return}Ae=R,Y=X,t.width=Math.floor(R*J),t.height=Math.floor(X*J),ue===!0&&(t.style.width=R+"px",t.style.height=X+"px"),A!==null&&A.setSize(t.width,t.height),this.setViewport(0,0,R,X)},this.getDrawingBufferSize=function(R){return R.set(Ae*J,Y*J).floor()},this.setDrawingBufferSize=function(R,X,ue){Ae=R,Y=X,J=ue,t.width=Math.floor(R*ue),t.height=Math.floor(X*ue),this.setViewport(0,0,R,X)},this.setEffects=function(R){if(y===Pn){it("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(R){for(let X=0;X<R.length;X++)if(R[X].isOutputPass===!0){Je("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}A.setEffects(R||[])},this.getCurrentViewport=function(R){return R.copy(G)},this.getViewport=function(R){return R.copy(j)},this.setViewport=function(R,X,ue,ne){R.isVector4?j.set(R.x,R.y,R.z,R.w):j.set(R,X,ue,ne),$.viewport(G.copy(j).multiplyScalar(Be()).round())},this.getScissor=function(R){return R.copy(Ve)},this.setScissor=function(R,X,ue,ne){R.isVector4?Ve.set(R.x,R.y,R.z,R.w):Ve.set(R,X,ue,ne),$.scissor(ce.copy(Ve).multiplyScalar(Be()).round())},this.getScissorTest=function(){return $e},this.setScissorTest=function(R){$.setScissorTest($e=R)},this.setOpaqueSort=function(R){ve=R},this.setTransparentSort=function(R){Ne=R},this.getClearColor=function(R){return R.copy(N.getClearColor())},this.setClearColor=function(){N.setClearColor(...arguments)},this.getClearAlpha=function(){return N.getClearAlpha()},this.setClearAlpha=function(){N.setClearAlpha(...arguments)},this.clear=function(R=!0,X=!0,ue=!0){let ne=0;if(R){let ie=!1;if(te!==null){let De=te.texture.format;ie=g.has(De)}if(ie){let De=te.texture.type,We=m.has(De),Oe=N.getClearColor(),ze=N.getClearAlpha(),Ze=Oe.r,ot=Oe.g,ft=Oe.b;We?(M[0]=Ze,M[1]=ot,M[2]=ft,M[3]=ze,B.clearBufferuiv(B.COLOR,0,M)):(b[0]=Ze,b[1]=ot,b[2]=ft,b[3]=ze,B.clearBufferiv(B.COLOR,0,b))}else ne|=B.COLOR_BUFFER_BIT}X&&(ne|=B.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),ue&&(ne|=B.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),ne!==0&&B.clear(ne)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(R){R.setRenderer(this),U=R},this.dispose=function(){t.removeEventListener("webglcontextlost",re,!1),t.removeEventListener("webglcontextrestored",we,!1),t.removeEventListener("webglcontextcreationerror",fe,!1),N.dispose(),Ie.dispose(),he.dispose(),Le.dispose(),Se.dispose(),P.dispose(),me.dispose(),ee.dispose(),Ee.dispose(),Ue.dispose(),pe.dispose(),k.dispose(),k.removeEventListener("sessionstart",Sn),k.removeEventListener("sessionend",Dn),Bt.stop()};function re(R){R.preventDefault(),go("WebGLRenderer: Context Lost."),w=!0}function we(){go("WebGLRenderer: Context Restored."),w=!1;let R=ye.autoReset,X=Z.enabled,ue=Z.autoUpdate,ne=Z.needsUpdate,ie=Z.type;V(),ye.autoReset=R,Z.enabled=X,Z.autoUpdate=ue,Z.needsUpdate=ne,Z.type=ie}function fe(R){it("WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function Fe(R){let X=R.target;X.removeEventListener("dispose",Fe),tt(X)}function tt(R){gt(R),Se.remove(R)}function gt(R){let X=Se.get(R).programs;X!==void 0&&(X.forEach(function(ue){pe.releaseProgram(ue)}),R.isShaderMaterial&&pe.releaseShaderCache(R))}this.renderBufferDirect=function(R,X,ue,ne,ie,De){X===null&&(X=ke);let We=ie.isMesh&&ie.matrixWorld.determinantAffine()<0,Oe=js(R,X,ue,ne,ie);$.setMaterial(ne,We);let ze=ue.index,Ze=1;if(ne.wireframe===!0){if(ze=ee.getWireframeAttribute(ue),ze===void 0)return;Ze=2}let ot=ue.drawRange,ft=ue.attributes.position,qe=ot.start*Ze,pt=(ot.start+ot.count)*Ze;De!==null&&(qe=Math.max(qe,De.start*Ze),pt=Math.min(pt,(De.start+De.count)*Ze)),ze!==null?(qe=Math.max(qe,0),pt=Math.min(pt,ze.count)):ft!=null&&(qe=Math.max(qe,0),pt=Math.min(pt,ft.count));let Gt=pt-qe;if(Gt<0||Gt===1/0)return;Ee.setup(ie,ne,Oe,ue,ze);let At,wt=Q;if(ze!==null&&(At=E.get(ze),wt=xe,wt.setIndex(At)),ie.isMesh)ne.wireframe===!0?($.setLineWidth(ne.wireframeLinewidth*Be()),wt.setMode(B.LINES)):wt.setMode(B.TRIANGLES);else if(ie.isLine){let gn=ne.linewidth;gn===void 0&&(gn=1),$.setLineWidth(gn*Be()),ie.isLineSegments?wt.setMode(B.LINES):ie.isLineLoop?wt.setMode(B.LINE_LOOP):wt.setMode(B.LINE_STRIP)}else ie.isPoints?wt.setMode(B.POINTS):ie.isSprite&&wt.setMode(B.TRIANGLES);if(ie.isBatchedMesh)if(H.get("WEBGL_multi_draw"))wt.renderMultiDraw(ie._multiDrawStarts,ie._multiDrawCounts,ie._multiDrawCount);else{let gn=ie._multiDrawStarts,Ke=ie._multiDrawCounts,Tn=ie._multiDrawCount,yt=ze?E.get(ze).bytesPerElement:1,_s=Se.get(ne).currentProgram.getUniforms();for(let xn=0;xn<Tn;xn++)_s.setValue(B,"_gl_DrawID",xn),wt.render(gn[xn]/yt,Ke[xn])}else if(ie.isInstancedMesh)wt.renderInstances(qe,Gt,ie.count);else if(ue.isInstancedBufferGeometry){let gn=ue._maxInstanceCount!==void 0?ue._maxInstanceCount:1/0,Ke=Math.min(ue.instanceCount,gn);wt.renderInstances(qe,Gt,Ke)}else wt.render(qe,Gt)};function cn(R,X,ue,ne){U!==null&&R.isNodeMaterial&&U.setObject(ne,R),L===!0&&de.setState(R,ue,!1),R.transparent===!0&&R.side===It&&R.forceSinglePass===!1?(R.side=dn,R.needsUpdate=!0,mn(R,X,ne),R.side=fi,R.needsUpdate=!0,mn(R,X,ne),R.side=It):mn(R,X,ne)}this.compile=function(R,X,ue=null){ue===null&&(ue=R),U!==null&&U.renderStart(R,X,ue),S=he.get(ue),S.init(X),v.push(S),ue.traverseVisible(function(ie){ie.isLight&&ie.layers.test(X.layers)&&(S.pushLight(ie),ie.castShadow&&S.pushShadow(ie))}),R!==ue&&R.traverseVisible(function(ie){ie.isLight&&ie.layers.test(X.layers)&&(S.pushLight(ie),ie.castShadow&&S.pushShadow(ie))}),S.setupLights(),U!==null&&U.updateLights(S.state.lightsArray),oe=this.localClippingEnabled,L=de.init(this.clippingPlanes,oe),L===!0&&de.setGlobalState(this.clippingPlanes,X),U!==null&&Z.render(S.state.shadowsArray,ue,X);let ne=new Set;return R.traverse(function(ie){if(!(ie.isMesh||ie.isPoints||ie.isLine||ie.isSprite))return;let De=ie.material;if(De)if(Array.isArray(De))for(let We=0;We<De.length;We++){let Oe=De[We];cn(Oe,ue,X,ie),ne.add(Oe)}else cn(De,ue,X,ie),ne.add(De)}),S=v.pop(),U!==null&&U.renderEnd(),ne},this.compileAsync=function(R,X,ue=null){let ne=this.compile(R,X,ue);return new Promise(ie=>{function De(){if(ne.forEach(function(We){let ze=Se.get(We).currentProgram;(ze===void 0||ze.isReady())&&ne.delete(We)}),ne.size===0){ie(R);return}setTimeout(De,10)}H.get("KHR_parallel_shader_compile")!==null?De():setTimeout(De,10)})};let Kt=null;function nn(R){Kt&&Kt(R)}function Sn(){Bt.stop()}function Dn(){Bt.start()}let Bt=new Tp;Bt.setAnimationLoop(nn),typeof self<"u"&&Bt.setContext(self),this.setAnimationLoop=function(R){Kt=R,k.setAnimationLoop(R),R===null?Bt.stop():Bt.start()},k.addEventListener("sessionstart",Sn),k.addEventListener("sessionend",Dn),this.render=function(R,X){if(X!==void 0&&X.isCamera!==!0){it("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(w===!0)return;U!==null&&U.renderStart(R,X);let ue=k.enabled===!0&&k.isPresenting===!0,ne=A!==null&&(te===null||ue)&&A.begin(C,te);if(R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),k.enabled===!0&&k.isPresenting===!0&&(A===null||A.isCompositing()===!1)&&(k.cameraAutoUpdate===!0&&k.updateCamera(X),X=k.getCamera()),R.isScene===!0&&R.onBeforeRender(C,R,X,te),S=he.get(R,v.length),S.init(X),S.state.textureUnits=Le.getTextureUnits(),v.push(S),_e.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),X.isArrayCamera?le.setFromArrayCamera(X):Xe.setFromProjectionMatrix(_e,Vn,X.reversedDepth),oe=this.localClippingEnabled,L=de.init(this.clippingPlanes,oe),T=Ie.get(R,p.length),T.init(),p.push(T),this.info.render.frame++,k.enabled===!0&&k.isPresenting===!0){let We=C.xr.getDepthSensingMesh();We!==null&&vi(We,X,-1/0,C.sortObjects)}vi(R,X,0,C.sortObjects),T.finish(),U!==null&&U.updateLights(S.state.lightsArray),C.sortObjects===!0&&T.sort(ve,Ne),Ge=k.enabled===!1||k.isPresenting===!1||k.hasDepthSensing()===!1,Ge&&N.addToRenderList(T,R),this.info.autoReset===!0&&this.info.reset(),L===!0&&de.beginShadows();let ie=S.state.shadowsArray;if(Z.render(ie,R,X),L===!0&&de.endShadows(),(ne&&A.hasRenderPass())===!1){let We=T.opaque,Oe=T.transmissive;if(S.setupLights(),X.isArrayCamera){let ze=X.cameras;if(Oe.length>0)for(let Ze=0,ot=ze.length;Ze<ot;Ze++){let ft=ze[Ze];aa(We,Oe,R,ft)}Ge&&N.render(R);for(let Ze=0,ot=ze.length;Ze<ot;Ze++){let ft=ze[Ze];oa(T,R,ft,ft.viewport)}}else Oe.length>0&&aa(We,Oe,R,X),Ge&&N.render(R),oa(T,R,X)}te!==null&&K===0&&(Le.updateMultisampleRenderTarget(te),Le.updateRenderTargetMipmap(te)),ne&&A.end(C),R.isScene===!0&&R.onAfterRender(C,R,X),Ee.resetDefaultState(),q=-1,F=null,v.pop(),v.length>0?(S=v[v.length-1],Le.setTextureUnits(S.state.textureUnits),L===!0&&de.setGlobalState(C.clippingPlanes,S.state.camera)):S=null,p.pop(),p.length>0?T=p[p.length-1]:T=null,U!==null&&U.renderEnd()};function vi(R,X,ue,ne){if(R.visible===!1)return;if(R.layers.test(X.layers)){if(R.isGroup)ue=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(X);else if(R.isLight)S.pushLight(R),R.castShadow&&S.pushShadow(R);else if(R.isSprite){let We=X.isArrayCamera?le:Xe;if(!R.frustumCulled||R.intersectsFrustum(We)){ne&&Pe.setFromMatrixPosition(R.matrixWorld).applyMatrix4(_e);let Oe=me.update(R),ze=R.material;ze.visible&&T.push(R,Oe,ze,ue,Pe.z,null,X)}}else if(R.isMesh||R.isLine||R.isPoints){let We=X.isArrayCamera?le:Xe;if(!R.frustumCulled||R.intersectsFrustum(We)){let Oe=me.update(R),ze=R.material;if(ne&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),Pe.copy(R.boundingSphere.center)):(Oe.boundingSphere===null&&Oe.computeBoundingSphere(),Pe.copy(Oe.boundingSphere.center)),Pe.applyMatrix4(R.matrixWorld).applyMatrix4(_e)),Array.isArray(ze)){let Ze=Oe.groups;for(let ot=0,ft=Ze.length;ot<ft;ot++){let qe=Ze[ot],pt=ze[qe.materialIndex];pt&&pt.visible&&T.push(R,Oe,pt,ue,Pe.z,qe,X)}}else ze.visible&&T.push(R,Oe,ze,ue,Pe.z,null,X)}}}let De=R.children;for(let We=0,Oe=De.length;We<Oe;We++)vi(De[We],X,ue,ne)}function oa(R,X,ue,ne){let{opaque:ie,transmissive:De,transparent:We}=R;S.setupLightsView(ue),L===!0&&de.setGlobalState(C.clippingPlanes,ue),ne&&$.viewport(G.copy(ne)),ie.length>0&&jr(ie,X,ue),De.length>0&&jr(De,X,ue),We.length>0&&jr(We,X,ue),$.buffers.depth.setTest(!0),$.buffers.depth.setMask(!0),$.buffers.color.setMask(!0),$.setPolygonOffset(!1)}function aa(R,X,ue,ne){if((ue.isScene===!0?ue.overrideMaterial:null)!==null)return;if(S.state.transmissionRenderTarget[ne.id]===void 0){let qe=H.has("EXT_color_buffer_half_float")||H.has("EXT_color_buffer_float");S.state.transmissionRenderTarget[ne.id]=new Fn(1,1,{generateMipmaps:!0,type:qe?ii:Pn,minFilter:Wn,samples:Math.max(4,Me.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ut.workingColorSpace})}let De=S.state.transmissionRenderTarget[ne.id],We=ne.viewport||G;De.setSize(We.z*C.transmissionResolutionScale,We.w*C.transmissionResolutionScale);let Oe=C.getRenderTarget(),ze=C.getActiveCubeFace(),Ze=C.getActiveMipmapLevel();C.setRenderTarget(De),C.getClearColor(ae),be=C.getClearAlpha(),be<1&&C.setClearColor(16777215,.5),C.clear(),Ge&&N.render(ue);let ot=C.toneMapping;C.toneMapping=pi;let ft=ne.viewport;if(ne.viewport!==void 0&&(ne.viewport=void 0),S.setupLightsView(ne),L===!0&&de.setGlobalState(C.clippingPlanes,ne),jr(R,ue,ne),Le.updateMultisampleRenderTarget(De),Le.updateRenderTargetMipmap(De),H.has("WEBGL_multisampled_render_to_texture")===!1){let qe=!1;for(let pt=0,Gt=X.length;pt<Gt;pt++){let At=X[pt],{object:wt,geometry:gn,material:Ke,group:Tn}=At;if(Ke.side===It&&wt.layers.test(ne.layers)){let yt=Ke.side;Ke.side=dn,Ke.needsUpdate=!0,Qr(wt,ue,ne,gn,Ke,Tn),Ke.side=yt,Ke.needsUpdate=!0,qe=!0}}qe===!0&&(Le.updateMultisampleRenderTarget(De),Le.updateRenderTargetMipmap(De))}C.setRenderTarget(Oe,ze,Ze),C.setClearColor(ae,be),ft!==void 0&&(ne.viewport=ft),C.toneMapping=ot}function jr(R,X,ue){let ne=X.isScene===!0?X.overrideMaterial:null;for(let ie=0,De=R.length;ie<De;ie++){let We=R[ie],{object:Oe,geometry:ze,group:Ze}=We,ot=We.material;ot.allowOverride===!0&&ne!==null&&(ot=ne),Oe.layers.test(ue.layers)&&Qr(Oe,X,ue,ze,ot,Ze)}}function Qr(R,X,ue,ne,ie,De){U!==null&&ie.isNodeMaterial&&U.setObject(R,ie),R.onBeforeRender(C,X,ue,ne,ie,De),R.modelViewMatrix.multiplyMatrices(ue.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),ie.onBeforeRender(C,X,ue,ne,R,De),ie.transparent===!0&&ie.side===It&&ie.forceSinglePass===!1?(ie.side=dn,ie.needsUpdate=!0,C.renderBufferDirect(ue,X,ne,ie,R,De),ie.side=fi,ie.needsUpdate=!0,C.renderBufferDirect(ue,X,ne,ie,R,De),ie.side=It):C.renderBufferDirect(ue,X,ne,ie,R,De),R.onAfterRender(C,X,ue,ne,ie,De)}function eo(R){let X=0;for(let ue of R)ue.texture!==null&&X++;return X}function mn(R,X,ue){X.isScene!==!0&&(X=ke);let ne=Se.get(R),ie=S.state.lights,De=S.state.shadowsArray,We=ie.state.version,Oe=pe.getParameters(R,ie.state,De,X,ue,S.state.lightProbeGridArray),ze=pe.getProgramCacheKey(Oe),Ze=ne.programs;ne.environment=R.isMeshStandardMaterial||R.isMeshLambertMaterial||R.isMeshPhongMaterial?X.environment:null,ne.fog=X.fog;let ot=R.isMeshStandardMaterial||R.isMeshLambertMaterial&&!R.envMap||R.isMeshPhongMaterial&&!R.envMap;ne.envMap=P.get(R.envMap||ne.environment,ot),ne.envMapRotation=ne.environment!==null&&R.envMap===null?X.environmentRotation:R.envMapRotation,Ze===void 0&&(R.addEventListener("dispose",Fe),Ze=new Map,ne.programs=Ze,ne.programVariants=new Map);let ft=Ze.get(ze);if(ft!==void 0){if(ne.currentProgram===ft&&ne.lightsStateVersion===We)return $s(R,Oe),ft}else Oe.uniforms=pe.getUniforms(R),U!==null&&R.isNodeMaterial&&U.build(R,ue,Oe),R.onBeforeCompile(Oe,C),ft=pe.acquireProgram(Oe,ze),Ze.set(ze,ft),ne.uniforms=Oe.uniforms;let qe=ne.uniforms;return(!R.isShaderMaterial&&!R.isRawShaderMaterial||R.clipping===!0)&&(qe.clippingPlanes=de.uniform),$s(R,Oe),ne.needsLights=Xi(R),ne.lightsStateVersion=We,ne.needsLights&&(qe.ambientLightColor.value=ie.state.ambient,qe.lightProbe.value=ie.state.probe,qe.sunLights.value=ie.state.sun,qe.sunLightShadows.value=ie.state.sunShadow,qe.directionalLights.value=ie.state.directional,qe.directionalLightShadows.value=ie.state.directionalShadow,qe.spotLights.value=ie.state.spot,qe.spotLightShadows.value=ie.state.spotShadow,qe.rectAreaLights.value=ie.state.rectArea,qe.ltc_1.value=ie.state.rectAreaLTC1,qe.ltc_2.value=ie.state.rectAreaLTC2,qe.pointLights.value=ie.state.point,qe.pointLightShadows.value=ie.state.pointShadow,qe.hemisphereLights.value=ie.state.hemi,qe.sunShadowMatrix.value=ie.state.sunShadowMatrix,qe.sunShadowCascade.value=ie.state.sunShadowCascade,qe.directionalShadowMatrix.value=ie.state.directionalShadowMatrix,qe.spotLightMatrix.value=ie.state.spotLightMatrix,qe.spotLightMap.value=ie.state.spotLightMap,qe.pointShadowMatrix.value=ie.state.pointShadowMatrix),ne.numLightProbeGrids=eo(S.state.lightProbeGridArray),ne.currentProgram=ft,ne.uniformsList=null,ft}function ca(R,X,ue,ne,ie){let De=Se.get(R),We=De.currentProgram.id+","+ne+","+ie,Oe=De.programVariants.get(We);return Oe===void 0?(Oe=mn(R,X,ue),De.programVariants.set(We,Oe)):(De.currentProgram=Oe,De.uniformsList=null,De.outputColorSpace=ne,De.toneMapping=ie),Oe}function Js(R){if(R.uniformsList===null){let X=R.currentProgram.getUniforms();R.uniformsList=Br.seqWithValue(X.seq,R.uniforms)}return R.uniformsList}function $s(R,X){let ue=Se.get(R);ue.outputColorSpace=X.outputColorSpace,ue.batching=X.batching,ue.batchingColor=X.batchingColor,ue.instancing=X.instancing,ue.instancingColor=X.instancingColor,ue.instancingMorph=X.instancingMorph,ue.skinning=X.skinning,ue.morphTargets=X.morphTargets,ue.morphNormals=X.morphNormals,ue.morphColors=X.morphColors,ue.morphTargetsCount=X.morphTargetsCount,ue.numClippingPlanes=X.numClippingPlanes,ue.numIntersection=X.numClipIntersection,ue.vertexAlphas=X.vertexAlphas,ue.vertexTangents=X.vertexTangents,ue.toneMapping=X.toneMapping}function js(R,X,ue,ne,ie){X.isScene!==!0&&(X=ke),Le.resetTextureUnits();let De=X.fog,We=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial?X.environment:null,Oe=te===null?C.outputColorSpace:te.isXRRenderTarget===!0?te.texture.colorSpace:ut.workingColorSpace,ze=ne.isMeshStandardMaterial||ne.isMeshLambertMaterial&&!ne.envMap||ne.isMeshPhongMaterial&&!ne.envMap,Ze=P.get(ne.envMap||We,ze),ot=ne.vertexColors===!0&&!!ue.attributes.color&&ue.attributes.color.itemSize===4,ft=!!ue.attributes.tangent&&(!!ne.normalMap||ne.anisotropy>0),qe=!!ue.morphAttributes.position,pt=!!ue.morphAttributes.normal,Gt=!!ue.morphAttributes.color,At=pi;ne.toneMapped&&(te===null||te.isXRRenderTarget===!0)&&(At=C.toneMapping);let wt=ue.morphAttributes.position||ue.morphAttributes.normal||ue.morphAttributes.color,gn=wt!==void 0?wt.length:0,Ke=Se.get(ne),Tn=S.state.lights;if(L===!0&&(oe===!0||R!==F)){let Nt=R===F&&ne.id===q;de.setState(ne,R,Nt)}let yt=!1,_s=!1;ne.version===Ke.__version?Ke.needsLights&&Ke.lightsStateVersion!==Tn.state.version||ie.isBatchedMesh&&Ke.batching===!1||!ie.isBatchedMesh&&Ke.batching===!0||ie.isBatchedMesh&&Ke.batchingColor===!0&&ie._colorsTexture===null||ie.isBatchedMesh&&Ke.batchingColor===!1&&ie._colorsTexture!==null||ie.isInstancedMesh&&Ke.instancing===!1||!ie.isInstancedMesh&&Ke.instancing===!0||ie.isSkinnedMesh&&Ke.skinning===!1||!ie.isSkinnedMesh&&Ke.skinning===!0||ie.isInstancedMesh&&Ke.instancingColor===!0&&ie.instanceColor===null||ie.isInstancedMesh&&Ke.instancingColor===!1&&ie.instanceColor!==null||ie.isInstancedMesh&&Ke.instancingMorph===!0&&ie.morphTexture===null||ie.isInstancedMesh&&Ke.instancingMorph===!1&&ie.morphTexture!==null||Ke.envMap!==Ze||ne.fog===!0&&Ke.fog!==De||Ke.numClippingPlanes!==void 0&&(Ke.numClippingPlanes!==de.numPlanes||Ke.numIntersection!==de.numIntersection)||Ke.vertexAlphas!==ot||Ke.vertexTangents!==ft||Ke.morphTargets!==qe||Ke.morphNormals!==pt||Ke.morphColors!==Gt||Ke.morphTargetsCount!==gn||Ke.numLightProbeGrids!==eo(S.state.lightProbeGridArray)?yt=!0:(Ke.outputColorSpace!==Oe||Ke.toneMapping!==At)&&(_s=!0):(yt=!0,Ke.__version=ne.version);let xn=Ke.currentProgram;(yt===!0||_s===!0)&&(xn=_s===!0?ca(ne,X,ie,Oe,At):mn(ne,X,ie),U&&ne.isNodeMaterial&&U.onUpdateProgram(ne,xn,Ke));let ua=!1,qi=!1,ys=!1,xt=xn.getUniforms(),ln=Ke.uniforms;if($.useProgram(xn.program)&&(ua=!0,qi=!0,ys=!0),ne.id!==q&&(q=ne.id,qi=!0),ua||F!==R){$.buffers.depth.getReversed()&&R.reversedDepth!==!0&&(R._reversedDepth=!0,R.updateProjectionMatrix()),xt.setValue(B,"projectionMatrix",R.projectionMatrix),xt.setValue(B,"viewMatrix",R.matrixWorldInverse);let sn=xt.map.cameraPosition;sn!==void 0&&sn.setValue(B,Re.setFromMatrixPosition(R.matrixWorld)),Me.logarithmicDepthBuffer&&xt.setValue(B,"logDepthBufFC",2/(Math.log(R.far+1)/Math.LN2)),(ne.isMeshPhongMaterial||ne.isMeshToonMaterial||ne.isMeshLambertMaterial||ne.isMeshBasicMaterial||ne.isMeshStandardMaterial||ne.isShaderMaterial)&&xt.setValue(B,"isOrthographic",R.isOrthographicCamera===!0),F!==R&&(F=R,qi=!0,ys=!0)}if(Ke.needsLights&&(Tn.state.sunShadowMap.length>0&&xt.setValue(B,"sunShadowMap",Tn.state.sunShadowMap,Le),Tn.state.directionalShadowMap.length>0&&xt.setValue(B,"directionalShadowMap",Tn.state.directionalShadowMap,Le),Tn.state.spotShadowMap.length>0&&xt.setValue(B,"spotShadowMap",Tn.state.spotShadowMap,Le),Tn.state.pointShadowMap.length>0&&xt.setValue(B,"pointShadowMap",Tn.state.pointShadowMap,Le)),ie.isSkinnedMesh){xt.setOptional(B,ie,"bindMatrix"),xt.setOptional(B,ie,"bindMatrixInverse");let Nt=ie.skeleton;Nt&&(Nt.boneTexture===null&&Nt.computeBoneTexture(),xt.setValue(B,"boneTexture",Nt.boneTexture,Le))}ie.isBatchedMesh&&(xt.setOptional(B,ie,"batchingTexture"),xt.setValue(B,"batchingTexture",ie._matricesTexture,Le),xt.setOptional(B,ie,"batchingIdTexture"),xt.setValue(B,"batchingIdTexture",ie._indirectTexture,Le),xt.setOptional(B,ie,"batchingColorTexture"),ie._colorsTexture!==null&&xt.setValue(B,"batchingColorTexture",ie._colorsTexture,Le));let jn=ue.morphAttributes;if((jn.position!==void 0||jn.normal!==void 0||jn.color!==void 0)&&se.update(ie,ue,xn),(qi||Ke.receiveShadow!==ie.receiveShadow)&&(Ke.receiveShadow=ie.receiveShadow,xt.setValue(B,"receiveShadow",ie.receiveShadow)),(ne.isMeshStandardMaterial||ne.isMeshLambertMaterial||ne.isMeshPhongMaterial)&&ne.envMap===null&&X.environment!==null&&(ln.envMapIntensity.value=X.environmentIntensity),ln.dfgLUT!==void 0&&(ln.dfgLUT.value=Gv()),qi){if(xt.setValue(B,"toneMappingExposure",C.toneMappingExposure),Ke.needsLights&&Qs(ln,ys),De&&ne.fog===!0&&Ce.refreshFogUniforms(ln,De),Ce.refreshMaterialUniforms(ln,ne,J,Y,S.state.transmissionRenderTarget[R.id]),Ke.needsLights&&Ke.numLightProbeGrids>0){let Nt=_,sn=0;for(let Mi of S.state.lightProbeGridArray)Mi.texture!==null&&(Nt.textures[sn]=Mi.texture,Nt.min[sn]=Mi.boundingBox.min,Nt.max[sn]=Mi.boundingBox.max,Nt.resolution[sn]=Mi.resolution,sn++);for(let Mi in Nt)Nt[Mi].length=sn;ln.probesSH.value=Nt.textures,ln.probesMin.value=Nt.min,ln.probesMax.value=Nt.max,ln.probesResolution.value=Nt.resolution}Br.upload(B,Js(Ke),ln,Le)}if(ne.isShaderMaterial&&ne.uniformsNeedUpdate===!0&&(Br.upload(B,Js(Ke),ln,Le),ne.uniformsNeedUpdate=!1),ne.isSpriteMaterial&&xt.setValue(B,"center",ie.center),xt.setValue(B,"modelViewMatrix",ie.modelViewMatrix),xt.setValue(B,"normalMatrix",ie.normalMatrix),xt.setValue(B,"modelMatrix",ie.matrixWorld),ne.uniformsGroups!==void 0){let Nt=ne.uniformsGroups;for(let sn=0,Mi=Nt.length;sn<Mi;sn++){let Sd=Nt[sn];Ue.update(Sd,xn),Ue.bind(Sd,xn)}}return xn}function Qs(R,X){R.ambientLightColor.needsUpdate=X,R.lightProbe.needsUpdate=X,R.sunLights.needsUpdate=X,R.sunLightShadows.needsUpdate=X,R.directionalLights.needsUpdate=X,R.directionalLightShadows.needsUpdate=X,R.pointLights.needsUpdate=X,R.pointLightShadows.needsUpdate=X,R.spotLights.needsUpdate=X,R.spotLightShadows.needsUpdate=X,R.rectAreaLights.needsUpdate=X,R.hemisphereLights.needsUpdate=X}function Xi(R){return R.isMeshLambertMaterial||R.isMeshToonMaterial||R.isMeshPhongMaterial||R.isMeshStandardMaterial||R.isShadowMaterial||R.isShaderMaterial&&R.lights===!0}this.getActiveCubeFace=function(){return W},this.getActiveMipmapLevel=function(){return K},this.getRenderTarget=function(){return te},this.setRenderTargetTextures=function(R,X,ue){let ne=Se.get(R);ne.__autoAllocateDepthBuffer=R.resolveDepthBuffer===!1,ne.__autoAllocateDepthBuffer===!1&&(ne.__useRenderToTexture=!1),Se.get(R.texture).__webglTexture=X,Se.get(R.depthTexture).__webglTexture=ne.__autoAllocateDepthBuffer?void 0:ue,ne.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(R,X){let ue=Se.get(R);ue.__webglFramebuffer=X,ue.__useDefaultFramebuffer=X===void 0},this.setRenderTarget=function(R,X=0,ue=0){te=R,W=X,K=ue;let ne=null,ie=!1,De=!1;if(R){let Oe=Se.get(R);if(Oe.__useDefaultFramebuffer!==void 0){$.bindFramebuffer(B.FRAMEBUFFER,Oe.__webglFramebuffer),G.copy(R.viewport),ce.copy(R.scissor),Te=R.scissorTest,$.viewport(G),$.scissor(ce),$.setScissorTest(Te),q=-1;return}else if(Oe.__webglFramebuffer===void 0)Le.setupRenderTarget(R);else if(Oe.__hasExternalTextures)Le.rebindTextures(R,Se.get(R.texture).__webglTexture,Se.get(R.depthTexture).__webglTexture);else if(R.depthBuffer){let ot=R.depthTexture;if(Oe.__boundDepthTexture!==ot){if(ot!==null&&Se.has(ot)&&(R.width!==ot.image.width||R.height!==ot.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Le.setupDepthRenderbuffer(R)}}let ze=R.texture;(ze.isData3DTexture||ze.isDataArrayTexture||ze.isCompressedArrayTexture)&&(De=!0);let Ze=Se.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(Array.isArray(Ze[X])?ne=Ze[X][ue]:ne=Ze[X],ie=!0):R.samples>0&&Le.useMultisampledRTT(R)===!1?ne=Se.get(R).__webglMultisampledFramebuffer:Array.isArray(Ze)?ne=Ze[ue]:ne=Ze,G.copy(R.viewport),ce.copy(R.scissor),Te=R.scissorTest}else G.copy(j).multiplyScalar(J).floor(),ce.copy(Ve).multiplyScalar(J).floor(),Te=$e;if(ue!==0&&(ne=O),$.bindFramebuffer(B.FRAMEBUFFER,ne)&&$.drawBuffers(R,ne),$.viewport(G),$.scissor(ce),$.setScissorTest(Te),ie){let Oe=Se.get(R.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_CUBE_MAP_POSITIVE_X+X,Oe.__webglTexture,ue)}else if(De){let Oe=X;for(let ze=0;ze<R.textures.length;ze++){let Ze=Se.get(R.textures[ze]);B.framebufferTextureLayer(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0+ze,Ze.__webglTexture,ue,Oe)}}else if(R!==null&&ue!==0){let Oe=Se.get(R.texture);B.framebufferTexture2D(B.FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,Oe.__webglTexture,ue)}q=-1};function la(R){let X=Se.get(R);return(X.__readFormat!==R.format||X.__readType!==R.type)&&(X.__readFormat=R.format,X.__readType=R.type,X.__formatReadable=Me.textureFormatReadable(R.format),X.__typeReadable=Me.textureTypeReadable(R.type)),X}this.readRenderTargetPixels=function(R,X,ue,ne,ie,De,We,Oe=0){if(!(R&&R.isWebGLRenderTarget)){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let ze=Se.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&We!==void 0&&(ze=ze[We],Array.isArray(ze)&&(ze=ze[0])),ze){$.bindFramebuffer(B.FRAMEBUFFER,ze);try{let Ze=R.textures[Oe],ot=Ze.format,ft=Ze.type;R.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Oe);let qe=la(Ze);if(qe.__formatReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(qe.__typeReadable===!1){it("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}X>=0&&X<=R.width-ne&&ue>=0&&ue<=R.height-ie&&B.readPixels(X,ue,ne,ie,ge.convert(ot),ge.convert(ft),De)}finally{let Ze=te!==null?Se.get(te).__webglFramebuffer:null;$.bindFramebuffer(B.FRAMEBUFFER,Ze)}}},this.readRenderTargetPixelsAsync=async function(R,X,ue,ne,ie,De,We,Oe=0){if(!(R&&R.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let ze=Se.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&We!==void 0&&(ze=ze[We],Array.isArray(ze)&&(ze=ze[0])),ze)if(X>=0&&X<=R.width-ne&&ue>=0&&ue<=R.height-ie){$.bindFramebuffer(B.FRAMEBUFFER,ze);let Ze=R.textures[Oe],ot=Ze.format,ft=Ze.type;R.textures.length>1&&B.readBuffer(B.COLOR_ATTACHMENT0+Oe);let qe=la(Ze);if(qe.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(qe.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let pt=B.createBuffer();B.bindBuffer(B.PIXEL_PACK_BUFFER,pt),B.bufferData(B.PIXEL_PACK_BUFFER,De.byteLength,B.STREAM_READ),B.readPixels(X,ue,ne,ie,ge.convert(ot),ge.convert(ft),0),B.bindBuffer(B.PIXEL_PACK_BUFFER,null);let Gt=te!==null?Se.get(te).__webglFramebuffer:null;$.bindFramebuffer(B.FRAMEBUFFER,Gt);let At=B.fenceSync(B.SYNC_GPU_COMMANDS_COMPLETE,0);return B.flush(),await $f(B,At,4),B.bindBuffer(B.PIXEL_PACK_BUFFER,pt),B.getBufferSubData(B.PIXEL_PACK_BUFFER,0,De),B.bindBuffer(B.PIXEL_PACK_BUFFER,null),B.deleteBuffer(pt),B.deleteSync(At),De}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(R,X=null,ue=0){let ne=Math.pow(2,-ue),ie=Math.floor(R.image.width*ne),De=Math.floor(R.image.height*ne),We=X!==null?X.x:0,Oe=X!==null?X.y:0;Le.setTexture2D(R,0),B.copyTexSubImage2D(B.TEXTURE_2D,ue,0,0,We,Oe,ie,De),$.unbindTexture()},this.copyTextureToTexture=function(R,X,ue=null,ne=null,ie=0,De=0){let We,Oe,ze,Ze,ot,ft,qe,pt,Gt,At=R.isCompressedTexture?R.mipmaps[De]:R.image;if(ue!==null)We=ue.max.x-ue.min.x,Oe=ue.max.y-ue.min.y,ze=ue.isBox3?ue.max.z-ue.min.z:1,Ze=ue.min.x,ot=ue.min.y,ft=ue.isBox3?ue.min.z:0;else{let xt=Math.pow(2,-ie);We=Math.floor(At.width*xt),Oe=Math.floor(At.height*xt),R.isDataArrayTexture?ze=At.depth:R.isData3DTexture?ze=Math.floor(At.depth*xt):ze=1,Ze=0,ot=0,ft=0}ne!==null?(qe=ne.x,pt=ne.y,Gt=ne.z):(qe=0,pt=0,Gt=0);let wt=ge.convert(X.format),gn=ge.convert(X.type),Ke;X.isData3DTexture?(Le.setTexture3D(X,0),Ke=B.TEXTURE_3D):X.isDataArrayTexture||X.isCompressedArrayTexture?(Le.setTexture2DArray(X,0),Ke=B.TEXTURE_2D_ARRAY):(Le.setTexture2D(X,0),Ke=B.TEXTURE_2D),$.activeTexture(B.TEXTURE0),$.pixelStorei(B.UNPACK_FLIP_Y_WEBGL,X.flipY),$.pixelStorei(B.UNPACK_PREMULTIPLY_ALPHA_WEBGL,X.premultiplyAlpha),$.pixelStorei(B.UNPACK_ALIGNMENT,X.unpackAlignment);let Tn=$.getParameter(B.UNPACK_ROW_LENGTH),yt=$.getParameter(B.UNPACK_IMAGE_HEIGHT),_s=$.getParameter(B.UNPACK_SKIP_PIXELS),xn=$.getParameter(B.UNPACK_SKIP_ROWS),ua=$.getParameter(B.UNPACK_SKIP_IMAGES);$.pixelStorei(B.UNPACK_ROW_LENGTH,At.width),$.pixelStorei(B.UNPACK_IMAGE_HEIGHT,At.height),$.pixelStorei(B.UNPACK_SKIP_PIXELS,Ze),$.pixelStorei(B.UNPACK_SKIP_ROWS,ot),$.pixelStorei(B.UNPACK_SKIP_IMAGES,ft);let qi=R.isDataArrayTexture||R.isData3DTexture,ys=X.isDataArrayTexture||X.isData3DTexture;if(R.isDepthTexture){let xt=Se.get(R),ln=Se.get(X),jn=Se.get(xt.__renderTarget),Nt=Se.get(ln.__renderTarget);$.bindFramebuffer(B.READ_FRAMEBUFFER,jn.__webglFramebuffer),$.bindFramebuffer(B.DRAW_FRAMEBUFFER,Nt.__webglFramebuffer);for(let sn=0;sn<ze;sn++)qi&&(B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Se.get(R).__webglTexture,ie,ft+sn),B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,Se.get(X).__webglTexture,De,Gt+sn)),B.blitFramebuffer(Ze,ot,Ze+We,ot+Oe,qe,pt,qe+We,pt+Oe,B.DEPTH_BUFFER_BIT,B.NEAREST);$.bindFramebuffer(B.READ_FRAMEBUFFER,null),$.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else if(ie!==0||R.isRenderTargetTexture||Se.has(R)){let xt=Se.get(R),ln=Se.get(X);$.bindFramebuffer(B.READ_FRAMEBUFFER,I),$.bindFramebuffer(B.DRAW_FRAMEBUFFER,z);for(let jn=0;jn<ze;jn++)qi?B.framebufferTextureLayer(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,xt.__webglTexture,ie,ft+jn):B.framebufferTexture2D(B.READ_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,xt.__webglTexture,ie),ys?B.framebufferTextureLayer(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,ln.__webglTexture,De,Gt+jn):B.framebufferTexture2D(B.DRAW_FRAMEBUFFER,B.COLOR_ATTACHMENT0,B.TEXTURE_2D,ln.__webglTexture,De),ie!==0?B.blitFramebuffer(Ze,ot,Ze+We,ot+Oe,qe,pt,qe+We,pt+Oe,B.COLOR_BUFFER_BIT,B.NEAREST):ys?B.copyTexSubImage3D(Ke,De,qe,pt,Gt+jn,Ze,ot,We,Oe):B.copyTexSubImage2D(Ke,De,qe,pt,Ze,ot,We,Oe);$.bindFramebuffer(B.READ_FRAMEBUFFER,null),$.bindFramebuffer(B.DRAW_FRAMEBUFFER,null)}else ys?R.isDataTexture||R.isData3DTexture?B.texSubImage3D(Ke,De,qe,pt,Gt,We,Oe,ze,wt,gn,At.data):X.isCompressedArrayTexture?B.compressedTexSubImage3D(Ke,De,qe,pt,Gt,We,Oe,ze,wt,At.data):B.texSubImage3D(Ke,De,qe,pt,Gt,We,Oe,ze,wt,gn,At):R.isDataTexture?B.texSubImage2D(B.TEXTURE_2D,De,qe,pt,We,Oe,wt,gn,At.data):R.isCompressedTexture?B.compressedTexSubImage2D(B.TEXTURE_2D,De,qe,pt,At.width,At.height,wt,At.data):B.texSubImage2D(B.TEXTURE_2D,De,qe,pt,We,Oe,wt,gn,At);$.pixelStorei(B.UNPACK_ROW_LENGTH,Tn),$.pixelStorei(B.UNPACK_IMAGE_HEIGHT,yt),$.pixelStorei(B.UNPACK_SKIP_PIXELS,_s),$.pixelStorei(B.UNPACK_SKIP_ROWS,xn),$.pixelStorei(B.UNPACK_SKIP_IMAGES,ua),De===0&&X.generateMipmaps===!0&&X.mipmapsAutoUpdate===!0&&B.generateMipmap(Ke),$.unbindTexture()},this.initRenderTarget=function(R){Se.get(R).__webglFramebuffer===void 0&&Le.setupRenderTarget(R)},this.initTexture=function(R){R.isCubeTexture?Le.setTextureCube(R,0):R.isData3DTexture?Le.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?Le.setTexture2DArray(R,0):Le.setTexture2D(R,0),$.unbindTexture()},this.resetState=function(){W=0,K=0,te=null,$.reset(),Ee.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Vn}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ut._getDrawingBufferColorSpace(e),t.unpackColorSpace=ut._getUnpackColorSpace()}};function Op(i,e=!1){let t=i[0].index!==null,n=new Set(Object.keys(i[0].attributes)),s=new Set(Object.keys(i[0].morphAttributes)),r={},o={},a=i[0].morphTargetsRelative,c=new Ot;c.morphTargetsRelative=a;let l=0;for(let u=0;u<i.length;++u){let f=i[u],h=0,d=0;if(t!==(f.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let x in f.attributes){if(!n.has(x))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have compatible attributes; make sure "'+x+'" attribute exists among all geometries, or in none of them.'),null;r[x]===void 0&&(r[x]=[]),r[x].push(f.attributes[x]),h++}if(h!==n.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of attributes."),null;if(a!==f.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let x in f.morphAttributes){if(!s.has(x))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+".  .morphAttributes must be consistent throughout all geometries."),null;if(f.morphAttributes[x].length!==i[0].morphAttributes[x].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+'. All geometries must have the same number of morph targets for the "'+x+'" morph attribute.'),null;o[x]===void 0&&(o[x]=[]),o[x].push(f.morphAttributes[x]),d++}if(d!==s.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". Make sure all geometries have the same number of morph attributes."),null;if(e){let x;if(t)x=f.index.count;else if(f.attributes.position!==void 0)x=f.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+u+". The geometry must have either an index or a position attribute"),null;c.addGroup(l,x,u),l+=x}}if(t){let u=0,f=[];for(let h=0;h<i.length;++h){let d=i[h].index;for(let x=0;x<d.count;++x)f.push(d.getX(x)+u);u+=i[h].attributes.position.count}c.setIndex(f)}for(let u in r){let f=Up(r[u]);if(!f)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" attribute."),null;c.setAttribute(u,f)}for(let u in o){let f=o[u][0].length;if(f!==0){c.morphAttributes=c.morphAttributes||{},c.morphAttributes[u]=[];for(let h=0;h<f;++h){let d=[];for(let y=0;y<o[u].length;++y)d.push(o[u][y][h]);let x=Up(d);if(!x)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+u+" morphAttribute."),null;c.morphAttributes[u].push(x)}}}return c}function Up(i){let e,t,n,s=-1,r=0;for(let l=0;l<i.length;++l){let u=i[l];if(e===void 0&&(e=u.array.constructor),e!==u.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(t===void 0&&(t=u.itemSize),t!==u.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(n===void 0&&(n=u.normalized),n!==u.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(s===-1&&(s=u.gpuType),s!==u.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;r+=u.count*t}let o=new e(r),a=new on(o,t,n),c=0;for(let l=0;l<i.length;++l){let u=i[l];if(u.isInterleavedBufferAttribute){let f=c/t;for(let h=0,d=u.count;h<d;h++)for(let x=0;x<t;x++){let y=u.getComponent(h,x);a.setComponent(h+f,x,y)}}else o.set(u.array,c);c+=u.count*t}return s!==void 0&&(a.gpuType=s),a}function fh(i,e){if(e===Vu)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),i;if(e===Fr||e===Ko){let t=i.getIndex();if(t===null){let r=[],o=i.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);i.setIndex(r),t=i.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),i}let n=t.count-2,s=[];if(e===Fr)for(let r=1;r<=n;r++)s.push(t.getX(0)),s.push(t.getX(r)),s.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(s.push(t.getX(r)),s.push(t.getX(r+1)),s.push(t.getX(r+2))):(s.push(t.getX(r+2)),s.push(t.getX(r+1)),s.push(t.getX(r)));return s.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),i.setIndex(s),i.clearGroups(),i}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),i}function Fp(i){let e=new Map,t=new Map,n=i.clone();return Bp(i,n,function(s,r){e.set(r,s),t.set(s,r)}),n.traverse(function(s){if(!s.isSkinnedMesh)return;let r=s,o=e.get(s),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(c){return t.get(c)}),r.bind(r.skeleton,r.bindMatrix)}),n}function Bp(i,e,t){t(i,e);for(let n=0;n<i.children.length;n++)Bp(i.children[n],e.children[n],t)}var cl=class extends di{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new vh(t)}),this.register(function(t){return new Mh(t)}),this.register(function(t){return new bh(t)}),this.register(function(t){return new Ph(t)}),this.register(function(t){return new Lh(t)}),this.register(function(t){return new Nh(t)}),this.register(function(t){return new Th(t)}),this.register(function(t){return new Eh(t)}),this.register(function(t){return new wh(t)}),this.register(function(t){return new Ah(t)}),this.register(function(t){return new yh(t)}),this.register(function(t){return new Rh(t)}),this.register(function(t){return new Sh(t)}),this.register(function(t){return new Ih(t)}),this.register(function(t){return new Ch(t)}),this.register(function(t){return new xh(t)}),this.register(function(t){return new ll(t,ht.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new ll(t,ht.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Dh(t)})}load(e,t,n,s){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let l=Fi.extractUrlBase(e);o=Fi.resolveURL(l,this.path)}else o=Fi.extractUrlBase(e);this.manager.itemStart(e);let a=function(l){s?s(l):console.error(l),r.manager.itemError(e),r.manager.itemEnd(e)},c=new Cr(this.manager);c.setPriority(this.priority),c.setCache(this.cache),c.setPath(this.path),c.setResponseType("arraybuffer"),c.setRequestHeader(this.requestHeader),c.setWithCredentials(this.withCredentials),c.load(e,function(l){try{r.parse(l,o,function(u){t(u),r.manager.itemEnd(e)},a)}catch(u){a(u)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,s){let r,o={},a={},c=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(c.decode(new Uint8Array(e,0,4))===Gp){try{o[ht.KHR_BINARY_GLTF]=new Uh(e)}catch(f){s&&s(f);return}r=JSON.parse(o[ht.KHR_BINARY_GLTF].content)}else r=JSON.parse(c.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){s&&s(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let l=new Vh(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});l.fileLoader.setRequestHeader(this.requestHeader);for(let u=0;u<this.pluginCallbacks.length;u++){let f=this.pluginCallbacks[u](l);f.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[f.name]=f,o[f.name]=!0}if(r.extensionsUsed)for(let u=0;u<r.extensionsUsed.length;++u){let f=r.extensionsUsed[u],h=r.extensionsRequired||[];switch(f){case ht.KHR_MATERIALS_UNLIT:o[f]=new _h;break;case ht.KHR_DRACO_MESH_COMPRESSION:o[f]=new Oh(r,this.dracoLoader);break;case ht.KHR_TEXTURE_TRANSFORM:o[f]=new Fh;break;case ht.KHR_MESH_QUANTIZATION:o[f]=new Bh;break;default:h.indexOf(f)>=0&&a[f]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+f+'".')}}l.setExtensions(o),l.setPlugins(a),l.parse(n,s)}parseAsync(e,t){let n=this;return new Promise(function(s,r){n.parse(e,t,s,r)})}};function Wv(){let i={};return{get:function(e){return i[e]},add:function(e,t){i[e]=t},remove:function(e){delete i[e]},removeAll:function(){i={}}}}function Ut(i,e,t){let n=i.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var ht={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},xh=class{constructor(e){this.parser=e,this.name=ht.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,s=t.length;n<s;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,s=t.cache.get(n);if(s)return s;let r=t.json,c=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],l,u=new Qe(16777215);c.color!==void 0&&u.setRGB(c.color[0],c.color[1],c.color[2],wn);let f=c.range!==void 0?c.range:0;switch(c.type){case"directional":l=new as(u),l.target.position.set(0,0,-1),l.add(l.target);break;case"point":l=new Ds(u),l.distance=f;break;case"spot":l=new Ns(u),l.distance=f,c.spot=c.spot||{},c.spot.innerConeAngle=c.spot.innerConeAngle!==void 0?c.spot.innerConeAngle:0,c.spot.outerConeAngle=c.spot.outerConeAngle!==void 0?c.spot.outerConeAngle:Math.PI/4,l.angle=c.spot.outerConeAngle,l.penumbra=1-c.spot.innerConeAngle/c.spot.outerConeAngle,l.target.position.set(0,0,-1),l.add(l.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+c.type)}return l.position.set(0,0,0),_i(l,c),c.intensity!==void 0&&(l.intensity=c.intensity),l.name=t.createUniqueName(c.name||"light_"+e),s=Promise.resolve(l),t.cache.add(n,s),s}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(c){return n._getNodeRef(t.cache,a,c)})}},_h=class{constructor(){this.name=ht.KHR_MATERIALS_UNLIT}getMaterialType(){return bt}extendParams(e,t,n){let s=[];e.color=new Qe(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],wn),e.opacity=o[3]}r.baseColorTexture!==void 0&&s.push(n.assignTexture(e,"map",r.baseColorTexture,Rt))}return Promise.all(s)}},yh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},vh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(s.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Ye(r,r)}return Promise.all(s)}},Mh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(s)}},bh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Sh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(s)}},Th=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_SHEEN}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];if(t.sheenColor=new Qe(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],wn)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,Rt)),n.sheenRoughnessTexture!==void 0&&s.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(s)}},Eh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&s.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(s)}},wh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_VOLUME}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&s.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new Qe().setRGB(r[0],r[1],r[2],wn),Promise.all(s)}},Ah=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_IOR}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Rh=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new Qe().setRGB(r[0],r[1],r[2],wn),n.specularColorTexture!==void 0&&s.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,Rt)),Promise.all(s)}},Ch=class{constructor(e){this.parser=e,this.name=ht.EXT_MATERIALS_BUMP}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&s.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(s)}},Ih=class{constructor(e){this.parser=e,this.name=ht.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Ut(this.parser,e,this.name)!==null?Rn:null}extendMaterialParams(e,t){let n=Ut(this.parser,e,this.name);if(n===null)return Promise.resolve();let s=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&s.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(s)}},Ph=class{constructor(e){this.parser=e,this.name=ht.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,s=n.textures[e];if(!s.extensions||!s.extensions[this.name])return null;let r=s.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Lh=class{constructor(e){this.parser=e,this.name=ht.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},Nh=class{constructor(e){this.parser=e,this.name=ht.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,s=n.json,r=s.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=s.images[o.source],c=n.textureLoader;if(a.uri){let l=n.options.manager.getHandler(a.uri);l!==null&&(c=l)}return n.loadTextureImage(e,o.source,c)}},ll=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let s=n.extensions[this.name],r=this.parser.getDependency("buffer",s.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let c=s.byteOffset||0,l=s.byteLength||0,u=s.count,f=s.byteStride,h=new Uint8Array(a,c,l);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(u,f,h,s.mode,s.filter).then(function(d){return d.buffer}):o.ready.then(function(){let d=new ArrayBuffer(u*f);return o.decodeGltfBuffer(new Uint8Array(d),u,f,h,s.mode,s.filter),d})})}else return null}},Dh=class{constructor(e){this.name=ht.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let s=t.meshes[n.mesh];for(let l of s.primitives)if(l.mode!==Kn.TRIANGLES&&l.mode!==Kn.TRIANGLE_STRIP&&l.mode!==Kn.TRIANGLE_FAN&&l.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],c={};for(let l in o)a.push(this.parser.getDependency("accessor",o[l]).then(u=>(c[l]=u,c[l])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(l=>{let u=l.pop(),f=u.isGroup?u.children:[u],h=l[0].count,d=[];for(let x of f){let y=new rt,g=new D,m=new Jt,M=new D(1,1,1),b=new Cs(x.geometry,x.material,h);for(let T=0;T<h;T++)c.TRANSLATION&&g.fromBufferAttribute(c.TRANSLATION,T),c.ROTATION&&m.fromBufferAttribute(c.ROTATION,T),c.SCALE&&M.fromBufferAttribute(c.SCALE,T),b.setMatrixAt(T,y.compose(g,m,M));let _=null;for(let T in c)if(T==="_COLOR_0"){let S=c[T];b.instanceColor=new Ii(S.array,S.itemSize,S.normalized)}else if(T!=="TRANSLATION"&&T!=="ROTATION"&&T!=="SCALE"){if(_===null){let p=b.geometry;_=new Ot,_.name=p.name;for(let v in p.attributes)_.setAttribute(v,p.attributes[v]);for(let v in p.morphAttributes)_.morphAttributes[v]=p.morphAttributes[v];p.index!==null&&_.setIndex(p.index),_.morphTargetsRelative=p.morphTargetsRelative;for(let v of p.groups)_.addGroup(v.start,v.count,v.materialIndex);p.boundingBox!==null&&(_.boundingBox=p.boundingBox.clone()),p.boundingSphere!==null&&(_.boundingSphere=p.boundingSphere.clone()),_.drawRange.start=p.drawRange.start,_.drawRange.count=p.drawRange.count,_.userData=Object.assign({},p.userData),b.geometry=_}let S=c[T];_.setAttribute(T,new Ii(S.array,S.itemSize,S.normalized))}Ct.prototype.copy.call(b,x),this.parser.assignFinalMaterial(b),d.push(b)}return u.isGroup?(u.clear(),u.add(...d),u):d[0]}))}},Gp="glTF",Qo=12,kp={JSON:1313821514,BIN:5130562},Uh=class{constructor(e){this.name=ht.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Qo),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==Gp)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let s=this.header.length-Qo,r=new DataView(e,Qo),o=0;for(;o<s;){let a=r.getUint32(o,!0);o+=4;let c=r.getUint32(o,!0);if(o+=4,c===kp.JSON){let l=new Uint8Array(e,Qo+o,a);this.content=n.decode(l)}else if(c===kp.BIN){let l=Qo+o;this.body=e.slice(l,l+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Oh=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ht.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,s=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},c={},l={};for(let u in o){let f=Hh[u]||u.toLowerCase();a[f]=o[u]}for(let u in e.attributes){let f=Hh[u]||u.toLowerCase();if(o[u]!==void 0){let h=n.accessors[e.attributes[u]],d=zr[h.componentType];l[f]=d.name,c[f]=h.normalized===!0}}return t.getDependency("bufferView",r).then(function(u){return new Promise(function(f,h){s.decodeDracoFile(u,function(d){for(let x in d.attributes){let y=d.attributes[x],g=c[x];g!==void 0&&(y.normalized=g)}f(d)},a,l,wn,h)})})}},Fh=class{constructor(){this.name=ht.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),s=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*s,e.offset.x,-e.repeat.x*s,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Bh=class{constructor(){this.name=ht.KHR_MESH_QUANTIZATION}},ul=class extends hi{constructor(e,t,n,s){super(e,t,n,s)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=e*s*3+s;for(let o=0;o!==s;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=a*2,l=a*3,u=s-t,f=(n-t)/u,h=f*f,d=h*f,x=e*l,y=x-l,g=-2*d+3*h,m=d-h,M=1-g,b=m-h+f;for(let _=0;_!==a;_++){let T=o[y+_+a],S=o[y+_+c]*u,p=o[x+_+a],v=o[x+_]*u;r[_]=M*T+b*S+g*p+m*v}return r}},Xv=new Jt,kh=class extends ul{interpolate_(e,t,n,s){let r=super.interpolate_(e,t,n,s);return Xv.fromArray(r).normalize().toArray(r),r}},Kn={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},zr={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Hp={9728:kt,9729:Zt,9984:_c,9985:Ur,9986:Hs,9987:Wn},zp={33071:zn,33648:gr,10497:es},ph={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Hh={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},us={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},qv={CUBICSPLINE:void 0,LINEAR:ws,STEP:Es},mh={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Kv(i){return i.DefaultMaterial===void 0&&(i.DefaultMaterial=new Lt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:fi})),i.DefaultMaterial}function Gs(i,e,t){for(let n in t.extensions)i[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function _i(i,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(i.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Yv(i,e,t){let n=!1,s=!1,r=!1;for(let l=0,u=e.length;l<u;l++){let f=e[l];if(f.POSITION!==void 0&&(n=!0),f.NORMAL!==void 0&&(s=!0),f.COLOR_0!==void 0&&(r=!0),n&&s&&r)break}if(!n&&!s&&!r)return Promise.resolve(i);let o=[],a=[],c=[];for(let l=0,u=e.length;l<u;l++){let f=e[l];if(n){let h=f.POSITION!==void 0?t.getDependency("accessor",f.POSITION):i.attributes.position;o.push(h)}if(s){let h=f.NORMAL!==void 0?t.getDependency("accessor",f.NORMAL):i.attributes.normal;a.push(h)}if(r){let h=f.COLOR_0!==void 0?t.getDependency("accessor",f.COLOR_0):i.attributes.color;c.push(h)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c)]).then(function(l){let u=l[0],f=l[1],h=l[2];return n&&(i.morphAttributes.position=u),s&&(i.morphAttributes.normal=f),r&&(i.morphAttributes.color=h),i.morphTargetsRelative=!0,i})}function Zv(i,e){if(i.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)i.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(i.morphTargetInfluences.length===t.length){i.morphTargetDictionary={};for(let n=0,s=t.length;n<s;n++)i.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Jv(i){let e,t=i.extensions&&i.extensions[ht.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+gh(t.attributes):e=i.indices+":"+gh(i.attributes)+":"+i.mode,i.targets!==void 0)for(let n=0,s=i.targets.length;n<s;n++)e+=":"+gh(i.targets[n]);return e}function gh(i){let e="",t=Object.keys(i).sort();for(let n=0,s=t.length;n<s;n++)e+=t[n]+":"+i[t[n]]+";";return e}function zh(i){switch(i){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function $v(i){return i.search(/\.jpe?g($|\?)/i)>0||i.search(/^data\:image\/jpeg/)===0?"image/jpeg":i.search(/\.webp($|\?)/i)>0||i.search(/^data\:image\/webp/)===0?"image/webp":i.search(/\.ktx2($|\?)/i)>0||i.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var jv=new rt,Vh=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new Wv,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,s=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let c=a.match(/Version\/(\d+)/);s=n&&c?parseInt(c[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&s<17||r&&o<98?(this.textureLoader=new Do(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Fo(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Cr(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,s=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][s.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:s.asset,parser:n,userData:{}};return Gs(r,a,s),_i(a,s),Promise.all(n._invokeAll(function(c){return c.afterRoot&&c.afterRoot(a)})).then(function(){for(let c of a.scenes)c.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let s=0,r=t.length;s<r;s++){let o=t[s].joints;for(let a=0,c=o.length;a<c;a++)e[o[a]].isBone=!0}for(let s=0,r=e.length;s<r;s++){let o=e[s];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let s=n.clone(),r=(o,a)=>{let c=this.associations.get(o);c!=null&&this.associations.set(a,c);for(let[l,u]of o.children.entries())r(u,a.children[l])};return r(n,s),s.name+="_instance_"+e.uses[t]++,s}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let s=e(t[n]);if(s)return s}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let s=0;s<t.length;s++){let r=e(t[s]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,s=this.cache.get(n);if(!s){switch(e){case"scene":s=this.loadScene(t);break;case"node":s=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":s=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":s=this.loadAccessor(t);break;case"bufferView":s=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":s=this.loadBuffer(t);break;case"material":s=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":s=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":s=this.loadSkin(t);break;case"animation":s=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":s=this.loadCamera(t);break;default:if(s=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!s)throw new Error("Unknown type: "+e);break}this.cache.add(n,s)}return s}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,s=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(s.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[ht.KHR_BINARY_GLTF].body);let s=this.options;return new Promise(function(r,o){n.load(Fi.resolveURL(t.uri,s.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let s=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+s)})}loadAccessor(e){let t=this,n=this.json,s=this.json.accessors[e];if(s.bufferView===void 0&&s.sparse===void 0){let o=ph[s.type],a=zr[s.componentType],c=s.normalized===!0,l=new a(s.count*o);return Promise.resolve(new on(l,o,c))}let r=[];return s.bufferView!==void 0?r.push(this.getDependency("bufferView",s.bufferView)):r.push(null),s.sparse!==void 0&&(r.push(this.getDependency("bufferView",s.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",s.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],c=ph[s.type],l=zr[s.componentType],u=l.BYTES_PER_ELEMENT,f=u*c,h=s.byteOffset||0,d=s.bufferView!==void 0?n.bufferViews[s.bufferView].byteStride:void 0,x=s.normalized===!0,y,g;if(d&&d!==f){let m=Math.floor(h/d),M="InterleavedBuffer:"+s.bufferView+":"+s.componentType+":"+m+":"+s.count,b=t.cache.get(M);b||(y=new l(a,m*d,s.count*d/u),b=new Sr(y,d/u),t.cache.add(M,b)),g=new Tr(b,c,h%d/u,x)}else a===null?y=new l(s.count*c):y=new l(a,h,s.count*c),g=new on(y,c,x);if(s.sparse!==void 0){let m=ph.SCALAR,M=zr[s.sparse.indices.componentType],b=s.sparse.indices.byteOffset||0,_=s.sparse.values.byteOffset||0,T=new M(o[1],b,s.sparse.count*m),S=new l(o[2],_,s.sparse.count*c);a!==null&&(g=new on(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let p=0,v=T.length;p<v;p++){let A=T[p];if(g.setX(A,S[p*c]),c>=2&&g.setY(A,S[p*c+1]),c>=3&&g.setZ(A,S[p*c+2]),c>=4&&g.setW(A,S[p*c+3]),c>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=x}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let c=n.manager.getHandler(o.uri);c!==null&&(a=c)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let s=this,r=this.json,o=r.textures[e],a=r.images[t],c=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[c])return this.textureCache[c];let l=this.loadImageSource(t,n).then(function(u){u.flipY=!1,u.name=o.name||a.name||"",u.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(u.name=a.uri);let h=(r.samplers||{})[o.sampler]||{};return u.magFilter=Hp[h.magFilter]||Zt,u.minFilter=Hp[h.minFilter]||Wn,u.wrapS=zp[h.wrapS]||es,u.wrapT=zp[h.wrapT]||es,u.generateMipmaps=!u.isCompressedTexture&&u.minFilter!==kt&&u.minFilter!==Zt,s.associations.set(u,{textures:e}),u}).catch(function(){return null});return this.textureCache[c]=l,l}loadImageSource(e,t){let n=this,s=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());let o=s.images[e],a=self.URL||self.webkitURL,c=o.uri||"",l=!1,u;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)u=n.getDependency("bufferView",o.bufferView).then(function(h){return new Promise(function(d,x){t.parse(h,d,x)})});else{if(o.bufferView!==void 0)c=n.getDependency("bufferView",o.bufferView).then(function(h){l=!0;let d=new Blob([h],{type:o.mimeType});return c=a.createObjectURL(d),c});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");u=Promise.resolve(c).then(function(h){return new Promise(function(d,x){let y=d;t.isImageBitmapLoader===!0&&(y=function(g){let m=new $t(g);m.needsUpdate=!0,d(m)}),t.load(Fi.resolveURL(h,r.path),y,void 0,x)})})}let f=u.then(function(h){return l===!0&&a.revokeObjectURL(c),_i(h,o),h.userData.mimeType=o.mimeType||$v(o.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",c),h});return this.sourceCache[e]=f,f}assignTexture(e,t,n,s){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[ht.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[ht.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let c=r.associations.get(o);o=r.extensions[ht.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,c)}}return s!==void 0&&(o.colorSpace=s),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,s=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Rr,An.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,c.sizeAttenuation=!1,this.cache.add(a,c)),n=c}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,c=this.cache.get(a);c||(c=new Ar,An.prototype.copy.call(c,n),c.color.copy(n.color),c.map=n.map,this.cache.add(a,c)),n=c}if(s||r||o){let a="ClonedMaterial:"+n.uuid+":";s&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let c=this.cache.get(a);c||(c=n.clone(),r&&(c.vertexColors=!0),o&&(c.flatShading=!0),s&&(c.normalScale&&(c.normalScale.y*=-1),c.clearcoatNormalScale&&(c.clearcoatNormalScale.y*=-1)),this.cache.add(a,c),this.associations.set(c,this.associations.get(n))),n=c}e.material=n}getMaterialType(){return Lt}loadMaterial(e){let t=this,n=this.json,s=this.extensions,r=n.materials[e],o,a={},c=r.extensions||{},l=[];if(c[ht.KHR_MATERIALS_UNLIT]){let f=s[ht.KHR_MATERIALS_UNLIT];o=f.getMaterialType(),l.push(f.extendParams(a,r,t))}else{let f=r.pbrMetallicRoughness||{};if(a.color=new Qe(1,1,1),a.opacity=1,Array.isArray(f.baseColorFactor)){let h=f.baseColorFactor;a.color.setRGB(h[0],h[1],h[2],wn),a.opacity=h[3]}f.baseColorTexture!==void 0&&l.push(t.assignTexture(a,"map",f.baseColorTexture,Rt)),a.metalness=f.metallicFactor!==void 0?f.metallicFactor:1,a.roughness=f.roughnessFactor!==void 0?f.roughnessFactor:1,f.metallicRoughnessTexture!==void 0&&(l.push(t.assignTexture(a,"metalnessMap",f.metallicRoughnessTexture)),l.push(t.assignTexture(a,"roughnessMap",f.metallicRoughnessTexture))),o=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(e)}),l.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=It);let u=r.alphaMode||mh.OPAQUE;if(u===mh.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,u===mh.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==bt&&(l.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Ye(1,1),r.normalTexture.scale!==void 0)){let f=r.normalTexture.scale;a.normalScale.set(f,f)}if(r.occlusionTexture!==void 0&&o!==bt&&(l.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==bt){let f=r.emissiveFactor;a.emissive=new Qe().setRGB(f[0],f[1],f[2],wn)}return r.emissiveTexture!==void 0&&o!==bt&&l.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,Rt)),Promise.all(l).then(function(){let f=new o(a);return r.name&&(f.name=r.name),_i(f,r),t.associations.set(f,{materials:e}),r.extensions&&Gs(s,f,r),f})}createUniqueName(e){let t=St.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,s=this.primitiveCache;function r(a){return n[ht.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(c){return Vp(c,a,t)})}let o=[];for(let a=0,c=e.length;a<c;a++){let l=e[a],u=Jv(l),f=s[u];if(f)o.push(f.promise);else{let h;l.extensions&&l.extensions[ht.KHR_DRACO_MESH_COMPRESSION]?h=r(l):h=Vp(new Ot,l,t),l.mode===Kn.TRIANGLE_STRIP?h=h.then(d=>fh(d,Ko)):l.mode===Kn.TRIANGLE_FAN&&(h=h.then(d=>fh(d,Fr))),s[u]={primitive:l,promise:h},o.push(h)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,s=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let c=0,l=o.length;c<l;c++){let u=o[c].material===void 0?Kv(this.cache):this.getDependency("material",o[c].material);a.push(u)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(c){let l=c.slice(0,c.length-1),u=c[c.length-1],f=[];for(let d=0,x=u.length;d<x;d++){let y=u[d],g=o[d],m,M=l[d];if(g.mode===Kn.TRIANGLES||g.mode===Kn.TRIANGLE_STRIP||g.mode===Kn.TRIANGLE_FAN||g.mode===void 0){let b=r.isSkinnedMesh===!0,_=y.hasAttribute("skinIndex")&&y.hasAttribute("skinWeight");b&&_===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),m=b&&_?new vo(y,M):new je(y,M),m.isSkinnedMesh===!0&&m.normalizeSkinWeights()}else if(g.mode===Kn.LINES)m=new bo(y,M);else if(g.mode===Kn.LINE_STRIP)m=new Is(y,M);else if(g.mode===Kn.LINE_LOOP)m=new So(y,M);else if(g.mode===Kn.POINTS)m=new To(y,M);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(m.geometry.morphAttributes).length>0&&Zv(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),_i(m,r),g.extensions&&Gs(s,m,g),t.assignFinalMaterial(m),f.push(m)}for(let d=0,x=f.length;d<x;d++)t.associations.set(f[d],{meshes:e,primitives:d});if(f.length===1)return r.extensions&&Gs(s,f[0],r),f[0];let h=new _t;r.extensions&&Gs(s,h,r),t.associations.set(h,{meshes:e});for(let d=0,x=f.length;d<x;d++)h.add(f[d]);return h})}loadCamera(e){let t,n=this.json.cameras[e],s=n[n.type];if(!s){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Yt(et.radToDeg(s.yfov),s.aspectRatio||1,s.znear||1,s.zfar||2e6):n.type==="orthographic"&&(t=new Us(-s.xmag,s.xmag,s.ymag,-s.ymag,s.znear,s.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),_i(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let s=0,r=t.joints.length;s<r;s++)n.push(this._loadNodeShallow(t.joints[s]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(s){let r=s.pop(),o=s,a=[],c=[];for(let l=0,u=o.length;l<u;l++){let f=o[l];if(f){a.push(f);let h=new rt;r!==null&&h.fromArray(r.array,l*16),c.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[l])}return new Mo(a,c)})}loadAnimation(e){let t=this.json,n=this,s=t.animations[e],r=s.name?s.name:"animation_"+e,o=[],a=[],c=[],l=[],u=[];for(let f=0,h=s.channels.length;f<h;f++){let d=s.channels[f],x=s.samplers[d.sampler],y=d.target,g=y.node,m=s.parameters!==void 0?s.parameters[x.input]:x.input,M=s.parameters!==void 0?s.parameters[x.output]:x.output;y.node!==void 0&&(o.push(this.getDependency("node",g)),a.push(this.getDependency("accessor",m)),c.push(this.getDependency("accessor",M)),l.push(x),u.push(y))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(c),Promise.all(l),Promise.all(u)]).then(function(f){let h=f[0],d=f[1],x=f[2],y=f[3],g=f[4],m=[];for(let b=0,_=h.length;b<_;b++){let T=h[b],S=d[b],p=x[b],v=y[b],A=g[b];if(T===void 0)continue;T.updateMatrix&&T.updateMatrix();let C=n._createAnimationTracks(T,S,p,v,A);if(C)for(let w=0;w<C.length;w++)m.push(C[w])}let M=new No(r,void 0,m);return _i(M,s),M})}createNodeMesh(e){let t=this.json,n=this,s=t.nodes[e];return s.mesh===void 0?null:n.getDependency("mesh",s.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,s.mesh,r);return s.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let c=0,l=s.weights.length;c<l;c++)a.morphTargetInfluences[c]=s.weights[c]}),o})}loadNode(e){let t=this.json,n=this,s=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=s.children||[];for(let l=0,u=a.length;l<u;l++)o.push(n.getDependency("node",a[l]));let c=s.skin===void 0?Promise.resolve(null):n.getDependency("skin",s.skin);return Promise.all([r,Promise.all(o),c]).then(function(l){let u=l[0],f=l[1],h=l[2];h!==null&&u.traverse(function(d){d.isSkinnedMesh&&d.bind(h,jv)});for(let d=0,x=f.length;d<x;d++)u.add(f[d]);if(u.userData.pivot!==void 0&&f.length>0){let d=u.userData.pivot,x=f[0];u.pivot=new D().fromArray(d),u.position.x-=d[0],u.position.y-=d[1],u.position.z-=d[2],x.position.set(0,0,0),delete u.userData.pivot}return u})}_loadNodeShallow(e){let t=this.json,n=this.extensions,s=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?s.createUniqueName(r.name):"",a=[],c=s._invokeOne(function(l){return l.createNodeMesh&&l.createNodeMesh(e)});return c&&a.push(c),r.camera!==void 0&&a.push(s.getDependency("camera",r.camera).then(function(l){return s._getNodeRef(s.cameraCache,r.camera,l)})),s._invokeAll(function(l){return l.createNodeAttachment&&l.createNodeAttachment(e)}).forEach(function(l){a.push(l)}),this.nodeCache[e]=Promise.all(a).then(function(l){let u;if(r.isBone===!0?u=new Er:l.length>1?u=new _t:l.length===1?u=l[0]:u=new Ct,u!==l[0])for(let f=0,h=l.length;f<h;f++)u.add(l[f]);if(r.name&&(u.userData.name=r.name,u.name=o),_i(u,r),r.extensions&&Gs(n,u,r),r.matrix!==void 0){let f=new rt;f.fromArray(r.matrix),u.applyMatrix4(f)}else r.translation!==void 0&&u.position.fromArray(r.translation),r.rotation!==void 0&&u.quaternion.fromArray(r.rotation),r.scale!==void 0&&u.scale.fromArray(r.scale);if(!s.associations.has(u))s.associations.set(u,{});else if(r.mesh!==void 0&&s.meshCache.refs[r.mesh]>1){let f=s.associations.get(u);s.associations.set(u,{...f})}return s.associations.get(u).nodes=e,u}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],s=this,r=new _t;n.name&&(r.name=s.createUniqueName(n.name)),_i(r,n),n.extensions&&Gs(t,r,n);let o=n.nodes||[],a=[];for(let c=0,l=o.length;c<l;c++)a.push(s.getDependency("node",o[c]));return Promise.all(a).then(function(c){for(let u=0,f=c.length;u<f;u++){let h=c[u];h.parent!==null?r.add(Fp(h)):r.add(h)}let l=u=>{let f=new Map;for(let[h,d]of s.associations)(h instanceof An||h instanceof $t)&&f.set(h,d);return u.traverse(h=>{let d=s.associations.get(h);d!=null&&f.set(h,d)}),f};return s.associations=l(r),r})}_createAnimationTracks(e,t,n,s,r){let o=[],a=e.name?e.name:e.uuid,c=[];function l(d){d.morphTargetInfluences&&c.push(d.name?d.name:d.uuid)}us[r.path]===us.weights?(l(e),e.isGroup&&e.children.forEach(l)):c.push(a);let u;switch(us[r.path]){case us.weights:u=Di;break;case us.rotation:u=Ui;break;case us.translation:case us.scale:u=os;break;default:n.itemSize===1?u=Di:u=os;break}let f=s.interpolation!==void 0?qv[s.interpolation]:ws,h=this._getArrayFromAccessor(n);for(let d=0,x=c.length;d<x;d++){let y=new u(c[d]+"."+us[r.path],t.array,h,f);s.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),o.push(y)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=zh(t.constructor),s=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)s[r]=t[r]*n;t=s}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let s=this instanceof Ui?kh:ul;return new s(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Qv(i,e,t){let n=e.attributes,s=new Dt;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],c=a.min,l=a.max;if(c!==void 0&&l!==void 0){if(s.set(new D(c[0],c[1],c[2]),new D(l[0],l[1],l[2])),a.normalized){let u=zh(zr[a.componentType]);s.min.multiplyScalar(u),s.max.multiplyScalar(u)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new D,c=new D;for(let l=0,u=r.length;l<u;l++){let f=r[l];if(f.POSITION!==void 0){let h=t.json.accessors[f.POSITION],d=h.min,x=h.max;if(d!==void 0&&x!==void 0){if(c.setX(Math.max(Math.abs(d[0]),Math.abs(x[0]))),c.setY(Math.max(Math.abs(d[1]),Math.abs(x[1]))),c.setZ(Math.max(Math.abs(d[2]),Math.abs(x[2]))),h.normalized){let y=zh(zr[h.componentType]);c.multiplyScalar(y)}a.max(c)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}s.expandByVector(a)}i.boundingBox=s;let o=new Cn;s.getCenter(o.center),o.radius=s.min.distanceTo(s.max)/2,i.boundingSphere=o}function Vp(i,e,t){let n=e.attributes,s=[];function r(o,a){return t.getDependency("accessor",o).then(function(c){i.setAttribute(a,c)})}for(let o in n){let a=Hh[o]||o.toLowerCase();a in i.attributes||s.push(r(n[o],a))}if(e.indices!==void 0&&!i.index){let o=t.getDependency("accessor",e.indices).then(function(a){i.setIndex(a)});s.push(o)}return ut.workingColorSpace!==wn&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ut.workingColorSpace}" not supported.`),_i(i,e),Qv(i,e,t),Promise.all(s).then(function(){return e.targets!==void 0?Yv(i,e.targets,t):i})}var hl=class extends Rs{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new hn;e.deleteAttribute("uv");let t=new Lt({side:dn}),n=new Lt,s=new Ds(16777215,900,28,2);s.position.set(.418,16.199,.3),this.add(s);let r=new je(e,t);r.position.set(-.757,13.219,.717),r.scale.set(31.713,28.305,28.591),this.add(r);let o=new Cs(e,n,6),a=new Ct;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),o.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),o.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),o.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),o.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),o.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),o.setMatrixAt(5,a.matrix),this.add(o);let c=new je(e,Vr(50));c.position.set(-16.116,14.37,8.208),c.scale.set(.1,2.428,2.739),this.add(c);let l=new je(e,Vr(50));l.position.set(-16.109,18.021,-8.207),l.scale.set(.1,2.425,2.751),this.add(l);let u=new je(e,Vr(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let f=new je(e,Vr(43));f.position.set(-.462,8.89,14.52),f.scale.set(4.38,5.441,.088),this.add(f);let h=new je(e,Vr(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let d=new je(e,Vr(100));d.position.set(0,20,0),d.scale.set(1,.1,1),this.add(d)}dispose(){let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function Vr(i){return new Po({color:0,emissive:16777215,emissiveIntensity:i})}var dl={psu:{pivot:[-28.2,19.5],center:[-54.6,23.2,.1],heading:13,turned:0},negPsu:{pivot:[-28.2,19.5],center:[55.5,24.8,.1],heading:13,turned:-22},gen:{pivot:[-3,28.22],center:[-18.5,26.7,.1],heading:3,turned:2},scope:{pivot:[28,20],center:[22.5,24.3,.1],heading:-13,turned:6},board:{pivot:[-5,-12.4],center:[-7.2,-16.4,1],heading:0,turned:0},dmm:{pivot:[33,-17.6],center:[42.3,-19.4,1],heading:0,turned:-5}},Wp=i=>i*Math.PI/180;function Gh(i,e,t,n){let[s,r,o]=t,a=s-i[0],c=r-i[1],l=Math.cos(n),u=Math.sin(n);return[e[0]+l*a-u*c,e[1]+u*a+l*c,o+(e[2]??0)-(i[2]??0)]}function Yn(i){let e=dl[i];return e?Wp(e.heading+e.turned):0}function Ln(i,e){let t=dl[i];return t?Gh(t.pivot,t.center,e,Yn(i)):[...e]}function fl(i,e){let t=dl[i];return t?Gh(t.center,t.pivot,e,-Yn(i)):[...e]}function Wh(i){let e=dl[i];if(!e)return null;let t=Wp(e.turned);return{rotation:t,origin:Gh(e.pivot,e.center,[0,0,0],t)}}function Xp({scene:i,course:e,courseTargets:t,boardBounds:n,extraSockets:s,onConnect:r=()=>{},onInteraction:o=()=>{}}){let a=window.BENCH_WIRING;if(!a)throw new Error("BENCH_WIRING must be loaded before leads.js");let c=H=>new D(...H),l=(H,Me=.45,$=0)=>new Lt({color:H,roughness:Me,metalness:$}),u=l(4476245,.24,.78),f=l(11976645,.22,.85),h=l(1514528,.68),d=l(3160125,.48),x=l(13120050,.48),y=l(14267202,.52),g=l(4489383,.52),m=new _t;m.name="Interactive leads",i.add(m);let M=[],b=[],_=[],T=[["psuPlus","psuPlus","psuPlus","banana",x,11939376],["psuMinus","psuMinus","psuMinus","banana",h,2106408],["genTip","gen","genTip","hook",y,2632750],["genGnd","gen","genGnd","clip",h,2632750],["ch1Tip","ch1","ch1Tip","hook",y,3291194],["ch1Gnd","ch1","ch1Gnd","clip",h,3291194],["ch2Tip","ch2","ch2Tip","hook",g,3291194],["ch2Gnd","ch2","ch2Gnd","clip",h,3291194],["dmmRed","dmmRed","dmmRed","probe",x,13052978],["dmmBlack","dmmBlack","dmmBlack","probe",h,2369836]];e.id==="01"&&T.splice(0,2),e.dual&&T.push(["negMinus","negMinus","negMinus","banana",g,4945812],["negCommon","negCommon","negCommon","banana",d,7764084]),e.meter&&T.push(["meterTip","meter","meterTip","hook",x,5910833],["meterGnd","meter","meterGnd","clip",h,5910833]);let S={...a.plugs,negMinus:a.plugs.psuMinus,negCommon:a.plugs.psuPlus},p=(H,Me,$,ye,Se,Le,P=16)=>{let E=new je(new ss(H,Me,$,P),ye);return E.rotation.x=Math.PI/2,E.position.z=Se,E.castShadow=!0,Le.add(E),E};function v(H,Me){let $=new _t;if(H==="banana"){p(.12,.12,.55,f,.32,$),p(.22,.22,.28,u,.68,$),p(.33,.3,1.18,Me,1.39,$),p(.25,.3,.28,d,2.11,$);for(let Se=0;Se<3;Se++)p(.338,.338,.035,d,1.05+Se*.23,$);$.userData.cableZ=2.27}else if(H==="probe")p(.028,.08,1.65,f,.84,$),p(.17,.1,.35,u,1.82,$),p(.32,.21,5.7,Me,4.83,$),p(.43,.43,.2,d,2.18,$),p(.25,.31,1.65,d,8.47,$),$.userData.cableZ=9.31;else if(H==="hook"){p(.055,.055,.28,f,.2,$),p(.13,.13,.24,u,.45,$),p(.2,.18,1.12,d,1.13,$),p(.215,.215,.23,Me,1.66,$),p(.16,.19,.24,d,1.88,$),$.userData.cableZ=2.03;let Se=new je(new Ps(.12,.035,8,16,Math.PI*1.4),f);Se.position.set(.1,0,.14),Se.rotation.x=Math.PI/2,$.add(Se)}else p(.1,.1,.3,f,.2,$),p(.18,.13,.3,u,.48,$),p(.22,.19,.9,h,1.05,$),p(.16,.21,.2,d,1.6,$),$.userData.cableZ=1.72;let ye=new je(new ss(.46,.46,$.userData.cableZ+.35,12),new bt({visible:!1}));return ye.rotation.x=Math.PI/2,ye.position.z=$.userData.cableZ/2,$.add(ye),M.push(ye),{obj:$,hit:ye}}let A=H=>H.startsWith("neg")?"negPsu":H.startsWith("psu")?"psu":H==="gen"?"gen":H.startsWith("ch")?"scope":"dmm",C=H=>s[H]?.position.clone()??c(Ln(A(H),S[H])),w=H=>s[H]?.direction.clone()??(H.startsWith("dmm")?new D(0,0,1):new D(0,-1,0).applyAxisAngle(new D(0,0,1),Yn(A(H))));function U(H,Me){let $=new je(new Ot,l(H,.7));return $.castShadow=!0,m.add($),{mesh:$,radius:Me,last:null}}function O(H,Me){let $=Me.map(Le=>`${Le.x.toFixed(2)},${Le.y.toFixed(2)},${Le.z.toFixed(2)}`).join(";");if($===H.last)return;H.last=$;let ye=new li(Me,!1,"centripetal"),Se=H.mesh.geometry;H.mesh.geometry=new Li(ye,40,H.radius,7,!1),Se.dispose()}function I(H,Me,$=.1){let ye=fl("board",[H,Me,0]),Se=fl("dmm",[H,Me,0]);if(!t&&ye[0]>=-30-$&&ye[0]<=20+$&&ye[1]>=-28.9-$&&ye[1]<=4.1+$)return Ln("board",[0,0,4.58+$])[2];if(n?.supports){for(let Le of n.supports)if(Math.abs(H-Le.x)<=Le.width/2+$&&Math.abs(Me-Le.y)<=Le.depth/2+$)return Le.z+$}else if(n&&H>=n.min.x-$&&H<=n.max.x+$&&Me>=n.min.y-$&&Me<=n.max.y+$)return n.surface+$;return Se[0]>=28-$&&Se[0]<=38+$&&Se[1]>=-27.2-$&&Se[1]<=-8+$?Ln("dmm",[0,0,4.55+$])[2]:(H>=-40&&H<=91&&Me>=-44&&Me<=10?1:.24)+$}function z(H,Me,$,ye,Se,Le,P=1.13,E=!0){let me=Me.clone().addScaledVector(ye,1.35),pe=$.clone().addScaledVector(Se,1.25);if(!H.nodes){let de=me.distanceTo(pe),Z=E?Math.max(...K.map(Q=>me.distanceTo(Q.pos)))+5:0;H.length=Math.max(de*P,de+(E?5:.5),Z),H.nodes=[],H.prev=[];let N=pe.clone().sub(me),se=new D(-N.y,N.x,0).normalize();for(let Q=0;Q<=36;Q++){let xe=Q/36,ge=me.clone().lerp(pe,xe).addScaledVector(se,Math.sin(xe*Math.PI*2)*Math.sin(xe*Math.PI)*Math.min(13,Math.sqrt(Math.max(0,H.length-de)*de)*.5));ge.z=Math.max(I(ge.x,ge.y,H.radius),ge.z),H.nodes.push(ge),H.prev.push(ge.clone())}for(let Q=0;Q<100;Q++)Ie(1/60);H.lastA=me.clone(),H.lastB=pe.clone(),H.awake=!1,H.stillFor=0,H.accumulator=0}let Ce=H.lastA.distanceToSquared(me)>1e-6||H.lastB.distanceToSquared(pe)>1e-6;if(!Ce&&!H.awake&&H.last!==null)return;if(Ce?(H.awake=!0,H.stillFor=0):H.awake&&(H.stillFor+=Le),H.lastA.copy(me),H.lastB.copy(pe),H.awake&&Le>0){for(H.accumulator=Math.min(H.accumulator+Le,.05);H.accumulator>=1/60;)Ie(1/60),H.accumulator-=1/60;if(H.stillFor>=.8){H.awake=!1,H.accumulator=0;for(let de=0;de<=36;de++)H.prev[de].copy(H.nodes[de])}}function Ie(de){let Z=H.nodes,N=H.prev,se=H.length/36;Z[0].copy(me),Z[36].copy(pe);for(let Q=1;Q<36;Q++){let xe=Z[Q],ge=xe.clone(),Ee=xe.clone().sub(N[Q]).multiplyScalar(.9);xe.add(Ee),xe.z-=72*de*de,N[Q].copy(ge)}for(let Q=0;Q<14;Q++){Z[0].copy(me),Z[36].copy(pe);for(let xe=0;xe<36;xe++){let ge=Z[xe+1].clone().sub(Z[xe]),Ee=ge.length()||1,Ue=ge.multiplyScalar((Ee-se)/Ee);xe===0?Z[xe+1].sub(Ue):xe===35?Z[xe].add(Ue):(Z[xe].addScaledVector(Ue,.5),Z[xe+1].addScaledVector(Ue,-.5))}for(let xe=2;xe<35;xe++){let ge=Z[xe-1].clone().add(Z[xe+1]).multiplyScalar(.5);if(E)Z[xe].lerp(ge,.055);else{let Ee=Z[xe].clone().sub(ge),Ue=se*se/(2*1.2);Ee.length()>Ue&&Z[xe].copy(ge).add(Ee.setLength(Ue))}}for(let xe=1;xe<36;xe++){let ge=Z[xe];if(me.y>0){let[Ee,Ue,V]=fl("dmm",[ge.x,ge.y,ge.z]);Ee>27.9&&Ee<38.1&&Ue>-27.3&&Ue<-7.9&&V<4.65&&ge.fromArray(Ln("dmm",[27.9,Ue,V]))}ge.z=Math.max(ge.z,I(ge.x,ge.y,H.radius))}}Z[0].copy(me),Z[36].copy(pe)}let he=[Me.clone(),me.clone(),...H.nodes.slice(1,-1).map(de=>de.clone()),pe.clone(),$.clone()];for(let de=0;de<12;de++){let Z=he.map(N=>N.clone());for(let N=2;N<he.length-2;N++)Z[N].copy(he[N]).multiplyScalar(.5).addScaledVector(he[N-1],.25).addScaledVector(he[N+1],.25),Z[N].z=Math.max(Z[N].z,I(Z[N].x,Z[N].y,H.radius));for(let N=2;N<he.length-2;N++)he[N].copy(Z[N])}O(H,he)}let W={};for(let[H,Me,$,ye,Se,Le]of T){let{obj:P,hit:E}=v(ye,Se);m.add(P);let me=c({psuPlus:[-51,-22,.55],psuMinus:[-47,-22,.55],genTip:[-42,-22,.55],genGnd:[-38,-22,.55],ch1Tip:[22,-31,.55],ch1Gnd:[25,-31,.55],ch2Tip:[28,-31,.55],ch2Gnd:[31,-31,.55],dmmRed:[47,-32,.55],dmmBlack:[42,-33,.55],negMinus:[41,-3,.55],negCommon:[46,-3,.55],meterTip:[9,-32,.55],meterGnd:[14,-32,.55]}[H]);me.z=I(me.x,me.y)+.25,P.position.copy(me);let pe=new Jt().setFromUnitVectors(new D(0,0,1),new D(0,1,0));P.quaternion.copy(pe);let Ce={id:H,plug:Me,kind:ye,obj:P,hit:E,start:me,position:me.clone(),wire:U(Le,ye==="probe"?.085:.1),connected:null,slot:null,animation:null,idleQ:pe,lag:null};if(E.userData.lead=Ce,b.push(Ce),["gen","ch1","ch2","meter"].includes(Me)&&!W[Me]){let Ie=C(Me),he=w(Me),de=Ie.clone().addScaledVector(he,5.8);de.z=I(de.x,de.y)+.23,W[Me]={split:de,wire:U(Le,.15)};let Z=new je(new Io(.24,12,8),d);Z.position.copy(de),m.add(Z)}}for(let H of new Set(T.map(([,Me])=>Me))){let Me=new _t;if(Me.position.copy(C(H)),Me.quaternion.setFromUnitVectors(new D(0,0,1),w(H)),m.add(Me),s[H]?.kind==="bnc"){p(.56,.56,.42,f,.17,Me,32),p(.61,.61,.17,u,.43,Me,32),p(.43,.54,.26,d,.64,Me,24),p(.28,.43,.42,h,.94,Me,20);for(let $=0;$<3;$++)p(.31-.019*$,.31-.019*$,.035,d,1.05+$*.075,Me,20)}else p(.24,.24,.38,u,.18,Me),p(.3,.25,.52,d,.62,Me),p(.24,.24,.2,h,.98,Me)}let K=t??Object.entries(a.points).map(([H,Me])=>({id:H,slot:H,pos:c(Ln("board",Me))}));t||a.grounds.forEach((H,Me)=>{Me&&K.push({id:"gnd",slot:"gnd"+Me,pos:c(Ln("board",H))})});let te=e.mode==="case";function q(H,Me){let $=new je(new rs(H,Me,32),new bt({color:8316927,transparent:!0,opacity:0,depthWrite:!1,side:It}));return $.visible=!1,m.add($),_.push($),$}let F=te?q(.26,.34):null;if(!te)for(let H of K)H.marker=q(.48,.6),H.marker.position.copy(H.pos),H.marker.position.z+=.065;let G=new je(new rs(.2,.28,24),new bt({color:16767600,transparent:!0,opacity:.85,side:It,depthWrite:!1}));G.visible=!1,m.add(G);let ce=null,Te=null,ae=null,be=!1,Ae=new D,Y=0,J=new un(new D(0,0,1),-6.8),ve=new Jt,Ne=new Jt().setFromUnitVectors(new D(0,0,1),new D(0,.65,.76).normalize()),j=new D;function Ve(H){return H?.ray.intersectPlane(J,j)&&(Ae.copy(j),Ae.x=et.clamp(Ae.x,-61,61),Ae.y=et.clamp(Ae.y,-38,3.5),Ae.z=6.8),Ae}function $e(H,Me){let $=null,ye=te?.48:t?1.45:2.7;for(let Se of K){if(ce?.kind==="banana"&&b.some(P=>P!==ce&&P.kind==="banana"&&(P.slot===Se.slot||P.animation?.slot===Se.slot))||Me&&Se.pos.clone().sub(Me.ray.origin).dot(Me.ray.direction)<0)continue;let Le=t&&Me?Me.ray.distanceToPoint(Se.pos):Math.hypot(H.x-Se.pos.x,H.y-Se.pos.y);Le<ye&&(ye=Le,$=Se)}return $}function Xe(H){H.connected!==null&&(H.connected=null,H.slot=null,r(H.id,null),H.detach={from:H.obj.position.clone(),axis:new D(0,0,1).applyQuaternion(H.obj.quaternion),elapsed:0}),H.animation=null,ce=H,Te=null,o()}function le(H){let Me=H.intersectObjects(M,!1)[0];return Me?{id:Me.object.userData.lead.id,distance:Me.distance,point:Me.point}:null}function L(H){return le(H)?.id||null}function oe(H){if(ce)return Te?.id||null;let Me=L(H),$=b.find(ye=>ye.id===Me)||null;return be=be||$!==ae,ae=$,Me}function _e(H){if(!ce){let $=L(H),ye=b.find(Se=>Se.id===$);return ye?(Xe(ye),Ve(H),!0):!1}Ve(H),Te=$e(Ae,H);let Me=ce;if(ce=null,G.visible=!1,Te){let ye={genTip:-.38,ch1Tip:.38,dmmRed:-.26,dmmBlack:.26}[Me.id]??0,Se=ye?new Jt().setFromAxisAngle(new D(0,1,0),ye):ve;Me.animation={from:Me.obj.position.clone(),to:Te.pos.clone(),target:Te.id,slot:Te.slot,fromQ:Me.obj.quaternion.clone(),toQ:Se,elapsed:0,duration:.38}}else{let $=I(Ae.x,Ae.y)+.17;Me.animation={from:Me.obj.position.clone(),to:Ae.clone().setZ($),target:null,fromQ:Me.obj.quaternion.clone(),toQ:Me.idleQ,elapsed:0,duration:.35}}return Te=null,o(),!0}function Re(){if(!ce)return;let H=ce;ce=null,G.visible=!1,Te=null,o(),H.animation={from:H.obj.position.clone(),to:H.start.clone(),target:null,fromQ:H.obj.quaternion.clone(),toQ:H.idleQ,elapsed:0,duration:.4}}function Pe(){ce=null,Te=null,G.visible=!1;for(let H of b)H.connected!==null&&r(H.id,null),H.connected=null,H.slot=null,H.animation={from:H.obj.position.clone(),to:H.start.clone(),target:null,fromQ:H.obj.quaternion.clone(),toQ:H.idleQ,elapsed:0,duration:.4}}function ke(H,Me,$=!0){let ye=b.find(E=>E.id===H),Se=Me===null?null:K.find(E=>E.id===Me);if(!ye||Me!==null&&!Se)return!1;ce&&Re(),ye.detach=null;let Le={genTip:-.38,ch1Tip:.38,dmmRed:-.26,dmmBlack:.26}[H]??0,P=Se?new Jt().setFromAxisAngle(new D(0,1,0),Le):ye.idleQ;return ye.slot=null,$?(ye.connected!==null&&(ye.connected=null,r(H,null)),ye.animation={from:ye.obj.position.clone(),to:(Se?.pos??ye.start).clone(),target:Me,slot:Se?.slot,fromQ:ye.obj.quaternion.clone(),toQ:P,elapsed:0,duration:.38},o()):(ye.animation=null,ye.connected=Me,ye.slot=Se?.slot??null,ye.obj.position.copy(Se?.pos??ye.start),ye.obj.quaternion.copy(P)),!0}function Ge(H,Me){let $=Math.min(.05,Math.max(0,H||0));if(Y+=$,be=!1,ce&&Me){let ye=Ve(Me);Te=$e(ye,Me);let Se=ye.clone();if(Te){let Le=1-et.clamp(Math.hypot(ye.x-Te.pos.x,ye.y-Te.pos.y)/2.7,0,1);Se.lerp(Te.pos,Le*.62),Se.z+=.35}if(ce.detach){let Le=ce.detach;Le.elapsed+=$;let P=Math.min(1,Le.elapsed/.23);ce.obj.position.copy(Le.from).addScaledVector(Le.axis,2*P),P===1&&(ce.detach=null)}else ce.obj.position.lerp(Se,1-Math.exp(-$*10)),ce.obj.quaternion.slerp(Ne,1-Math.exp(-$*8));G.visible=!0,G.position.copy(Se),G.position.z+=.05}if(F)F.visible=!!(ce&&Te),F.material.opacity=F.visible?.9:0,F.visible&&(F.position.copy(Te.pos),F.position.z+=.065);else for(let ye of K){let Se=ce&&Te===ye,Le=ce?Se?.95:.34:0;ye.marker.material.opacity=et.lerp(ye.marker.material.opacity,Le,Math.min(1,$*10)),ye.marker.visible=ye.marker.material.opacity>.015;let P=Se?1.12+.1*Math.sin(Y*7):1;ye.marker.scale.setScalar(P)}for(let ye of b){if(ye.animation){let me=ye.animation;me.elapsed+=Math.max(0,H||0);let pe=Math.min(1,me.elapsed/me.duration),Ce=pe*pe*(3-2*pe);if(me.target!==null){let Ie=me.to.clone().add(new D(0,0,2));if(pe<.65){let he=pe/.65;ye.obj.position.lerpVectors(me.from,Ie,he*he*(3-2*he)),ye.obj.quaternion.slerpQuaternions(me.fromQ,me.toQ,he)}else{let he=(pe-.65)/.35;ye.obj.position.lerpVectors(Ie,me.to,he*he*(3-2*he)),ye.obj.quaternion.copy(me.toQ)}}else ye.obj.position.lerpVectors(me.from,me.to,Ce),ye.obj.position.z+=Math.sin(Math.PI*pe)*.6,ye.obj.quaternion.slerpQuaternions(me.fromQ,me.toQ,Ce);pe===1&&(ye.animation=null,me.target!==null&&(ye.connected=me.target,ye.slot=me.slot,r(ye.id,me.target)))}ye.obj.updateMatrixWorld(!0);let Se=ye.obj.localToWorld(new D(0,0,ye.obj.userData.cableZ)),Le=new D(0,0,1).applyQuaternion(ye.obj.quaternion).normalize(),P=!!W[ye.plug],E=W[ye.plug]?.split.clone()||C(ye.plug).addScaledVector(w(ye.plug),1.08),ee=P?new D(0,-1,0):w(ye.plug);z(ye.wire,E,Se,ee,Le,$),ye===ae&&!ce?ye.obj.scale.setScalar(1.06):ye.obj.scale.setScalar(1)}for(let[ye,Se]of Object.entries(W)){let Le=w(ye),P=C(ye).addScaledVector(Le,1.08);z(Se.wire,P,Se.split,Le,new D(0,1,0),$,1.08,!1)}}Ge(0,null);let Be=null;function B(H){Be&&Be.material.emissive.setHex(0),Be=b.find(Me=>Me.id===H)?.wire.mesh??null,Be&&Be.material.emissive.setHex(11760693)}function lt(H){let Me=b.find($=>$.id===H);return Me?Me.obj.localToWorld(new D(0,0,Me.obj.userData.cableZ*.5)):null}return{trace:B,leadPosition:lt,pick:L,pickHit:le,hover:oe,press:_e,update:Ge,cancel:Re,reset:Pe,setConnection:ke,get connecting(){return b.some(H=>H.animation)},get moving(){return!!ce||be||b.some(H=>H.animation||H.wire.awake)||Object.values(W).some(H=>H.wire.awake)||_.some(H=>H.material.opacity>.015)},get candidate(){return Te?.id||null},get candidateLabel(){return Te?.label},get targets(){return K},get held(){return ce?.id||null},markers:_,group:m,info:{negMinus:{name:"\u8D1F\u7535\u6E90 \u2212V \u84DD\u7EBF"},negCommon:{name:"\u8D1F\u7535\u6E90 0V \u7070\u7EBF"},meterTip:{name:"\u4EA4\u6D41\u6BEB\u4F0F\u8868\u6D4B\u91CF\u5939"},meterGnd:{name:"\u4EA4\u6D41\u6BEB\u4F0F\u8868\u5730\u5939"},psuPlus:{name:"\u7535\u6E90\u6B63\u6781",color:"\u7EA2\u8272"},psuMinus:{name:"\u7535\u6E90\u8D1F\u6781",color:"\u9ED1\u8272"},genTip:{name:"\u4FE1\u53F7\u6E90\u63A2\u5934",color:"\u9EC4\u8272"},genGnd:{name:"\u4FE1\u53F7\u6E90\u5730\u5939",color:"\u9ED1\u8272"},ch1Tip:{name:"\u793A\u6CE2\u5668 CH1 \u63A2\u5934",color:"\u9EC4\u8272"},ch1Gnd:{name:"CH1 \u5730\u5939",color:"\u9ED1\u8272"},ch2Tip:{name:"\u793A\u6CE2\u5668 CH2 \u63A2\u5934",color:"\u84DD\u8272"},ch2Gnd:{name:"CH2 \u5730\u5939",color:"\u9ED1\u8272"},dmmRed:{name:"\u4E07\u7528\u8868\u7EA2\u8868\u7B14",color:"\u7EA2\u8272"},dmmBlack:{name:"\u4E07\u7528\u8868\u9ED1\u8868\u7B14",color:"\u9ED1\u8272"}}}}var qp={scope:{model:"GDS-1102A-U",front:[28,13.57,0],width:31,height:14.2,depth:11.5,rise:8},gen:{model:"AFG-2005",front:[-3,9.8,0],width:26.6,height:10.7,depth:28.2,rise:9}};function qh(i){let e=qp[i];return{center:[e.front[0],e.front[1],e.height/2],width:e.width,height:e.height,angle:0,rise:e.rise}}async function Kp(i){return Object.fromEntries(await Promise.all(Object.entries(qp).map(async([e,t])=>{let{scene:n}=await i.loadAsync("game/assets/instruments/"+t.model+".glb"),s=new _t;s.name=t.model,s.userData.station=e,s.position.fromArray(Ln(e,t.front)),s.rotation.z=Yn(e),n.rotation.x=Math.PI/2,n.scale.setScalar(100),s.add(n),n.traverse(f=>{f.isMesh&&(f.userData.instrumentVisual=!0)});let r=new je(new hn(t.width,t.depth,t.height),new bt({visible:!1}));r.name=t.model+" housing pick",r.userData.pickOnly=!0,r.position.set(0,t.depth/2,t.height/2),s.add(r),s.updateMatrixWorld(!0);let o,a=new Map,c={},l=new D(0,-1,0).applyAxisAngle(new D(0,0,1),s.rotation.z),u=s.matrixWorld.clone().invert();if(n.traverse(f=>{if(f.userData.lcd&&(o={position:f.getWorldPosition(new D),width:f.userData.widthCm,height:f.userData.heightCm}),f.userData.socketKey&&(c[f.userData.socketKey]={position:f.getWorldPosition(new D),direction:l.clone(),kind:"bnc"}),f.userData.instrumentControl){let h=new Dt;f.traverse(y=>{y.isMesh&&(y.geometry.computeBoundingBox(),h.union(y.geometry.boundingBox.clone().applyMatrix4(u.clone().multiply(y.matrixWorld))))});let d=h.getSize(new D),x=h.getCenter(new D);x.y=h.min.y-.035,s.localToWorld(x),a.set(f.userData.gameKey,{position:x,width:d.x+.1,height:d.z+.1})}}),!o||!a.size||Object.keys(c).length!==(e==="scope"?2:1))throw new Error(t.model+" \u6A21\u578B\u7F3A\u5C11\u5C4F\u5E55\u3001\u64CD\u4F5C\u63A7\u4EF6\u6216\u63A5\u7EBF\u53E3\u3002");return[e,{group:s,lcd:o,controls:a,sockets:c}]})))}var Xh={sine:[[0,0],[.15,-.75],[.3,-1],[.5,0],[.7,1],[.85,.75],[1,0]],square:[[0,.8],[0,-.8],[.5,-.8],[.5,.8],[1,.8]],ramp:[[0,.85],[1,-.85],[1,.85]],pulse:[[0,.8],[.2,.8],[.2,-.8],[.55,-.8],[.55,.8],[1,.8]]},pl=Object.keys(Xh);function Yp(i,e,{selected:t,entry:n,digit:s}){let r="#9de1c9",o="#559386";i.fillStyle="#101f24",i.fillRect(0,0,640,480),i.strokeStyle=r,i.lineWidth=3,i.beginPath(),(Xh[e.waveform]??Xh.sine).forEach(([l,u],f)=>{f?i.lineTo(56+l*58,58+u*14):i.moveTo(56+l*58,58+u*14)}),i.stroke(),i.textAlign="right",i.font="20px Consolas, monospace",i.fillStyle=e.genOn?r:o,i.fillText(e.genOn?"OUTPUT":"OUTPUT OFF",596,64),i.textAlign="left";function c(l,u,f,h,d,x,y,g,m=!1){i.strokeStyle=g?r:o,i.lineWidth=2,i.strokeRect(l,u,f,h),i.fillStyle=g?r:o,i.font="18px Consolas, monospace",i.fillText(d,l+13,u+h-13),i.font=(m?"58":"43")+"px Consolas, monospace",i.textAlign="right";let M=l+f-(m?100:59),b=u+(m?75:63);if(i.fillText(x,M,b,f-(m?118:71)),g&&s!==null&&!n){let _=x.split("."),S=[...x].map((p,v)=>p!=="."&&_[0].length-(v<_[0].length?v+1:v)===s?v:-1).find(p=>p>=0);if(S>=0){let p=M-i.measureText(x.slice(S)).width,v=M-i.measureText(x.slice(S+1)).width;i.fillRect(p,b+6,v-p,3)}}i.font="23px Consolas, monospace",i.fillText(y,l+f-14,u+h-13),i.textAlign="left"}c(39,93,562,133,"FREQ",t==="frequency"&&n?n:Number(e.frequency).toFixed(1),"Hz",t==="frequency",!0),c(39,248,274,122,"AMPL",t==="vpp"&&n?n:Number(e.vpp).toFixed(3),"Vpp",t==="vpp"),c(327,248,274,122,"OFST","0.00","V",!1)}function Zp(i,e,t,n,s){i.fillStyle="#111e35",i.fillRect(0,0,640,480),i.fillStyle="#263c61",i.fillRect(516,0,124,480),i.fillRect(0,432,516,48),i.save(),i.strokeStyle="#617095",i.lineWidth=1,i.setLineDash([1,4]),i.beginPath();for(let g=0;g<=10;g++)i.moveTo(30+47.4*g,38),i.lineTo(30+47.4*g,424);for(let g=0;g<=8;g++)i.moveTo(30,38+48.25*g),i.lineTo(504,38+48.25*g);i.stroke(),i.restore();function f(g,m,M,b="#d0ddf6",_=19){i.fillStyle=b,i.font=_+"px Consolas, monospace",i.fillText(g,m,M)}function h(g,m){let M=t?.["ch"+g],b=e["scale"+g];if(!e["ch"+g+"On"]||!M?.length||!t?.time?.length)return;let _=t.time.at(-1);if(!(_<=0)){i.save(),i.beginPath(),i.rect(30,38,474,386),i.clip(),i.strokeStyle=m,i.lineWidth=2,i.beginPath();for(let T=0;T<=474;T++){let S=T/474*e.timebase*10;if(S>_&&n.id==="02")break;S>_&&(S%=_);let p=Math.min(M.length-1,Math.round(S/_*(M.length-1))),v=38+386/2-(M[p]/b+(e["pos"+g]||0))*48.25;T?i.lineTo(30+T,v):i.moveTo(30,v)}i.stroke(),i.restore()}}h(1,"#ffdf67"),h(2,"#62d9ff"),f("GW INSTEK",20,25,"#a5b8d5",15),f(e.scopeRunning?"Auto":"STOP",376,26,e.scopeRunning?"#9ad972":"#ffc064"),f("Measure",525,26),s&&(i.fillStyle="#2d2735",i.fillRect(144,390,238,30),f("CHECK CONNECTION",164,412,"#ffaaa1"));let d=e.ch1On&&t?.vpp1>0?t.frequency:null,x=null;if(d&&t.ch1?.length>1){let g=t.ch1.slice(0,-1);x=Math.sqrt(g.reduce((m,M)=>m+M*M,0)/g.length)}[["CH1 Vpp",e.ch1On?t?.vpp1:null,"#ffdf67","V",3],["CH2 Vpp",e.ch2On?t?.vpp2:null,"#62d9ff","V",3],["Freq",d,"#d0ddf6","Hz",1],["Period",d?1e6/d:null,"#d0ddf6","\xB5s",1],["CH1 RMS",x,"#ffdf67","V",3]].forEach(([g,m,M,b,_],T)=>{let S=40+70*T;i.strokeStyle="#45618c",i.strokeRect(520,S,116,66),f(g,529,S+23,M,16),f(m==null?"\u2014":m.toFixed(_)+b,529,S+52,M,16)}),f("1 "+e.scale1+"V",15,458,"#ffdf67"),f("2 "+e.scale2+"V",172,458,"#62d9ff"),f("M "+e.timebase*1e3+"ms",326,458)}function Jp({scene:i,state:e,course:t,extraControls:n,instruments:s,controlSource:r=i,onChange:o}){let c=[],l=new Map,u={},f={voltage:[0,15,.5],negativeVoltage:[0,15,.5],frequency:[100,t.id==="01"?5e4:5e3,100],vpp:[.001,t.id==="02"?1:10,.01],rb:[1e4,1e6,5e3]},h={scale1:[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5],scale2:[.001,.002,.005,.01,.02,.05,.1,.2,.5,1,2,5],timebase:[2e-6,5e-6,1e-5,2e-5,5e-5,1e-4,2e-4,5e-4,.001,.002,.005,.01],rc:[1200,2400],load:[2400,5100,1e9],dmmMode:t.id==="01"?["OFF","V","mV","DIODE"]:t.id==="09"?["OFF","V","mV","OHM"]:["OFF","V","mV"]};Object.assign(e,{scale1:e.scale1??.01,scale2:e.scale2??.5,timebase:e.timebase??2e-4,dmmMode:e.dmmMode??"V",ch1On:e.ch1On??!0,ch2On:e.ch2On??!0,scopeRunning:e.scopeRunning??!0}),e.dmmHold=!1,e.dmmRelative=0;let d=null,x=null,y="frequency",g="",m=null,M=null,b=null,_=0,T=!1,S=null,p=0,v=!1,A=!1,C={scope:{position:[28,1,8],target:[28,13.57,7.1]},gen:{position:[-3,-1,7],target:[-3,12.6,5.35]},psu:{position:[-28,-4,10],target:[-28,8.79,9]},dmm:{position:[33,-22,28],target:[33,-17.6,3]},board:{position:[-5,-20,40],target:[-5,-12.4,4]}};function w(L,oe,_e,Re,Pe=!1,ke=!1){let Ge=document.createElement("canvas");Ge.width=ke?640:1024,Ge.height=ke?480:512;let Be=new is(Ge);Be.colorSpace=Rt;let B=new bt({map:Be,side:It,toneMapped:!1}),lt=new je(new vn(_e,Re),B);lt.position.copy(ke?oe:new D(...Ln(L,oe))),lt.rotation.order="ZYX",Pe||(lt.rotation.x=Math.PI/2),lt.rotation.z=Yn(L),lt.name="live display "+L,i.add(lt),u[L]={canvas:Ge,ctx:Ge.getContext("2d"),texture:Be,mesh:lt}}for(let[L,{lcd:oe}]of Object.entries(s))w(L,oe.position,oe.width,oe.height,!1,!0);t.id!=="01"&&w("psu",[-28.2,8.79-.19,10.95],11,4.2),t.dual&&w("negPsu",[-28.2,8.79-.19,10.95],11,4.2),w("dmm",[33,-12.85,4.065],6.4,3.54,!0);function U(L,oe,_e,Re,Pe,ke,Ge,Be="button",B=!1,lt,H=null){let Me=new vn(ke,Ge),$=new bt({color:10286304,transparent:!0,opacity:0,visible:!1,depthWrite:!1,side:It}),ye=new je(Me,$),Se=lt??(B?L.startsWith("dmm")?"dmm":"board":_e<-20?"psu":_e<12?"gen":"scope");ye.position.copy(H?H.position:new D(...Ln(Se,[_e,Re,Pe]))),ye.rotation.order="ZYX",B||(ye.rotation.x=Math.PI/2),ye.rotation.z=Yn(Se),ye.userData.deviceKey=L,ye.name="hit "+L,i.add(ye),c.push(ye);let Le={key:L,label:oe,mesh:ye,kind:Be,top:B,physical:H};return l.set(L,Le),Le}let O={scale1:["CH1 \u5782\u76F4\u6863\u4F4D","dial"],scale2:["CH2 \u5782\u76F4\u6863\u4F4D","dial"],timebase:["\u65F6\u57FA","dial"],ch1:["CH1 \u5F00\u5173"],ch2:["CH2 \u5F00\u5173"],auto:["\u81EA\u52A8\u8BBE\u7F6E"],run:["\u8FD0\u884C\uFF0F\u505C\u6B62"],single:["\u5355\u6B21\u91C7\u96C6"],force:["\u5F3A\u5236\u89E6\u53D1"],pos1:["CH1 \u5782\u76F4\u4F4D\u7F6E","dial"],pos2:["CH2 \u5782\u76F4\u4F4D\u7F6E","dial"],frequency:["\u8C03\u8282\u5F53\u524D\u53C2\u6570","dial"],genOn:["\u4E3B\u8F93\u51FA\u5F00\u5173"],genFreq:["\u9009\u62E9\u9891\u7387"],vpp:["\u9009\u62E9\u5E45\u5EA6"],waveform:["\u5207\u6362\u6CE2\u5F62"],genEnter:["\u786E\u8BA4\u8F93\u5165"],genLeft:["\u9009\u62E9\u5DE6\u4FA7\u6570\u4F4D"],genRight:["\u9009\u62E9\u53F3\u4FA7\u6570\u4F4D"],genUnit:["\u786E\u8BA4 Hz\uFF0FVpp"],genKiloRms:["\u4EE5 kHz \u6216 Vrms \u786E\u8BA4"],genMegaDbm:["\u4EE5 MHz \u786E\u8BA4\u9891\u7387"]};for(let[L,oe]of Object.entries(s))for(let[_e,Re]of oe.controls){let[Pe,ke="button"]=O[_e]??["\u8F93\u5165 "+_e.slice(5)];U(_e,Pe,0,0,0,Re.width,Re.height,ke,!1,L,Re)}t.id!=="01"&&(U("voltage","\u6B63\u7535\u6E90\u7535\u538B",-27.08,8.79-.78,6.54,2.3,2.3,"dial"),U("psuOn","\u6B63\u7535\u6E90\u8F93\u51FA",-23.7,8.79-.24,6.45,1.75,1)),t.dual&&(U("negativeVoltage","\u8D1F\u7535\u6E90\u7535\u538B",-27.08,8.79-.78,6.54,2.3,2.3,"dial",!1,"negPsu"),U("negOn","\u8D1F\u7535\u6E90\u8F93\u51FA",-23.7,8.79-.24,6.45,1.75,1,"button",!1,"negPsu")),U("dmmMode","\u4E07\u7528\u8868\u91CF\u7A0B",33,-19.7,4.8,3.5,3.5,"dial",!0),U("dmmHold","\u4FDD\u6301\u8BFB\u6570",30.2,-15.97,4.02,1.3,.7,"button",!0),U("dmmRel","\u76F8\u5BF9\u5F52\u96F6",33.9,-15.97,4.02,1.3,.7,"button",!0);for(let L of n)L.mesh.userData.deviceKey=L.key,l.set(L.key,L),c.push(L.mesh);let I=new Map;r.traverse(L=>{let oe=L.userData.gameKey;l.has(oe)&&!I.has(oe)&&I.set(oe,L)});let z=L=>I.get(L),W=new WeakMap;function K(){for(let[L,oe]of l){let _e=z(L);if(!_e)continue;!oe.top&&!oe.physical&&_e.rotation.order!=="ZYX"&&_e.rotation.reorder("ZYX"),W.has(_e)||W.set(_e,_e.position.clone());let Re=W.get(_e);if(L==="rc"||L==="load"){let Ge=h[L],Be=Math.max(0,Ge.indexOf(e[L]));_e.position.x=Re.x+(Be===0?0:.71),_e.position.y=Re.y+(L==="load"&&Be===2?.85:0);continue}if(L==="rsOpen"){_e.position.y=Re.y+(e.rsOpen?.85:0);continue}if(oe.kind!=="dial")continue;let Pe=e[L],ke=0;if(L==="frequency"){let Ge=y,[Be,B]=f[Ge];ke=-2.2+4.4*(Number(e[Ge])-Be)/(B-Be)}else if(h[L]){let Ge=h[L];ke=-2.2+4.4*Math.max(0,Ge.indexOf(Pe))/Math.max(1,Ge.length-1)}else if(f[L]){let[Ge,Be]=f[L];ke=-2.2+4.4*(Number(Pe)-Ge)/(Be-Ge)}else(L==="pos1"||L==="pos2")&&(ke=(e[L]||0)*.3);_e.rotation[oe.top||oe.physical?"z":"y"]=ke}}function te(){let L=d?.scope;for(let _e of[1,2]){let Re=L?.["ch"+_e];if(!Re?.length)continue;let Pe=Math.min(...Re),ke=Math.max(...Re),Ge=Math.max((ke-Pe)/6,.001),Be=h["scale"+_e];e["scale"+_e]=Be.find(B=>B>=Ge)||Be[Be.length-1],e["pos"+_e]=-(ke+Pe)/2/e["scale"+_e]}let oe=2/(Math.max(1,L?.frequency||e.frequency)*10);e.timebase=h.timebase.reduce((_e,Re)=>Math.abs(Math.log(Re/oe))<Math.abs(Math.log(_e/oe))?Re:_e),e.scopeRunning=!0}function q(L){e.dmmHold=A,e.dmmRelative=p,e.dmmRelativeOn=v,K(),o?o(e,L):Ve(d)}function F(L,oe){let[_e,Re]=f[L];e[L]=Math.max(_e,Math.min(Re,Math.round(oe*1e6)/1e6))}function G(L,oe){let _e=l.get(L)?.execute;if(_e){_e(oe);return}if(L==="frequency"){let Re=m===null?f[y][2]:10**m;g="",F(y,Number(e[y])+Re*oe),q(L);return}if(L==="pos1"||L==="pos2")e[L]=Math.max(-3,Math.min(3,(e[L]||0)+oe*.25));else if(h[L]){let Re=h[L],Pe=Re.indexOf(e[L]);e[L]=Re[Math.max(0,Math.min(Re.length-1,(Pe<0?0:Pe)+oe))]}else if(f[L])F(L,Number(e[L])+f[L][2]*oe);else return;q(L)}function ce(L=1){g&&Number.isFinite(Number(g))&&F(y,Number(g)*L),g="",m=null}function Te(L){let oe=l.get(L)?.execute;if(oe){oe(1);return}if(L==="ch1"||L==="ch2"){let _e=L+"On";e[_e]=!e[_e]}else if(["run","single","force"].includes(L))L==="run"?e.scopeRunning=!e.scopeRunning:(L==="single"&&(e.scopeRunning=!1),x=d?.scope||x);else if(L==="auto")te();else if(L==="waveform")e.waveform=pl[(pl.indexOf(e.waveform)+1)%pl.length];else if(L==="genFreq"||L==="vpp")y=L==="vpp"?"vpp":"frequency",g="",m=null;else if(L.startsWith("digit")){let _e=L.slice(5);_e==="-"?g=g.startsWith("-")?g.slice(1):"-"+g:(_e!=="."||!g.includes("."))&&g.length<9&&(g+=_e)}else if(L==="genEnter"||L==="genUnit")ce();else if(L==="genKiloRms"||L==="genMegaDbm"){let _e={sine:2*Math.SQRT2,square:2,ramp:2*Math.sqrt(3),pulse:2};if(y==="vpp"&&L==="genKiloRms")ce(_e[e.waveform]??_e.sine);else if(y==="frequency")ce(L==="genKiloRms"?1e3:1e6);else return}else if(L==="genLeft"||L==="genRight"){g&&ce();let _e=Math.max(0,Math.floor(Math.log10(e[y])));m=et.clamp((m??0)+(L==="genLeft"?1:-1),y==="frequency"?-1:-3,_e)}else if(L==="dmmHold")A=!A,S=A?d?.dmm:null;else if(L==="dmmRel")v=!v,p=v&&Number.isFinite(d?.dmm)?d.dmm:0;else if(L==="negOn"||L==="psuOn"||L==="genOn"||L==="rsOpen")e[L]=!e[L];else return;q(L)}function ae(L){if(L?.key&&l.has(L.key))return L.key;let oe=L;for(;oe;){if(oe.userData?.deviceKey)return oe.userData.deviceKey;oe=oe.parent}return null}function be(L,oe){let _e=l.get(L)?.mesh.material;_e&&(_e.opacity=oe,_e.visible=oe>0)}function Ae(L){let oe=typeof L=="string"?L:ae(L);return oe!==M&&(be(M,0),M=oe,be(oe,.15)),l.get(oe)||null}function Y(L){let oe=typeof L=="string"?L:ae(L);return l.has(oe)?(b=oe,_=0,T=!1,be(oe,.35),!0):!1}function J(L,oe,_e){let Re=b||(typeof L=="string"?L:ae(L)),Pe=l.get(Re);if(!Pe||Pe.kind!=="dial")return!1;for(_+=(Number(oe)||0)-(Number(_e)||0);Math.abs(_)>=12;){T=!0;let ke=Math.sign(_);G(Re,ke),_-=ke*12}return!0}function ve(L){let oe=b||(typeof L=="string"?L:ae(L)),_e=l.get(oe);if(!_e)return!1;if(be(oe,oe===M?.15:0),_e.kind==="button")Te(oe);else if(!T&&["rc","load"].includes(oe)){let Re=h[oe];e[oe]=Re[(Re.indexOf(e[oe])+1)%Re.length],q(oe)}else T||G(oe,1);return b=null,!0}function Ne(L,oe){let _e=typeof L=="string"?L:ae(L);return l.has(_e)?(l.get(_e).kind==="dial"?G(_e,Math.sign(oe)||1):Te(_e),!0):!1}function j(){b&&l.has(b)&&be(b,b===M?.15:0),b=null,_=0,T=!1}function Ve(L){d=L||d||{},e.scopeRunning&&d.scope&&(x=d.scope),le(),K()}function $e(L,oe){if(f[L])F(L,oe);else if(h[L]?.includes(oe)||["waveform","ch1On","ch2On","scopeRunning","genOn","psuOn"].includes(L))e[L]=oe;else if(L==="dmmHold")A=!!oe,S=A?d?.dmm:null;else if(L==="dmmRelativeOn")v=!!oe,p=v&&Number.isFinite(d?.dmm)?d.dmm:0;else return!1;return(L==="frequency"||L==="vpp")&&(y=L,g="",m=null),q(L),!0}function Xe(L){({selected:y,entry:g,digit:m,heldDmm:S,relative:p,relativeOn:v,dmmHold:A,heldScope:x}=L),j()}function le(){function L(ke,Ge,Be,B,lt,H="#c4f3d6"){ke.fillStyle=H,ke.font=`${lt}px Consolas, monospace`,ke.fillText(Ge,Be,B)}for(let[ke,Ge,Be,B]of[["psu",e.psuOn,e.voltage,d?.powered],["negPsu",e.negOn,-e.negativeVoltage,d?.negativePowered]]){let lt=u[ke];if(!lt)continue;let H=lt.ctx;H.fillStyle="#061912",H.fillRect(0,0,1024,512),L(H,Ge?Be.toFixed(2)+" V":ke==="negPsu"?"\u2212 OUTPUT OFF":"OUTPUT OFF",60,205,85),L(H,Ge?B?"CV  CONNECTED":"OUTPUT ON / OPEN":"STANDBY",60,390,38,d?.fault?"#ff776b":"#80d9ab")}Yp(u.gen.ctx,e,{selected:y,entry:g,digit:m});let oe=u.dmm.ctx;oe.fillStyle="#a7b99a",oe.fillRect(0,0,1024,512);let _e=A?S:d?.dmm,Re=e.dmmMode!=="OFF",Pe=e.dmmMode==="mV"?1e3:1;L(oe,Re?_e==null?"----":typeof _e=="string"?_e:((_e-p)*Pe).toFixed(e.dmmMode==="OHM"?1:3):"",65,320,150,"#23372b"),L(oe,Re?e.dmmMode==="DIODE"?"DIODE":e.dmmMode==="OHM"?"\u03A9":"DC "+e.dmmMode:"OFF",700,110,52,"#23372b"),A&&L(oe,"HOLD",65,95,45,"#23372b"),v&&L(oe,"REL",270,95,45,"#23372b"),Zp(u.scope.ctx,e,e.scopeRunning?d?.scope:x,t,d?.fault);for(let ke of Object.values(u))ke.texture.needsUpdate=!0}return Ve(),{targets:c,hit:L=>{let oe=ae(L);return l.get(oe)||null},hover:Ae,press:Y,drag:J,release:ve,step:Ne,cancel:j,update:Ve,focus:C,controls:l,setForGuide:$e,restoreGuide:Xe,snapshotGuide:()=>({selected:y,entry:g,digit:m,heldDmm:S,relative:p,relativeOn:v,dmmHold:A,heldScope:x}),dispose(){for(let L of Object.values(u))i.remove(L.mesh),L.texture.dispose(),L.mesh.geometry.dispose(),L.mesh.material.dispose();for(let L of c)i.remove(L),L.geometry.dispose(),L.material.dispose()}}}function $p({volume:i=.13}={}){let e=null,t=null,n=!1,s=0;function r(){let f=window.AudioContext||window.webkitAudioContext;return f?(e||(e=new f,t=e.createGain(),t.gain.value=n?0:i,t.connect(e.destination)),e.resume().then(()=>!0).catch(()=>!1)):Promise.resolve(!1)}function o(f,h,d,x,y=!1){if(!e||!t||n||e.state!=="running")return;let g=e.createGain();if(g.gain.setValueAtTime(1e-4,f),g.gain.exponentialRampToValueAtTime(x,f+.002),g.gain.exponentialRampToValueAtTime(1e-4,f+d),g.connect(t),y){let m=e.createBuffer(1,Math.ceil(e.sampleRate*d),e.sampleRate),M=m.getChannelData(0);for(let T=0;T<M.length;T++)M[T]=(Math.random()*2-1)*Math.exp(-T/M.length*5);let b=e.createBufferSource(),_=e.createBiquadFilter();b.buffer=m,_.type="bandpass",_.frequency.value=h,_.Q.value=.8,b.connect(_),_.connect(g),b.start(f),b.stop(f+d)}else{let m=e.createOscillator();m.type="sine",m.frequency.setValueAtTime(h,f),m.frequency.exponentialRampToValueAtTime(h*.52,f+d),m.connect(g),m.start(f),m.stop(f+d)}}function a(f){if(!e||n||e.state!=="running")return;let h=e.currentTime+.003;if(f==="button")o(h,950,.035,.25,!0),o(h,180,.055,.18);else if(f==="dial"){if(h-s<.045)return;s=h,o(h,1600,.022,.16,!0)}else f==="insert"?(o(h,1200,.025,.16,!0),o(h+.065,550,.05,.25,!0),o(h+.065,180,.06,.15)):f==="unplug"?(o(h,720,.035,.18,!0),o(h+.025,240,.055,.14)):f==="drop"?(o(h,220,.085,.2),o(h,900,.025,.12,!0)):f==="alarm"&&o(h,2400,.18,.3)}function c(f){return n=!!f,t&&t.gain.setTargetAtTime(n?0:i,e.currentTime,.015),n}function l(){return c(!n)}function u(f){f.key.toLowerCase()==="m"&&!f.repeat&&!f.ctrlKey&&!f.metaKey&&!f.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(f.target?.tagName||"")&&l()}return window.addEventListener("keydown",u),{unlock:r,play:a,setMuted:c,toggleMute:l,get muted(){return n},dispose(){window.removeEventListener("keydown",u),e&&e.close(),e=null,t=null}}}var Kh=(i,e,t)=>Math.max(e,Math.min(t,i)),eM=(i,e)=>{let t=(e%1+1)%1;return i==="square"?t<.5?1:-1:i==="pulse"?t<.2?1:-1:i==="ramp"?2*t-1:Math.sin(2*Math.PI*e)},jp=i=>i?Math.max(...i)-Math.min(...i):null,tM={r1:[16e3,18e3,22e3],r2:[16e3,18e3,22e3],c1:[1e-8,12e-9,15e-9],c2:[1e-8,12e-9,15e-9]};function Qp(i,e,t=0){if(i.id==="02")return BenchSim.measure(e);let n=e.leads,s={dmm:null,meter:null,scope:{ch1:null,ch2:null,time:[],vpp1:null,vpp2:null},fault:null,powered:!1,negativePowered:!1,notes:[]},r=n.psuPlus==="vcc"&&n.psuMinus==="gnd",o=n.negMinus==="vee"&&n.negCommon==="gnd",a=e.psuOn&&r,c=i.dual&&e.negOn&&o,l=e.genOn&&n.genTip&&n.genGnd==="gnd",u={...s,powered:a,negativePowered:c};e.psuOn&&n.psuPlus&&n.psuMinus&&!r&&(u.fault="\u68C0\u67E5\u6B63\u7535\u6E90\u63A5\u7EBF\uFF0C\u7EA2\u7EBF\u63A5 +V\uFF0C\u9ED1\u7EBF\u63A5 0V"),i.dual&&e.negOn&&n.negMinus&&n.negCommon&&!o&&(u.fault="\u68C0\u67E5\u8D1F\u7535\u6E90\u63A5\u7EBF\uFF0C\u84DD\u7EBF\u63A5 \u2212V\uFF0C\u7070\u7EBF\u63A5 0V"),e.genOn&&n.genTip&&n.genTip===n.genGnd&&(u.fault="\u4FE1\u53F7\u6E90\u8F93\u51FA\u77ED\u63A5");let f=new Set([n.genGnd,n.ch1Gnd,n.ch2Gnd,n.meterGnd].filter(Boolean));if(f.size>1?u.fault="\u4EEA\u5668\u5730\u5939\u5171\u5730\uFF0C\u4E0D\u540C\u8282\u70B9\u88AB\u77ED\u63A5":[...f].some(v=>v!=="gnd")&&(u.fault="\u4EEA\u5668\u53C2\u8003\u5730\u5E94\u63A5\u677F\u4E0A COM \u6216 0V"),u.fault)return u;let h={gnd:0},d={},x=e.frequency,y=e.voltage,g=e.negativeVoltage,m=v=>e.vpp*.5*eM(e.waveform,v*e.frequency);a&&(h.vcc=y),c&&(h.vee=-g);let M=a&&c&&y>=3&&g>=3;if(i.id==="01"){if(l&&n.genTip==="in"&&(h.in=e.waveform==="pulse"?-e.vpp*.3:0,d.in=m,n.meterTip==="in"&&n.meterGnd==="gnd")){let v={sine:1/Math.SQRT2,ramp:1/Math.sqrt(3),square:1,pulse:.8};u.meter=e.vpp*.5*v[e.waveform]}if(e.dmmMode==="DIODE"&&n.dmmBlack&&n.dmmRed){let v=n.dmmRed+"/"+n.dmmBlack;u.dmm={"A/B":.648,"2/1":.677,"2/3":.663}[v]??(n.dmmRed===n.dmmBlack?0:"OL")}}if(i.id==="05"&&(h.in1=h.in2=0,M)){let v=e.tail==="current"?.00108:Math.max(0,(g-.66)/12e3),A=y-v*.5*4700;Object.assign(h,{B1:0,B2:0,C1:A,C2:A,E1:-.66,E2:-.66,TAIL:-.66,out1:0,out2:0});let C=l&&n.genTip==="in1",w=l&&n.genTip==="in2",U=W=>C?m(W):w?e.inputMode==="diff"?-m(W):e.inputMode==="common"?m(W):0:0,O=W=>w?m(W):C?e.inputMode==="diff"?-m(W):e.inputMode==="common"?m(W):0:0;d.in1=d.B1=U,d.in2=d.B2=O;let I=-4700/(2*(e.tail==="current"?24e4:12e3)),z=(W,K)=>{let te=-4700*v*.5*Math.tanh((U(W)-O(W))/.052);return Kh(A+K*te+I*(U(W)+O(W))*.5,-.42,y)-A};d.C1=d.out1=W=>z(W,1),d.C2=d.out2=W=>z(W,-1)}if(i.id==="08"){let v=l&&n.genTip==="in1",A=l&&n.genTip==="in2",C=["SUM","DIFF"].includes(e.card)?e.reference:0,w=e.waveform==="pulse"?-e.vpp*.3:0;if(h.in1=v?w:0,h.in2=A?w:C,d.in1=v?m:()=>0,d.in2=A?m:()=>C,h.tp1=h.in1,h.tp2=h.in2,d.tp1=d.in1,d.tp2=d.in2,M){let U=I=>Kh(I,-g+1.5,y-1.5),O={INV:[-2,0],NONINV:[3,0],SUM:[-1,-1],DIFF:[-1,1]};if(e.card==="INT"){let I=2*Math.PI*e.frequency,z=.001,W=K=>{if(!v)return 0;let te=K*e.frequency%1;return e.waveform==="square"?e.vpp*.5/(e.frequency*z)*(.25-Math.min(te,1-te)):e.waveform==="ramp"?-e.vpp*.5/(e.frequency*z)*(te*te-te+1/6):e.waveform==="pulse"?-e.vpp*.5/(e.frequency*z)*(Math.min(te,.2)*2-te*.4-.16):e.vpp*.5/(I*z)*Math.cos(I*K)};h.out=0,d.out=K=>U(W(K))}else{let[I,z]=O[e.card]??O.INV;h.out=U(I*h.in1+z*h.in2),d.out=W=>U(I*d.in1(W)+z*d.in2(W))}}}if(i.id==="09"){let[v,A,C,w]=Object.entries(tM).map(([z,W])=>W[e[z]||0]),U=1/(2*Math.PI*Math.sqrt(v*A*C*w)),O=1+v/A+w/C,I=3.18;if(a&&y>=4){if(Object.assign(h,{B1:.68,B2:1.08,C1:y*.48,C2:y*.53,E1:.02,E2:.42,out:y*.5,fb:0,return:0,netin:0,netout:0}),e.loop&&l&&["netin","fb","out"].includes(n.genTip))return u.fault="\u65AD\u5F00\u4FE1\u53F7\u6E90\u540E\u518D\u5408\u4E0A LOOP",u;if(e.loop&&I>O){x=U;let z=y*.32,W=Kh((I/O-1)*160,1,20),K=z/(1+(z/.004-1)*Math.exp(-W*t));u.oscillating=!0,u.settling=K<z*.999,d.out=d.netin=te=>h.out+K*Math.sin(2*Math.PI*x*te),d.netout=d.fb=d.return=te=>K/O*Math.sin(2*Math.PI*x*te)}else if(!e.loop&&l&&n.genTip==="netin"){let W=function(te){let q=z*te,F=q*v*w-1/(q*A*C);return[1/Math.hypot(O,F),-Math.atan2(F,O)]},z=2*Math.PI*x;d.netin=m;let K=[];for(let te=1;te<=23;te++){let q=0,F=0;e.waveform==="sine"?te===1&&(q=1):e.waveform==="square"?te%2&&(q=4/(Math.PI*te)):e.waveform==="ramp"?q=-2/(Math.PI*te):(q=2*(1-Math.cos(.4*Math.PI*te))/(Math.PI*te),F=2*Math.sin(.4*Math.PI*te)/(Math.PI*te)),(q||F)&&K.push([te,q,F,...W(te)])}d.netout=d.fb=d.return=te=>e.vpp*.5*K.reduce((q,[F,G,ce,Te,ae])=>{let be=z*F*te+ae;return q+Te*(G*Math.sin(be)+ce*Math.cos(be))},0)}}}if(u.dmm===null&&n.dmmRed&&n.dmmBlack&&e.dmmMode!=="DIODE"){let v=w=>h[w]??(d[w]?0:null),A=v(n.dmmRed),C=v(n.dmmBlack);A!==null&&C!==null&&(u.dmm=A-C)}let b=960,_=Array.from({length:b+1},(v,A)=>8*A/(b*x));function T(v){let A=n[v+"Tip"],C=n[v+"Gnd"];return!A||C!=="gnd"||!d[A]&&h[A]===void 0?null:_.map(w=>d[A]?d[A](w):h[A])}let S=T("ch1"),p=T("ch2");return u.scope={time:_,ch1:S,ch2:p,vpp1:jp(S),vpp2:jp(p),frequency:x},u}var nM=[-.75,-.91,.784],em=[["CHALK_02",[0,0,0],0,0,"chalk"],["DOC_Manual",[-1.531,-.906,.784],4,0,"manual"],["DOC_Terminal",[.554,-.902,.784],-23,0],["LAMP_CLAMP",[-1.694,-.691,.784],90,0,"lamp"],["RACK_PROBE",[-.034,-.902,.794],2,0],["HOOKS_WALL",[3.945,.46,1.64],-90,0],["INS_SCOPE",[-2.32,1.48,.784],3,0],["INS_GENERATOR",[-1.7,1.48,.784],0,0],["INS_PSU",[.858,1.45,.784],-16,0],["BOARD_05",[-2.03,1.18,.784],-5,0],["BOARD_09",[.53,1.208,.784],-4,0]];function ml(i,e,t,n,s){let r=new _t;return r.name=i.name,r.userData.station=s,r.position.set(...e.map((o,a)=>(o-nM[a])*100)),r.rotation.set(et.degToRad(n),0,et.degToRad(t),"ZYX"),i.rotation.x=Math.PI/2,i.scale.setScalar(100),r.add(i),r}function gl(i,e=()=>!1){i.updateWorldMatrix(!0,!0);let t=i.matrixWorld.clone().invert(),n=new Map;i.traverse(s=>{if(!s.isMesh||!s.visible||e(s)||Array.isArray(s.material)||s.material.transparent||s.isSkinnedMesh||s.isInstancedMesh||s.morphTargetInfluences?.length||s.geometry.groups.length>1)return;let r=Object.entries(s.geometry.attributes).sort(([c],[l])=>c.localeCompare(l));if(r.some(([,c])=>c.isInterleavedBufferAttribute))return;let o=[s.material.uuid,!!s.geometry.index,...r.map(([c,l])=>[c,l.itemSize,l.normalized,l.array.constructor.name].join(":"))].join("/"),a=n.get(o)||[];a.push(s),n.set(o,a)});for(let s of n.values()){if(s.length<2)continue;let r=s.map(c=>{let l=t.clone().multiply(c.matrixWorld);if(l.determinant()<0)return null;let u=c.geometry.clone();return u.morphTargetsRelative=!1,u.applyMatrix4(l)}),o=r.includes(null)?null:Op(r);for(let c of r)c?.dispose();if(!o)continue;let a=new je(o,s[0].material);a.name=s[0].name+" \xB7 batch",i.add(a);for(let c of s)c.removeFromParent()}}async function tm(i){let e=(await i.loadAsync("game/assets/classroom/ENV_Classroom.glb")).scene,t=e.getObjectByName("benchmainesd_mat")??e.getObjectByName("bench.main.esd_mat")??e.getObjectByName("benchmainesdmat"),n=ml(e,[0,0,0],0,0,"room"),s=e.getObjectByName("ENV_Classroom");if(s)for(let r of s.children)gl(r);return n}async function nm(i,e,t){let n=[];for(let[s,r,o,a,c]of t)try{let{scene:l}=await i.loadAsync("game/assets/classroom/"+s+".glb"),u=ml(l,r,o,a,c);gl(u),e(u),await new Promise(f=>requestAnimationFrame(f))}catch{n.push(s)}return n}function im(i,e){return nm(i,e,em.filter(([t,,,,n])=>n!=="chalk"&&!t.startsWith("BOARD_")))}function sm(i,e,t){let n=em.filter(([,,,,s])=>s==="chalk").map(([,...s])=>["CHALK_"+t.id,...s]);return t.id==="01"&&t.mode!=="case"&&n.push(["PART_01_SAMPLE_TRAY",[-.4,-1.016,.794],-8,0]),t.id==="09"&&t.mode!=="case"&&n.push(["TRAY_RC_SUBSTITUTIONS",[-.39,-.99,.794],6,0]),nm(i,e,n)}var iM={"01":{SIG:"in",COM:"gnd",A:"A",B:"B",1:"1",2:"2",3:"3"},"02":{VCC:"vcc",GND:"gnd",S:"in",Ui:"ui",B:"b",C:"c",E:"e",Uo:"out",EF:"ef"},"05":{VCC:"vcc",VEE:"vee",GND:"gnd",A:"in1",B:"in2"},"08":{VCC:"vcc",VEE:"vee",GND:"gnd",Ui1:"in1",Ui2:"in2",INV:"inv",NON:"non",OUT:"out"},"09":{VCC:"vcc",GND:"gnd",A:"netout",B:"netin",C:"out"}};function Yh(i,e){return iM[i][e]??(e==="GND"?"gnd":e)}function sM(i,e,t){let n=t.replace(/^(J|TP)\./,"");return{id:e,slot:i.uuid,pos:i.getWorldPosition(new D),label:n}}async function rm({loader:i,root:e,course:t,caseModel:n,state:s,notify:r}){let o="game/assets/boards/BOARD_"+t.id+".glb?v=reconnect1",{scene:a}=await i.loadAsync(o),c=new _t;c.name="\u6559\u6750\u5B9E\u8BAD\u677F "+t.id,c.userData.station="board",c.position.set(-7.2,-15,.24),e.add(c),a.rotation.x=Math.PI/2,a.scale.setScalar(t.id==="05"?184:t.id==="01"?140:155);let l=new Set,u=new Set;if(t.id==="05"){let p=n.clone(!0);p.name="\u539F\u5B9E\u9A8C\u7BB1\u5916\u58F3",p.position.set(3.48,8.56,0),p.scale.set(.696,.69,.83),p.traverse(v=>{v.isMesh&&(l.add(v.geometry),u.add(v.material))}),c.add(p),a.position.z=3.52}c.add(a),c.updateWorldMatrix(!0,!0);let f=[],h=[],d=new Map,x=[];if(a.traverse(p=>{let v=p.userData;if(["knob","toggle","removable_link","removable_resistor","slide"].includes(v.component_type)&&d.set(v.ref,p),!v.node)return;let{component_type:A,ref:C}=p.parent.userData;if(!["jack","jack2","bnc","loop","pair"].includes(A)||!C)return;let w=Yh(t.id,v.node),U=sM(p,w,C);(t.id==="08"&&A==="jack2"||t.id==="05"&&["in1","in2"].includes(w))&&x.push(U),f.push(U)}),!f.length)throw new Error("\u5B9E\u9A8C\u677F\u63A5\u70B9\u7F3A\u5931");function y(p,v,A,C,w="button"){let U=d.get(p);if(!U)return;let O=new Dt().setFromObject(U).getCenter(new D),I=new Dt().setFromObject(U),z=I.getSize(new D),W=new je(new vn(Math.max(.7,z.x+.35),Math.max(.7,z.y+.35)),new bt({color:10286304,transparent:!0,opacity:0,visible:!1,depthWrite:!1,side:It}));W.position.set(O.x,O.y,I.max.z+.08),W.userData.deviceKey=v,e.add(W),h.push({key:v,label:A,kind:w,mesh:W,execute:K=>{C(U,K),r(A())}})}t.id==="02"&&(y("RP1","bias",()=>"RP1  "+Math.round(s.bias/1e3)+" k\u03A9",(p,v)=>{s.bias=et.clamp(s.bias+v*2500,0,1e5),p.rotation.y=s.bias/1e5*4.7-2.35},"dial"),y("RL","loadResistor",()=>s.load===1e9?"RL \u5DF2\u62D4\u51FA\uFF08\u7A7A\u8F7D\uFF09":"RL "+s.load/1e3+" k\u03A9",p=>{s.load=s.load===2400?5100:s.load===5100?1e9:2400,p.visible=s.load===2400,g&&(g.visible=s.load===5100)}));let g=null;if(t.id==="02"){let p=d.get("RL"),v;a.traverse(A=>{A.userData.ref==="RL.\u5907"&&(v=A)}),v&&p&&(g=v.clone(!0),g.position.copy(p.position),g.scale.set(.762,1,1),g.visible=!1,p.parent.add(g),d.set("alternate",g))}if(t.id==="05"&&(y("K","tail",()=>s.tail==="current"?"K \xB7 \u6052\u6D41\u652F\u8DEF":"K \xB7 \u5C3E\u7535\u963B\u652F\u8DEF",p=>{s.tail=s.tail==="current"?"resistor":"current",p.rotation.y=s.tail==="current"?-.45:0}),y("RP","zero",()=>"RP \u8C03\u96F6 "+Math.round(s.balance*100)+"%",(p,v)=>{s.balance=et.clamp(s.balance+v*.05,-1,1),p.rotation.y=s.balance*2.3},"dial")),t.id==="09"&&(y("LK1","loop",()=>s.loop?"A\u2013B \u5DF2\u77ED\u63A5":"A\u2013B \u5DF2\u65AD\u5F00",p=>{s.loop=!s.loop,p.visible=s.loop}),y("RP","feedback",()=>"RP \u53CD\u9988 "+Math.round(s.feedback*100)+"%",(p,v)=>{s.feedback=et.clamp(s.feedback+v*.05,0,1),p.rotation.y=4.6*s.feedback-2.3},"dial")),t.id==="08")for(let p of["K1","K2"])y(p,p,()=>p+(s[p]?" \u95ED\u5408":" \u65AD\u5F00"),v=>{s[p]=!s[p],v.rotation.y=s[p]?.04:0});let m=new Set(d.values());gl(a,p=>{for(let v=p;v;v=v.parent)if(m.has(v))return!0;return!1});let M=[];a.traverse(p=>{p.userData.component_type&&p.userData.terminals&&M.push({...p.userData})});let b=null,_=x.length?new Lt({color:14197582,roughness:.65}):null,T=new Map;function S(p){let v=x.reduce((K,te)=>{let q=p.distanceToPoint(te.pos);return q<(K?.d??.43)?{t:te,d:q}:K},null)?.t;if(!v)return!1;if(!b)return b=v,r("\u5DF2\u62FF\u8D77\u8DF3\u7EBF\uFF0C\u70B9\u51FB\u53E6\u4E00\u4E2A\u5C0F\u63D2\u5B54"),!0;let A=b;if(b=null,A===v)return r("\u5DF2\u653E\u4E0B\u8DF3\u7EBF"),!0;let C=[A.slot,v.slot].sort().join("/"),w=T.get(C);if(w)return w.removeFromParent(),w.geometry.dispose(),T.delete(C),delete s.patches[C],r("\u5DF2\u62D4\u51FA\u8DF3\u7EBF"),!0;let U=A.pos,O=v.pos,I=U.clone().lerp(O,.5);I.z+=Math.min(2,U.distanceTo(O)*.32)+.65;let z=new li([U,U.clone().add(new D(0,0,.55)),I,O.clone().add(new D(0,0,.55)),O]),W=new je(new Li(z,24,.065,7,!1),_);return e.add(W),T.set(C,W),s.patches[C]=[A.id,v.id],r(A.label+" \u2192 "+v.label),!0}return{targets:f,controls:h,sockets:{},update(){},components:M,board:c,sharedGeometries:l,sharedMaterials:u,patch:S,dispose(){_?.dispose()}}}async function om({loader:i,root:e,state:t,course:n,notify:s,controls:r,sockets:o}){let a=()=>{};if(n.meter){let c=await i.loadAsync("game/assets/classroom/INS_AC_MILLIVOLT.glb"),l=ml(c.scene,[-.205,-.648,.784],-12,0,"millivolt");e.add(l),l.updateWorldMatrix(!0,!0);let u={},f=["ins_ac_millivolt.control.needle","ins_ac_millivolt.knob.range","ins_ac_millivolt.port.ac_in"];for(let[_,T]of c.parser.json.nodes.entries())(f.includes(T.name)||T.name==="ins_ac_millivolt.panel.face")&&(u[T.name]=await c.parser.getDependency("node",_));let[h,d,x]=f.map(_=>u[_]),y=new D(0,-1,0).applyAxisAngle(new D(0,0,1),l.rotation.z);o.meter={position:x.getWorldPosition(new D),direction:y},a.face={center:u["ins_ac_millivolt.panel.face"].getWorldPosition(new D),width:23.4,height:15.8,heading:l.rotation.z,rise:1.3};let g=[.001,.003,.01,.03,.1,.3,1,3,10],m=new je(new vn(3.2,3.2),new bt({color:10286304,transparent:!0,opacity:0,visible:!1,depthWrite:!1,side:It}));m.position.copy(d.getWorldPosition(new D)).addScaledVector(y,1.3),m.rotation.set(Math.PI/2,0,l.rotation.z,"ZYX"),m.userData.deviceKey="meterRange",e.add(m);let M=()=>"\u4EA4\u6D41\u6BEB\u4F0F\u8868 \xB7 "+g[t.meterRange]+" V \u6863";r.push({key:"meterRange",label:M,kind:"dial",mesh:m,execute:_=>{t.meterRange=et.clamp(t.meterRange+_,0,8),s(M())}});let b=a.face;a=_=>{h.rotation.z=et.degToRad(57-114*Math.min(1,(_.meter??0)/g[t.meterRange])),d.rotation.z=et.degToRad(-d.userData.state_angles_deg[t.meterRange])},a.face=b}return a}var rM=()=>globalThis.CircuitLab.MODELS.q9013,xl=i=>i?Math.max(...i)-Math.min(...i):null,_l=i=>parseFloat(i);function oM(i){return/[μµ]/.test(i)?_l(i)*1e-6:/nF/i.test(i)?_l(i)*1e-9:_l(i)}function am(i,e,t){if(i.id==="01")return Qp(i,e);let n=e.leads,s=n.psuPlus==="vcc"&&n.psuMinus==="gnd",r=n.negMinus==="vee"&&n.negCommon==="gnd",o={dmm:null,meter:null,powered:e.psuOn&&s,negativePowered:e.negOn&&r,fault:null,notes:[],scope:{ch1:null,ch2:null,time:[],vpp1:null,vpp2:null}},a=d=>({...o,fault:d});if(e.psuOn&&n.psuPlus&&n.psuMinus&&!s)return a("\u6B63\u7535\u6E90\u5E94\u63A5 +12 V \u548C 0 V");if(i.dual&&e.negOn&&n.negMinus&&n.negCommon&&!r)return a("\u8D1F\u7535\u6E90\u5E94\u63A5 \u221212 V \u548C 0 V");let c=[n.ch1Gnd,n.ch2Gnd].filter(Boolean);if(new Set(c).size>1)return a("\u793A\u6CE2\u5668\u4E24\u901A\u9053\u5171\u5730\uFF0C\u8BF7\u68C0\u67E5\u5730\u5939");if(e.genOn&&n.genTip&&n.genTip===n.genGnd)return a("\u4FE1\u53F7\u6E90\u8F93\u51FA\u77ED\u63A5");let l=[];function u(d,x,y,g,m={}){x!==y&&l.push({type:d,a:x,b:y,value:g,...m})}for(let d of t){let{ref:x,value:y,component_type:g}=d,[m,M,b]=d.terminals.split("|").map(_=>Yh(i.id,_));g==="res"&&u("R",m,M,_l(y)),(g==="can"||g==="film")&&u("C",m,M,oM(y)),g==="npn"&&l.push({type:"Q",e:m,b:M,c:b,model:rM()}),g==="removable_resistor"&&e.load<1e9&&u("R",m,M,e.load),g==="slide"&&e[x]&&u("R",m,M,.045),g==="toggle"&&u("R",M,e.tail==="current"?b:m,.045),g==="knob"&&(x==="RP1"&&u("R",m,b,Math.max(.1,e.bias)),i.id==="05"&&x==="RP"&&l.push({type:"POT",a:m,b,w:M,value:100,pos:.5+e.balance*.48}),i.id==="09"&&x==="RP"&&u("R",m,b,Math.max(.1,1e4*(1-e.feedback)))),g==="dip"&&o.powered&&o.negativePowered&&l.push({type:"OA",id:"U1",n:"inv",p:"non",out:"out",vcc:e.voltage,vee:-e.negativeVoltage,A:1e5})}for(let[d,x]of Object.values(e.patches))u("R",d,x,.045);o.powered&&u("V","vcc","gnd",e.voltage),o.negativePowered&&u("V","vee","gnd",-e.negativeVoltage),i.id==="09"&&e.loop&&u("R","netout","netin",.045),n.genTip&&n.genGnd&&n.genTip!==n.genGnd&&e.genOn&&(l.push({type:"VSIN",a:"_gen",b:n.genGnd,freq:e.frequency,amp:e.vpp/2,wave:e.waveform}),u("R","_gen",n.genTip,50));let f=!!(n.dmmRed&&n.dmmBlack);f&&u("R",n.dmmRed,n.dmmBlack,1e7);let h=["ch1","ch2"].map(d=>[n[d+"Tip"],n[d+"Gnd"]]);for(let[d,x]of h)d&&x&&(u("R",d,x,1e7),u("C",d,x,15e-12));if(!f&&!h.some(([d,x])=>d&&x))return o;try{let d=new globalThis.CircuitLab.Simulator({elements:l}),x=d.dc();if(!x.ok)return a("\u7535\u8DEF\u672A\u6536\u655B\uFF0C\u8BF7\u68C0\u67E5\u63A5\u7EBF\u548C\u53CD\u9988\u56DE\u8DEF");if(f&&(o.dmm=d.vAt(x.v,n.dmmRed)-d.vAt(x.v,n.dmmBlack)),!h.some(([p,v])=>p&&v))return o;let y=i.id==="09"&&e.loop&&!e.genOn?1/(2*Math.PI*16e3*1e-8):e.frequency,g=[...new Set(h.flat().filter(p=>p&&p!=="gnd"))];if(i.id==="09"&&e.loop&&o.powered&&!e.genOn){let p=Math.max(0,(e.feedback-.2)*1.8),v=Math.min(e.voltage*.31,p*e.voltage*.29),A=Array.from({length:321},(O,I)=>I/(160*y)),C=(O,I)=>d.vAt(x.v,O)+(O==="out"?v:["netin","netout"].includes(O)?v/3:0)*Math.sin(2*Math.PI*y*I),[w,U]=h.map(([O,I])=>O&&I?A.map(z=>C(O,z)-C(I,z)):null);return o.scope={time:A,ch1:w,ch2:U,vpp1:xl(w),vpp2:xl(U),frequency:y},o}let m=d.transient({h:1/(y*80),tstop:7/y,nodes:g});if(!m.ok)return a("\u5F53\u524D\u63A5\u7EBF\u65E0\u6CD5\u83B7\u5F97\u6CE2\u5F62");let M=Math.max(0,m.t.length-321),b=m.t[M],_=Array.from(m.t.slice(M),p=>p-b),[T,S]=h.map(([p,v])=>!p||!v?null:_.map((A,C)=>(m.waves[p]?.[M+C]??0)-(m.waves[v]?.[M+C]??0)));return o.scope={time:_,ch1:T,ch2:S,vpp1:xl(T),vpp2:xl(S),frequency:y},o}catch(d){return console.warn(d),a("\u65E0\u6CD5\u6C42\u89E3\u5F53\u524D\u7535\u8DEF\uFF0C\u8BF7\u68C0\u67E5\u63A5\u7EBF")}}var Zh=()=>({dmm:null,meter:null,powered:!1,negativePowered:!1,fault:null,notes:[],voltages:{},scope:{time:[],ch1:null,ch2:null,vpp1:null,vpp2:null}}),aM={"01":{SIG:"in",COM:"gnd"},"02":{VCC:"vcc",GND:"gnd",S:"in",Ui:"ui",B:"b",C:"c",E:"e",Uo:"out",EF:"ef"},"05":{VCC:"vcc",VEE:"vee",GND:"gnd",A:"in1",B:"in2"},"08":{VCC:"vcc",VEE:"vee",GND:"gnd",Ui1:"in1",Ui2:"in2",INV:"inv",NON:"non",OUT:"out"},"09":{VCC:"vcc",GND:"gnd",A:"netout",B:"netin",C:"out"}};function yl(i,e){let t=String(i),n=parseFloat(t);return/[µμu]/.test(t)?n*1e-6:/n[Ff]/.test(t)?n*1e-9:/p[Ff]/.test(t)?n*1e-12:/[kK]/.test(t)?n*1e3:e==="res"&&/M/.test(t)?n*1e6:n}function cm(i,e,t,n,s,r,o=[]){let a=new Map,c=new Set,l=new Map,u=Y=>{if(!Y)return null;let J=Y;for(;a.has(J);)J=a.get(J);return Y!==J&&a.set(Y,J),J};function f(Y,J){Y=u(Y),J=u(J),Y&&J&&Y!==J&&(J==="gnd"?a.set(Y,J):a.set(J,Y))}for(let Y of e.ports)l.set(Y.id,"panel/"+(Y.net||Y.id));for(let Y of t.ports)l.set(Y.id,Y.net||Y.id);for(let[Y,J]of o)f(l.get(Y),J);let h=Y=>u(l.get(Y)||Y);for(let[Y,J]of[...t.internalPatches??[],...s]){if(!l.has(Y)||!l.has(J))throw new Error("\u672A\u627E\u5230\u63A5\u7EBF\u5B54 "+Y+" / "+J);c.add(Y),c.add(J),f(l.get(Y),l.get(J))}for(let Y of Object.values(n.leads))Y&&c.add(Y);let d=new Set([...c].map(h)),x=(...Y)=>Y.some(J=>d.has(h(J))),y=Y=>u(aM[i]?.[Y]||Y),g=[],m={},M={},b=(Y,J,ve,Ne,j={})=>{J&&ve&&J!==ve&&g.push({type:Y,a:J,b:ve,value:Ne,...j})},_=Object.fromEntries(Object.entries(n.leads).map(([Y,J])=>[Y,J?h(J):null])),T=h("GND.1"),S=h("PSU.5V"),p=Zh();function v(Y){p.fault??=Y}let A=(Y,J,ve,Ne)=>!!Y&&Y===u(ve)&&J===u(Ne),C=i==="09"&&r.power;p.powered=C||!!(n.psuOn&&A(_.psuPlus,_.psuMinus,"vcc","gnd")),p.negativePowered=!!(n.negOn&&A(_.negMinus,_.negCommon,"vee","gnd"));function w(Y,J,ve,Ne,j){if(!Y||!J)return;if(Y===J){(ve||j)&&v(Ne+" \u8F93\u51FA\u77ED\u63A5");return}let Ve=m[Y];Ve&&Ve.ground===J&&(Ve.volts!==ve||j||Ve.dynamic)&&v(Ne+" \u4E0E\u5176\u4ED6\u8F93\u51FA\u53D1\u751F\u51B2\u7A81"),m[Y]={ground:J,volts:ve,dynamic:j};let $e="source/"+Ne;j?g.push({type:"VSIN",a:$e,b:J,...j}):b("V",$e,J,ve),b("R",$e,Y,j&&Ne==="\u4FE1\u53F7\u6E90"?50:.1)}if(C&&w(u("vcc"),u("gnd"),12,"\u5B9E\u9A8C\u7BB1\u5185\u7F6E +12V"),n.psuOn&&w(_.psuPlus,_.psuMinus,+n.voltage,"\u6B63\u7535\u6E90"),n.negOn&&w(_.negMinus,_.negCommon,-n.negativeVoltage,"\u8D1F\u7535\u6E90"),n.genOn&&w(_.genTip,_.genGnd,0,"\u4FE1\u53F7\u6E90",{freq:n.frequency,wave:n.waveform,amp:n.vpp/2}),new Set([_.ch1Gnd,_.ch2Gnd,_.genGnd].filter(Boolean)).size>1&&v("\u4FE1\u53F7\u6E90\u4E0E\u793A\u6CE2\u5668\u5171\u5730\uFF0C\u5730\u5939\u5F53\u524D\u63A5\u5728\u4E0D\u540C\u8282\u70B9"),r.power){let Y=function(J){let ve=h(J),Ne=m[ve];return ve===T||Ne?.ground===T&&Ne.volts<=.8};x("PSU.5V","P5.1","P5.2","P5.3","P5.4")&&w(S,T,5,"\u7BB1\u5185 +5V");for(let J=1;J<=12;J++){let ve="SW"+J+".OUT";x(ve)&&w(h(ve),T,r.switches[J-1]?5:0,"\u5F00\u5173 "+J)}for(let J=1;J<=2;J++)for(let ve of["Q","NQ"]){let Ne="PULSE"+J+"."+ve;x(Ne)&&w(h(Ne),T,ve==="Q"==!!r.pulse[J-1]?5:0,"P"+J+" "+ve)}r.clockHz>0&&x("CLK.OUT")&&w(h("CLK.OUT"),T,2.5,"\u8FDE\u7EED\u8109\u51B2",{freq:r.clockHz,wave:"square",amp:2.5,offset:2.5});for(let J=0;J<2;J++)for(let ve of["DISP1","DISP5"]){let Ne=ve+".RBO";if(!l.has(Ne)||!x(Ne)||m[h(Ne)])continue;let j=["A","B","C","D"].every(Ve=>(m[h(ve+"."+Ve)]?.volts||0)<2);!Y(ve+".LT")&&Y(ve+".RBI")&&j&&h(Ne)!==T&&w(h(Ne),T,0,ve+" RBO")}}let U=e.ports.filter(Y=>/^(LED\d+\.IN|PROBE\.IN|ALARM\.(IN|RET)|AUX\.[AB]|DISP\d+\.)/.test(Y.id));for(let Y of U)x(Y.id)&&(M[Y.id]=h(Y.id));M.caseCommon=T;let O=Y=>x(Y+".A",Y+".B",Y+".W");if([1e3,5100,5100,1e4,1e4].forEach((Y,J)=>{let ve="R"+(J+1);O(ve)&&b("R",h(ve+".A"),h(ve+".B"),Y,{id:"panel_"+ve})}),[1e-7,1e-7,1e-8,1e-8].forEach((Y,J)=>{let ve="C"+(J+1);O(ve)&&b("C",h(ve+".A"),h(ve+".B"),Y,{id:"panel_"+ve})}),[1e3,1e4,1e5].forEach((Y,J)=>{let ve="POT"+(J+1);if(O(ve)){let Ne=r.pots[J];b("R",h(ve+".A"),h(ve+".W"),Math.max(1,Ne*Y)),b("R",h(ve+".W"),h(ve+".B"),Math.max(1,(1-Ne)*Y))}}),O("X1")){let Y=2*Math.PI*(x("CLK.OUT")?r.clockHz:n.frequency),J=35e-16,ve=1/((2*Math.PI*32768)**2*J),Ne=35e3,j=Y*ve-1/(Y*J),Ve=Ne*Ne+j*j;b("R",h("X1.A"),h("X1.B"),Ve/Ne),b("C",h("X1.A"),h("X1.B"),Math.max(0,13e-13-j/(Y*Ve)))}for(let Y of t.components){let{ref:J,component_type:ve}=Y,[Ne,j,Ve]=Y.terminals.split("|").map(y);ve==="res"&&b("R",Ne,j,yl(Y.value,ve),{id:"kit_"+J}),["film","can"].includes(ve)&&b("C",Ne,j,yl(Y.value,ve),{id:"kit_"+J}),(ve==="npn"||ve==="sample")&&g.push({type:"Q",c:Ve,b:j,e:Ne}),ve==="diode"&&b("D",Ne,j,0,{modelId:"diode4007"}),ve==="removable_resistor"&&n.load<1e9&&b("R",Ne,j,n.load),ve==="slide"&&n[J]&&b("R",Ne,j,.04),ve==="toggle"&&b("R",j,n.tail==="current"?Ve:Ne,.04),ve==="knob"&&i==="05"&&g.push({type:"POT",a:Ne,b:Ve,w:j,value:100,pos:.5+.48*n.balance}),ve==="removable_link"&&n.loop&&b("R",Ne,j,.04)}if(t.chip&&r.chip&&n.psuOn&&n.negOn&&h("UQ.7")===_.psuPlus&&h("UQ.4")===_.negMinus&&_.psuMinus==="gnd"&&_.negCommon==="gnd"){let Y=h("POT3.W")===h("UQ.4"),J=h("POT3.A")===h("UQ.1")&&h("POT3.B")===h("UQ.5")?1:h("POT3.B")===h("UQ.1")&&h("POT3.A")===h("UQ.5")?-1:0,ve=.001+(Y&&J?J*(r.pots[2]-.5)*.03:0);g.push({type:"OA",p:h("UQ.3"),n:h("UQ.2"),out:h("UQ.6"),vcc:n.voltage,vee:-n.negativeVoltage,A:2e4,rin:2e6,vos:ve*2e4})}let I=n.dmmMode==="DIODE"&&_.dmmRed&&_.dmmBlack,z=n.dmmMode==="OHM"&&_.dmmRed&&_.dmmBlack;I&&((p.powered||p.negativePowered||m[_.dmmRed]||m[_.dmmBlack])&&v("\u4E8C\u6781\u7BA1\u6863\u6D4B\u91CF\u524D\u8BF7\u65AD\u5F00\u88AB\u6D4B\u7535\u8DEF\u7535\u6E90"),_.dmmRed!==_.dmmBlack&&g.push({type:"I",a:_.dmmBlack,b:_.dmmRed,value:.001})),z&&(p.powered||p.negativePowered||n.genOn?v("\u7535\u963B\u6D4B\u91CF\u524D\u8BF7\u5173\u95ED\u7535\u6E90\u548C\u4FE1\u53F7\u6E90"):_.dmmRed!==_.dmmBlack&&g.push({type:"I",a:_.dmmBlack,b:_.dmmRed,value:1e-6})),_.dmmRed&&_.dmmBlack&&b("R",_.dmmRed,_.dmmBlack,1e7);for(let Y of["ch1","ch2","meter"])_[Y+"Tip"]&&_[Y+"Gnd"]&&(b("R",_[Y+"Tip"],_[Y+"Gnd"],Y==="meter"?1e6:1e7),Y!=="meter"&&b("C",_[Y+"Tip"],_[Y+"Gnd"],15e-12));let W=Object.keys(M).filter(Y=>M[Y]===h("CLK.OUT")&&x("CLK.OUT")),K=new Set(g.flatMap(Y=>[Y.a,Y.b,Y.c,Y.e,Y.n,Y.p,Y.out,Y.w]).filter(Boolean));for(let[Y,J]of Object.entries(M))Y!=="caseCommon"&&J!==T&&!K.has(J)&&delete M[Y];let te={};for(let[Y,J]of Object.entries(M))Y!=="caseCommon"&&(J===T?te[Y]=0:m[J]?.ground===T&&(te[Y]=m[J].volts));let q=x("CLK.OUT")&&r.power&&r.clockHz>0?r.clockHz:n.frequency||1e3,F=i==="09"&&h("KIT.A")===h("KIT.B")&&p.powered&&!n.genOn;function G(Y,J,ve,Ne){return Y===ve&&J===Ne||Y===Ne&&J===ve}let ce=[16e3,16e3,1e-8,1e-8];if(F){let Y=h("KIT.Ra"),J=h("KIT.Rb"),ve=h("KIT.Ca"),Ne=h("KIT.Cb"),j=yl(t.components.find($e=>$e.ref==="Rparallel")?.value??"100000","res"),Ve=yl(t.components.find($e=>$e.ref==="Cparallel")?.value??"0.01\xB5F","film");[["KIT.C","KIT.SER"],["KIT.A","KIT.GND"]].forEach(([$e,Xe],le)=>{G(Y,J,h($e),h(Xe))&&(ce[le]=1/(1/16e3+1/j))}),[["C3.A","C3.B"],["C4.A","C4.B"]].forEach(([$e,Xe],le)=>{G(ve,Ne,h($e),h(Xe))&&(ce[le+2]+=Ve)})}let[Te,ae,be,Ae]=ce;return{elements:g,lead:_,observed:M,reading:p,directClock:W,directLevels:te,frequency:q,diodeTest:I,resistanceTest:z,oscillator:F,oscHz:1/(2*Math.PI*Math.sqrt(Te*ae*be*Ae)),feedback:r.pots[1],voltage:n.voltage,oscNodes:{out:y("C"),netin:y("B"),netout:y("A")}}}function lm(i,e,t){let n=new Map([["gnd","GND.1"]]);if(i==="01")for(let[h,d]of Object.entries({in:"UA.1",A:"TIE.1",B:"TIE.2",1:"TIE.3",2:"TIE.4",3:"TIE.5"}))n.set(h,d);if(i==="08")for(let[h,d]of Object.entries({vcc:"UQ.7",vee:"UQ.4",inv:"UQ.2",non:"UQ.3",out:"UQ.6"}))n.set(h,d);let s=i==="08"?["AUXROW1","AUXROW2","TIE","DISC","UD","UI"]:["AUXROW1","AUXROW2","TIE","DISC","UC","UD","UI"],r=new Set(n.values()),o=s.flatMap(h=>e.ports.filter(d=>d.id.startsWith(h+".")).map(d=>d.id)).filter(h=>!r.has(h)),a=new Map(t.ports.map(h=>[h.id,h.net||h.id])),c=h=>a.get("KIT."+h)??h,l=t.components.map(h=>({...h,nets:h.terminals.split("|").map(c)})),u=new Set([...l.flatMap(h=>h.nets),...a.values()]);for(let h of u){if(n.has(h))continue;let d=o.shift();if(!d)throw new Error("\u5B9E\u9A8C "+i+" \u7F3A\u5C11\u53EF\u7528\u7BB1\u9762\u63A5\u70B9");n.set(h,d)}return{coursePort:h=>n.get(a.get(h))??h,parts:l,assigned:n,bindings:[...n].map(([h,d])=>[d,h])}}function um(i,e,t){let n=new D(0,1,0),s=(x,y=0)=>new Lt({color:x,metalness:y,roughness:.46}),r=s(11844548,.75),o=s(12952953),a=s(2828327),c=s(15050576),l=s(3757940),u=s(9920561),f=s(15525062);function h(x,y,g,m,M){let b=g.clone().sub(y);if(b.lengthSq()<6e-4)return;let _=new je(new ss(m,m,b.length(),10),M);return _.position.copy(y).lerp(g,.5),_.quaternion.setFromUnitVectors(n,b.normalize()),x.add(_),_}let d=new Map;return e.parts.forEach((x,y)=>{let g=x.nets.map(v=>t.get(e.assigned.get(v)).pos),[m,M]=g,b=new _t;b.name=x.ref+" \xB7 "+x.value,i.add(b),d.set(x.ref,b);let _=M.clone().sub(m).normalize(),T=Math.max(...g.map(v=>v.z))+.47+y%4*.18,S=m.clone().lerp(M,.5).setZ(T);b.userData.controlPoint=S.clone();let p=x.component_type;if(p==="can"){h(b,S,S.clone().setZ(T+.7),.29,l),h(b,S.clone().setZ(T+.7),S.clone().setZ(T+.76),.267,r);let v=new je(new hn(.055,.33,.54),f);v.position.copy(S).addScaledVector(_,.267),v.position.z=T+.35,b.add(v)}else if(g.length===3||p==="slide"||p==="film"){let v=new je(new hn(p==="film"?.65:.52,.4,.4),p==="film"?c:a);v.position.copy(S),b.add(v)}else{let v=Math.min(.37,m.distanceTo(M)*.27),A=S.clone().addScaledVector(_,-v),C=S.clone().addScaledVector(_,v),w=p==="diode",U=w?.115:.144;h(b,A,C,U,w?a:o);for(let O of w?[.76]:[.18,.34,.52,.85])h(b,A.clone().lerp(C,O-.043),A.clone().lerp(C,O+.043),U+.006,w?f:O===.85?u:a)}g.forEach((v,A)=>{let C=v.clone().setZ(T-.06),w=S.clone().addScaledVector(_,A===0?-.24:A===1?.24:0);h(b,v,C,.031,r),h(b,C,w,.031,r)})}),d}function hm({board:i,chip:e,box:t,installedPosition:n,rotation:s,powered:r,changed:o,notify:a,redraw:c}){let l=new D(-29,-37,2.1),u=t.localToWorld(n.clone()),f=new _t;f.name="\xB5A741 \xB7 DIP-8",i.add(f),f.add(e),e.position.set(0,0,0),e.rotation.set(Math.PI/2,0,0),e.scale.setScalar(100);let h=new _t;h.name="\u82AF\u7247\u67B6\u4E0E\u9632\u9759\u7535\u5939\u5177",h.position.copy(l);let d=new _t;d.name="DIP-8 \u82AF\u7247\u5939\u5177",d.position.copy(l),i.add(h,d);let x=new Lt({color:3160377,roughness:.74}),y=new Lt({color:2643052,roughness:.56}),g=new Lt({color:11122621,metalness:.79,roughness:.34});function m(G,ce,Te,ae,be,Ae,Y,J){let ve=new je(new hn(Te,ae,be),ce);return ve.position.set(Ae,Y,J),G.add(ve),ve}m(h,x,8.1,4.4,.38,0,.7,-1.1),m(h,y,2.9,1.9,.27,1.85,-.65,-.83);for(let G of[-1,1]){m(h,x,7.6,.22,.27,0,.7+G*2.01,-.8);let ce=m(d,g,5.25,.19,.26,-2.65,G*.6,.16);ce.rotation.z=G*-.1,m(d,y,3.6,.26,.43,-3.48,G*.55,.27)}m(d,g,.63,1.45,.32,-5.18,0,.26);let M=new je(new rs(.75,.92,32),new bt({color:9235659,side:It,transparent:!0,opacity:.85,depthWrite:!1}));M.name="\u82AF\u7247\u843D\u5EA7\u786E\u8BA4",M.position.copy(u).add(new D(0,0,.22)),M.visible=!1,i.add(M);let b=new cs,_=new un(new D(0,0,1),-7.4),T=new D,S=new D,p=l.clone().add(new D(1.85,-.65,-.54)),v=(G,ce)=>(b.ray.copy(G),b.intersectObject(ce,!0).length>0),A=(G,ce,Te)=>S.copy(ce).sub(G.origin).dot(G.direction)>0&&G.distanceToPoint(ce)<Te,C="parked",w=!1,U=!0,O=!1,I=null;function z(){w?(f.position.copy(u),f.rotation.z=s):(f.position.copy(C==="chip"?d.position:p),f.rotation.z=s+(U?Math.PI:0))}z();function W(G,ce){C=G,O=!1,M.visible=!1,z(),o(ce)}function K(G){return C==="parked"&&(v(G,d)||v(G,h))?"\u82AF\u7247\u67B6 \xB7 \u70B9\u51FB\u62FF\u8D77\u5939\u5177":C==="tool"&&A(G,p,1.1)?"\xB5A741 \xB7 \u70B9\u51FB\u5939\u53D6\u82AF\u7247":C==="chip"?O?"UQ \xB7 \u70B9\u51FB\u63D2\u5165 \xB5A741":"\u5BF9\u51C6 UQ \u7F3A\u53E3 \xB7 R \u8F6C\u5411 \xB7 Esc \u5F52\u4F4D":C==="return"?"\u70B9\u51FB\u684C\u9762\u4E0A\u7684\u82AF\u7247\u67B6\u5F52\u4F4D":C==="tool"?"\u79FB\u5230\u82AF\u7247\u4E0A\u70B9\u51FB\u5939\u53D6 \xB7 Esc \u653E\u56DE":""}function te(G){return I?!0:C==="parked"?!v(G,d)&&!v(G,h)?!1:(W(w?"extract":"tool",w?"\u5939\u5177\u5DF2\u62FF\u8D77 \xB7 \u70B9\u51FB UQ \u53EF\u62D4\u51FA\u82AF\u7247":"\u5939\u5177\u5DF2\u62FF\u8D77 \xB7 \u70B9\u51FB\u67B6\u4E0A \xB5A741"),!0):(C==="tool"||C==="return"||C==="extract")&&v(G,h)&&!A(G,p,1.1)?(F(),!0):C==="tool"&&A(G,p,1.1)?(W("chip","\u5939\u4F4F \xB5A741 \xB7 \u5BF9\u51C6\u84DD\u7BB1 UQ \u7F3A\u53E3\uFF0CR \u8F6C\u5411"),!0):C==="extract"&&A(G,u,1.05)?r()?(a("\u5148\u5173\u6389\u5B9E\u9A8C\u7BB1\u53CA\u5916\u7F6E\u7535\u6E90\uFF0C\u518D\u62D4\u82AF\u7247"),!0):(d.position.copy(u),I={kind:"extract",from:u.clone(),elapsed:0},c(),!0):C==="chip"&&A(G,p,1.1)?(W("return","\u82AF\u7247\u5DF2\u653E\u56DE\u67B6\u4E0A \xB7 \u70B9\u51FB\u5E95\u5EA7\u653E\u4E0B\u5939\u5177"),!0):C==="chip"&&A(G,u,1.05)?r()?(a("\u5148\u5173\u6389\u5B9E\u9A8C\u7BB1\u53CA\u5916\u7F6E\u7535\u6E90\uFF0C\u518D\u63D2\u82AF\u7247"),!0):U?(a("\u7F3A\u53E3\u65B9\u5411\u76F8\u53CD \xB7 \u6309 R \u8F6C\u5411\u540E\u518D\u63D2\u5165"),!0):(I={kind:"insert",from:d.position.clone(),elapsed:0},M.visible=!1,c(),!0):(C==="return"&&v(G,h)&&F(),!0)}function q(G,ce){if(I){let ae=u.clone().add(new D(0,0,1.4));if(r())return I=null,M.visible=!1,z(),a("\u7535\u6E90\u5DF2\u5F00\u542F\uFF0C\u64CD\u4F5C\u4E2D\u6B62\u3002\u8BF7\u65AD\u7535\u540E\u518D\u8BD5\u3002"),!0;I.elapsed=Math.min(.3,I.elapsed+G);let be=I.elapsed/.3;return I.kind==="extract"?(d.position.lerpVectors(u,ae,be),f.position.copy(d.position),be===1&&(I=null,w=!1,U=!1,W("chip","\u82AF\u7247\u5DF2\u62D4\u51FA \xB7 \u70B9\u51FB\u82AF\u7247\u67B6\u653E\u56DE"))):(be<.4?d.position.lerpVectors(I.from,ae,be/.4):d.position.lerpVectors(ae,u,(be-.4)/.6),z(),be===1&&(I=null,w=!0,W("return","\xB5A741 \u5DF2\u63D2\u5165 UQ \xB7 \u70B9\u51FB\u684C\u9762\u82AF\u7247\u67B6\u653E\u4E0B\u5939\u5177"))),!0}if(C==="parked"||!ce.intersectPlane(_,T))return!1;O=C==="chip"&&!U&&A(ce,u,1.05),M.visible=O,O?T.copy(u).add(new D(0,0,1.3)):C==="tool"&&A(ce,p,1.1)&&T.copy(p).add(new D(0,0,.8)),T.x=et.clamp(T.x,-64,64),T.y=et.clamp(T.y,-43,8);let Te=d.position.distanceToSquared(T)>4e-4;return Te&&d.position.lerp(T,Math.min(1,G*20)),z(),Te}function F(){return C==="parked"?!1:(I=null,d.position.copy(l),W("parked","\u5939\u5177\u5DF2\u653E\u56DE\u82AF\u7247\u67B6"),!0)}return{get active(){return C!=="parked"},get installed(){return w},describe:K,press:te,update:q,cancel:F,rotate(){return C!=="chip"||I?!1:(U=!U,z(),c(),!0)}}}var Jh="game/assets/real-case/",vl=et.clamp,Ml=new Map;function dm(i,e){return Ml.has(i)||Ml.set(i,e().catch(t=>{throw Ml.delete(i),t})),Ml.get(i)}async function fm(i){let e=await fetch(i);if(!e.ok)throw new Error("\u65E0\u6CD5\u8BFB\u53D6 "+i+" ("+e.status+")");return e.json()}var cM=["abcdef","bc","abdeg","abcdg","bcfg","acdfg","acdefg","abc","abcdefg","abcdfg"],lM=[13455434,14461258,5149105,3768938,8285359,13072445],Gr;async function pm({loader:i,root:e,course:t,state:n,notify:s,redraw:r,onReading:o}){let a=t.id,c=Jh+"kits/"+a,[l,u,f]=await Promise.all([dm("panel",()=>fm(Jh+"panel.json")),dm("case",()=>i.loadAsync(Jh+"case.glb")),fm(c+".json")]),h=new _t;h.name="\u6570\u5B57\u7535\u8DEF\u5B9E\u9A8C\u7BB1",h.userData.station="board",e.add(h);let d=u.scene.clone(!0);d.rotation.x=Math.PI/2,d.scale.setScalar(100),d.position.set(-8,-18,1.04),h.add(d);let x=lm(a,l,f);h.updateWorldMatrix(!0,!0);function y(V,k){return V.localToWorld(new D(k.x,k.y,k.z))}let g={},m=[],M=[],b=new Set,_=new Set;u.scene.traverse(V=>{if(V.isMesh){b.add(V.geometry);for(let k of[].concat(V.material))_.add(k)}});function T(V,k){let re=new Map;V.traverse(we=>{re.set(we.name,we),we.userData.name&&re.set(we.userData.name,we)});for(let we of k.parser.json.nodes??[])if(we.name&&!re.has(we.name)){let fe=re.get(St.sanitizeNodeName(we.name));fe&&re.set(we.name,fe)}return re}let S=T(d,u),p=new Map;for(let V of l.ports){let k={id:V.id,slot:V.id,pos:y(d,V),label:V.label||V.id};M.push(k),p.set(V.id,k)}let v=a==="09"?new Map:um(h,x,p);if(a==="09")for(let V of f.ports){let k=p.get(x.coursePort(V.id));k&&(k.label=V.label+(V.id==="KIT.GND"?" / D":"")+" \xB7 "+k.label)}let A={power:!1,switches:Array(12).fill(!1),pulse:[!1,!1],pots:[.5,.5,.5],clockBits:[!1,!1,!1,!0],clockDial:.25,clockHz:3.25,chip:!1},C;if(f.chip){let V=l.sockets.find(re=>re.id===f.chip.socket);if(!V)throw new Error("\u5B9E\u9A8C\u7BB1\u627E\u4E0D\u5230\u82AF\u7247\u63D2\u5EA7 "+f.chip.socket);let{scene:k}=await i.loadAsync(f.chip.asset);C=hm({board:h,chip:k,box:d,installedPosition:new D(V.x,V.y+(f.chip.yOffset||0),V.z),rotation:f.chip.rotationY??0,powered:()=>A.power||n.psuOn||n.negOn,notify:s,redraw:r,changed(re){A.chip=C.installed,le(re)}})}let w=new Map,U=lM.map(V=>new Lt({color:V,roughness:.58})),O=(V,k)=>[V,k].sort().join("/"),I=0,z=null,W=!0,K=0,te=0,q=null,F=null,G=!1,ce=null,Te=Zh(),ae=null,be={},Ae=0,Y=!1,J=new Set,ve=!1,Ne=null,j=[0,0],Ve=new Map,$e=new je(new Ps(.24,.035,6,20),new bt({color:16767104}));$e.visible=!1,h.add($e);function Xe(){let V=!!z;return z=null,$e.visible=!1,V&&r?.(),V}n.realCaseRevision=0;function le(V){n.realCaseRevision++,V?s(V):o?.(),r?.()}function L(V,k){let re=p.get(V),we=p.get(k),fe=O(V,k);if(!re||!we)throw new Error("\u8BFE\u7A0B\u8DF3\u7EBF\u7F3A\u5931\u7AEF\u70B9 "+V+" \u2192 "+k);let Fe=w.get(fe);if(Fe)return Fe.mesh.visible=!1,Fe.mesh.removeFromParent(),Fe.mesh.geometry.dispose(),w.delete(fe),!1;let tt=re.pos,gt=we.pos,cn=vl(tt.distanceTo(gt)*.15,.45,2.8),Kt=Math.max(tt.z,gt.z)+cn,nn=vi=>new D(vi.x,vi.y,vi.z+.35),Sn=tt.clone().lerp(gt,.52);Sn.z=Kt;let Dn=new li([tt,nn(tt),Sn,nn(gt),gt]),Bt=new je(new Li(Dn,24,.06,6,!1),U[I++%U.length]);return Bt.name=re.label+" \u2192 "+we.label,h.add(Bt),w.set(fe,{a:V,b:k,mesh:Bt}),!0}let oe=x.coursePort,_e=V=>V.map(k=>k.map(oe)).filter(([k,re])=>k!==re),Re=_e(f.internalPatches??[]),Pe=a==="01"?[["UA.1","UA.2"],["UA.1","UA.3"]]:f.defaultPatches??[];for(let[V,k]of _e(Pe))w.has(O(V,k))||L(V,k);let ke=new D;function Ge(V){let k=null,re=.48;for(let we of M){if(ke.copy(we.pos).sub(V.origin),ke.dot(V.direction)<=0)continue;let fe=V.distanceToPoint(we.pos);fe<re&&(re=fe,k=we)}return k}function Be(V){let k=Ge(V);return k?z?z===k?"\u70B9\u51FB\u653E\u4E0B\u8DF3\u7EBF":z.label+" \u2192 "+k.label+(w.has(O(z.id,k.id))?" \xB7 \u70B9\u51FB\u62D4\u51FA":" \xB7 \u70B9\u51FB\u63A5\u5165"):k.label+" \xB7 \u70B9\u51FB\u62FF\u8D77\u8DF3\u7EBF":null}function B(V){let k=Ge(V);if(!k)return!1;if(!z)return z=k,$e.position.copy(k.pos),$e.position.z+=.12,$e.visible=!0,s("\u8DF3\u7EBF\u5DF2\u62FF\u8D77 \xB7 "+k.label+" \u2192 \u70B9\u51FB\u53E6\u4E00\u4E2A\u5B54\uFF0CEsc \u653E\u4E0B"),!0;let re=z;if(Xe(),re===k)return s("\u5DF2\u653E\u4E0B\u8DF3\u7EBF"),!0;let we=L(re.id,k.id);return le((we?"\u5DF2\u63A5\u901A ":"\u5DF2\u62D4\u51FA ")+re.label+" \u2192 "+k.label),!0}function lt(V,k){return V.node?k.get(V.node):null}function H(V,k,re,we,fe=V.kind,Fe=()=>V.label||V.id){let tt=lt(V,re),gt=V.point??y(k,V),cn=(V.width??V.w??.009)*100,Kt=(V.height??V.depth??V.h??.009)*100,nn=new je(new vn(cn,Kt),new bt({color:10286304,transparent:!0,opacity:0,visible:!1,depthWrite:!1,side:It}));nn.position.copy(gt),nn.position.z+=.09;let Sn="case:"+V.id;nn.userData.deviceKey=Sn,h.add(nn);let Dn=tt?{rotation:tt.rotation.clone(),position:tt.position.clone()}:null;m.push({key:Sn,label:Fe,mesh:nn,kind:["dial","knob","rotary","pot"].includes(fe)?"dial":"button",top:!0,execute:Bt=>{we(Bt,tt,Dn),le(Fe())}})}function Me(){let V=A.clockBits.map(Number).join(""),k={"0001":1,"0010":100,"0100":1e3,1e3:1e4}[V]||0;A.clockHz=k*(1+9*A.clockDial)}function $(){return A.clockHz?"\u8FDE\u7EED\u8109\u51B2 "+Math.round(A.clockHz*10)/10+" Hz":"\u8BF7\u9009\u62E9\u4E00\u4E2A\u6709\u6548\u9891\u6BB5"}let ye=(V,k,re,we)=>{V&&(V.rotation[re]=k.rotation[re]+we)},Se=(V,k,re,we)=>{V&&(V.position[re]=k.position[re]+we)};for(let V of l.controls){let k=V.id;if(k==="POWER")H(V,d,S,(re,we,fe)=>{A.power=!A.power,ye(we,fe,"x",A.power?.28:0)},"button",()=>A.power?"\u5B9E\u9A8C\u7BB1\u7535\u6E90 \u5DF2\u5F00\u542F":"\u5B9E\u9A8C\u7BB1\u7535\u6E90 \u5DF2\u5173\u95ED");else if(/^SW\d+$/.test(k)){let re=Number(k.slice(2))-1;H(V,d,S,(we,fe,Fe)=>{A.switches[re]=!A.switches[re],ye(fe,Fe,"x",A.switches[re]?-.52:0)},"button",()=>k+" \xB7 "+(A.switches[re]?"\u9AD8\u7535\u5E73":"\u4F4E\u7535\u5E73"))}else if(/^PULSE[12]$/.test(k)){let re=Number(k.slice(5))-1;H(V,d,S,(we,fe,Fe)=>{A.pulse[re]=!0,j[re]=.24,Se(fe,Fe,"y",-.0014),Le[re]=()=>Se(fe,Fe,"y",0)},"button",()=>k+" \xB7 \u5355\u6B21\u8109\u51B2")}else if(k==="CLK.FREQ")H(V,d,S,(re,we,fe)=>{A.clockDial=vl(A.clockDial+.025*re,0,1),Me(),ye(we,fe,"y",-4.5*(A.clockDial-.25))},"dial",$);else if(/^CLK\.K[1-4]$/.test(k)){let re=Number(k.slice(-1))-1;H(V,d,S,(we,fe,Fe)=>{A.clockBits[re]=!A.clockBits[re],Se(fe,Fe,"z",A.clockBits[re]?-.0015:0),Me()},"button",()=>k+" \xB7 "+$())}else if(/^POT[1-3]$/.test(k)){let re=Number(k.slice(-1))-1,we=[1,10,100][re];H(V,d,S,(fe,Fe,tt)=>{A.pots[re]=vl(A.pots[re]+.025*fe,0,1),ye(Fe,tt,"y",-4.6*(A.pots[re]-.5))},"dial",()=>{let fe=a==="09"&&re===1,Fe=we*(fe?1-A.pots[re]:A.pots[re]);return k+" "+(fe?"B\u2013W":"A\u2013W")+" "+Number(Fe.toFixed(3))+" k\u03A9"})}}let Le=[null,null];for(let V of f.controls||[]){let k=V.id,re={loadResistor:[()=>{n.load=n.load===2400?5100:n.load===5100?1e9:2400},()=>n.load>=1e9?"RL \u7A7A\u8F7D":"RL "+n.load/1e3+" k\u03A9"],zero:[tt=>{n.balance=vl(n.balance+tt*.05,-1,1)},()=>"RP \u8C03\u96F6 "+Math.round(n.balance*100)+"%"],tail:[()=>{n.tail=n.tail==="current"?"resistor":"current"},()=>n.tail==="current"?"\u6052\u6D41\u6E90\u652F\u8DEF":"\u7535\u963B\u5C3E\u652F\u8DEF"],loop:[()=>{n.loop=!n.loop},()=>n.loop?"A\u2013B \u5DF2\u95ED\u5408":"A\u2013B \u5DF2\u65AD\u5F00"],K1:[()=>{n.K1=!n.K1},()=>n.K1?"K1 \u95ED\u5408":"K1 \u65AD\u5F00"],K2:[()=>{n.K2=!n.K2},()=>n.K2?"K2 \u95ED\u5408":"K2 \u65AD\u5F00"]}[k];if(!re)continue;let we={loadResistor:"RL",zero:"RP",tail:"K"}[k]??k,fe=v.get(we);if(!fe)return;let Fe=fe.userData.controlPoint.clone().add(new D(0,0,.48));H({...V,point:Fe,node:we,width:.014,height:.013},d,v,(tt,gt)=>{re[0](tt),k==="loadResistor"?gt.visible=n.load<1e9:k==="zero"||k==="tail"?gt.scale.z=1+(k==="zero"?Math.abs(n.balance):+(n.tail==="current"))*.09:gt.scale.z=n[k]?1.1:1},V.kind,re[1])}let P=new Map;function E(V,k){if(!V)return;let re=S.get(V);if(!re)return;let we=[];re.traverse(fe=>{if(!fe.isMesh)return;let Fe=[].concat(fe.material).map(tt=>{let gt=tt.clone(),cn=gt.emissive?.getHex()||(/(PROBE\.L|AUX\.A|PSU)/.test(k)?8057199:16723994);return we.push({m:gt,on:cn}),gt});fe.material=Array.isArray(fe.material)?Fe:Fe[0]}),P.set(k,we)}for(let V of l.indicators)if(V.segments)for(let[k,re]of Object.entries(V.segments))E(re,V.id+"."+k);else E(V.node,V.id);function ee(V,k){let re=k===!0?1.2:k===!1?0:k;if(Ve.get(V)!==re){Ve.set(V,re);for(let{m:we,on:fe}of P.get(V)??[])we.emissive&&(we.emissive.setHex(fe),we.emissiveIntensity=re)}}function me(V){if(V!==ve&&(ve=V,Ne&&(Ne.stop(),Ne.disconnect(),Ne=null),!(!V||!navigator.userActivation?.hasBeenActive)))try{Gr??=new AudioContext,Gr.state!=="running"&&Gr.resume().catch(()=>{});let k=Gr.createGain();k.gain.value=.022,k.connect(Gr.destination),Ne=Gr.createOscillator(),Ne.frequency.value=1800,Ne.connect(k),Ne.onended=()=>k.disconnect(),Ne.start()}catch{}}function pe(){let V=A.power,k=Fe=>J.has(Fe)?Y?5:0:be[Fe],re=Fe=>V&&k(Fe)>=2&&k(Fe)<5.55,we=Fe=>V&&k(Fe)!==void 0&&k(Fe)>=-.3&&k(Fe)<=.8;for(let Fe=1;Fe<=13;Fe++)ee("LED"+Fe,re("LED"+Fe+".IN"));for(let Fe of["AUX.A","AUX.B"])ee(Fe,re(Fe));ee("PROBE.H",re("PROBE.IN")),ee("PROBE.L",we("PROBE.IN")),ee("PROBE.Z",V&&!re("PROBE.IN")&&!we("PROBE.IN")),ee("PSU",V);let fe=re("ALARM.IN")||re("ALARM.RET");ee("ALARM",fe),me(fe);for(let Fe=1;Fe<=5;Fe++){let tt="DISP"+Fe,gt=["A","B","C","D"].reduce((Kt,nn,Sn)=>Kt+(re(tt+"."+nn)?2**Sn:0),0),cn=we(tt+".LT")?"abcdefg":we(tt+".RBO")||gt===0&&we(tt+".RBI")?"":cM[gt]||"";for(let Kt of"abcdefg")ee(tt+"."+Kt,V&&cn.includes(Kt));ee(tt+".dp",!1)}}function Ce(){G||!ce||!W||(F||(F=new Worker(new URL("./real-case-solver.js",import.meta.url)),F.onmessage=V=>{W&&(G=!1,V.data.generation===K&&(te=V.data.generation,Object.assign(Te,V.data.reading),he(Te),o?.(),r?.()),Ce())},F.onerror=V=>{G=!1,ce=null,te=K,W&&(Te.fault="\u7535\u8DEF\u8BA1\u7B97\u672A\u542F\u52A8\uFF1A"+V.message,s(Te.fault))}),G=!0,F.postMessage(ce),ce=null)}function Ie(){let V=JSON.stringify([n.leads,n.genOn,n.vpp,n.frequency,n.waveform,n.psuOn,n.voltage,n.negOn,n.negativeVoltage,n.dmmMode,n.tail,n.balance,n.load,n.K1,n.K2,n.realCaseRevision]);if(ae===V)return Te;ae=V;let k=Array.from(w.values(),re=>[re.a,re.b]);return q=cm(a,l,f,n,k,A,x.bindings),J=new Set(q.directClock),K++,Te=q.reading,!Te.fault&&(Object.keys(q.observed).length>1||["ch1","ch2","meter"].some(re=>q.lead[re+"Tip"]&&q.lead[re+"Gnd"])||q.lead.dmmRed&&q.lead.dmmBlack)?(te=0,ce={generation:K,net:q},Ce()):(ce=null,te=K),he(Te),Te}function he(V){be=V?.fault?{}:{...V?.voltages,...q?.directLevels},pe()}function de(V){let k=!1;for(let re=0;re<2;re++)j[re]>0&&(j[re]-=V,j[re]<=0&&(A.pulse[re]=!1,Le[re]?.(),le(),k=!0));if(A.power&&J.size&&A.clockHz>0){Ae=(Ae+A.clockHz*V)%1;let re=Ae<.5;Y!==re&&(Y=re,pe(),k=!0)}return k}let Z=V=>p.get(oe(V))?.label??V,N=a==="09"?["A\u3001B\u3001C\u3001D \u7B49\u8BFE\u7A0B\u6D4B\u70B9\u662F\u4EFF\u771F\u7BB1\u9762\u6620\u5C04\u3002\u5B9E\u7269\u7AEF\u5B50\u4EE5\u8001\u5E08\u73B0\u573A\u6807\u6CE8\u4E3A\u51C6\u3002"]:a==="01"?["\u53D1\u751F\u5668\u3001\u793A\u6CE2\u5668 CH1 \u548C\u4EA4\u6D41\u6BEB\u4F0F\u8868\u4F7F\u7528 UA \u7684 1\u30012\u30013 \u53F7\u5E76\u8054\u6D4B\u70B9\uFF0C\u5730\u5939\u63A5 GND\u3002","\u81EA\u7531\u63A5\u7EBF\u70B9 1\u30012 \u63A5\u4E8C\u6781\u7BA1\u3002\u4E09\u6781\u7BA1\u4F9D\u6B21\u7528\u81EA\u7531\u63A5\u7EBF\u70B9 3\u30014\u30015\u3002"]:["\u7BB1\u9762\u6563\u4EF6\u4E0E\u63A5\u70B9\u7528\u4E8E\u642D\u5EFA\u672C\u8BFE\u7535\u8DEF\u3002\u5916\u7F6E\u7535\u6E90\u4E0E\u7BB1\u5185 +5 V \u5206\u5F00\u4F7F\u7528\u3002"];if(C&&N.push("\u5173\u6389\u7535\u6E90\uFF0C\u62FF\u8D77\u5939\u5177\uFF0C\u5939\u8D77 \xB5A741\uFF0C\u6309 R \u5BF9\u9F50\u7F3A\u53E3\uFF0C\u63D2\u5165 UQ\uFF0C\u518D\u628A\u5939\u5177\u653E\u56DE\u684C\u9762\u3002"),a!=="01"&&a!=="09"){N.push("\u4EFF\u771F\u63A5\u70B9\u8868\uFF1A"+f.ports.map(V=>V.label+" \u2192 "+Z(V.id)).join("\uFF1B")+"\u3002");for(let V of Object.values(f.configurations??{})){let k=_e(V.patches);k.length&&N.push(V.label+"\uFF1A"+k.map(([re,we])=>Z(re)+" \u2194 "+Z(we)).join("\u3001")+"\u3002")}}N.push("\u805A\u7126\u7BB1\u4F53\u540E\u4F9D\u6B21\u70B9\u4E24\u4E2A\u5B54\u63A5\u8DF3\u7EBF\uFF0C\u518D\u70B9\u540C\u4E00\u5BF9\u5B54\u62D4\u51FA\u3002");let se=new Map(l.ports.map(V=>[V.id,V.net||V.id]));function Q(V,k){if(V===k)return!0;let re=se.get(V),we=se.get(k);if(!re||!we)return!1;let fe=new Set([re]),Fe=[...w.values(),...Re.map(([gt,cn])=>({a:gt,b:cn}))],tt=0;for(;tt!==fe.size;){tt=fe.size;for(let{a:gt,b:cn}of Fe){let Kt=se.get(gt),nn=se.get(cn);(fe.has(Kt)||fe.has(nn))&&(fe.add(Kt),fe.add(nn))}}return fe.has(we)}let xe=[{x:d.position.x,y:d.position.y,width:100*l.width,depth:100*l.depth,z:d.position.z+100*l.deckHeight}];function ge(V,k,re){return V=oe(V),k=oe(k),V===k||!p.has(V)||!p.has(k)?!1:(Xe(),w.has(O(V,k))!==re&&(L(V,k),le((re?"\u5DF2\u63A5\u901A ":"\u5DF2\u62D4\u51FA ")+p.get(V).label+" \u2192 "+p.get(k).label)),!0)}function Ee(V){return A.power!==V&&m.find(k=>k.key==="case:POWER")?.execute(1),A.power===V}function Ue(V){Xe();for(let{a:we,b:fe}of[...w.values()])V.patches.some(([Fe,tt])=>O(we,fe)===O(Fe,tt))||L(we,fe);for(let[we,fe]of V.patches)w.has(O(we,fe))||L(we,fe);let k=m.find(we=>we.key==="case:POT2"),re=(V.pot-A.pots[1])/.025;k&&Math.abs(re)>1e-8&&k.execute(re),Ee(V.power),le()}return pe(),{board:h,targets:M,equivalent:Q,terminal:oe,chipHolder:C,controls:m,sockets:g,sharedGeometries:b,sharedMaterials:_,components:f.components,task:N,surface:d.position.z+l.deckHeight*100,supports:xe,describePort:Be,patch:B,cancelPatch:Xe,measure:Ie,update:he,tick:de,setPatch:ge,hasPatch:(V,k)=>w.has(O(oe(V),oe(k))),restoreCase:Ue,setPower:Ee,get powered(){return A.power},get solverReady(){return te===K&&!G&&!ce},snapshotCase:()=>({patches:[...w.values()].map(({a:V,b:k})=>[V,k]),pot:A.pots[1],power:A.power}),dispose(){W=!1,F?.terminate(),me(!1);for(let V of U)V.dispose()}}}var mm="game/assets/course-documents/";async function gm(i){let e=await fetch(mm+i+"/index.json");if(!e.ok)throw new Error("\u65E0\u6CD5\u6253\u5F00\u672C\u5B9E\u9A8C\u7684\u8BB2\u4E49\u548C\u8BB0\u5F55\u8868\u3002");let t=await e.json(),n=mm+i+"/";for(let s of t.report)s.url=n+s.file;return t.reportUrl=n+"report-print.html",t.handoutUrl=n+"handout-reflow.html",t}function xm({pages:i=[],loadPages:e,title:t,key:n,onSave:s,originalUrl:r}){let o=document.createElement("dialog");o.className="original-reader",o.setAttribute("aria-label",t),o.innerHTML='<header class="original-toolbar"><h2></h2><div class="original-controls"><button type="button" data-prev>\u4E0A\u4E00\u9875</button><output data-page></output><button type="button" data-next>\u4E0B\u4E00\u9875</button><button type="button" data-less aria-label="\u7F29\u5C0F">\u2212</button><button type="button" data-fit title="\u6062\u590D\u9002\u5408\u7A97\u53E3\u5BBD\u5EA6">100%</button><button type="button" data-more aria-label="\u653E\u5927">\uFF0B</button><button type="button" class="original-close">\u8FD4\u56DE\u5B9E\u9A8C\u53F0</button></div></header><div class="original-scroll" tabindex="0"><div class="original-paper"></div></div><p class="original-status" aria-live="polite"></p>';let a=w=>o.querySelector(w);if(a("h2").textContent=t,r){o.classList.add("report-reader");let w=document.createElement("a");w.href=r,w.target="_blank",w.rel="noopener",w.textContent="\u6253\u5F00\u6253\u5370\u7248",a(".original-close").before(w)}let c=a(".original-paper"),l=a(".original-scroll"),u=a(".original-status"),f={};if(n)try{let w=JSON.parse(localStorage.getItem(n));w&&typeof w=="object"&&!Array.isArray(w)&&(f=w)}catch{}let h=0,d=1,x,y,g=new Map;function m(){o.open||(y=document.activeElement,r?o.show():o.showModal(),a(".original-close").focus())}function M(w){if(!g.has(w.url)){let U=fetch(w.url).then(async O=>{if(!O.ok)throw new Error("\u62A5\u544A\u9875\u8BF7\u6C42\u5931\u8D25");let I=new DOMParser().parseFromString(await O.text(),"image/svg+xml").documentElement;if(I.localName!=="svg")throw new Error("\u62A5\u544A\u9875\u683C\u5F0F\u9519\u8BEF");return I}).catch(O=>{throw g.delete(w.url),O});g.set(w.url,U)}return g.get(w.url)}function b(w,U){U?f[w]=U:delete f[w];try{localStorage.setItem(n,JSON.stringify(f))}catch{u.textContent="\u672C\u673A\u5B58\u50A8\u4E0D\u53EF\u7528\u3002\u8BF7\u4FDD\u6301\u672C\u9875\u6253\u5F00\uFF0C\u76F4\u81F3\u590D\u5236\u6216\u6574\u7406\u5B8C\u672C\u6B21\u8BB0\u5F55\u3002"}s?.()}function _(w,U,O){let{width:I,height:z}=O,[W,K,te,q]=w.box,F=h+":"+U,G=document.createElement(w.multiline?"textarea":"input");w.multiline||(G.type="text"),G.className="original-field",G.dataset.field=U,G.setAttribute("aria-label",w.label??"\u7B2C "+(h+1)+" \u9875\u586B\u5199\u533A "+(U+1)),G.autocomplete="off",G.spellcheck=!1,G.value=typeof f[F]=="string"?f[F]:"",G.style.left=W/I*100+"%",G.style.top=K/z*100+"%",G.style.width=te/I*100+"%",G.style.height=q/z*100+"%",G.style.setProperty("--print-text",Math.min(12,q*.72)/I*100+"cqw"),G.addEventListener("input",()=>b(F,G.value)),c.append(G)}function T(w,U,O){let[I,z,W,K]=w.box,te=h+":"+U,q=document.createElementNS("http://www.w3.org/2000/svg","svg");q.classList.add("original-sketch"),q.dataset.field=U,q.setAttribute("tabindex","0"),q.setAttribute("viewBox","0 0 "+W+" "+K),q.setAttribute("aria-label",w.label??"\u5B9E\u9A8C\u8BB0\u5F55\u8868\u7ED8\u56FE\u533A\uFF0C\u53EF\u7528\u9F20\u6807\u7ED8\u5236"),Object.assign(q.style,{left:I/O.width*100+"%",top:z/O.height*100+"%",width:W/O.width*100+"%",height:K/O.height*100+"%"});let F=Array.isArray(f[te])?f[te].filter(Array.isArray):[];function G(Y){let J=document.createElementNS(q.namespaceURI,"polyline");return J.setAttribute("points",Y.join(" ")),q.append(J),J}F.forEach(G);let ce=null,Te=null;function ae(Y){let J=q.getBoundingClientRect();return[(Y.clientX-J.left)*W/J.width,(Y.clientY-J.top)*K/J.height].map(ve=>ve.toFixed(2)).join(",")}q.addEventListener("pointerdown",Y=>{Y.button!==0||ce||(ce=[ae(Y)],Te=G(ce),q.setPointerCapture(Y.pointerId))}),q.addEventListener("pointermove",Y=>{ce&&(ce.push(ae(Y)),Te.setAttribute("points",ce.join(" ")))});function be(){ce&&(ce.length>1?(F.push(ce),b(te,F)):Te.remove(),ce=null,Te=null)}q.addEventListener("pointerup",be),q.addEventListener("pointercancel",be);let Ae=document.createElement("button");Ae.type="button",Ae.className="original-undo",Ae.textContent="\u64A4\u9500\u4E00\u7B14",Ae.style.left=(I+W)/O.width*100+"%",Ae.style.top=z/O.height*100+"%",Ae.onclick=()=>{F.length&&(F.pop(),q.lastElementChild?.remove(),b(te,F.length?F:null))},c.append(q,Ae)}function S(){let w=i[h];if(!w)return;if(c.replaceChildren(),e){c.classList.add("typeset-handout"),c.append(w.cloneNode(!0)),A();return}let U=document.createElement("div");U.className="original-print",U.style.aspectRatio=w.width+"/"+w.height,U.setAttribute("aria-label",t+" \u7B2C "+(h+1)+" \u9875"),c.append(U),u.textContent="",M(w).then(O=>{U.isConnected&&(U.replaceChildren(document.importNode(O,!0)),w.fields?.forEach((I,z)=>I.sketch?T(I,z,w):_(I,z,w)),v())}).catch(()=>{U.isConnected&&(U.textContent="\u672C\u9875\u52A0\u8F7D\u5931\u8D25\u3002",u.textContent="\u8BF7\u91CD\u65B0\u6253\u5F00\u672C\u9875\uFF0C\u6216\u7528\u4E0A\u65B9\u300C\u6253\u5F00\u6253\u5370\u7248\u300D\u9605\u8BFB\u3002")}),A()}let p;function v(){if(p===void 0||!o.open)return;let w=c.querySelector('[data-field="'+p+'"]');p=void 0,w&&(w.focus({preventScroll:!0}),w.scrollIntoView({block:"center"}))}function A(){a("[data-page]").value=h+1+" / "+i.length,a("[data-prev]").disabled=h===0,a("[data-next]").disabled=h===i.length-1,l.scrollTo(0,0)}function C(w){d=Math.max(.75,Math.min(3,w)),c.style.setProperty("--paper-scale",String(d)),a("[data-fit]").textContent=Math.round(d*100)+"%"}return a("[data-prev]").onclick=()=>{h>0&&(p=void 0,h--,S())},a("[data-next]").onclick=()=>{h<i.length-1&&(p=void 0,h++,S())},a("[data-more]").onclick=()=>C(d+.25),a("[data-less]").onclick=()=>C(d-.25),a("[data-fit]").onclick=()=>C(1),a(".original-close").onclick=()=>o.close(),o.addEventListener("close",()=>{r&&y?.isConnected&&y.focus({preventScroll:!0}),p=void 0}),o.addEventListener("keydown",w=>{if(r&&w.key==="Escape"){w.preventDefault(),w.stopPropagation(),o.dispatchEvent(new Event("cancel",{cancelable:!0}))&&o.close();return}w.target.matches("input,textarea")||(w.key==="PageDown"||w.key==="PageUp")&&(w.preventDefault(),a("[data-"+(w.key==="PageDown"?"next":"prev")+"]").click())}),document.body.append(o),a("[data-prev]").disabled=!0,a("[data-next]").disabled=!0,Object.assign(()=>{if(!o.open){if(m(),r){S();return}e&&!x&&!i.length&&(u.textContent="\u6B63\u5728\u52A0\u8F7D\u7535\u5B50\u8BB2\u4E49\u2026",x=e().then(w=>{i=w,u.textContent="",S()}).catch(()=>{u.textContent="\u7535\u5B50\u8BB2\u4E49\u52A0\u8F7D\u5931\u8D25\u3002\u5173\u95ED\u540E\u91CD\u65B0\u6253\u5F00\u53EF\u91CD\u8BD5\u3002"}).finally(()=>{x=null}))}},{values:f,setFields(w){for(let{page:U,field:O,value:I}of w)!i[U]?.fields?.[O]||I===void 0||I===null||(f[U+":"+O]=Array.isArray(I)?I:String(I));if(w.length){try{localStorage.setItem(n,JSON.stringify(f))}catch{u.textContent="\u672C\u673A\u5B58\u50A8\u4E0D\u53EF\u7528\uFF0C\u672C\u6B21\u8BB0\u5F55\u4FDD\u7559\u5728\u5F53\u524D\u7A97\u53E3\u3002"}o.open&&S(),s?.()}},openField(w,U){h=w,p=U,m(),S()},dispose:()=>o.remove(),onClose:w=>o.addEventListener("close",w),onEscape:w=>o.addEventListener("cancel",w)})}function _m(i,e){return xm({title:"\u5B9E\u9A8C\u8BB2\u4E49 \xB7 "+i.title,async loadPages(){let t=await fetch(e.handoutUrl);if(!t.ok)throw new Error("\u65E0\u6CD5\u8BFB\u53D6\u7535\u5B50\u8BB2\u4E49");let s=[...new DOMParser().parseFromString(await t.text(),"text/html").body.querySelectorAll(":scope > article")];if(!s.length)throw new Error("\u7535\u5B50\u8BB2\u4E49\u6CA1\u6709\u53EF\u663E\u793A\u7684\u9875\u9762");return s}})}function ym(i,e){let t=document.createElement("canvas");t.width=512,t.height=724;let n=t.getContext("2d",{alpha:!1});n.fillStyle="#f8f5e9",n.fillRect(0,0,t.width,t.height),n.fillStyle="#204649",n.fillRect(39,72,434,7),n.font='bold 49px "Microsoft YaHei", sans-serif',n.fillText("\u5B9E\u9A8C\u8BB2\u4E49",40,143),n.font='27px "Microsoft YaHei", sans-serif',n.fillText("\u5B9E\u9A8C "+e.id,40,203);let s=Array.from(e.title);for(let a=0;a<s.length;a+=11)n.fillText(s.slice(a,a+11).join(""),40,260+a/11*43);let r=new is(t);r.colorSpace=Rt;let o=new je(new vn(21,29.7),new bt({map:r,toneMapped:!1}));return o.name="\u5B9E\u9A8C\u8BB2\u4E49",o.userData.station="task",o.position.set(-79.1,20.7,6.45),o.rotation.x=et.degToRad(20),i.add(o),o}function vm({scene:i,course:e,redraw:t,documents:n,onSave:s}){let r=n.report[0],o=19,a=o*r.height/r.width,c=xm({pages:n.report,title:"\u5B9E\u9A8C\u8BB0\u5F55\u8868 \xB7 "+e.title,key:"bench-public-report-v1-"+e.id,onSave:s,originalUrl:n.reportUrl}),l=document.createElement("canvas");l.width=1024,l.height=Math.round(1024*r.height/r.width);let u=l.getContext("2d",{alpha:!1});u.fillStyle="#fbf9f1",u.fillRect(0,0,l.width,l.height),u.fillStyle="#203638",u.font='bold 58px "Microsoft YaHei", sans-serif',u.fillText("\u5B9E\u9A8C\u62A5\u544A",80,150);let f=new is(l);f.colorSpace=Rt,f.anisotropy=8;let h=new bt({map:f,toneMapped:!1}),d=new je(new vn(o,a),h);d.name="\u5B9E\u9A8C\u8BB0\u5F55\u8868",d.position.set(-65,-16,.48),d.rotation.z=.05;let x=new je(new hn(o+.42,a+.45,.14),new Lt({color:7366741,roughness:.8}));x.position.copy(d.position),x.position.z-=.12,x.rotation.copy(d.rotation),i.add(x,d);let y=!1,g=new Image;g.onload=()=>{y||(u.fillStyle="#ffffff",u.fillRect(0,0,l.width,l.height),u.drawImage(g,0,0,l.width,l.height),f.needsUpdate=!0,t())},g.src=r.url;let m=new Map(Object.entries(n.guideFields??{}));return{surface:d,width:o,height:a,open:c,press:c,setFields:c.setFields,get values(){return e.id!=="01"?c.values:Object.fromEntries([...m].map(([M,b])=>[M,c.values["1:"+b]]))},openGuide(M,b,_){e.id!=="01"?c.openField(M,b):c.openField(1,m.get(M+"/"+b+"/"+(_??1)))},dispose(){y=!0,f.dispose(),c.dispose()}}}var bl=[800,900,950,1e3,1050,1100,1200,1300],td=[200,500,800,900,950,1e3,1050,1100,1200,2e3],$h=[...new Set([...td,...bl])].sort((i,e)=>i-e),ed=[{id:"r1",title:"R\u2081 \u5E76\u5165 100 k\u03A9",ends:["KIT.Ra","KIT.Rb","KIT.C","KIT.SER"],row:0},{id:"r2",title:"R\u2082 \u5E76\u5165 100 k\u03A9",ends:["KIT.Ra","KIT.Rb","KIT.A","KIT.GND"],row:1},{id:"c1",title:"C\u2081 \u5E76\u5165 0.01 \u03BCF",ends:["KIT.Ca","KIT.Cb","C3.A","C3.B"],row:2},{id:"c2",title:"C\u2082 \u5E76\u5165 0.01 \u03BCF",ends:["KIT.Ca","KIT.Cb","C4.A","C4.B"],row:3}],uM={"02":[["\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9","\u6309\u8BB2\u4E49\u63A5\u5165\u7535\u6E90\uFF0C\u7528\u4E07\u7528\u8868\u6D4B B\u3001C\u3001E \u4E09\u70B9\uFF0C\u8C03\u8282 RP1\u3002","dmm"],["\u6D4B\u7535\u538B\u653E\u5927\u500D\u6570","\u7ED9\u7535\u8DEF\u63A5\u5165\u6B63\u5F26\u4FE1\u53F7\uFF0C\u7528\u793A\u6CE2\u5668\u6BD4\u8F83\u8F93\u5165\u548C\u8F93\u51FA\u7684\u5E45\u5EA6\u4E0E\u76F8\u4F4D\u3002","scope"],["\u6BD4\u8F83\u7535\u963B\u4E0E\u8D1F\u8F7D","\u6309\u8868 2-3 \u5207\u6362\u96C6\u7535\u6781\u7535\u963B\u548C\u8D1F\u8F7D\uFF0C\u6BD4\u8F83\u5404\u7EC4\u589E\u76CA\u3002","board"],["\u6D4B\u8F93\u5165\u548C\u8F93\u51FA\u7535\u963B","\u7167\u56FE 2-4 \u6BD4\u8F83\u4E32\u5165\u7535\u963B\u3001\u6709\u8F7D\u548C\u7A7A\u8F7D\u65F6\u7684\u6D4B\u91CF\u503C\u3002","scope"],["\u89C2\u5BDF\u8F93\u51FA\u5931\u771F","\u8C03\u6574\u9759\u6001\u5DE5\u4F5C\u70B9\uFF0C\u89C2\u5BDF\u8F93\u51FA\u6CE2\u5F62\u53D8\u5316\uFF0C\u4FDD\u7559\u8868 2-5 \u6240\u9700\u7684\u6570\u636E\u3002","scope"]],"05":[["\u8C03\u96F6\u5E76\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9","\u6309\u56FE 5-1 \u63A5\u597D\u4E24\u8DEF\u7535\u6E90\uFF0C\u5C06\u8F93\u5165\u77ED\u63A5\u5230\u5730\uFF0C\u8C03\u96F6\u5E76\u6D4B\u91CF\u9759\u6001\u5DE5\u4F5C\u70B9\u3002","dmm"],["\u6D4B\u5DEE\u6A21\u589E\u76CA","\u6309\u8BB2\u4E49\u63A5\u5165\u5DEE\u6A21\u4FE1\u53F7\uFF0C\u6BD4\u8F83\u4E24\u4E2A\u8F93\u51FA\u7684\u5E45\u5EA6\u4E0E\u76F8\u4F4D\u3002","scope"],["\u6D4B\u5171\u6A21\u589E\u76CA","\u628A\u4E24\u8DEF\u8F93\u5165\u63A5\u5230\u540C\u4E00\u4FE1\u53F7\uFF0C\u6D4B\u8F93\u51FA\u5E76\u8BB0\u5F55\u3002","board"],["\u6BD4\u8F83\u6052\u6D41\u6E90\u914D\u7F6E","\u5207\u6362\u5230\u6052\u6D41\u6E90\uFF0C\u518D\u6D4B\u5DEE\u6A21\u3001\u5171\u6A21\u589E\u76CA\u5E76\u6BD4\u8F83\u5171\u6A21\u6291\u5236\u6BD4\u3002","board"]],"08":[["\u5B89\u88C5\u8FD0\u653E\u5E76\u63A5\u7535\u6E90","\u5148\u5173\u7535\u6E90\uFF0C\u6309\u56FE 8-1 \u6838\u5BF9\u7F3A\u53E3\u3001\u5F15\u811A\u548C\u7535\u6E90\u6781\u6027\uFF0C\u518D\u5B89\u88C5 \u03BCA741\u3002","board"],["\u6D4B\u53CD\u76F8\u548C\u540C\u76F8\u6BD4\u4F8B\u8FD0\u7B97","\u7167\u56FE 8-2 \u548C 8-4 \u642D\u63A5\uFF0C\u8C03\u96F6\u540E\u6D4B\u91CF\u5404\u8F93\u5165\u548C\u8F93\u51FA\u7535\u538B\u3002","board"],["\u6D4B\u52A0\u6CD5\u548C\u51CF\u6CD5","\u6309\u56FE 8-3\u3001\u56FE 8-5 \u5206\u522B\u642D\u63A5\uFF0C\u5BF9\u7167\u8868 8-3 \u548C\u8868 8-4 \u8BB0\u5F55\u3002","board"],["\u89C2\u5BDF\u79EF\u5206\u6CE2\u5F62","\u6309\u56FE 8-6 \u642D\u63A5\uFF0C\u7528\u793A\u6CE2\u5668\u6BD4\u8F83\u8F93\u5165\u548C\u8F93\u51FA\u7684\u6CE2\u5F62\u4E0E\u76F8\u4F4D\u3002","scope"]]},Mm=(i,e,t)=>Math.max(e,Math.min(t,i)),bm=i=>{if(!(i?.length>1))return null;let e=i.slice(0,-1),t=e.reduce((n,s)=>n+s,0)/e.length;return Math.sqrt(e.reduce((n,s)=>n+(s-t)**2,0)/e.length)},hM=(i,e,t)=>{let n=i?.[e+":"+t];return Array.isArray(n)?n.length>0:typeof n=="string"&&n.trim().length>0},dM=(i,e,t)=>{let s=String(i?.[e+":"+t]??"").trim().replaceAll(",","").match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(kHz|MHz|Hz|mV|Vpp|Vrms|V|kΩ|Ω)?$/i);if(!s)return null;let r=Number(s[1]),o=(s[2]??"").toLowerCase(),a=o==="khz"||o==="k\u03C9"?1e3:o==="mhz"?1e6:o==="mv"?.001:1;return Number.isFinite(r)?r*a:null},Ht=(i,e,t)=>({page:i,field:e,value:t}),Nn=i=>Number.isFinite(i)?String(Number(i.toPrecision(5))):"",fM=["genTip","genGnd","ch1Tip","ch1Gnd","ch2Tip","ch2Gnd"],pM={genTip:"\u53D1\u751F\u5668\u4FE1\u53F7\u7EBF",genGnd:"\u53D1\u751F\u5668\u5730\u7EBF",ch1Tip:"CH1 \u63A2\u5934",ch1Gnd:"CH1 \u5730\u5939",ch2Tip:"CH2 \u63A2\u5934",ch2Gnd:"CH2 \u5730\u5939",psuPlus:"\u7535\u6E90\u6B63\u7AEF",psuMinus:"\u7535\u6E90\u56DE\u8DEF",dmmRed:"\u4E07\u7528\u8868\u7EA2\u8868\u7B14",dmmBlack:"\u4E07\u7528\u8868\u9ED1\u8868\u7B14"},mM=i=>i.startsWith("ch")?"scope":i.startsWith("gen")?"gen":i.startsWith("psu")?"psu":"dmm",jh={"KIT.C":"C\uFF08\u8F93\u51FA\uFF09","KIT.GND":"D\uFF08\u516C\u5171\u5730\uFF09","KIT.A":"A","KIT.B":"B","KIT.VCC":"+UCC\uFF08+12 V\uFF09","KIT.B1":"V\u2081 \u57FA\u6781 B\u2081","KIT.C1":"V\u2081 \u96C6\u7535\u6781 C\u2081","KIT.E1":"V\u2081 \u53D1\u5C04\u6781 E\u2081","KIT.B2":"V\u2082 \u57FA\u6781 B\u2082","KIT.C2":"V\u2082 \u96C6\u7535\u6781 C\u2082","KIT.E2":"V\u2082 \u53D1\u5C04\u6781 E\u2082"},Qh=["B1","C1","E1","B2","C2","E2"],gM={genGnd:"GND.2",ch1Gnd:"GND.3",ch2Gnd:"GND.4"};function Sm(i={}){let{state:e={},result:t,values:n={},captures:s={},taken:r,held:o,equivalent:a=(le,L)=>le===L,terminal:c=le=>le,portLabel:l=le=>le,submitted:u}=i,f=e.leads??{},h=t?.scope,d=le=>({type:"port",id:c(le),station:"board"}),x=(le,L)=>({type:"control",id:le,station:L}),y=le=>({type:"display",station:le}),g=[],m=1,M=!1;function b(le,L,oe,_e,Re,Pe={}){g.push({phase:m,id:le,title:L,text:oe,anchor:_e,complete:M||Re,...Pe})}function _(le,L,oe,_e,Re,Pe,ke=Re,Ge=0){let Be=typeof Pe=="number"?Math.abs(e[Re]-Pe)<=Ge:e[Re]===Pe;b(le,L,oe,x(ke,_e),Be,{automation:{type:"setting",key:Re,value:Pe}})}function T(le,L,oe,_e){b(le,L,oe,x("case:POWER","board"),i.casePower===_e,{automation:{type:"casePower",enabled:_e}})}function S(le,L,oe,_e=""){let Re=oe&&c(oe==="KIT.GND"?gM[L]??oe:oe),Pe=oe&&(jh[oe]??l(Re)??oe),ke=pM[L],Ge=mM(L),Be=f[L]||null,B=oe&&o===L?{type:"port",id:Re,station:"board"}:{type:"lead",id:L,station:Ge},lt=oe?ke+"\u63A5 "+Pe:"\u62D4\u4E0B"+ke,H=oe?"\u628A"+ke+"\u63A5\u5230\u56FE 9-2 \u7684 "+Pe+"\u3002"+_e:"\u4ECE\u84DD\u7BB1\u65AD\u5F00"+ke+"\u3002"+_e,Me=Be===(Re||null)||oe==="KIT.GND"&&Be&&a(Be,Re);b(le,lt,H,B,Me,{automation:{type:"lead",id:L,port:Re||null},expected:oe?{lead:L,port:Re,physical:!0}:null,aim:o===L&&!!oe,portName:Pe})}function p(le,L,oe,_e,Re,Pe,ke){let Ge=c(L),Be=c(oe);b(le,Re,Pe,d(L),(_e||!i.patchConnected?a(Ge,Be):i.patchConnected(Ge,Be))===_e,{automation:{type:"patch",a:Ge,b:Be,connected:_e},secondary:d(oe),portName:l(Be),detail:ke})}function v(le,L=!1){_(le+"-ch1","\u663E\u793A\u793A\u6CE2\u5668 CH1","\u6253\u5F00 CH1\uFF0C\u89C2\u5BDF\u5F53\u524D\u6D4B\u91CF\u4FE1\u53F7\u3002","scope","ch1On",!0,"ch1"),L&&_(le+"-ch2","\u663E\u793A\u793A\u6CE2\u5668 CH2","\u6253\u5F00 CH2\uFF0C\u89C2\u5BDF\u7B2C\u4E8C\u8DEF\u6D4B\u91CF\u4FE1\u53F7\u3002","scope","ch2On",!0,"ch2"),_(le+"-run","\u8FD0\u884C\u793A\u6CE2\u5668\u91C7\u96C6","\u6309 RUN/STOP \u6062\u590D\u6CE2\u5F62\u91C7\u96C6\u3002","scope","scopeRunning",!0,"run")}function A(le,L=!1){let oe=L?[1,2]:[1];if(!(h?.frequency>0&&oe.every(ke=>h["vpp"+ke]>=.01))&&i.state)return;let Re=h?.frequency*e.timebase*10,Pe=Re>=.8&&Re<=5&&oe.every(ke=>{let Ge=h["vpp"+ke]/e["scale"+ke];return Ge>=.8&&Ge<=7.2});b(le,"\u5C06\u6CE2\u5F62\u8C03\u5230\u53EF\u8BFB","\u6309 AUTO SET\uFF0C\u6216\u624B\u52A8\u8C03\u8282\u5782\u76F4\u6863\u4F4D\u4E0E\u65F6\u57FA\uFF0C\u8BA9\u6CE2\u5F62\u5B8C\u6574\u663E\u793A\u3002",x("auto","scope"),Pe,{automation:{type:"device",key:"auto"}})}function C(le,L,oe,_e,Re,Pe,ke=[],Ge){let Be=Pe?.length>0&&Pe.every(Number.isFinite)&&!t?.fault,B="";if(Be&&Re.startsWith("sweep:")){let H=bm(h?.ch2);B="\u5F53\u524D "+Nn(Pe[0])+" Hz \xB7 CH1 \u8F93\u5165 "+Nn(Pe[1])+" Vrms \xB7 CH2 \u8F93\u51FA\u5E45\u503C U\u2092 "+Nn(Pe[2])+" V\uFF08Vpp/2\uFF0C"+Nn(H)+" Vrms\uFF09 \xB7 \u76F8\u4F4D\u5DEE "+Nn(Pe[3])+"\xB0\u3002"}else Be&&(Re==="oscillator"||Re.startsWith("sub:")||Re==="feedbackReference")?B="\u5F53\u524D\u632F\u8361\u9891\u7387 "+Nn(Pe[0])+" Hz \xB7 \u8F93\u51FA\u5E45\u503C U\u2092 "+Nn(Pe[1])+" V\uFF08Vpp/2\uFF09\u3002":Be&&Re.startsWith("static:")?B=(Re.includes("BE")?"UBEQ":"\u76F4\u6D41\u7535\u538B")+" \u5B9E\u6D4B "+Nn(Pe[0])+" V\u3002":Be&&Re==="feedbackInput"?B="Ui \u5B9E\u6D4B\u5E45\u503C "+Nn(Pe[0])+" V \xB7 Uo \u5B9E\u6D4B\u5E45\u503C "+Nn(Pe[1])+" V\uFF08\u5747\u4E3A Vpp/2\uFF09\u3002":Be&&Re==="feedbackUf"?B="Uf \u5B9E\u6D4B\u5E45\u503C "+Nn(Pe[0])+" V\uFF08Vpp/2\uFF09\u3002":Be&&Re==="feedbackResistance"&&(B="\u4E07\u7528\u8868\u5B9E\u6D4B RF + RP = "+Nn(Pe[0])+" \u03A9\u3002");let lt=Be?oe+(B?" "+B:""):i.state?t?.fault??"\u7B49\u5F85\u5F53\u524D\u4EEA\u5668\u53D6\u5F97\u6709\u6548\u8BFB\u6570\u3002":oe;b(le,L,lt,y(_e),s[Re]!==void 0,{action:Be?"capture":void 0,key:Re,reading:Pe,record:ke,detail:Ge,waiting:!Be,alert:!!t?.fault})}function w(le,L,oe,_e,Re){let Pe=Re?.find(ke=>ke.page===le&&ke.field===L)?.value;b("report:"+le+":"+L,oe,_e,{type:"report",station:"record",page:le,field:L},hM(n,le,L),{action:"report",record:Number.isFinite(Pe)||Array.isArray(Pe)?[Ht(le,L,Pe)]:[]})}function U(le,L,oe){let _e=t?.oscillating&&t?.settling&&t.scope?.vpp1>0&&(!Number.isFinite(t.distortion)||t.distortion<=.12),Re=Number.isFinite(t?.feedback)&&t.powered&&!!t.scope?.ch1?.length,Pe=t?.oscillating?1:-1;b(le,L,oe,x("case:POT2","board"),_e,{automation:Re?{type:"adjust",key:"case:POT2",direction:Pe}:void 0,waiting:!Re&&!t?.fault})}function O(le){_(le+"-gen-off","\u5173\u95ED\u51FD\u6570\u53D1\u751F\u5668\u8F93\u51FA","\u5173\u95ED MAIN \u8F93\u51FA\u540E\u518D\u62C6\u7EBF\u3002","gen","genOn",!1);for(let L of fM)S(le+"-unplug:"+L,L,null)}function I(le){T(le+"-power","\u6253\u5F00\u84DD\u7BB1\u7535\u6E90","\u5F00\u542F\u5B9E\u9A8C\u7BB1\u7535\u6E90\u5F00\u5173\uFF0C\u4F7F\u7528\u7BB1\u5185 +12 V \u7535\u6E90\u3002",!0)}function z(le){S(le+"-output-tip","ch1Tip","KIT.C","\u89C2\u5BDF\u632F\u8361\u8F93\u51FA\u3002"),S(le+"-output-ground","ch1Gnd","KIT.GND"),v(le)}let W="\u6309\u8BB2\u4E49\u56FE 9-2 \u8BC6\u522B\u8282\u70B9\u3002\u7BB1\u9762\u7AEF\u5B50\u6216\u5E76\u5165\u65B9\u5F0F\u4EE5\u5B9E\u9A8C\u5BA4\u5B9E\u7269\u4E3A\u51C6\u3002";b("task","\u6253\u5F00\u5B9E\u9A8C\u8BB2\u4E49","\u9605\u8BFB\u8BB2\u4E49\u7B2C 37\u201339 \u9875\u3002A\u3001B\u3001C\u3001D \u7B49\u6309\u56FE 9-2 \u6807\u6CE8\u3002\u84DD\u7BB1\u4E0A\u7684\u9AD8\u4EAE\u5B54\u4F4D\u662F\u4EFF\u771F\u6620\u5C04\u3002\u5B9E\u7269\u63A5\u7EBF\u4EE5\u5B9E\u9A8C\u8BFE\u63D0\u4F9B\u7684\u632F\u8361\u6A21\u5757\u7AEF\u5B50\u4E3A\u51C6\u3002",{type:"task",station:"task"},r,{action:"task"}),w(0,4,"\u586B\u5199\u9884\u4E60\u9898\uFF1A\u53CD\u9988\u7EC4\u6001","\u5206\u6790\u56FE 9-2 \u4E2D R_F \u6240\u5728\u652F\u8DEF\u7684\u53CD\u9988\u7EC4\u6001\u3002"),w(0,5,"\u586B\u5199\u9884\u4E60\u9898\uFF1A\u7406\u8BBA\u9891\u7387","\u6309\u56FE 9-2 \u7684 R\u3001C \u503C\u8BA1\u7B97\u632F\u8361\u9891\u7387\u3002"),m=2,M=$h.every(le=>s["sweep:"+le]!==void 0),T("sweep-power","\u5173\u95ED\u84DD\u7BB1\u7535\u6E90","\u6D4B\u8BD5 RC \u9009\u9891\u7F51\u7EDC\u524D\u5173\u95ED\u5B9E\u9A8C\u7BB1\u7535\u6E90\u3002",!1),p("sweep-open-loop","KIT.A","KIT.B",!1,"\u786E\u8BA4 A\u3001B \u65AD\u5F00","\u9009\u9891\u7F51\u7EDC\u5355\u72EC\u6D4B\u8BD5\uFF0CA\u3001B \u4FDD\u6301\u65AD\u5F00\u3002");for(let[le,L]of[["genTip","KIT.C"],["genGnd","KIT.GND"],["ch1Tip","KIT.C"],["ch1Gnd","KIT.GND"],["ch2Tip","KIT.A"],["ch2Gnd","KIT.GND"]])S("sweep-wire:"+le,le,L);_("sweep-sine","\u9009\u62E9\u6B63\u5F26\u6CE2","\u51FD\u6570\u53D1\u751F\u5668\u9009\u62E9\u6B63\u5F26\u6CE2\u3002","gen","waveform","sine"),M=M||!!e.genOn||!!s["sweep:200"],_("sweep-amplitude","\u5C06\u8F93\u5165\u8BBE\u4E3A 3 Vrms","\u6B63\u5F26\u6CE2\u7684 3.00 Vrms \u5BF9\u5E94\u7EA6 8.49 Vpp\uFF1B\u4EE5 CH1 \u7684\u5B9E\u6D4B\u6709\u6548\u503C\u786E\u8BA4\u3002","gen","vpp",6*Math.SQRT2,"vpp",.15);for(let le of $h){M=s["sweep:"+le]!==void 0;let oe=bl.indexOf(le),_e=oe===-1?"\u8BB2\u4E49\u8865\u5145\u9891\u70B9\uFF0C\u8BB0\u5F55\u8868\u65E0\u5BF9\u5E94\u680F\u3002":le===1300?"\u8FD9\u662F\u8BB0\u5F55\u8868\u8868 9-1 \u72EC\u6709\u7684\u9891\u70B9\u3002":"\u8BB0\u5F55\u5230\u8BB0\u5F55\u8868\u8868 9-1 \u7684\u540C\u540D\u680F\u3002";_("sweep-frequency:"+le,"\u8BBE\u7F6E "+le+" Hz","\u5C06\u53D1\u751F\u5668\u9891\u7387\u8BBE\u4E3A "+le+" Hz\u3002"+_e,"gen","frequency",le,"genFreq",le*.002),le===$h[0]&&(_("sweep-output","\u5F00\u542F\u51FD\u6570\u53D1\u751F\u5668\u8F93\u51FA","\u6253\u5F00\u53D1\u751F\u5668 MAIN \u8F93\u51FA\u3002","gen","genOn",!0),v("sweep",!0));let Re=Math.abs(h?.frequency-le)<=le*.002,Pe=Re?bm(h?.ch1):null,ke=Re?h?.vpp2/2:null,Ge=Pe>0&&Math.abs(Pe-3)<=.07;(Pe>0||!i.state)&&b("sweep-calibrate:"+le,"\u6821\u51C6 CH1 \u8F93\u5165\u5230 3 Vrms",(Pe>0?"CH1 \u5F53\u524D\u8BFB\u6570\u4E3A "+Nn(Pe)+" Vrms\u3002":"")+"\u8C03\u8282\u53D1\u751F\u5668\u5E45\u503C\uFF0C\u4F7F CH1 \u5B9E\u6D4B\u503C\u63A5\u8FD1 3.00 Vrms\u3002",x("vpp","gen"),Ge,{automation:{type:"setting",key:"vpp",value:Pe>0?Mm(e.vpp*3/Pe,.01,18):6*Math.SQRT2}}),(Re||!i.state)&&A("sweep-scale:"+le,!0);let Be=yM(h?.ch1,h?.ch2,h?.time,e.frequency),B=Ge&&ke>0&&Number.isFinite(Be)?[le,Pe,ke,Be]:null;C("sweep-capture:"+le,"\u6D4B\u91CF "+le+" Hz","\u8BFB\u53D6 CH1 \u8F93\u5165\u548C CH2 \u8F93\u51FA\u3002"+_e,"scope","sweep:"+le,B,oe>=0&&B?[Ht(0,7+oe,ke)]:[],"\u8F93\u5165\u6309 3 Vrms \u6821\u51C6\u3002\u62A5\u544A U\u2092(V) \u8BB0\u5F55\u8F93\u51FA\u5E45\u503C Vpp/2\u3002\u7406\u60F3\u9009\u9891\u5CF0\u503C\u9644\u8FD1\u8F93\u51FA\u7EA6 1 Vrms\uFF08\u7EA6 1.41 V \u5E45\u503C\uFF09\uFF0C\u4E24\u8DEF\u63A5\u8FD1\u540C\u76F8\u3002")}M=!1;let K=s["sweep:800"],te=td.map(le=>s["sweep:"+le]).filter(le=>Number.isFinite(le?.[2])).reduce((le,L)=>!le||L[2]>le[2]?L:le,null);w(0,6,"\u8868 9-1\uFF1A\u8F93\u5165\u6709\u6548\u503C","\u586B\u5165 CH1 \u6D4B\u5F97\u7684\u8F93\u5165\u6709\u6548\u503C\u3002",[Ht(0,6,K?.[1])]),bl.forEach((le,L)=>w(0,L+7,"\u8868 9-1\uFF1A"+le+" Hz","\u586B\u5165\u672C\u9891\u70B9\u5B9E\u6D4B\u7684 CH2 \u8F93\u51FA\u5E45\u503C Vpp/2\u3002",[Ht(0,L+7,s["sweep:"+le]?.[2])])),w(0,15,"\u8868 9-1\uFF1A\u5B9E\u6D4B\u632F\u8361\u9891\u7387","\u7528\u626B\u9891\u4E2D\u7684\u6700\u5927\u8F93\u51FA\u53CA\u63A5\u8FD1\u540C\u76F8\u7684\u70B9\u5224\u65AD\u9009\u9891\u9891\u7387\u3002",[Ht(0,15,te?.[0])]),m=3,M=Qh.every(le=>s["static:"+le]!==void 0),O("static"),I("static"),_("static-meter-mode","\u4E07\u7528\u8868\u8F6C\u76F4\u6D41\u7535\u538B\u6863","\u7528\u76F4\u6D41\u7535\u538B\u6863\u6D4B\u4E24\u7EA7\u4E09\u6781\u7BA1\u7684\u9759\u6001\u5DE5\u4F5C\u70B9\u3002","dmm","dmmMode","V"),S("static-ground","dmmBlack","KIT.GND");for(let[le,L]of Qh.entries()){M=s["static:"+L]!==void 0;let oe=jh["KIT."+L];S("static-probe:"+L,"dmmRed","KIT."+L),C("static-capture:"+L,"\u6D4B\u91CF "+oe,"\u8BFB\u51FA\u8BE5\u8282\u70B9\u76F8\u5BF9\u5730\u7684\u76F4\u6D41\u7535\u538B\u3002","dmm","static:"+L,[t?.dmm],Number.isFinite(t?.dmm)?[Ht(1,le,t.dmm)]:[])}M=!1,Qh.forEach((le,L)=>w(1,L,"\u8868 9-2\uFF1A"+jh["KIT."+le],"\u5728\u5BF9\u5E94\u680F\u8BB0\u5F55\u6D4B\u5F97\u7684\u7535\u538B\u3002",[Ht(1,L,s["static:"+le]?.[0])]));for(let le of[1,2]){let L="static:BE"+le;M=s[L]!==void 0;let oe="KIT.B"+le,_e="KIT.E"+le;S("static-vbe-red:"+le,"dmmRed",oe,"\u7EA2\u8868\u7B14\u63A5\u57FA\u6781\u3002"),S("static-vbe-black:"+le,"dmmBlack",_e,"\u9ED1\u8868\u7B14\u63A5\u53D1\u5C04\u6781\uFF0C\u76F4\u63A5\u6D4B\u91CF UBEQ\u3002"),C("static-vbe:"+le,"\u5B9E\u6D4B V"+le+" \u7684 UBEQ","\u7EA2\u8868\u7B14\u63A5 B"+le+"\uFF0C\u9ED1\u8868\u7B14\u63A5 E"+le+"\uFF0C\u8BFB\u53D6\u57FA\u6781\u4E0E\u53D1\u5C04\u6781\u95F4\u7684\u76F4\u6D41\u7535\u538B\u3002","dmm",L,[t?.dmm])}M=!!s.oscillator,S("static-meter-red-reset","dmmRed",null),S("static-meter-black-reset","dmmBlack",null),m=4,M=!!s.oscillator,S("osc-remove-meter-red","dmmRed",null),S("osc-remove-meter-black","dmmBlack",null),(!a(c("KIT.A"),c("KIT.B"))||i.casePower)&&T("osc-power-off","\u5173\u7535\u540E\u6539\u63A5 A\u2013B","\u5173\u95ED\u5B9E\u9A8C\u7BB1\u7535\u6E90\uFF0C\u518D\u6539\u63A5\u53CD\u9988\u8DF3\u7EBF\u3002",!1),p("osc-bridge","KIT.A","KIT.B",!0,"\u7528\u4E00\u6839\u5BFC\u7EBF\u63A5 A\u2013B","\u628A\u56FE 9-2 \u7684 A\u3001B \u4E24\u70B9\u7528\u4E00\u6839\u8DF3\u7EBF\u63A5\u901A\uFF0C\u5F62\u6210\u6B63\u53CD\u9988\u3002"),T("osc-power-on","\u6253\u5F00\u84DD\u7BB1\u7535\u6E90","\u5B8C\u6210 A\u2013B \u63A5\u7EBF\u540E\u5F00\u542F\u5B9E\u9A8C\u7BB1\u7535\u6E90\uFF0C\u4F7F\u7528\u7BB1\u5185 +12 V \u7535\u6E90\u3002",!0),z("osc"),U("osc-rp","\u8C03\u8282 RP\uFF0C\u5F97\u5230\u7A33\u5B9A\u6B63\u5F26\u6CE2","\u5FAE\u8C03 RP \u5E76\u89C2\u5BDF\u793A\u6CE2\u5668\uFF0C\u8BB0\u5F55\u524D\u786E\u8BA4\u6301\u7EED\u8D77\u632F\u3001\u65E0\u660E\u663E\u524A\u9876\u3002"),A("osc-scale");let q=h?.vpp1>0&&t?.settling;C("osc-capture","\u6D4B\u91CF\u95ED\u73AF\u632F\u8361\u8F93\u51FA","\u4FDD\u7559\u793A\u6CE2\u5668\u6CE2\u5F62\uFF0C\u8BFB\u53D6\u5E45\u503C Vpp/2 \u548C\u632F\u8361\u9891\u7387\u3002","scope","oscillator",q?[h.frequency,h.vpp1/2]:null,q?[Ht(1,6,h.vpp1/2),Ht(1,7,h.frequency),...h.ch1?.length>1?[Ht(1,8,xM(h.ch1))]:[]]:[]),M=!1,w(1,6,"\u8868 9-3\uFF1A\u632F\u8361\u5E45\u503C","\u6309\u539F\u8868\u586B\u5199\u8F93\u51FA\u5E45\u503C U\u2092 = Vpp/2\u3002",[Ht(1,6,s.oscillator?.[1])]),w(1,7,"\u8868 9-3\uFF1A\u632F\u8361\u9891\u7387","\u586B\u5199\u793A\u6CE2\u5668\u5B9E\u6D4B\u9891\u7387\uFF0C\u518D\u4E0E\u7406\u8BBA\u503C\u6BD4\u8F83\u3002",[Ht(1,7,s.oscillator?.[0])]),w(1,8,"\u8868 9-3\uFF1A\u632F\u8361\u6CE2\u5F62","\u6309\u5F53\u524D\u793A\u6CE2\u5668\u8BFB\u6570\uFF0C\u5728\u62A5\u544A\u5750\u6807\u4E2D\u63CF\u7ED8\u5B9E\u6D4B\u6CE2\u5F62\u3002"),m=5;let F=ed.findLastIndex(le=>s["sub:"+le.id]!==void 0);for(let[le,L]of ed.entries()){M=s["sub:"+L.id]!==void 0;let oe=[...L.ends].map(c),_e=[a(oe[0],oe[2]),a(oe[1],oe[3])],Re=[a(oe[0],oe[3]),a(oe[1],oe[2])],Pe=Re.every(Boolean)||!_e.some(Boolean)&&Re.some(Boolean),[ke,Ge,Be,B]=Pe?[L.ends[0],L.ends[1],L.ends[3],L.ends[2]]:L.ends;(!(a(c(ke),c(Be))&&a(c(Ge),c(B)))||i.casePower)&&T("sub-power-off:"+L.id,"\u5173\u7535\u540E\u6539\u53D8\u963B\u5BB9","\u5173\u95ED\u5B9E\u9A8C\u7BB1\u7535\u6E90\u540E\u518D\u6539\u63A5\u672C\u7EC4\u3002",!1),p("sub-wire:"+L.id+":1",ke,Be,!0,L.title+"\uFF1A\u63A5\u7B2C\u4E00\u7AEF","\u628A\u672C\u6B21\u5E76\u5165\u5143\u4EF6\u7684\u7B2C\u4E00\u7AEF\u63A5\u5230\u539F\u5668\u4EF6\u7684\u4E00\u7AEF\u3002",W),p("sub-wire:"+L.id+":2",Ge,B,!0,L.title+"\uFF1A\u63A5\u7B2C\u4E8C\u7AEF","\u628A\u5E76\u5165\u5143\u4EF6\u7684\u53E6\u4E00\u7AEF\u63A5\u5230\u539F\u5668\u4EF6\u7684\u53E6\u4E00\u7AEF\u3002",W),T("sub-power-on:"+L.id,"\u6253\u5F00\u84DD\u7BB1\u7535\u6E90","\u5B8C\u6210\u672C\u7EC4\u5E76\u8054\u63A5\u7EBF\u540E\u5F00\u542F\u5B9E\u9A8C\u7BB1\u7535\u6E90\u3002",!0),U("sub-rp:"+L.id,"\u89C2\u5BDF\u672C\u7EC4\u632F\u8361","\u89C2\u5BDF\u6539\u53D8\u963B\u5BB9\u540E\u7684\u6CE2\u5F62\uFF0C\u5FC5\u8981\u65F6\u5FAE\u8C03 RP\uFF0C\u4F7F\u8F93\u51FA\u9002\u5408\u6D4B\u91CF\u3002"),A("sub-scale:"+L.id),C("sub-capture:"+L.id,"\u6D4B\u91CF "+L.title,"\u8BFB\u53D6\u8FD9\u4E00\u7EC4\u7684\u8F93\u51FA\u5E45\u503C Vpp/2 \u4E0E\u632F\u8361\u9891\u7387\u3002","scope","sub:"+L.id,q?[h.frequency,h.vpp1/2]:null,q?[Ht(1,9+le*2,h.vpp1/2),Ht(1,10+le*2,h.frequency)]:[]),M=!1,w(1,9+le*2,L.title+"\uFF1A\u8868 9-4 \u5E45\u503C","\u586B\u5199\u672C\u7EC4\u5B9E\u6D4B\u8F93\u51FA\u5E45\u503C\u3002",[Ht(1,9+le*2,s["sub:"+L.id]?.[1])]),w(1,10+le*2,L.title+"\uFF1A\u8868 9-4 \u9891\u7387","\u586B\u5199\u672C\u7EC4\u5B9E\u6D4B\u632F\u8361\u9891\u7387\u3002",[Ht(1,10+le*2,s["sub:"+L.id]?.[0])]),M=F!==le||!!s.feedbackReference,(_e.every(Boolean)||Re.every(Boolean)||(i.patchConnected?i.patchConnected(c(ke),c(Be))||i.patchConnected(c(Ge),c(B)):_e.some(Boolean)||Re.some(Boolean))||i.casePower)&&T("sub-remove-power:"+L.id,"\u5173\u7535\u540E\u62C6\u4E0B\u672C\u7EC4\u5E76\u8054\u5143\u4EF6","\u5173\u95ED\u5B9E\u9A8C\u7BB1\u7535\u6E90\uFF0C\u518D\u62C6\u9664\u672C\u7EC4\u7684\u4E24\u6839\u5BFC\u7EBF\u3002",!1),p("sub-remove:"+L.id+":1",ke,Be,!1,"\u62D4\u4E0B\u672C\u7EC4\u7684\u7B2C\u4E00\u7AEF","\u62C6\u4E0B\u672C\u7EC4\u5E76\u8054\u5143\u4EF6\u7684\u4E00\u7AEF\uFF0C\u6062\u590D\u539F\u6765\u7684\u9009\u9891\u7F51\u7EDC\u3002"),p("sub-remove:"+L.id+":2",Ge,B,!1,"\u62D4\u4E0B\u672C\u7EC4\u7684\u7B2C\u4E8C\u7AEF","\u62C6\u4E0B\u53E6\u4E00\u7AEF\uFF0C\u4E0B\u4E00\u7EC4\u4ECE\u539F\u7535\u8DEF\u5F00\u59CB\u3002")}m=6,M=!!s.feedbackReference,T("reference-power","\u6253\u5F00\u84DD\u7BB1\u7535\u6E90","\u6062\u590D\u539F\u963B\u5BB9\u540E\uFF0C\u5F00\u542F\u5B9E\u9A8C\u7BB1\u7535\u6E90\u5E76\u4FDD\u6301 A\u2013B \u95ED\u5408\u3002",!0),U("reference-rp","\u8C03 RP \u6062\u590D\u7A33\u5E45","\u4FDD\u6301\u539F\u963B\u5BB9\uFF0C\u8C03 RP \u81F3\u8F93\u51FA\u6B63\u5F26\u6CE2\u7A33\u5B9A\u3002\u8BB0\u5F55\u53C2\u8003\u503C\u540E\u4FDD\u6301 RP \u4E0D\u52A8\u3002"),A("reference-scale"),C("reference-capture","\u8BB0\u5F55\u95ED\u73AF\u6BD4\u8F83\u57FA\u51C6","\u8BB0\u5F55\u5B9E\u6D4B\u95ED\u73AF\u9891\u7387\u548C\u8F93\u51FA\u5E45\u503C\uFF0C\u4F5C\u4E3A\u4E0B\u4E00\u6B65\u5339\u914D\u76EE\u6807\u3002","scope","feedbackReference",q?[h.frequency,h.vpp1/2]:null),M=!!s.feedbackUf,(a(c("KIT.A"),c("KIT.B"))||i.casePower)&&T("feedback-power-off","\u5173\u95ED\u7535\u6E90\u518D\u65AD A\u2013B","\u5173\u95ED\u5B9E\u9A8C\u7BB1\u7535\u6E90\uFF0C\u518D\u62D4\u6389 A\u2013B \u5BFC\u7EBF\u3002",!1),p("feedback-open","KIT.A","KIT.B",!1,"\u65AD\u5F00 A\u2013B","\u62D4\u4E0B A\u2013B \u8DF3\u7EBF\uFF0C\u5E76\u4FDD\u6301 RP \u7684\u4F4D\u7F6E\u3002"),S("feedback-gen-tip","genTip","KIT.B","\u7528\u540C\u9891\u6B63\u5F26\u4FE1\u53F7\u9A71\u52A8 B \u70B9\u3002"),S("feedback-gen-ground","genGnd","KIT.GND"),S("feedback-ch1-tip","ch1Tip","KIT.B","\u6D4B\u8F93\u5165 U\u1D62\u3002"),S("feedback-ch1-ground","ch1Gnd","KIT.GND");let ce=!!s.feedbackInput,Te=M;M=M||ce,S("feedback-ch2-output","ch2Tip","KIT.C","\u6D4B\u8F93\u51FA U\u2092\uFF0C\u5E76\u4E0E\u521D\u59CB\u632F\u8361\u5E45\u503C\u6BD4\u8F83\u3002"),M=Te,S("feedback-ch2-ground","ch2Gnd","KIT.GND");let[ae,be]=s.feedbackReference??[];_("feedback-frequency","\u8BBE\u7F6E\u4E3A\u5B9E\u6D4B\u632F\u8361\u9891\u7387",Number.isFinite(ae)?"\u5C06\u53D1\u751F\u5668\u8BBE\u4E3A "+Nn(ae)+" Hz\u3002":"\u4F7F\u7528\u521A\u521A\u6D4B\u5F97\u7684\u95ED\u73AF\u632F\u8361\u9891\u7387\u3002","gen","frequency",ae??1e3,"genFreq",(ae??1e3)*.01),T("feedback-power","\u6253\u5F00\u84DD\u7BB1\u7535\u6E90","\u5F00\u542F\u5B9E\u9A8C\u7BB1\u7535\u6E90\uFF0C\u4F7F\u7528\u7BB1\u5185 +12 V \u7535\u6E90\u3002",!0),_("feedback-sine","\u9009\u62E9\u6B63\u5F26\u6CE2","\u4F7F\u7528\u4E0E\u95ED\u73AF\u632F\u8361\u540C\u9891\u7684\u6B63\u5F26\u8F93\u5165\u3002","gen","waveform","sine"),_("feedback-output","\u5F00\u542F\u51FD\u6570\u53D1\u751F\u5668","\u6253\u5F00 MAIN \u8F93\u51FA\uFF0C\u89C2\u5BDF\u4E24\u901A\u9053\u3002","gen","genOn",!0),v("feedback",!0),M=Te||ce;let Ae=h?.vpp2/2,Y=Number.isFinite(be)&&Math.abs(Ae-be)<=Math.max(.025,be*.08),J=Ae>0&&be>0?Mm(e.vpp*be/Ae,.01,18):.05;b("feedback-match","\u8C03\u4FE1\u53F7\u6E90\u5E45\u503C\u4EE5\u5339\u914D\u95ED\u73AF\u8F93\u51FA","\u89C2\u5BDF CH2\uFF0C\u8C03\u53D1\u751F\u5668\u5E45\u503C\uFF0C\u4F7F\u8F93\u51FA\u4E0E\u4E4B\u524D\u7684\u95ED\u73AF\u5E45\u503C\u76F8\u540C\u3002",x("vpp","gen"),Y,{automation:{type:"setting",key:"vpp",value:J}});let ve=h?.vpp1/2,Ne=h?.vpp2/2;A("feedback-scale",!0),C("feedback-input-capture","\u6D4B\u91CF U\u1D62 \u548C U\u2092","\u5206\u522B\u8BFB\u53D6 B \u70B9\u8F93\u5165\u548C C \u70B9\u8F93\u51FA\u7684\u4EA4\u6D41\u5E45\u503C\u3002","scope","feedbackInput",Y?[ve,Ne]:null,Y?[Ht(1,17,ve),Ht(1,18,Ne)]:[]),M=Te,S("feedback-ch2-uf","ch2Tip","KIT.E1","\u4FDD\u6301\u51FD\u6570\u53D1\u751F\u5668\u5E45\u503C\u4E0D\u53D8\uFF0C\u6D4B R_E\u2081 \u4E0A\u7684\u4EA4\u6D41\u7535\u538B\u3002"),A("feedback-uf-scale",!0);let j=h?.vpp2/2;C("feedback-uf-capture","\u6D4B\u91CF U_f","\u8BFB CH2 \u7684\u4EA4\u6D41\u5E45\u503C\uFF0C\u5F97\u5230 R_E\u2081 \u4E0A\u7684\u53CD\u9988\u7535\u538B\u3002","scope","feedbackUf",[j],Number.isFinite(j)?[Ht(1,19,j)]:[]),M=s.feedbackResistance!==void 0,T("feedback-shutdown-psu","\u5173\u95ED\u84DD\u7BB1\u7535\u6E90","\u6D4B\u7535\u963B\u524D\u5173\u95ED\u5B9E\u9A8C\u7BB1\u7535\u6E90\u3002",!1),O("feedback-ohm"),_("feedback-ohm-mode","\u4E07\u7528\u8868\u8F6C \u03A9 \u6863","\u786E\u8BA4\u7535\u6E90\u4E0E\u4FE1\u53F7\u6E90\u5DF2\u7ECF\u65AD\u5F00\uFF0C\u628A\u4E07\u7528\u8868\u5207\u5230\u7535\u963B\u6863\u3002","dmm","dmmMode","OHM"),S("feedback-ohm-red","dmmRed","KIT.C","\u4ECE C \u70B9\u5230 E\u2081 \u6D4B R_F + R_P\u3002"),S("feedback-ohm-black","dmmBlack","KIT.E1"),C("feedback-ohm-capture","\u6D4B\u91CF R_F + R_P","\u8BFB\u53D6\u4E07\u7528\u8868\u7684\u7535\u963B\u503C\uFF08\u03A9\uFF09\u3002","dmm","feedbackResistance",[t?.dmm],Number.isFinite(t?.dmm)?[Ht(1,20,t.dmm)]:[]),M=!1;let Ve=s.feedbackInput??[],$e=s.feedbackResistance?.[0],Xe=[Ve[0],Ve[1],s.feedbackUf?.[0],$e,Ve[0]>0?Ve[1]/Ve[0]:NaN,Number.isFinite($e)?1200/(1200+$e):NaN];return["U\u1D62","U\u2092","U_f","R_F + R_P","A_uF","F"].forEach((le,L)=>w(1,17+L,"\u8868 9-5\uFF1A"+le,L===4?"\u6309\u62A5\u544A\u7528 U\u2092/U\u1D62 \u8BA1\u7B97\u653E\u5927\u500D\u6570\u3002":L===5?"\u6309\u62A5\u544A\u7528 R_E\u2081/(R_E\u2081 + R_F + R_P) \u8BA1\u7B97\u53CD\u9988\u7CFB\u6570\u3002":"\u586B\u5199\u5BF9\u5E94\u7684\u5B9E\u6D4B\u503C\u3002",[Ht(1,17+L,Xe[L])])),m=7,w(0,2,"\u7ED8\u5236\u5B9E\u9A8C\u539F\u7406\u56FE","\u7167\u5B9E\u9A8C\u8BB2\u4E49\u56FE 9-2 \u5728\u62A5\u544A\u7684\u539F\u7406\u533A\u7ED8\u5236\u7535\u8DEF\u56FE\u3002"),w(0,3,"\u5217\u51FA\u5B9E\u9A8C\u539F\u7406\u516C\u5F0F","\u5199\u51FA\u632F\u8361\u9891\u7387\u3001\u8D77\u632F\u6761\u4EF6\u548C\u53CD\u9988\u7CFB\u6570\u516C\u5F0F\u3002"),w(1,23,"\u56DE\u7B54\u8BFE\u540E\u601D\u8003\u9898","\u89E3\u91CA C\u2086 \u7684\u4F5C\u7528\uFF0C\u5E76\u8BF4\u660E\u79FB\u9664 C\u2086 \u5BF9\u8F93\u51FA\u53EF\u80FD\u4EA7\u751F\u7684\u5F71\u54CD\u3002"),w(0,0,"\u586B\u5199\u59D3\u540D","\u5728\u62A5\u544A\u9875\u9996\u586B\u5199\u59D3\u540D\u3002"),w(0,1,"\u586B\u5199\u5B66\u53F7","\u5728\u62A5\u544A\u9875\u9996\u586B\u5199\u5B66\u53F7\u3002"),m=8,b("submit","\u63D0\u4EA4\u5B9E\u9A8C\u62A5\u544A","\u6838\u5BF9\u56FE\u3001\u516C\u5F0F\u3001\u5B9E\u6D4B\u6570\u636E\u53CA\u8BFE\u540E\u601D\u8003\u9898\u540E\u63D0\u4EA4\u3002",{type:"report",station:"record"},!!u,{action:"submit"}),g}function xM(i){let e=(Math.max(...i)+Math.min(...i))/2,t=Math.max(...i)-e;return t>0?[i.map((n,s)=>[(18+128*s/(i.length-1)).toFixed(2),(43-30*(n-e)/t).toFixed(2)].join(","))]:null}function _M(i){return i.submitted?{phase:8,id:"done",title:"\u5B9E\u9A8C\u62A5\u544A\u5DF2\u63D0\u4EA4",text:"\u6253\u5F00\u62A5\u544A\u590D\u6838\u5F97\u5206\u4E0E\u5931\u5206\u9879\u3002",anchor:{type:"report",station:"record"},action:"result"}:Sm(i).find(e=>!e.complete)}function yM(i,e,t,n){if(!i?.length||!e?.length||!t?.length)return null;let s=2*Math.PI*n,r=a=>{let c=0,l=0;for(let u=0;u<a.length;u++){let f=s*t[u];c+=a[u]*Math.sin(f),l+=a[u]*Math.cos(f)}return Math.atan2(l,c)},o=r(e)-r(i);for(;o>Math.PI;)o-=2*Math.PI;for(;o<-Math.PI;)o+=2*Math.PI;return o*180/Math.PI}function vM({captures:i,values:e}){let t=[],n=0,s=0,r=0,o=(S,p,v,A,C)=>{s+=v,A?(n+=v,r++):t.push({page:S,field:p,label:C})},a=(S,p,v,A)=>{let C=dM(e,S,p);return Number.isFinite(C)&&Math.abs(C-v)<=A},c=(S,p,v)=>{let A=String(e[S+":"+p]??"").replaceAll(" ","");return v.every(C=>A.includes(C))},l=(S,p,v)=>{let A=String(e[S+":"+p]??"").replaceAll(" ","");return v.every(C=>C.some(w=>A.includes(w)))},u=String(e["0:3"]??"").replaceAll(" ","").replaceAll("\xD7","").replaceAll("\xB7",""),f=u.includes("1")&&u.includes("2\u03C0")&&u.includes("RC"),h=/A\s*\*?F/.test(u)&&(/[>≥]1/.test(u)||/F=1\/3/.test(u));o(0,2,5,Array.isArray(e["0:2"])&&e["0:2"].length>0,"\u5B9E\u9A8C\u539F\u7406 \xB7 \u7535\u8DEF\u56FE"),o(0,3,5,f&&h,"\u5B9E\u9A8C\u539F\u7406 \xB7 \u632F\u8361\u6761\u4EF6\u4E0E\u516C\u5F0F"),o(0,4,5,c(0,4,["\u4E32\u8054","\u8D1F\u53CD\u9988"]),"\u9884\u4E60\u9898 \xB7 \u53CD\u9988\u7EC4\u6001"),o(0,5,5,a(0,5,994.7,35),"\u9884\u4E60\u9898 \xB7 \u7406\u8BBA\u632F\u8361\u9891\u7387");let d=i["sweep:800"]?.[1];o(0,6,1,Number.isFinite(d)&&a(0,6,d,.2),"\u8868 9-1 \xB7 \u8F93\u5165\u6709\u6548\u503C"),bl.forEach((S,p)=>{let v=i["sweep:"+S]?.[2];o(0,p+7,1.25,Number.isFinite(v)&&a(0,p+7,v,Math.max(.06,v*.18)),"\u8868 9-1 \xB7 "+S+" Hz \u8F93\u51FA")});let y=Object.entries(i).filter(([S])=>S.startsWith("sweep:")&&S!=="sweep:prelab").map(([,S])=>S).filter(Array.isArray).filter(S=>td.includes(S[0])).reduce((S,p)=>!S||p[2]>S[2]?p:S,null);o(0,15,4,!!y&&a(0,15,y[0],Math.max(70,y[0]*.12)),"\u8868 9-1 \xB7 \u5B9E\u6D4B\u632F\u8361\u9891\u7387"),["B1","C1","E1","B2","C2","E2"].forEach((S,p)=>{let v=i["static:"+S]?.[0];o(1,p,2.5,Number.isFinite(v)&&a(1,p,v,Math.max(.12,Math.abs(v)*.15)),"\u8868 9-2 \xB7 "+S)});let g=i.oscillator??[];o(1,6,5,Number.isFinite(g[1])&&a(1,6,g[1],Math.max(.08,g[1]*.12)),"\u8868 9-3 \xB7 \u8F93\u51FA\u5E45\u503C Vpp/2"),o(1,7,5,Number.isFinite(g[0])&&a(1,7,g[0],45),"\u8868 9-3 \xB7 \u632F\u8361\u9891\u7387"),o(1,8,5,Array.isArray(e["1:8"])&&e["1:8"].length>0,"\u8868 9-3 \xB7 \u632F\u8361\u6CE2\u5F62"),ed.forEach((S,p)=>{let v=i["sub:"+S.id]??[];o(1,9+p*2,1.25,Number.isFinite(v[1])&&a(1,9+p*2,v[1],Math.max(.12,v[1]*.22)),"\u8868 9-4 \xB7 "+S.title+" \u8F93\u51FA"),o(1,10+p*2,1.25,Number.isFinite(v[0])&&a(1,10+p*2,v[0],Math.max(50,v[0]*.12)),"\u8868 9-4 \xB7 "+S.title+" \u9891\u7387")});let m=i.feedbackInput??[],M=i.feedbackUf?.[0],b=i.feedbackResistance?.[0],_=m[0]>0?m[1]/m[0]:0,T=b>0?1200/(1200+b):0;return[m[0],m[1],M,b,_,T].forEach((S,p)=>o(1,17+p,2.5,Number.isFinite(S)&&a(1,17+p,S,Math.max(p===5?.025:.12,Math.abs(S)*.2)),"\u8868 9-5 \xB7 \u7B2C "+(p+1)+" \u9879")),o(1,23,10,l(1,23,[["\u65C1\u8DEF","\u4EA4\u6D41\u901A\u8DEF"],["\u589E\u76CA","\u8D1F\u53CD\u9988"],["\u51CF\u5C0F","\u964D\u4F4E","\u4E0B\u964D","\u53D8\u5C0F"]]),"\u8BFE\u540E\u601D\u8003\u9898 \xB7 C\u2086 \u7684\u4F5C\u7528"),{score:Math.round(n),correct:r,total:s,errors:t}}function Tm(i){if(i.id==="09"){let r=["\u9886\u4EFB\u52A1","\u6D4B\u9009\u9891\u7F51\u7EDC","\u6D4B\u9759\u6001\u5DE5\u4F5C\u70B9","\u95ED\u73AF\u8D77\u632F","\u6539\u53D8\u963B\u5BB9","\u6D4B\u8D1F\u53CD\u9988","\u586B\u5199\u62A5\u544A","\u63D0\u4EA4\u5B9E\u9A8C"],o=Sm().map(c=>[c.id,c.title,c.text,c.anchor.station,c.anchor,c.phase]),a=new Map(o.map(([c],l)=>[c,l]));return{title:"\u5B9E\u9A8C 09 \xB7 RC \u6B63\u5F26\u6CE2\u632F\u8361\u7535\u8DEF",phases:r,timeline:o,getStep(c){return _M(c)},advance(){},timelineIndex(c){return a.get(c.id)??o.length-1},score:vM}}let e=uM[i.id],t=["\u8BFB\u8BB2\u4E49",...e.map(([r])=>r),"\u586B\u5199\u62A5\u544A"],n=[["task","\u9605\u8BFB\u5B9E\u9A8C\u8BB2\u4E49","\u6838\u5BF9\u539F\u7406\u56FE\u3001\u4EEA\u5668\u548C\u8BB0\u5F55\u8981\u6C42\u3002","task"],...e.map(([r,o,a],c)=>["step:"+c,r,o,a]),["report","\u586B\u5199\u8BB0\u5F55\u8868","\u628A\u5B9E\u6D4B\u6570\u636E\u3001\u6CE2\u5F62\u548C\u5206\u6790\u5199\u5165\u8BB0\u5F55\u8868\u3002","record"]],s=0;return{title:"\u5B9E\u9A8C "+i.id+" \xB7 \u64CD\u4F5C\u65F6\u95F4\u7EBF",phases:t,timeline:n,advance(){s=Math.min(s+1,n.length-1)},getStep(){let[r,o,a,c]=n[s],l=s===0?"task":c==="record"?"report":"display";return{id:r,title:o,text:a,phase:s+1,timelineIndex:s,anchor:{type:l,station:c},action:s===0?"task":l==="report"?"openReport":"advance"}}}}function nd(i){let e=document.createElement("span");e.className="guide-status-mark",e.setAttribute("aria-hidden","true"),e.textContent="~",i.append(e);let t={idle:"~",thinking:"?",alert:"!",notify:"\u2713"};return{show(n){e.hidden=!n},react(n){e.textContent=t[n]??"~"},look(){},dispose(){e.remove()}}}var Wr=[{hz:1e3,vpp:2.263,setting:"1 kHz \xB7 0.800 Vrms"},{hz:100,vpp:.566,setting:"100 Hz \xB7 0.200 Vrms"},{hz:1e4,vpp:1,setting:"10 kHz \xB7 1.000 Vpp"},{hz:5e4,vpp:3,setting:"50 kHz \xB7 3.000 Vpp"}],MM=[.001,.003,.01,.03,.1,.3,1,3,10],Sl=[["A","B"],["1","2"],["1","3"],["2","3"]],bM=["\u5B9E\u6D4B\u9891\u7387 Hz","\u5468\u671F \u03BCs","CH1 Vpp","CH1 Vrms","\u6BEB\u4F0F\u8868\u91CF\u7A0B V","\u6BEB\u4F0F\u8868\u8BFB\u6570 V"],Em=[["\u4FE1\u53F7\u6D4B\u91CF",["\u8BBE\u5B9A\u9891\u7387 Hz",...bM],Wr.map(i=>String(i.hz))],["\u5668\u4EF6\u6D4B\u91CF",["\u8868\u7B14\u7EC4\u5408","\u6309\u987A\u5E8F V / OL","\u4EA4\u6362\u8868\u7B14 V / OL"],Sl.map(i=>i.join(" / "))]],SM=[["genTip","\u4FE1\u53F7\u6E90\u63A2\u5934","UA.1","UA \xB7 1"],["genGnd","\u4FE1\u53F7\u6E90\u5730\u5939","GND.1","GND \xB7 1"],["ch1Tip","CH1 \u63A2\u5934","UA.2","UA \xB7 2"],["ch1Gnd","CH1 \u5730\u5939","GND.2","GND \xB7 2"],["meterTip","\u6BEB\u4F0F\u8868\u6D4B\u91CF\u5939","UA.3","UA \xB7 3"],["meterGnd","\u6BEB\u4F0F\u8868\u5730\u5939","GND.3","GND \xB7 3"]],Tl=(i,e,t)=>Number.isFinite(i)&&Math.abs(i-e)<=t,TM=(i,e,t,n)=>Array.from({length:n},(s,r)=>i[e+"/"+t+"/"+(r+1)]).every(Boolean),ea=(i,e,t)=>i+"/"+e+"/"+t;function wm({state:i,result:e,held:t,values:n,captures:s,taken:r,submitted:o,equivalent:a,terminal:c,portLabel:l}){let u=_=>({type:"port",id:_,station:"board"}),f=_=>({type:"lead",id:_}),h=(_,T)=>({type:"control",id:_,station:T}),d=_=>({type:"display",station:_}),x=(_,T,S)=>({type:"report",page:_,row:T,column:S,station:"record"}),y=(_,T,S,p,v,A={})=>({phase:_,id:T,title:S,text:p,anchor:v,...A});if(!r)return y(1,"task","\u9886\u53D6\u5B9E\u9A8C\u4EFB\u52A1","\u6253\u5F00\u8BB2\u4E49\uFF0C\u770B\u770B\u4ECA\u5929\u8981\u6D4B\u4EC0\u4E48\u3002",{type:"task",station:"task"},{action:"task"});if(o)return y(5,"done","\u5B9E\u9A8C\u5DF2\u4EA4\u5377","\u62A5\u544A\u5DF2\u7ECF\u4FDD\u5B58\u3002\u4F60\u53EF\u4EE5\u56DE\u770B\u6838\u5BF9\u7ED3\u679C\u3002",{type:"report",station:"record"},{action:"result"});function g(_,T,S,p,v){let A=i.leads[T];if(_===4?A===p:!!A&&a(A,p))return null;let w=t===T,U=A&&!w,O=_===4?"\u5668\u4EF6\u4E24\u7AEF\u8981\u5B9E\u63A5\uFF0C\u6362\u5411\u65F6\u5BF9\u8C03\u4E24\u652F\u8868\u7B14\u3002":"\u51E0\u4E2A\u4EEA\u8868\u6D4B\u540C\u4E00\u4FE1\u53F7\u65F6\u8981\u5E76\u8054\uFF0C\u4FE1\u53F7\u7AEF\u63A5\u540C\u4E00\u7535\u6C14\u8282\u70B9\uFF0C\u5730\u5939\u63A5\u516C\u5171\u5730\u3002";return y(_,"wire:"+T+":"+p+(w?":held":""),(_===4?"\u5668\u4EF6\u6D4B\u91CF \xB7 ":"\u5E76\u8054\u63A5\u7EBF \xB7 ")+S,w?"\u8FD9\u8FB9\uFF0C\u63A5\u5230 "+v+"\u3002":U?S+" \u63A5\u5728 "+l(A)+"\u3002\u628A\u5B83\u79FB\u5230 "+v+"\u3002":"\u62FF\u8D77"+S+"\uFF0C\u63A5\u5230 "+v+"\u3002",w?u(p):{...f(T),station:U?"board":"home"},{expected:{lead:T,port:p,physical:_===4},detail:O,wrong:!!U,aim:w,portName:v})}let m=Wr.findIndex((_,T)=>!s["signal:"+T]||!TM(n,0,T,6));if(m>=0){let _=m,T=Wr[_],S="signal:"+_,p=(...G)=>({...y(...G),signalRow:_});if(s[S])return p(3,"record:"+_,"\u8BB0\u5F55 "+T.setting,"\u628A\u8FD9\u7EC4\u5B9E\u6D4B\u6570\u636E\u586B\u5165\u8BB0\u5F55\u8868\u7684\u5BF9\u5E94\u884C\u3002",x(0,_,Array.from({length:6},(G,ce)=>ce+1).find(G=>!n[ea(0,_,G)])),{action:"report",subtle:_>0,secondary:d("scope")});let v=SM.map(G=>g(2,...G)).filter(Boolean),A=v.find(G=>G.id.startsWith("wire:"+t+":"))??v[0];if(A)return A;let w=[i.leads.ch1Tip,i.leads.meterTip].find(G=>!a(i.leads.genTip,G));if(w)return p(2,"bridge","\u6062\u590D\u5E76\u8054\u8DF3\u7EBF","\u5728\u84DD\u7BB1\u4E0A\u628A "+l(i.leads.genTip)+" \u548C "+l(w)+" \u7528\u8DF3\u7EBF\u63A5\u901A\u3002",u(w),{alert:!0});if(e?.fault)return p(2,"fault","\u68C0\u67E5\u4FE1\u53F7\u63A5\u7EBF",e.fault,h("genOn","gen"),{alert:!0});if(i.waveform!=="sine")return p(3,"sine","\u8BBE\u7F6E\u6B63\u5F26\u6CE2","\u7528 FUNC \u5207\u5230\u6B63\u5F26\u6CE2\u3002",h("waveform","gen"));if(!Tl(i.frequency,T.hz,T.hz*.002))return p(3,"freq:"+_,"\u8BBE\u7F6E "+T.setting,"\u6309 FREQ \u8F93\u5165 "+T.hz+" Hz\uFF0C\u518D\u6309 Hz/Vpp \u786E\u8BA4\u3002",h("genFreq","gen"),{subtle:_>0});if(!Tl(i.vpp,T.vpp,.006))return p(3,"vpp:"+_,"\u8BBE\u7F6E "+T.setting,_<2?"\u6309 AMPL \u8F93\u5165 "+(_===0?"0.800":"0.200")+"\uFF0C\u6309 kHz/Vrms \u786E\u8BA4\u3002":"\u6309 AMPL \u8F93\u5165 "+T.vpp.toFixed(3)+"\uFF0C\u6309 Hz/Vpp \u786E\u8BA4\u3002",h("vpp","gen"),{subtle:_>0});if(!i.genOn)return p(3,"output","\u6253\u5F00 MAIN \u8F93\u51FA","\u6309 OUTPUT\uFF0C\u6253\u5F00\u4E3B\u8F93\u51FA\u3002",h("genOn","gen"));if(!i.ch1On)return p(3,"channel","\u6253\u5F00\u793A\u6CE2\u5668 CH1","\u6309\u9EC4\u8272 CH 1\uFF0C\u663E\u793A\u8F93\u5165\u6CE2\u5F62\u3002",h("ch1","scope"));if(!i.scopeRunning)return p(3,"run","\u6062\u590D\u91C7\u96C6","\u6309 RUN/STOP\uFF0C\u8BA9\u793A\u6CE2\u5668\u91C7\u96C6\u5F53\u524D\u4FE1\u53F7\u3002",h("run","scope"));let U=e?.scope;if(!U?.ch1?.length||!Tl(U.frequency,T.hz,T.hz*.01)||!(U.vpp1>0))return p(3,"settle","\u7B49\u5F85\u6CE2\u5F62","\u7B49\u5F53\u524D\u63A5\u7EBF\u548C\u8BBE\u7F6E\u7684\u8BFB\u6570\u7A33\u5B9A\u3002",d("scope"),{waiting:!0,subtle:!0});let O=U.vpp1/i.scale1,I=U.frequency*i.timebase*10,z=Math.max(...U.ch1)/i.scale1+(i.pos1||0),W=Math.min(...U.ch1)/i.scale1+(i.pos1||0);if(O<1.8||O>7.6||I<.9||I>6||z>4||W<-4)return p(3,"autoset","\u628A\u6CE2\u5F62\u8C03\u5230\u53EF\u8BFB","\u6309 AUTOSET\uFF0C\u6216\u81EA\u5DF1\u8C03 VOLTS/DIV \u548C\u65F6\u57FA\uFF0C\u8BA9\u4E00\u4E2A\u4EE5\u4E0A\u7684\u5468\u671F\u5B8C\u6574\u663E\u793A\u3002",h("auto","scope"));let K=MM[i.meterRange],te=e.meter;if(!Number.isFinite(te)||te<=0)return p(3,"meter-wait","\u7B49\u5F85\u6BEB\u4F0F\u8868\u8BFB\u6570","\u786E\u8BA4\u6BEB\u4F0F\u8868\u7684\u4FE1\u53F7\u7AEF\u548C\u5730\u5939\u90FD\u5DF2\u63A5\u597D\u3002",h("meterRange","millivolt"),{waiting:!0,subtle:!0});if(te>K||te/K<.19)return p(3,"range","\u9009\u62E9\u6BEB\u4F0F\u8868\u91CF\u7A0B","\u8F6C\u52A8\u91CF\u7A0B\u65CB\u94AE\uFF0C\u8BA9\u6307\u9488\u843D\u5728\u4FBF\u4E8E\u8BFB\u6570\u7684\u4F4D\u7F6E\u3002",h("meterRange","millivolt"));let q=U.ch1.slice(0,-1),F=Math.sqrt(q.reduce((G,ce)=>G+ce*ce,0)/q.length);return p(3,"measure:"+_,"\u8BFB\u53D6 "+T.setting,"\u4ECE CH1 \u8BFB\u53D6\u9891\u7387\u3001\u5468\u671F\u3001\u5CF0\u5CF0\u503C\u548C\u6709\u6548\u503C\uFF0C\u518D\u8BFB\u6BEB\u4F0F\u8868\u3002",d("scope"),{action:"capture",subtle:_>0,secondary:h("meterRange","millivolt"),page:0,row:_,key:S,reading:[U.frequency,1e6/U.frequency,U.vpp1,F,K,te]})}if(i.genOn)return y(4,"output-off","\u5173\u95ED\u4FE1\u53F7\u6E90\u8F93\u51FA","\u6D4B\u5668\u4EF6\u524D\uFF0C\u6309 OUTPUT \u5173\u6389 MAIN \u8F93\u51FA\u3002",h("genOn","gen"),{alert:!0});let M=Sl.length;for(let _=0;_<M;_++)for(let T=1;T<=2;T++){let S="device:"+_+":"+T,p=(...z)=>({...y(...z),sample:[_,T]});if(s[S]){if(_>0||n[ea(1,_,T)])continue;return p(4,"record:"+S,"\u8BB0\u5F55\u5668\u4EF6\u8BFB\u6570","\u628A\u4E07\u7528\u8868\u663E\u793A\u7684\u6570\u503C\u6216 OL \u5199\u5230\u8FD9\u4E00\u683C\u3002",x(1,_,T),{action:"report",subtle:_>0,secondary:d("dmm")})}if(i.dmmMode!=="DIODE")return p(4,"diode-mode","\u5207\u6362\u5230\u4E8C\u6781\u7BA1\u6863","\u8F6C\u52A8\u4E07\u7528\u8868\u65CB\u94AE\uFF0C\u76F4\u5230\u5C4F\u5E55\u663E\u793A DIODE\u3002",h("dmmMode","dmm"));if(i.dmmHold||i.dmmRelativeOn)return p(4,"dmm-live","\u8BFB\u5373\u65F6\u6D4B\u91CF\u503C","\u5173\u6389 HOLD\uFF0FREL\uFF0C\u518D\u8BB0\u5F55\u4E07\u7528\u8868\u7684\u5373\u65F6\u8BFB\u6570\u3002",h(i.dmmHold?"dmmHold":"dmmRel","dmm"));let[v,A]=T===1?Sl[_]:[...Sl[_]].reverse(),C=c("KIT."+v),w=c("KIT."+A),O=[["dmmRed","\u7EA2\u8868\u7B14",C,l(C)],["dmmBlack","\u9ED1\u8868\u7B14",w,l(w)]].map(z=>g(4,...z)).filter(Boolean);if(O.length)return{...O.find(z=>z.id.startsWith("wire:"+t+":"))??O[0],sample:[_,T]};if(e?.fault)return p(4,"device-fault","\u68C0\u67E5\u5668\u4EF6\u63A5\u7EBF",e.fault,d("dmm"),{alert:!0});let I=e?.dmm;return I!=="OL"&&!Number.isFinite(I)?p(4,"device-wait","\u7B49\u5F85\u4E07\u7528\u8868\u8BFB\u6570","\u4FDD\u6301\u8868\u7B14\u63A5\u89E6\u4E24\u4E2A\u7AEF\u70B9\uFF0C\u7B49\u8BFB\u6570\u51FA\u73B0\u3002",d("dmm"),{waiting:!0,subtle:!0}):p(4,S,(_===0?"\u4E8C\u6781\u7BA1":"\u4E09\u6781\u7BA1")+" \xB7 \u7EA2 "+l(C)+"\uFF0F\u9ED1 "+l(w),_===0?"\u8BFB\u53D6\u4E07\u7528\u8868\u3002\u663E\u793A OL \u65F6\uFF0C\u5728\u62A5\u544A\u91CC\u586B\u5199 OL\u3002":"\u8BFB\u53D6\u4E07\u7528\u8868\uFF0C\u5BF9\u6BD4\u4E0D\u540C\u8868\u7B14\u7EC4\u5408\uFF0C\u6309\u8BB2\u4E49\u5224\u65AD\u4E09\u6781\u7BA1\u5404\u5F15\u811A\u3002",d("dmm"),{page:1,row:_,column:T,key:S,reading:[I],action:"capture",subtle:_>0})}if(!n[ea(1,0,3)])return y(4,"diode-polarity","\u5224\u65AD\u4E8C\u6781\u7BA1\u6781\u6027","\u6839\u636E\u4E24\u6B21\u8BFB\u6570\uFF0C\u5728\u8BB0\u5F55\u8868\u4E2D\u5224\u65AD A\uFF0FB \u6781\u6027\u3002",x(1,0,3),{action:"report",sample:[0,2]});let b=[1,2,3,4,5].find(_=>!n[ea(1,1,_)]);return b?y(4,"transistor-result","\u8BB0\u5F55\u4E09\u6781\u7BA1\u5224\u5B9A","\u6309\u8BB2\u4E49\u586B\u5199\u57FA\u6781\u3001\u96C6\u7535\u6781\u3001\u53D1\u5C04\u6781\u3001\u7C7B\u578B\u548C\u6750\u6599\u3002",x(1,1,b),{action:"report",sample:[3,2]}):y(5,"submit","\u68C0\u67E5\u5E76\u63D0\u4EA4","\u6838\u5BF9\u62A5\u544A\u91CC\u7684\u8BFB\u6570\uFF0C\u786E\u8BA4\u540E\u63D0\u4EA4\u3002",{type:"report",station:"record"},{action:"submit"})}function Am(i,e){let t=[],n=0,s=0;function r(o,a,c,l,u){s++;let f=e[ea(o,a,c)];f&&(l==="OL"?f.toUpperCase()==="OL":Tl(Number(f),l,u))?n++:t.push({page:o,row:a,col:c,label:Em[o][2][a]+" \xB7 "+Em[o][1][c]})}return Wr.forEach((o,a)=>i["signal:"+a]?.forEach((c,l)=>{r(0,a,l+1,c,l===4?.001:Math.max(.006,Math.abs(c)*(l===5?.1:.05)))})),[1,2].forEach(o=>{let c=i["device:0:"+o]?.[0];c!==void 0&&r(1,0,o,c,.06)}),{score:s?Math.round(n/s*100):0,correct:n,total:s,errors:t}}var EM=[["genTip","\u4FE1\u53F7\u6E90\u63A2\u5934"],["genGnd","\u4FE1\u53F7\u6E90\u5730\u5939"],["ch1Tip","CH1 \u63A2\u5934"],["ch1Gnd","CH1 \u5730\u5939"],["meterTip","\u6BEB\u4F0F\u8868\u6D4B\u91CF\u5939"],["meterGnd","\u6BEB\u4F0F\u8868\u5730\u5939"]],id=[["task","\u9886\u53D6\u5B9E\u9A8C\u4EFB\u52A1","\u6253\u5F00\u8BB2\u4E49\uFF0C\u786E\u8BA4\u6D4B\u91CF\u6761\u4EF6\u548C\u62A5\u544A\u8981\u6C42\u3002","task"],...EM.map(([i,e])=>["lead:"+i,"\u8FDE\u63A5"+e,"\u62FF\u8D77"+e+"\uFF0C\u6309\u7BB1\u9762\u63D0\u793A\u63A5\u5230\u4FE1\u53F7\u70B9\u6216\u516C\u5171\u5730\u3002","board"]),...Wr.flatMap(({setting:i},e)=>[["freq:"+e,"\u9891\u7387 \xB7 "+i.split(" \xB7 ")[0],"\u5728\u51FD\u6570\u53D1\u751F\u5668\u4E0A\u786E\u8BA4\u6B63\u5F26\u6CE2\u548C\u6559\u6750\u9891\u7387\u3002","gen"],["vpp:"+e,"\u5E45\u5EA6 \xB7 "+i.split(" \xB7 ")[1],"\u5728 AMPL \u8F93\u5165\u53E3\u8BBE\u7F6E\u5E45\u5EA6\uFF0C\u786E\u8BA4\u4F7F\u7528\u6B63\u786E\u5355\u4F4D\u3002","gen"],...e===0?[["output:0","\u5F00\u542F\u4E3B\u8F93\u51FA","\u6309\u53D1\u751F\u5668 OUTPUT\uFF0C\u518D\u786E\u8BA4\u793A\u6CE2\u5668 CH1 \u6B63\u5728\u91C7\u96C6\u3002","gen"]]:[],["scope:"+e,"\u8C03\u6E05 CH1 \u6CE2\u5F62","\u68C0\u67E5\u901A\u9053\u3001\u91C7\u96C6\u72B6\u6001\u3001\u65F6\u57FA\u548C\u5782\u76F4\u6863\u4F4D\u3002","scope"],["range:"+e,"\u6838\u5BF9\u6BEB\u4F0F\u8868\u91CF\u7A0B","\u91CF\u7A0B\u8981\u8986\u76D6\u4FE1\u53F7\u6709\u6548\u503C\uFF0C\u6307\u9488\u5E94\u843D\u5728\u4FBF\u4E8E\u8BFB\u53D6\u7684\u4F4D\u7F6E\u3002","millivolt"],["read:"+e,"\u8BFB\u53D6 "+i,"\u7528 CH1 \u770B\u6CE2\u5F62\uFF0C\u5E76\u5BF9\u7167\u4EA4\u6D41\u6BEB\u4F0F\u8868\u3002","scope"],["record:"+e,"\u8BB0\u5F55 "+i,"\u6309\u8BFB\u6570\u586B\u5199\u8FD9\u4E00\u884C\u3002","record"]]),["prepare-diode","\u51C6\u5907\u5668\u4EF6\u6D4B\u91CF","\u5173\u95ED MAIN \u8F93\u51FA\uFF0C\u628A\u4E07\u7528\u8868\u8C03\u5230 DIODE\u3002","dmm"],...["A / B","1 / 2","1 / 3","2 / 3"].flatMap((i,e)=>[1,2].map(t=>["sample:"+e+":"+t,(t===1?"\u6D4B\u91CF ":"\u6362\u5411\u6D4B\u91CF ")+i,"\u7528\u8868\u7B14\u63A5\u89E6\u6307\u5B9A\u7AEF\u70B9\uFF0C\u8BFB\u53D6\u5E76\u8BB0\u5F55\u538B\u964D\u6216 OL\u3002","board"])),["submit","\u6838\u5BF9\u5E76\u63D0\u4EA4\u62A5\u544A","\u6838\u5BF9\u539F\u7248\u62A5\u544A\u4E2D\u7684\u4FE1\u53F7\u6570\u636E\u548C\u5668\u4EF6\u5224\u5B9A\u3002","record"]],Xr=new Map(id.map(([i],e)=>[i,e]));function sd(i){if(i.timelineIndex!==void 0)return i.timelineIndex;let e=i.id.split(":");if(i.id==="done")return id.length-1;if(i.phase===1||i.phase===5)return Xr.get(e[0]);if(i.phase===2&&e[0]==="wire")return Xr.get("lead:"+e[1])??1;if(i.phase===4)return i.sample?Xr.get("sample:"+i.sample.join(":")):Xr.get("prepare-diode");let t=e[0],n={sine:"freq",freq:"freq",vpp:"vpp",output:"output",channel:"scope",run:"scope",settle:"scope",autoset:"scope",range:"range","meter-wait":"range",measure:"read",record:"record"},s=i.signalRow??0;if(i.id==="fault"||i.id==="bridge")return Xr.get("lead:meterGnd");let r=n[t]??"freq";return Xr.get(r+":"+(r==="output"?0:s))}function Rm(i,e,t=id,{onBrowse:n=()=>{},onJump:s=()=>{},onCurrent:r=()=>{}}={}){let o=i.querySelector(".guide-timeline"),a=i.querySelector("[data-current]"),c=i.querySelector(".guide-preview"),l=c.querySelector("strong"),u=c.querySelector("p"),f=c.querySelector("button"),h=c.querySelector("[data-jump]"),d=i.querySelector("[data-step-back]"),x=i.querySelector("[data-step-forward]"),y=t.map(([,v],A)=>{let C=document.createElement("li"),w=document.createElement("button");w.type="button";let U=document.createElement("span");U.className="guide-step-number",U.textContent=String(A+1);let O=document.createElement("span");O.className="guide-step-name",O.textContent=v;let I=document.createElement("small");return I.className="guide-step-state",w.append(U,O,I),C.append(w),o.append(C),w.onclick=()=>{S(A),n(A,t[A])},{item:C,button:w,state:I}}),g=-1,m=null,M=null,b=!1,_=!1;function T(v,A=!1){if(!y[v])return;let C=o.getBoundingClientRect(),w=y[v].item.getBoundingClientRect();o.scrollTo({top:o.scrollTop+w.top-C.top+(w.height-C.height)/2,behavior:A||matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}function S(v){if(m!==null&&y[m].button.removeAttribute("data-selected"),m=v===g?null:v,c.hidden=m===null,m!==null){y[v].button.dataset.selected="true";let[,A,C,w]=t[v];l.textContent=A,u.textContent=C,f.hidden=w==="task",f.onclick=()=>e(w),h.onclick=()=>s(v,t[v])}T(v)}function p(v){let A=m??g,C=Math.max(0,Math.min(y.length-1,A+v));C!==A&&(S(C),n(C,t[C]))}return a.onclick=()=>{r(),S(g)},d.onclick=()=>p(-1),x.onclick=()=>p(1),(v,A,C=null,{locked:w=!1,jumpLabel:U=""}={})=>{let O=A??sd(v),I=v.id==="done";if(h.hidden=!U,h.textContent=U,d.disabled=w||(C??O)<=0,x.disabled=w||(C??O)>=y.length-1,a.disabled=w,!y[O]||g===O&&I===b&&C===M&&w===_)return;let z=g<0,W=C!==M;if(g=O,b=I,M=C,_=w,y.forEach(({item:K,button:te,state:q},F)=>{K.dataset.state=F<g||I?"done":F===g?"now":"todo",q.textContent=F<g||I?"\u5DF2\u5B8C\u6210":F===g?"\u5F53\u524D":"\u5F85\u5B8C\u6210",te.disabled=w,F===g?te.setAttribute("aria-current","step"):te.removeAttribute("aria-current")}),C!==null){W&&S(C);return}if(W){S(g);return}m===null?requestAnimationFrame(()=>T(g,z)):m===g&&S(g)}}function Cm(i,{onAuto:e,onRecord:t,onDemoToggle:n,onDemoStop:s,onDemoStep:r}){let o=document.createElement("section");o.className="guide-timeline-tools",o.setAttribute("aria-label","\u64CD\u4F5C\u8F85\u52A9\u4E0E\u5B9E\u9A8C\u6F14\u793A"),o.innerHTML=`
    <div class="guide-helper-actions" hidden>
      <button type="button" data-help-auto hidden>\u81EA\u52A8\u5B8C\u6210\u672C\u6B65</button>
      <button type="button" data-help-record hidden>\u8BB0\u5F55\u5230\u62A5\u544A</button>
    </div>
    <div class="guide-demo-actions" aria-label="\u6F14\u793A\u63A7\u5236">
      <button type="button" data-demo-toggle>\u5F00\u59CB\u81EA\u52A8\u6F14\u793A</button>
      <button type="button" data-demo-step hidden>\u6F14\u793A\u4E00\u6B65</button>
      <button type="button" data-demo-stop hidden>\u9000\u51FA\u6F14\u793A</button>
    </div>
    <p class="guide-tools-status" role="status" hidden></p>`,i.append(o);let a=o.querySelector(".guide-helper-actions"),c=o.querySelector("[data-help-auto]"),l=o.querySelector("[data-help-record]"),u=o.querySelector("[data-demo-toggle]"),f=o.querySelector("[data-demo-step]"),h=o.querySelector("[data-demo-stop]"),d=o.querySelector(".guide-tools-status");c.onclick=e,l.onclick=t,u.onclick=n,f.onclick=r,h.onclick=s;let x={idle:"\u5F00\u59CB\u81EA\u52A8\u6F14\u793A",playing:"\u6682\u505C\u6F14\u793A",paused:"\u7EE7\u7EED\u6F14\u793A",finished:"\u91CD\u64AD\u6F14\u793A"};return({canAuto:y=!1,canRecord:g=!1,demo:m="idle",busy:M=!1,status:b=""}={})=>{let _=m!=="idle";o.dataset.demo=m,c.hidden=!y,l.hidden=!g,a.hidden=_||!y&&!g,c.disabled=l.disabled=M,u.textContent=x[m]??x.idle,u.disabled=M&&!_,f.hidden=m!=="paused",f.disabled=M,h.hidden=!_;let T=b||(_?"\u6F14\u793A\u6570\u636E\u72EC\u7ACB\u4FDD\u5B58":"");d.textContent!==T&&(d.textContent=T),d.hidden=!T}}function Im({lesson:i,assist:e,report:t,refresh:n,focus:s,onCapture:r,onReset:o,persistent:a,getStep:c,getIndex:l,isBrowsing:u,exitBrowse:f}){let h=new Map,d=e.snapshot(),x="idle",y=null,g=null,m="",M=!1,b=null,_=0,T="";function S(F){!y&&!h.has(F)&&!e.busy&&h.set(F,{bench:e.snapshot(),progress:a()})}function p(F){let G=h.get(F);if(!G||y||M||e.busy)return!1;for(let ce of h.keys())ce>F&&h.delete(ce);return M=!0,o(G.progress),e.restore(G.bench),M=!1,m="\u5DF2\u56DE\u5230\u8FD9\u4E00\u6B65\u7684\u63A5\u7EBF\u4E0E\u4EEA\u5668\u72B6\u6001\u3002\u8BB0\u5F55\u8868\u4FDD\u7559\u3002",n(),!0}function v(F){return(F?.record??[]).filter(G=>G.value!==null&&G.value!==void 0&&(typeof G.value!="number"||Number.isFinite(G.value)))}function A(F,G){let ce=v(F);if(!ce.length)return!1;if(y)for(let{page:Te,field:ae,value:be}of ce)y.values[Te+":"+ae]=Array.isArray(be)?be:String(be);else{if(u()||e.busy||M)return!1;t.setFields(ce.map(Te=>({...Te,value:typeof Te.value=="number"?Number(Te.value.toPrecision(6)):Te.value})))}return G||(m="\u5DF2\u8BB0\u5F55 \xB7 "+ce.map(({value:Te})=>Array.isArray(Te)?"\u6CE2\u5F62":String(Te)).join(" / ")),!0}function C(F,G){return e.ready===!1?(m="\u4EEA\u5668\u6B63\u5728\u66F4\u65B0\u8BFB\u6570\uFF0C\u7A0D\u540E\u518D\u8BB0\u5F55\u3002",!1):!F?.reading?.length||F.reading.some(ce=>ce==null||typeof ce=="number"&&!Number.isFinite(ce)||Array.isArray(ce)&&ce.some(Te=>!Array.isArray(Te)||Te.some(ae=>!Number.isFinite(ae))))?!1:(y?y.captures[F.key]=[...F.reading]:r(F),G&&A(F,!!y),!y&&!G&&(m="\u5DF2\u786E\u8BA4\u8BFB\u6570 \xB7 "+F.reading.map(ce=>Array.isArray(ce)?"\u6CE2\u5F62":typeof ce=="number"?Number(ce.toPrecision(5)):ce).join(" / ")),!0)}function w(F){return F?.automation?e.apply(F.automation,F.anchor):!1}function U(){if(M||e.busy||y||u())return;let F=c();F?.automation&&(m="",w(F)||(m="\u8BE5\u52A8\u4F5C\u672A\u6267\u884C\u3002\u8BF7\u7528\u7BB1\u9762\u6216\u4EEA\u5668\u4E0A\u7684\u63A7\u4EF6\u5B8C\u6210\u3002")),n()}function O(){if(M||e.busy||y||u())return;let F=c();F?.action==="capture"?C(F,!0):A(F,!1),n()}function I(){clearTimeout(g),g=null}function z(F=!1){if(I(),y){let{bench:G}=y;y=null,e.restore(G,!0)}b=null,x=F?"finished":"idle",m=F?"\u5B9E\u9A8C\u6D4B\u91CF\u6F14\u793A\u7ED3\u675F\u3002\u5DF2\u6062\u590D\u4F60\u7684\u5DE5\u4F5C\u53F0\u548C\u62A5\u544A\u3002":"",n()}function W(F=680){I(),x==="playing"&&(g=setTimeout(()=>{g=null,te()},F))}function K(F=null){y&&z(),f(),y={bench:e.snapshot(),taken:!1,captures:{},values:{}},b=F,x="playing",m="",_=0,T="",e.restore(d,!0),n(),W(470)}function te(){if(!y||!["playing","paused"].includes(x)||M)return;if(e?.ready===!1){m="\u7B49\u5F85\u5F53\u524D\u63A5\u7EBF\u548C\u65CB\u94AE\u72B6\u6001\u7684\u7535\u8DEF\u8BA1\u7B97\u5B8C\u6210\u2026",n(),W(120);return}let F=c();if(F){if(e.busy){W(200);return}if(b!==null&&l(F)>=b){b=null,x="paused",m="\u5DF2\u6F14\u793A\u5230\u6240\u9009\u4F4D\u7F6E\u3002\u53EF\u5355\u6B65\u3001\u7EE7\u7EED\u6216\u9000\u51FA\u3002",n();return}if(F.id!==T&&(_=0,T=F.id),F.action==="submit"||F.action==="result"){z(!0);return}if(++_>22){x="paused",m="\u6F14\u793A\u505C\u5728\u300C"+F.title+"\u300D\u3002"+(F.text??""),n();return}M=!0;try{if(F.action==="task")y.taken=!0;else if(F.action==="capture"){C(F,!0);let G=F.anchor.station;["scope","dmm","millivolt"].includes(G)&&s(G)}else F.action==="report"?A(F,!0)||(F.phase===1||F.phase>=7?y.values[F.anchor.page+":"+F.anchor.field]="\u6F14\u793A\u8DF3\u8FC7\u624B\u5199":(x="paused",m="\u6CA1\u6709\u5B9E\u6D4B\u503C\u53EF\u5199\u5165\u8FD9\u4E00\u683C\u3002"+F.text)):F.automation?w(F):F.waiting||(x="paused",m=F.text)}finally{M=!1}n(),W(F.waiting?280:680)}}function q(){x==="playing"?(I(),x="paused",n()):x==="paused"?(x="playing",m="",_=0,n(),W(150)):K()}return{auto:U,recordCurrent:O,capture:C,start:K,toggle:q,end:z,stepDemo:te,saveCheckpoint:S,returnTo:p,canReturn:F=>h.has(F),get sandbox(){return y},get locked(){return!!y},get status(){return m},get demo(){return x},view(F){return{canAuto:!!F?.automation&&!u(),canRecord:v(F).length>0&&!u(),demo:x,busy:M||e.busy,status:m||(y?"\u6F14\u793A\u4F7F\u7528\u72EC\u7ACB\u8BFB\u6570\uFF0C\u9000\u51FA\u540E\u6062\u590D\u5DE5\u4F5C\u53F0\u3002":"")}},dispose:I}}var Pm="modian-guided-01-original-report-v1",wM=["\u9886\u4EFB\u52A1","\u5E76\u8054\u63A5\u7EBF","\u6D4B\u91CF\u5E76\u8BB0\u5F55","\u5668\u4EF6\u6D4B\u8BD5","\u63D0\u4EA4\u62A5\u544A"];function Lm({camera:i,canvas:e,report:t,read:n,anchor:s,visible:r,focus:o,task:a,onTrace:c,lesson:l,assist:u}){let f=l?.phases??wM,h=document.createElement("aside");h.className="lab-guide",h.hidden=!0,h.innerHTML=`
    <section class="guide-card" aria-label="\u5B9E\u9A8C\u5F15\u5BFC">
      <div class="guide-kicker"><span>\u5B9E\u9A8C\u4E00 \xB7 \u64CD\u4F5C\u65F6\u95F4\u7EBF</span><span class="guide-count"></span></div>
      <div class="guide-progress" aria-hidden="true">${"<i></i>".repeat(f.length)}</div>
      <div class="guide-timeline-frame">
        <ol class="guide-timeline" aria-label="\u5B9E\u9A8C\u64CD\u4F5C\uFF0C\u6EDA\u52A8\u67E5\u770B\u524D\u540E\u6B65\u9AA4" tabindex="0"></ol>
      </div>
      <div class="guide-timeline-controls">
        <button type="button" data-step-back aria-label="\u67E5\u770B\u4E0A\u4E00\u6B65">\u4E0A\u4E00\u6B65</button>
        <button type="button" data-current>\u56DE\u5230\u5F53\u524D\u64CD\u4F5C</button>
        <button type="button" data-step-forward aria-label="\u67E5\u770B\u4E0B\u4E00\u6B65">\u4E0B\u4E00\u6B65</button>
      </div>
      <div class="guide-preview" hidden><strong></strong><p></p><div><button type="button">\u67E5\u770B\u4F4D\u7F6E</button><button type="button" data-jump>\u8DF3\u5230\u6B64\u6B65</button></div></div>
      <p class="guide-browse-note" hidden></p>
      <div class="guide-live">
      <h2 aria-live="polite"></h2><p class="guide-summary"></p>
      <p class="guide-details" hidden></p>
      <div class="guide-actions">
        <button class="guide-primary" hidden></button><button data-locate>\u627E\u4F4D\u7F6E</button>
        <button data-more hidden>\u770B\u505A\u6CD5</button><button data-peek hidden></button><button data-trace hidden>\u8FFD\u8E2A\u8FD9\u6839\u7EBF</button>
      </div>
      </div>
    </section>
    <svg class="guide-link" width="100%" height="100%" aria-hidden="true"><path/><path/></svg>
    <div class="guide-target" hidden aria-hidden="true"><i></i><b></b><span></span></div>
    <div class="guide-secondary" hidden aria-hidden="true"></div>
    <div class="guide-bubble" hidden aria-hidden="true"><div class="guide-avatar"></div><p><span class="guide-copy-size"></span><span class="guide-copy"></span></p></div>
    <dialog class="paper-editor guide-result"><header><div class="guide-avatar guide-result-avatar"></div><h2>\u5B9E\u9A8C\u62A5\u544A\u6838\u5BF9</h2></header><p></p><ul></ul><footer><button type="button">\u8FD4\u56DE\u5B9E\u9A8C\u53F0</button></footer></dialog>`,document.body.append(h);let d=h.querySelector(".guide-card"),x=d.querySelector("h2"),y=d.querySelector(".guide-live"),g=d.querySelector(".guide-actions"),m=d.querySelector(".guide-browse-note"),M=d.querySelector(".guide-summary");l&&(d.querySelector(".guide-kicker span").textContent=l.title);let b=null,_=null,T=Z=>l?.timelineIndex?.(Z)??sd(Z),S=Rm(d,o,l?.timeline,{onBrowse(Z,N){if(p?.locked)return;b=Z===T(_)?null:Z,P();let se=N?.[3];se&&se!=="task"&&o(se)},onJump(Z){!p||p.locked||(p.canReturn(Z)?p.returnTo(Z)&&ye():p.start(Z))},onCurrent:()=>ye()}),p=null,v=null,A=h.querySelector(".guide-bubble"),C=A.querySelector(".guide-copy"),w=A.querySelector(".guide-copy-size"),U=matchMedia("(prefers-reduced-motion: reduce)"),O=typeof Intl.Segmenter=="function"?new Intl.Segmenter("zh",{granularity:"grapheme"}):null,I=null,z=h.querySelector(".guide-target"),W=z.querySelector("span"),K=h.querySelector(".guide-secondary"),te=h.querySelector(".guide-link"),q=te.querySelectorAll("path"),F=d.querySelector(".guide-details"),G=d.querySelector("[data-more]"),ce=d.querySelector("[data-locate]"),Te=d.querySelector("[data-trace]"),ae=d.querySelector(".guide-primary"),be=d.querySelector("[data-peek]"),Ae=h.querySelector("dialog"),Y=nd(A.querySelector(".guide-avatar")),J=nd(Ae.querySelector(".guide-result-avatar")),ve=new D,Ne=new D,j,Ve=!1,$e=!1,Xe={},le=null,L=!1,oe=!1,_e=-1,Re=null,Pe=0,ke="",Ge=0,Be="",B=!0,lt=!1,H=null;function Me(){return{taken:Ve,captures:structuredClone(Xe),submitted:structuredClone(le)}}function $(Z){Ve=Z.taken,Xe=structuredClone(Z.captures),le=structuredClone(Z.submitted)}function ye(){b=null,P()}u&&l?.timeline&&(p=Im({lesson:l,assist:u,report:t,refresh:()=>{P(),B=!0},focus:Z=>o(Z==="record"?"record":Z),onCapture:Z=>{Xe[Z.key]=[...Z.reading]},onReset:$,persistent:Me,getStep:()=>_,getIndex:Z=>l.timelineIndex(Z),isBrowsing:()=>b!==null,exitBrowse:ye}),v=Cm(d,{onAuto:()=>p.auto(),onRecord:()=>p.recordCurrent(),onDemoToggle:()=>p.toggle(),onDemoStop:()=>p.end(),onDemoStep:()=>p.stepDemo()}));try{let Z=l?null:JSON.parse(localStorage.getItem(Pm));Z&&(Xe=Z.captures??{},le=Z.submitted??null)}catch{}function Se(){if(!l)try{localStorage.setItem(Pm,JSON.stringify({captures:Xe,submitted:le})),Be=""}catch{Be="\u672C\u5730\u5B58\u50A8\u4E0D\u53EF\u7528\uFF0C\u672C\u6B21\u6838\u5BF9\u53EA\u4FDD\u7559\u5728\u5F53\u524D\u7A97\u53E3\u3002"}}function Le(Z=!1){let N=le;if(!N)return;Ae.querySelector("p").textContent=l?"\u6210\u7EE9 "+N.score+" / 100 \xB7 "+N.errors.length+" \u9879\u9700\u8981\u590D\u6838\u3002"+(Be?" "+Be:""):"\u6210\u7EE9 "+N.score+" / 100 \xB7 "+N.correct+" / "+N.total+" \u4E2A\u6570\u636E\u4E0E\u5B9E\u6D4B\u76F8\u7B26\u3002"+(Be?" "+Be:"");let se=Ae.querySelector("ul");se.replaceChildren();for(let Q of N.errors){let xe=document.createElement("li"),ge=document.createElement("button");ge.type="button",ge.textContent="\u590D\u6838 "+Q.label,ge.onclick=()=>{if(le=null,Se(),Ae.close(),P(),l&&Q.page!==void 0)t.openGuide(Q.page,Q.field),o("record");else{let Ee=Q.page===0?"signal:"+Q.row:"device:"+Q.row+":"+Q.col;delete Xe[Ee],Se(),P(),o("home")}},xe.append(ge),se.append(xe)}Ae.showModal(),J.show(!0),J.react(Z?"burst":"idle","heureux")}function P(){if(!$e)return j;let Z=p?.sandbox;_=l?.getStep({...n(),values:Z?.values??t.values,captures:Z?.captures??Xe,taken:Z?Z.taken:Ve,submitted:Z?null:le})??wm({...n(),values:t.values,captures:Xe,taken:Ve,submitted:le});let N=T(_);p?.saveCheckpoint(N);let se=b===null?null:l?.timeline?.[b],Q=se?{id:"browse:"+se[0],title:se[1],text:se[2],phase:se[5]??_.phase,anchor:se[4]??{type:se[3]==="task"?"task":se[3]==="record"?"report":"display",station:se[3]},browse:!0}:_,xe=j?.id!==Q.id,ge=j;j=Q;let Ee=!!se&&p?.canReturn(b),Ue=!se||!p?"":Ee?"\u56DE\u5230\u6B64\u6B65":"\u6F14\u793A\u5230\u6B64\u6B65";S(_,N,b,{locked:p?.locked,jumpLabel:Ue}),!j.browse&&xe&&ge&&!ge.browse&&!H&&!ge.waiting&&!j.alert&&!j.wrong&&T(j)>T(ge)&&!A.hidden&&(H={anchor:ge.anchor,end:performance.now()+490,text:"\u5B8C\u6210 \xB7 "+ge.title}),(j.alert||j.wrong)&&(H=null);let V=[j.id,j.title,j.text,j.action,j.wrong,j.alert].join("|");if(xe&&(L=!1,oe=!1,_e=-1,Re=null,H||Y.react(j.alert?"alert":j.waiting?"thinking":j.wrong?"idle":j.phase===1?"notify":"idle",j.wrong?"confus":j.phase===1?"curieux":"attentif")),V!==ke){ke=V,B=!0,x.textContent=j.title,M.textContent=j.text,d.querySelector(".guide-count").textContent=j.phase+" / "+f.length+" \xB7 "+f[j.phase-1],d.querySelectorAll(".guide-progress i").forEach((we,fe)=>we.dataset.state=fe<j.phase-1?"done":fe===j.phase-1?"now":""),ae.hidden=!j.action||j.browse;let re={task:"\u6253\u5F00\u8BB2\u4E49",capture:"\u786E\u8BA4\u672C\u6B21\u8BFB\u6570",report:"\u5728\u8BB0\u5F55\u8868\u586B\u5199",submit:"\u63D0\u4EA4\u62A5\u544A",result:"\u67E5\u770B\u7ED3\u679C",advance:"\u5B8C\u6210\u8FD9\u4E00\u6B65",openReport:"\u6253\u5F00\u8BB0\u5F55\u8868"};ae.textContent=re[j.action]??"",ae.onclick=E,G.hidden=!j.detail,Te.hidden=j.anchor.type!=="lead",F.textContent=j.detail??""}m.hidden=!j.browse||!p,y.hidden=!!j.browse,g.hidden=!!p?.locked,j.browse&&p&&(m.textContent=Ee?"\u6062\u590D\u8FD9\u4E00\u6B65\u5F00\u59CB\u65F6\u7684\u63A5\u7EBF\u4E0E\u4EEA\u5668\u72B6\u6001\uFF0C\u4FDD\u7559\u5DF2\u6709\u62A5\u544A\u3002":"\u6F14\u793A\u4F1A\u4F9D\u6B21\u6267\u884C\u524D\u9762\u7684\u64CD\u4F5C\uFF0C\u5E76\u5728\u8FD9\u4E00\u6B65\u6682\u505C\u3002"),F.hidden===oe&&(B=!0),F.hidden=!oe,G.setAttribute("aria-expanded",String(oe));let k=!l&&j.action==="capture"&&j.anchor.station==="scope";if(be.hidden=!k,k){let re=n().focused==="millivolt"?"scope":"millivolt";be.textContent=re==="scope"?"\u770B\u793A\u6CE2\u5668":"\u770B\u6BEB\u4F0F\u8868",be.onclick=()=>o(re)}return ce.textContent=L?"\u5B9A\u4F4D\u5F53\u524D\u7269\u4EF6":"\u627E\u4F4D\u7F6E",d.dataset.alert=String(!!(j.alert||j.wrong)),v?.(p.view(_)),j}function E(){if(P(),!(j?.browse||p?.locked)){if(p?.saveCheckpoint(T(_)),_?.automation){p?.auto();return}if(j.action==="task"){a();return}if(j.action==="advance"){l.advance?.(),P();return}if(j.action==="openReport"){t.open();return}if(j.action==="capture"){if(p){p.capture(j,!1),P();return}let Z=j;Xe[Z.key]=[...Z.reading],Se(),P(),(Z.page===0||Z.row===0)&&t.openGuide(Z.page,Z.row,Z.column)}else j.action==="report"?ee():j.action==="submit"?(le=l?.score?.({captures:Xe,values:t.values})??Am(Xe,t.values),Se(),P(),Le(!0)):j.action==="result"&&Le()}}function ee(){j.anchor.field!==void 0?t.openGuide(j.anchor.page,j.anchor.field):t.openGuide(j.anchor.page,j.anchor.row,j.anchor.column)}function me(Z,N,se=.85){B=!0,Re=N,Pe=performance.now()+se*1e3,Y.react(Z,N)}ce.onclick=()=>{if(j){if(L||d.classList.contains("guide-offscreen")){if(j.anchor.type==="task"){a();return}let Z=j.anchor.station??(j.anchor.type==="lead"?"home":null);Z&&o(Z)}H=null,L=!0,me("idle","curieux")}},G.onclick=()=>{oe=!oe,P()},Te.onclick=()=>{j.anchor.type==="lead"&&c(j.anchor.id)},Ae.querySelector("footer button").onclick=()=>Ae.close(),Ae.addEventListener("close",()=>J.show(!1));function pe(Z,N,se){return!Z||(ve.copy(Z).applyMatrix4(i.matrixWorldInverse),ve.z>=0)||(Ne.copy(Z).project(i),Math.abs(Ne.x)>1||Math.abs(Ne.y)>1||Math.abs(Ne.z)>1)?null:{x:(Ne.x+1)*N/2,y:(1-Ne.y)*se/2}}function Ce(){A.hidden=!0,z.hidden=!0,K.hidden=!0,te.style.visibility="hidden",Y.show(!1)}function Ie(Z,N,se){if(I?.message===Z)return;if(w.textContent=Z,se||U.matches){I={message:Z,complete:!0},C.textContent=Z,A.removeAttribute("data-typing");return}let Q=O?Array.from(O.segment(Z),V=>V.segment):Array.from(Z),xe=Math.min(25,850/Math.max(1,Q.length)),ge=0,Ee=Q.map(V=>{let k=ge;return ge+=xe+(/[，。！？；、]/.test(V)?36:0),k});I={message:Z,complete:!1,letters:Q,offsets:Ee,count:0,start:N},C.textContent="",A.dataset.typing="true";let Ue=A.querySelector(".guide-avatar");Ue.getAnimations().forEach(V=>V.cancel()),Ue.animate([{transform:"translateY(8px) scale(.84,.78)",opacity:.65},{transform:"translateY(-4px) scale(1.08,.97)",opacity:1,offset:.68},{transform:"translateY(0) scale(1,1)",opacity:1}],{duration:310,easing:"cubic-bezier(.2,.78,.32,1)"})}function he(Z){if(A.hidden||!I||I.complete)return;if(U.matches){C.textContent=I.message,I.complete=!0,A.removeAttribute("data-typing");return}let N=I.count;for(;N<I.letters.length&&Z-I.start>=I.offsets[N];)N++;N!==I.count&&(I.count=N,C.textContent=I.letters.slice(0,N).join("")),N===I.letters.length&&(I.complete=!0,A.removeAttribute("data-typing"))}function de(Z,N){if(!$e||!j||(B||=N,Z-Ge<40))return;Ge=Z;let se=document.hidden||!!document.querySelector("dialog[open]");if(se!==lt&&(lt=se,B=!0),se){B&&Ce(),B=!1;return}if(Re&&Z>Pe&&(Re=null,B=!0,Y.react(j.waiting?"thinking":"idle",j.wrong?"confus":"attentif")),H&&Z>=H.end&&(H=null,B=!0,Y.react(j.waiting?"thinking":"idle",j.wrong?"confus":"attentif")),!B){he(Z);return}B=!1;let Q=n(),xe=H?.anchor??j.anchor,ge=s(xe),{clientWidth:Ee,clientHeight:Ue}=e,V=pe(ge,Ee,Ue),k=V&&r(ge,xe),re=!!Q.focused,we=Q.focused==="dmm";if(d.classList.toggle("guide-offscreen",!k),j.id==="done"&&!Re){Ce();return}let fe=k?V:{x:Ee*.24,y:Ue*.43},Fe=k&&ge.distanceTo(i.position)<43,gt=!H&&j.aim&&Fe&&Q.candidate===xe.id,cn=j.subtle&&!L&&!j.wrong&&!Re&&!re,Kt=j.action==="capture"&&Q.focused===j.anchor.station&&!L&&!we,nn=Q.interacting&&xe.type==="control"&&!we;A.hidden=!H&&(gt&&!L||cn||Kt||nn),A.hidden||(Ie(H?.text??j.text,Z,!!H),he(Z)),Y.show(!A.hidden),z.hidden=!k||!H&&(cn||Kt||nn),z.dataset.snap=String(!!(gt||H)),z.dataset.alert=String(!!(j.alert||j.wrong)),z.dataset.kind=xe.type,z.style.transform="translate("+fe.x+"px,"+fe.y+"px)",W.textContent=H?"\u2713 \u5DF2\u5B8C\u6210":j.aim?j.portName:"";let Sn=j.secondary&&L&&!Kt?pe(s(j.secondary),Ee,Ue):null;if(K.hidden=!Sn,Sn&&(K.textContent=j.secondary.station==="millivolt"?"\u6BEB\u4F0F\u8868":"\u5BF9\u7167\u4EEA\u8868",K.style.transform="translate("+Sn.x+"px,"+Sn.y+"px)"),te.style.visibility=A.hidden||!k?"hidden":"",A.hidden)return;A.dataset.mood=H?"done":Re??(j.wrong?"confus":"attentif");let Dn=A.offsetWidth,Bt=A.offsetHeight,vi=d.getBoundingClientRect(),oa=[{x:fe.x+37,y:fe.y-Bt*.72},{x:fe.x-Dn-37,y:fe.y-Bt*.72},{x:fe.x-Dn*.53,y:fe.y-Bt-38},{x:fe.x-Dn*.53,y:fe.y+38}],aa=Q.focused==="record",Qr=["scope","gen","dmm","millivolt"].includes(Q.focused)?{left:Ee*(we?.38:.24),right:Ee*(we?.62:.76),top:Ue*.17,bottom:Ue*.83}:aa?{left:Ee*.23,right:Ee*.77,top:Ue*.22,bottom:Ue*.82}:null;function eo(ue,ne,ie){return Math.max(0,Math.min(ue+Dn,ie.right)-Math.max(ue,ie.left))*Math.max(0,Math.min(ne+Bt,ie.bottom)-Math.max(ne,ie.top))}let mn,ca=1/0;oa.forEach((ue,ne)=>{let ie=et.clamp(ue.x,12,Math.max(12,Ee-Dn-12)),De=et.clamp(ue.y,55,Math.max(55,Ue-Bt-22)),We=Math.abs(ue.x-ie)+Math.abs(ue.y-De)+eo(ie,De,vi)*.08+(Qr?eo(ie,De,Qr)*.11:0)+(ne===_e?0:34);We<ca&&(mn={x:ie,y:De,i:ne},ca=We)}),_e=mn.i,A.style.setProperty("--bubble-x",mn.x+"px"),A.style.setProperty("--bubble-y",mn.y+"px");let Js=et.clamp(fe.x,mn.x+13,mn.x+Dn-13),$s=et.clamp(fe.y,mn.y+12,mn.y+Bt-12),js=fe.x-Js,Qs=fe.y-$s,Xi=Math.max(1,Math.hypot(js,Qs)),la=fe.x-js/Xi*9,R=fe.y-Qs/Xi*9,X="M "+(Js-Qs/Xi*8)+" "+($s+js/Xi*8)+" L "+la+" "+R+" L "+(Js+Qs/Xi*7)+" "+($s-js/Xi*7);for(let ue of q)ue.setAttribute("d",X);Y.look(fe.x-mn.x-40,fe.y-mn.y-Bt/2)}return{get step(){return j},get demoLocked(){return!!p?.locked},stopDemo(){p?.locked&&p.end()},refresh:P,frame:de,setActive(Z){$e=Z,B=!0,h.hidden=!Z,Z?P():(H=null,Re=null,Ce())},taskRead(){!Ve&&!p?.locked&&(Ve=!0,l?.advance(),P())},connected(Z,N){if(!N)return;let se=_?.expected;if(P(),se?.lead!==Z)return;!(se.physical?N===se.port:n().equivalent(N,se.port))||_.wrong?me("idle","confus"):(H={anchor:{type:"port",id:N,station:"board"},end:performance.now()+520,text:"\u63A5\u597D\u4E86\uFF01"},me("wink","attentif",.52))},reportChanged(){le&&(le=null,Se()),P()},dispose(){p?.dispose(),Y.dispose(),J.dispose(),h.remove()}}}var AM=et.clamp,Nm=i=>i*i*(3-2*i);function Dm(i,e){let t=e.clone().sub(i);return{yaw:Math.atan2(t.x,t.y),pitch:Math.atan2(t.z,Math.hypot(t.x,t.y)),distance:t.length()}}function RM(i,e,t){if(!t)return 0;let n=0,s=32,r=t.z+2;for(let o=1;o<s;o++){let a=o/s,c=et.lerp(i.x,e.x,a),l=et.lerp(i.y,e.y,a);if(Math.abs(c-t.x)>t.width/2+1||Math.abs(l-t.y)>t.depth/2+1)continue;let u=et.lerp(i.z,e.z,a);n=Math.max(n,(r-u)/Math.sin(Math.PI*a)**2)}return Math.min(n,18)}function Um(i,e,t){let n=Dm(i.pos,i.target),s=Dm(e.pos,e.target),r=Math.atan2(Math.sin(s.yaw-n.yaw),Math.cos(s.yaw-n.yaw)),o=i.pos.distanceTo(e.pos),a=AM(.29+o*.0031,.32,.64),c=RM(i.pos,e.pos,t),l=0;return(u,f,h)=>{l=Math.min(a,l+u);let d=l/a,x=Nm(d),y=Nm(d+.5*d*(1-d));f.position.lerpVectors(i.pos,e.pos,x),f.position.z+=c*Math.sin(Math.PI*x)**2;let g=n.yaw+r*y,m=et.lerp(n.pitch,s.pitch,y),M=et.lerp(n.distance,s.distance,x),b=Math.cos(m)*M;return h.set(Math.sin(g)*b,Math.cos(g)*b,Math.sin(m)*M).add(f.position),f.fov=et.lerp(i.fov,e.fov,x),d===1&&(f.position.copy(e.pos),h.copy(e.target)),d===1}}var CM=document.getElementById("view"),rd=document.getElementById("hint"),xd=document.getElementById("error"),Ws=$p(),fs=document.createElement("div");fs.id="pointer-tip";document.body.appendChild(fs);var an=document.createElement("canvas"),Gi=an.getContext("webgl2",{antialias:!0,powerPreference:"high-performance",failIfMajorPerformanceCaveat:!0});if(!Gi)throw new Error("\u5F53\u524D\u7A97\u53E3\u7684\u786C\u4EF6 WebGL \u5DF2\u4E0D\u53EF\u7528\u3002\u8BF7\u5173\u95ED\u5B9E\u9A8C\u53F0\u7A97\u53E3\uFF0C\u518D\u53CC\u51FB\u300C\u542F\u52A8\u5B9E\u9A8C\u53F0.cmd\u300D\u6253\u5F00\u3002");var IM=Gi.getExtension("WEBGL_debug_renderer_info"),Nl=Gi.getParameter(IM?.UNMASKED_RENDERER_WEBGL??Gi.RENDERER);if(/swiftshader|llvmpipe|basic render driver|software rasterizer/i.test(Nl))throw Gi.getExtension("WEBGL_lose_context")?.loseContext(),new Error("\u5F53\u524D\u7A97\u53E3\u4F7F\u7528\u8F6F\u4EF6\u6E32\u67D3\u3002\u8BF7\u5173\u95ED\u5B9E\u9A8C\u53F0\u7A97\u53E3\uFF0C\u518D\u53CC\u51FB\u300C\u542F\u52A8\u5B9E\u9A8C\u53F0.cmd\u300D\u6253\u5F00\u3002");var qt=new rl({canvas:an,context:Gi,antialias:!0,powerPreference:"high-performance"}),ld=!0,ia=!1;function Pt(){ld=!0}qt.setPixelRatio(Math.min(devicePixelRatio,2));qt.setSize(innerWidth,innerHeight);qt.outputColorSpace=Rt;qt.toneMapping=Ho;qt.toneMappingExposure=.95;qt.shadowMap.enabled=!0;qt.shadowMap.autoUpdate=!1;qt.shadowMap.type=Os;CM.appendChild(qt.domElement);var kn=new Rs;kn.background=new Qe(3423290);var Fm=new kr(qt),Bm=new hl;kn.environment=Fm.fromScene(Bm,.05).texture;kn.environmentIntensity=.45;Bm.dispose();Fm.dispose();var km=new Uo(16053742,5855569,.6);km.position.set(0,0,1);kn.add(km);var Ys=new as(16774879,1.8);Ys.position.set(-35,-42,95);Ys.castShadow=!0;Ys.shadow.mapSize.set(2048,2048);Object.assign(Ys.shadow.camera,{left:-100,right:100,top:100,bottom:-100,near:1,far:250});Ys.shadow.bias=-15e-5;Ys.shadow.normalBias=.035;kn.add(Ys);var sa=new Ns(16765851,0,105,Math.PI/5,.6,1.3);sa.position.set(-82,8,46);sa.target.position.set(-50,-7,0);kn.add(sa,sa.target);var qr=!1;function PM(){qr=!qr,Pt(),sa.intensity=qr?1200:0,Ks?.traverse(i=>{if(i.isMesh&&zi(i)==="lamp")for(let e of Array.isArray(i.material)?i.material:[i.material])e.emissive&&/opal|lens|diffuser/i.test(e.name)&&(e.emissive.set(qr?16759654:0),e.emissiveIntensity=qr?1.5:0)}),Ws.play("button"),$n(qr?"\u53F0\u706F\u5DF2\u5F00\u542F":"\u53F0\u706F\u5DF2\u5173\u95ED",1800)}var Hm=new as(14215423,.4);Hm.position.set(55,25,55);kn.add(Hm);function Dl(){return et.clamp(38+Math.max(0,1.35-innerWidth/innerHeight)*12,38,48)}var nt=new Yt(Dl(),innerWidth/innerHeight,.2,2400);nt.up.set(0,0,1);var _d=new D(2,-112,51),Ul=new D(-3,-1,7);nt.position.copy(_d);nt.lookAt(Ul);var bn=_d.clone(),en=Ul.clone(),pn=Ul.clone(),si=null,Xt=nt.fov,Jn=null,yd=matchMedia("(prefers-reduced-motion: reduce)");function Zr(){nt.updateProjectionMatrix(),nt.lookAt(pn),nt.updateMatrixWorld()}function zm(){yd.matches?(Jn=null,nt.position.copy(bn),pn.copy(en),nt.fov=Xt,Zr()):Jn=i=>{let e=1-Math.exp(-i*9);return nt.position.lerp(bn,e),pn.lerp(en,e),nt.fov=et.lerp(nt.fov,Xt,e),nt.position.distanceToSquared(bn)<=1e-4&&pn.distanceToSquared(en)<=1e-4&&Math.abs(nt.fov-Xt)<=.005},Pt()}function LM(){let i={pos:nt.position.clone(),target:pn.clone(),fov:nt.fov};Jn=Um(i,{pos:bn.clone(),target:en.clone(),fov:Xt},dt?.supports?.[0]),yd.matches&&(Jn(1,nt,pn),Jn=null,Zr()),Pt()}function vd(){Jn&&(Jn=null,si=null,bn.copy(nt.position),en.copy(pn),Xt=nt.fov)}var Vt=new cs,Rl=new Ye,NM=new Bo,gs=new Set,Ks,Ft,mt,Kr,Zn,dt,Ol,Vm=!1,Gm=!1,tn=null,ud=0,hd=0,Jr=!1,ps,Xs=null,Md=0,bd=0,zt,Et,Hi,El=[],fn,Wi=!1,od=!1,Wm=new URLSearchParams(location.search).has("startup-check"),Cl={millivolt:"\u4EA4\u6D41\u6BEB\u4F0F\u8868",task:"\u5B9E\u9A8C\u8BB2\u4E49",manual:"\u4EEA\u5668\u624B\u518C",record:"\u6570\u636E\u8BB0\u5F55\u8868",negPsu:"\u8D1F\u7535\u6E90",chalk:"\u9ED1\u677F",board:"\u5B9E\u9A8C\u677F",psu:"\u76F4\u6D41\u7535\u6E90",gen:"AFG-2005 \u51FD\u6570\u53D1\u751F\u5668",scope:"GDS-1102A-U \u793A\u6CE2\u5668",dmm:"\u4E07\u7528\u8868"},DM={vcc:"VCC",gnd:"GND",in:"IN",b:"B",c:"C",e:"E",out:"OUT"};function $n(i,e=3e3){rd.textContent=i,rd.classList.remove("hidden"),clearTimeout($n.timer),e&&($n.timer=setTimeout(()=>rd.classList.add("hidden"),e))}function Il(i){fs.textContent=i||"",fs.style.display=i?"block":"none",i&&(fs.style.left=Math.min(Md+16,innerWidth-fs.offsetWidth-8)+"px",fs.style.top=Math.min(bd+19,innerHeight-fs.offsetHeight-8)+"px")}var dd,yi=new Map,UM=new Set(["room","bench","studio","lamp","card"]),OM={scope:qh("scope"),gen:qh("gen"),psu:{center:[-28.2,8.79,8.52],width:15,height:15.8,angle:13,rise:4},negPsu:{center:[-28.2,8.79,8.52],width:15,height:15.8,angle:-9,rise:8},board:{center:[-5,-12.4,4.35],width:47.35,height:30.54},dmm:{center:[33,-17.6,4],width:10,height:19}};function ms(){Pt();let i=JSON.stringify([Et.psuOn,Et.voltage,Et.genOn,Et.frequency,Et.vpp,Et.waveform,Et.leads,Et.negOn,Et.negativeVoltage,Et.dmmMode,Et.bias,Et.load,Et.tail,Et.balance,Et.loop,Et.feedback,Et.K1,Et.K2,Et.patches,Et.realCaseRevision]);i!==dd&&(ps=dt.measure?dt.measure():am(zt,Et,dt.components),dd=i,ps.fault&&$n(ps.fault,4e3)),Ft?.update(ps),dt?.update(ps),fn?.refresh?.()}function zi(i){for(let e=i;e;e=e.parent)if(e.userData.station)return e.userData.station;return null}function qs(i,e){i.updateWorldMatrix(!0,!0),i.traverse(t=>{if(!t.isMesh||(t.receiveShadow=!t.userData.pickOnly,t.castShadow=e&&!t.userData.pickOnly,t.userData.instrumentVisual))return;let n=zi(t);if(!n||n==="room"||n==="bench")return;t.geometry.computeBoundingBox();let s=yi.get(n)||[];s.push(t),yi.set(n,s)})}function na(i){if(!Ks||!Cl[i])return;if(si==="research"&&Kr?.close(),i==="task"){Ol?.();return}let e=i==="board"?null:i==="millivolt"?dt?.meterFace:OM[i];if(!e&&!yi.has(i))return;si=i,Xt=Dl();let t=Math.tan(et.degToRad(Xt/2)),n=t*nt.aspect;if(e){e.center.isVector3?en.copy(e.center):en.fromArray(Ln(i,e.center));let s=Math.max(e.width/(2*n),e.height/(2*t))*(i==="millivolt"?1.47:1.33);if(i==="dmm"){let r=Yn("dmm");bn.copy(en).add(new D(Math.sin(r)*s*.18,-Math.cos(r)*s*.18,s))}else{let r=e.heading??Yn(i);bn.copy(en).add(new D(Math.sin(r)*s,-Math.cos(r)*s,e.rise));let o=zt?.mode==="case"?dt?.supports?.[0]:null;if(o&&(i==="gen"||i==="scope")){let a=o.y+o.depth/2,c=en.z-e.height/2+1.25,l=en.y-Math.abs(Math.sin(r))*e.width/2-.75;if(bn.y<a&&l>a){let u=(l-a)/(l-bn.y);bn.z=Math.max(bn.z,c+(o.z+1.35-c)/u)}}}}else{let s=new Dt;for(let c of yi.get(i).filter(Pl))s.union(new Dt().setFromObject(c));let r=s.getSize(new D);s.getCenter(en);let o=i==="chalk",a=o?Math.max(r.x/(2*n),r.z/(2*t))*1.16:Math.max(r.x/(2*n),r.y/(2*t))*1.28;bn.copy(en).add(o?new D(0,-a,i==="chalk"?0:8):new D(0,-a*.42,a))}zm(),$n("Esc \u603B\u89C8 \xB7 \u5DE6\u952E\u62D6\u52A8\u89C2\u5BDF \xB7 \u6EDA\u8F6E\u7F29\u653E \xB7 Home \u56DE\u5230\u684C\u524D",3500)}function fd(){if(!Zn)return;si="record",Xt=Dl(),en.copy(Zn.surface.position);let i=Math.tan(et.degToRad(Xt/2)),e=Math.max(Zn.height/(2*i),Zn.width/(2*i*nt.aspect))*1.12;bn.copy(en).add(new D(0,-e*.16,e)),zm(),$n("\u70B9\u51FB\u62A5\u544A\u6253\u5F00\u539F\u4EF6 \xB7 J \u76F4\u63A5\u6253\u5F00 \xB7 Esc \u603B\u89C8",4500)}function Vi(i=!1){si=null,bn.copy(_d),en.copy(Ul),Xt=Dl(),i?(Jn=null,nt.position.copy(bn),pn.copy(en),nt.fov=Xt,Zr()):LM(),$n("\u70B9\u51FB\u4EEA\u5668\u9760\u8FD1 \xB7 \u5DE6\u952E\u62D6\u52A8\u89C2\u5BDF",2500)}function ra(i){let e=an.getBoundingClientRect();Md=i.clientX,bd=i.clientY,Rl.set((i.clientX-e.left)/e.width*2-1,-((i.clientY-e.top)/e.height)*2+1),Vt.setFromCamera(Rl,nt)}var hs=new D,ta=new ko;function FM(i,e){vd(),Xt=nt.fov,hs.copy(pn).sub(nt.position),ta.setFromCartesianCoords(hs.x,hs.z,hs.y);let t=.0021*Math.sqrt(nt.fov/38);ta.theta-=i*t,ta.phi=et.clamp(ta.phi+e*t,.07,Math.PI-.16),hs.setFromSpherical(ta),pn.set(hs.x,hs.z,hs.y).add(nt.position),en.copy(pn),Zr(),Pt()}var BM=new un(new D(0,0,1),-.24),wl=new D,kM={userData:{station:"bench"}};function Pl(i){for(let e=i;e;e=e.parent)if(!e.visible)return!1;return!0}function Ll(){let i=null;for(let l of yi.values()){let u=Vt.intersectObjects(l,!1).find(f=>Pl(f.object));u&&(!i||u.distance<i.distance)&&(i=u)}if(Vt.ray.intersectPlane(BM,wl)&&Math.abs(wl.x)<=95&&Math.abs(wl.y)<=46){let l=Vt.ray.origin.distanceTo(wl);(!i||l<i.distance)&&(i={distance:l,object:kM})}let e=(i?.distance??1/0)+.55,t=Zn&&Vt.intersectObject(Zn.surface,!1)[0],n=Kr?Vt.intersectObjects(Kr.targets,!0)[0]:null,s=mt?.pickHit(Vt),r=Ft?Vt.intersectObjects(Ft.targets,!0)[0]:null,o=i&&Ft?.hit(i.object);if(o&&(!s||i.distance<s.distance))return{type:"device",target:o,sceneHit:i,sceneStation:zi(i.object)};let a=s&&s.distance<=e?s:null,c=r&&r.distance<=e?{target:Ft.hit(r.object),distance:r.distance}:null;return t&&t.distance<=e&&!a&&(!c||t.distance<c.distance)?{type:"report",intersection:t,sceneHit:i}:n&&n.distance<=e&&(!a||n.distance<a.distance)&&(!c||n.distance<c.distance)?{type:"research",target:Kr.hit(n.object),intersection:n,sceneHit:i}:a&&(!c||a.distance<=c.distance)?{type:"lead",id:a.id,sceneHit:i,sceneStation:i&&zi(i.object)}:c?.target?{type:"device",target:c.target,sceneHit:i,sceneStation:i&&zi(i.object)}:{type:"scene",hit:i,sceneHit:i,station:i&&zi(i.object),sceneStation:i&&zi(i.object)}}function Om(i){let e=dt?.chipHolder?.describe(Vt.ray);if(e&&!mt?.held)return e;if(mt?.held){let t=mt.info[mt.held]?.name||"\u5BFC\u7EBF";return mt.candidate?`${t} \u2192 ${mt.candidateLabel||DM[mt.candidate]||mt.candidate} \xB7 \u70B9\u51FB\u8FDE\u63A5`:`${t} \xB7 \u79FB\u81F3\u6D4B\u70B9\u70B9\u51FB\u653E\u4E0B \xB7 Esc \u53D6\u6D88`}if(i.type==="lead")return`${mt.info[i.id]?.name||"\u5BFC\u7EBF"} \xB7 \u70B9\u51FB\u62FF\u8D77\u6216\u62D4\u51FA`;if(i.type==="report")return"\u539F\u7248\u5B9E\u9A8C\u62A5\u544A \xB7 \u70B9\u51FB\u586B\u5199";if(i.station==="task")return"\u5B9E\u9A8C\u8BB2\u4E49 \xB7 \u70B9\u51FB\u9605\u8BFB";if(i.type==="research")return"\u5B9E\u9A8C\u8BB0\u5F55\u672C \xB7 \u70B9\u51FB\u9605\u8BFB";if(i.type==="device")return`${typeof i.target.label=="function"?i.target.label():i.target.label} \xB7 ${i.target.kind==="dial"?"\u62D6\u52A8\u6216\u70B9\u51FB\u8C03\u8282":"\u70B9\u51FB\u64CD\u4F5C"}`;if(i.station==="board"&&si==="board"){let t=dt.describePort?.(Vt.ray);if(t)return t}return i.station==="lamp"?"\u5DE5\u4F5C\u53F0\u706F \xB7 \u70B9\u51FB\u5F00\u5173":Cl[i.station]?`${Cl[i.station]} \xB7 \u70B9\u51FB\u9760\u8FD1`:""}var xs=null,pd=null,Xm={intersectObjects:()=>[]};function Zs(){tn?.device&&Ft?.cancel(),tn=null,xs=null,Jr=!1,gs.clear(),pd=null,Xs=null,Ft?.hover(null),mt?.hover(Xm),Il(""),an.style.cursor="default",Pt()}function qm(){if(!xs)return;if(ra(xs),xs=null,mt?.held){Il(Om({}));return}let i=Ll();Xs=i.type==="device"?i.target:null;let e=Xs?.key??(i.type==="lead"?i.id:null);e!==pd&&(pd=e,Ft?.hover(Xs),mt?.hover(i.type==="lead"?Vt:Xm),Pt()),an.style.cursor=e||i.type==="report"||i.type==="research"||Cl[i.station]||i.station==="lamp"||dt?.chipHolder?.describe(Vt.ray)?"pointer":"default",Il(Om(i))}an.addEventListener("contextmenu",i=>i.preventDefault());an.addEventListener("pointerdown",i=>{if(!Wi||!mt||i.button!==0||fn?.demoLocked)return;Ws.unlock(),ra(i);let e=i.button===0&&!mt.held?Ll():null;tn={x:i.clientX,y:i.clientY,button:i.button,hit:e,device:e?.type==="device"?e.target:null},xs=null,ud=i.clientX,hd=i.clientY,Jr=!1,an.setPointerCapture(i.pointerId),tn.device&&(Ft.press(tn.device),Pt())});an.addEventListener("pointermove",i=>{if(!Wi||!mt)return;let e=i.clientX-ud,t=i.clientY-hd;if(ud=i.clientX,hd=i.clientY,tn&&(Math.hypot(i.clientX-tn.x,i.clientY-tn.y)>3&&(Jr=!0),Jr)){if(tn.device){Ft.drag(tn.device,e,t),Pt();return}if(tn.hit?.type!=="lead"){FM(e,t),ra(i);return}}xs=i});an.addEventListener("pointerup",i=>{if(!tn)return;let e=tn;if(tn=null,Pt(),ra(i),e.button!==i.button)return;if(e.device&&Jr){Ft.release(e.device);return}if(Jr)return;if(!mt.held&&dt?.chipHolder?.press(Vt.ray)){Pt();return}if(mt.held){let n=Ll();!n.sceneHit||["board","bench"].includes(n.sceneStation)?mt.press(Vt):$n("\u8BF7\u79FB\u5230\u5B9E\u9A8C\u677F\u4E0A\u7684\u6D4B\u70B9",2e3);return}let t=Ll();if(e.device)t.type==="device"&&t.target.key===e.device.key?Ft.release(e.device):Ft.cancel();else if(e.hit?.type==="report"&&t.type==="report")Zn.open();else if(e.hit?.type==="research"&&t.type==="research")Kr.press(t.target,t.intersection);else if(e.hit?.type==="lead"&&t.type==="lead"&&e.hit.id===t.id)mt.press(Vt),$n("\u79FB\u52A8\u5BFC\u7EBF\u5230\u6D4B\u70B9\uFF0C\u70B9\u51FB\u8FDE\u63A5",2200);else if(e.hit?.type==="scene"&&t.type==="scene"&&e.hit.station===t.station){if(t.station==="board"&&si==="board"&&dt?.patch?.(Vt.ray)){ms();return}t.station==="lamp"?PM():na(t.station)}xs=i});an.addEventListener("pointercancel",Zs);an.addEventListener("lostpointercapture",()=>{tn&&Zs()});an.addEventListener("pointerleave",()=>{tn||Zs()});window.addEventListener("blur",Zs);an.addEventListener("webglcontextlost",i=>{i.preventDefault(),xd.textContent="\u663E\u5361\u6E32\u67D3\u8FDE\u63A5\u4E2D\u65AD\uFF0C\u6B63\u5728\u7B49\u5F85\u6D4F\u89C8\u5668\u6062\u590D\u3002",Wm&&(document.title="\u5B9E\u9A8C "+zt.id+" \u663E\u5361\u8FDE\u63A5\u4E2D\u65AD \xB7 "+Nl)});an.addEventListener("webglcontextrestored",()=>{xd.textContent="",qt.shadowMap.needsUpdate=!0,Pt()});an.addEventListener("wheel",i=>{if(i.preventDefault(),!Wi||document.querySelector("dialog[open]"))return;vd(),ra(i);let e=i.deltaMode===1?16:i.deltaMode===2?an.clientHeight:1,t=et.clamp(i.deltaY*e,-240,240),n=Math.exp(t*.00125),s=Math.atan(Math.tan(et.degToRad(Xt/2))*n),r=et.clamp(et.radToDeg(s)*2,10,65);Math.abs(r-Xt)<.001||(Xt=r,Pt())},{passive:!1});window.addEventListener("keydown",i=>{if(!Wi||document.querySelector("dialog[open]")||i.target.matches?.("input,textarea,select"))return;let e=i.key.toLowerCase();if(fn?.demoLocked){e==="escape"&&(i.preventDefault(),fn.stopDemo(),Vi());return}if(!i.repeat&&e==="j"){Zn?.open();return}if(!i.repeat&&e==="t"){Ol?.();return}if(e==="escape"){i.preventDefault(),mt?.cancel(),dt?.chipHolder?.cancel(),dt?.cancelPatch?.(),Kr?.close(),Vi(),Il("");return}i.target.closest?.(".lab-guide")||(qm(),gs.add(e),e==="m"&&!i.repeat&&$n(Ws.muted?"\u58F0\u97F3\u5DF2\u5173\u95ED":"\u58F0\u97F3\u5DF2\u5F00\u542F",1600),Xs&&["arrowup","arrowright","arrowdown","arrowleft"].includes(e)&&(i.preventDefault(),Ft.step(Xs,["arrowup","arrowright"].includes(e)?1:-1)),e==="r"&&!i.repeat&&dt?.chipHolder?.rotate()&&Pt(),e==="home"&&!i.repeat&&(i.preventDefault(),Vi()))});window.addEventListener("keyup",i=>gs.delete(i.key.toLowerCase()));window.addEventListener("resize",()=>{nt.aspect=innerWidth/innerHeight,nt.updateProjectionMatrix(),qt.setPixelRatio(Math.min(devicePixelRatio,2)),qt.setSize(innerWidth,innerHeight),Pt()});var $r=new cl,Al,ad,md,gd,ds,HM=document.getElementById("course-nav");function cd(i,e,t){i.removeFromParent();let n=new Set,s=new Set,r=new Set,o=new Set;i.traverse(a=>{if(a.isMesh){n.add(a),s.add(a.geometry);for(let c of Array.isArray(a.material)?a.material:[a.material])r.add(c)}});for(let a of s)t?.sharedGeometries.has(a)||a.dispose();for(let a of r)if(!t?.sharedMaterials.has(a)){for(let c of Object.values(a))c?.isTexture&&o.add(c);a.dispose()}for(let a of o)a.dispose(),typeof ImageBitmap<"u"&&a.image instanceof ImageBitmap&&a.image.close();for(let a of e)a();for(let[a,c]of yi){let l=c.filter(u=>!n.has(u));l.length?yi.set(a,l):yi.delete(a)}qt.renderLists.dispose()}var Yr;async function zM(){let[{scene:i},e]=await Promise.all([$r.loadAsync("game/assets/bench.glb"),Kp($r)]);Yr=e;let t=new Map;Ks=i;for(let s of[...i.children]){let r=zi(s);if(Yr[r]){s.removeFromParent();continue}if(r==="board"){s.name==="board_body"&&(md=new _t,s.traverse(c=>{c.isMesh&&/Textured case|Satin aluminium/.test(c.material.name)&&md.add(c.clone())})),s.removeFromParent();continue}let o=Wh(r);if(!o){s.traverse(c=>{c.isMesh&&(c.receiveShadow=!0)});continue}let a=t.get(r);a||(a=new _t,a.name=r+" workbench station",a.position.fromArray(o.origin),a.rotation.z=o.rotation,t.set(r,a),i.add(a)),a.add(s)}gd=t.get("psu"),ds=gd.clone(!0);let n=Wh("negPsu");ds.position.fromArray(n.origin),ds.rotation.z=n.rotation,ds.name="negative workbench station",ds.traverse(s=>{s.userData.station==="psu"&&(s.userData.station="negPsu"),s.userData.gameKey==="voltage"&&(s.userData.gameKey="negativeVoltage"),s.userData.gameKey==="psuOn"&&(s.userData.gameKey="negOn")}),i.add(ds);for(let{group:s}of Object.values(Yr))i.add(s),qs(s,!0);for(let s of t.values())qs(s,!0);qs(ds,!0),kn.add(i)}async function VM(){try{let i=await tm($r);for(let e of[...Ks.children])UM.has(zi(e))&&e.removeFromParent();kn.add(i),qs(i,!1),Vm=!0,Pt(),await im($r,e=>{Ks.add(e),qs(e,e.userData.station==="lamp"),e.userData.station==="lamp"&&(qt.shadowMap.needsUpdate=!0),Pt()})}catch(i){console.warn("\u6559\u5BA4\u9648\u8BBE\u52A0\u8F7D\u5931\u8D25",i)}Gm=!0}function qT(){Wi=!1,fn?.stopDemo?.(),fn?.setActive(!1),Zs(),mt?.cancel(),dt?.chipHolder?.cancel()}async function KT(i){if(od)throw new Error("\u4E0A\u4E00\u8BFE\u6B63\u5728\u52A0\u8F7D");if(Gi.isContextLost())throw new Error("\u663E\u5361\u8FDE\u63A5\u5C1A\u672A\u6062\u590D\uFF0C\u8BF7\u7A0D\u5019\u91CD\u8BD5\u3002");if(Hi&&i.id===zt.id&&i.mode===zt.mode&&i.guided===zt.guided){ia=!1,Wi=!0,fn?.setActive(!0),Pt();return}od=!0;let e=new _t;e.name="\u5F53\u524D\u5B9E\u9A8C \xB7 "+i.id;let t=[],n=Object.assign(BenchSim.initial(),{scopeRunning:!0,ch1On:!0,ch2On:!0,timebase:2e-4,scale1:.01,scale2:.5,negativeVoltage:12,negOn:!1,meterRange:6,tail:"resistor",balance:0,bias:5e4,load:2400,loop:!0,feedback:.5,K1:!1,K2:!1,patches:{}});i.id==="01"&&(n.vpp=2.263),i.id==="09"&&(n.vpp=1),i.dual&&Object.assign(n.leads,{negMinus:null,negCommon:null}),i.meter&&Object.assign(n.leads,{meterTip:null,meterGnd:null});let s;try{Al||(Al=zM().catch(M=>{throw Al=null,M}));let[,r]=await Promise.all([Al,gm(i.id)]),a={loader:$r,root:e,course:i,caseModel:md,state:n,notify:M=>{Ws.play("button"),$n(M,2800),dt===s&&dt&&ms()},redraw:Pt,sound:M=>Ws.play(M),onReading:()=>{dt===s&&dt&&ms()}};s=await(i.mode==="case"?pm:rm)(a);let c=await om({...a,controls:s.controls,sockets:s.sockets});s.meterFace=c.face;let l=s.update?.bind(s);s.update=M=>{l?.(M),c(M)},e.updateMatrixWorld(!0);let u=new Dt().setFromObject(s.board);u.surface=s.surface??(i.id==="05"?5.8:2.1),u.supports=s.supports;let f=vm({scene:e,course:i,redraw:Pt,documents:r,onSave:()=>fn?.reportChanged?.()});t.push(f.dispose);let h=_m(i,r),d=ym(e,i);t.push(h.dispose),h.onEscape(()=>Vi()),f.open.onEscape(()=>Vi());let x=Jp({scene:e,controlSource:Ks,state:n,course:i,extraControls:s.controls,instruments:Yr,onChange:()=>{Ws.play((tn?.device||Xs)?.kind==="dial"?"dial":"button"),ms()}}),y=Xp({scene:e,course:i,courseTargets:s.targets,boardBounds:u,extraSockets:{...s.sockets,...Yr.gen.sockets,...Yr.scope.sockets},onInteraction:()=>fn?.refresh?.(),onConnect:(M,b)=>{Ws.play(b===null?"unplug":"insert"),Et.leads[M]=b,fn?.connected?.(M,b),ms()}});if(Zs(),Hi&&cd(Hi,El,dt),fn=null,Hi=e,El=t,dt=s,zt=i,Et=n,Ft=x,mt=y,Zn=f,Ol=h,El.push(dt.dispose),gd.visible=zt.id!=="01",ds.visible=!!zt.dual,kn.add(Hi),qs(Hi,!0),zt.guided){fn=GM(d);let M=fn;h.onClose(()=>M.taskRead?.()),El.push(M.dispose),fn.setActive(!0)}xd.replaceChildren(),Vi(!0),dd=null,ps=null,ms(),qt.shadowMap.needsUpdate=!0,ia=!1,Wi=!0,HM.querySelector("span").textContent=(zt.guided?"\u84DD\u7BB1 \xB7 \u5F15\u5BFC\u6A21\u5F0F":zt.mode==="case"?"\u771F\u5B9E\u5B9E\u9A8C\u7BB1 \xB7 \u81EA\u7531\u6A21\u5F0F":"\u6559\u5B66\u5B9E\u8BAD\u677F")+" \xB7 \u5B9E\u9A8C "+zt.id+" \xB7 "+zt.title,$n("\u70B9\u51FB\u4EEA\u5668\u9760\u8FD1 \xB7 \u5DE6\u952E\u62D6\u52A8 \xB7 J \u8BB0\u5F55\u8868 \xB7 T \u5B9E\u9A8C\u8BB2\u4E49",5500),ad||(ad=new Promise(M=>requestAnimationFrame(()=>setTimeout(M,200))).then(VM));let g=Hi,m=dt;ad.then(()=>{if(g===Hi)return sm($r,M=>{if(g!==Hi){cd(M,[],null);return}g.add(M),qs(M,!1),Pt()},i)}).catch(M=>console.warn("\u5B9E\u9A8C\u9648\u8BBE\u52A0\u8F7D\u5931\u8D25",M))}catch(r){throw cd(e,t,s),s?.dispose(),r}finally{od=!1}}function GM(i){let e=new Map(dt.targets.map(u=>[u.id,u])),t=new Dt,n=new cs,s=new D,r,o=u=>{let f=yi.get(u);if(!f?.length)return null;t.makeEmpty();for(let h of f)Pl(h)&&t.expandByObject(h);return t.getCenter(new D)},a=zt.id==="09"&&dt.setPatch?{snapshot:()=>({state:structuredClone(Et),caseState:dt.snapshotCase(),device:Ft.snapshotGuide(),focused:si}),restore(u,f=!1){Zs(),gs.clear(),mt.cancel(),Object.assign(Et,structuredClone(u.state),{realCaseRevision:Et.realCaseRevision});for(let[h,d]of Object.entries(Et.leads))mt.setConnection(h,d,!1);Ft.restoreGuide(u.device),dt.restoreCase(u.caseState),ms(),f&&(u.focused==="record"?fd():u.focused?na(u.focused):Vi())},get busy(){return mt.connecting},get ready(){return dt.solverReady!==!1},get casePower(){return dt.powered},apply(u,f){switch(f?.station&&["board","dmm","psu","gen","scope","millivolt"].includes(f.station)&&si!==f.station&&na(f.station),u.type){case"lead":return mt.setConnection(u.id,u.port);case"patch":return dt.setPatch(u.a,u.b,u.connected);case"casePower":return dt.setPower(u.enabled);case"setting":return Ft.setForGuide(u.key,u.value);case"adjust":return Ft.step(u.key,u.direction??1);case"device":return Ft.step(u.key,u.direction??1);default:return!1}}}:null,c=Lm({camera:nt,canvas:an,report:Zn,task:()=>Ol(),assist:a,lesson:zt.id==="01"?void 0:Tm(zt),read:()=>({state:Et,result:ps,casePower:dt.powered,held:mt.held,candidate:mt.candidate,focused:si,interacting:!!tn?.device,equivalent:dt.equivalent,terminal:dt.terminal,patchConnected:dt.hasPatch,portLabel:u=>e.get(u)?.label??u}),anchor:u=>{switch(u.type){case"port":return e.get(u.id)?.pos;case"lead":return mt.leadPosition(u.id);case"control":return Ft.controls.get(u.id)?.mesh.getWorldPosition(new D);case"display":return kn.getObjectByName("live display "+u.station)?.getWorldPosition(new D)??o(u.station);case"report":return Zn.surface.position;case"task":return i.getWorldPosition(new D)}},visible:(u,f)=>{s.copy(u).sub(nt.position),n.far=s.length()-.55,n.set(nt.position,s.normalize());for(let[h,d]of yi)if(!(h===f.station||["task","manual","chalk"].includes(h))&&n.intersectObjects(d,!1).some(x=>Pl(x.object)))return!1;return!0},focus:u=>u==="record"?fd():u==="home"?Vi():na(u),onTrace:u=>{let f=mt;clearTimeout(r),f.trace(u),Pt(),r=setTimeout(()=>{f.trace(null),Pt()},1750)}}),l=c.dispose;return c.dispose=()=>{clearTimeout(r),l()},c}function WM(i){let e=Number(gs.has("d"))-Number(gs.has("a")),t=Number(gs.has("w"))-Number(gs.has("s"));if(!e&&!t)return!1;vd();let n=Math.atan2(pn.x-nt.position.x,pn.y-nt.position.y),s=27*i/Math.hypot(e,t),{x:r,y:o,z:a}=nt.position,c=et.clamp(r+s*(Math.cos(n)*e+Math.sin(n)*t),-82,82),l=et.clamp(o+s*(-Math.sin(n)*e+Math.cos(n)*t),-120,26),u=dt?.supports?.[0];return u&&a<u.z+2&&Math.abs(c-u.x)<u.width/2+1&&Math.abs(l-u.y)<u.depth/2+1?!1:(pn.x+=c-r,pn.y+=l-o,nt.position.set(c,l,a),bn.copy(nt.position),en.copy(pn),c!==r||l!==o)}function XM(i){let e=WM(i);return Jn?(Jn(i,nt,pn)&&(Jn=null),Zr(),!0):(Math.abs(Xt-nt.fov)>.001&&(nt.fov=et.lerp(nt.fov,Xt,yd.matches?1:1-Math.exp(-i*17)),Math.abs(Xt-nt.fov)<.02&&(nt.fov=Xt),nt.updateProjectionMatrix(),e=!0),e&&Zr(),e)}function Km(){requestAnimationFrame(Km);let i=Math.min(NM.getDelta(),.067);if(!Wi||Gi.isContextLost())return;let e=XM(i);dt?.tick?.(i)&&Pt(),e&&!tn&&(xs={clientX:Md,clientY:bd}),qm();let t=dt?.chipHolder;t?.active&&(Vt.setFromCamera(Rl,nt),t.update(i,Vt.ray)&&Pt());let n=mt?.moving;if(!ld&&!e&&!n){fn?.frame?.(performance.now());return}Vt.setFromCamera(Rl,nt),n&&mt.update(i,Vt),fn?.frame?.(performance.now(),!0),qt.render(kn,nt),!ia&&mt&&qt.info.render.calls>0&&!Gi.isContextLost()&&(ia=!0,window.dispatchEvent(new CustomEvent("benchpainted",{detail:zt.id})),Wm&&(document.title="\u5B9E\u9A8C "+zt.id+(zt.mode==="case"?" \u5B9E\u9A8C\u7BB1":"")+" \u5DF2\u51FA\u56FE \xB7 "+Nl)),ld=!1}Km();window.BenchGame={adapter:Nl,get course(){return zt},get state(){return Et},get ready(){return Wi&&ia},get roomReady(){return Vm},get dressingDone(){return Gm},get renderInfo(){return qt.info.render},get gpuMemory(){return{...qt.info.memory}},get focused(){return si},get settled(){return!Jn&&Math.abs(nt.fov-Xt)<.02},refresh:ms,get result(){return ps},get report(){return Zn},focusReport:fd,focus:na,home:Vi,camera:nt,scene:kn,raycaster:Vt,get model(){return Ks},get leads(){return mt},get devices(){return Ft},get guide(){return fn}};export{KT as enter,qT as pause};
/*! Bundled license information:

three/build/three.core.js:
three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2026 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
