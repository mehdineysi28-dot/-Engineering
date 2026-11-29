import * as THREE from 'three';
import './style.css';

const mount = document.querySelector('#avatar3d');
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
camera.position.set(0, 0.15, 6.8);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
renderer.outputColorSpace = THREE.SRGBColorSpace;
mount.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xb9d8ff, 0x182033, 2.0));
const key = new THREE.DirectionalLight(0xffffff, 3.2); key.position.set(3, 4, 5); scene.add(key);
const rim = new THREE.PointLight(0x5c9dff, 28, 12); rim.position.set(-3, 1, -2); scene.add(rim);
const avatar = new THREE.Group(); scene.add(avatar);
const mat = (color, roughness=.55, metalness=.05) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const skin = mat(0xd99b78), dark = mat(0x17243a), hair = mat(0x171b27), shirt = mat(0x243b5a), white = mat(0xf4f7ff), iris = mat(0x4ca9d8), gold = mat(0xd4a96b,.3,.5);
function sphere(parent, x,y,z,sx,sy,sz,material){const m=new THREE.Mesh(new THREE.SphereGeometry(1,32,24),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);parent.add(m);return m;}
function cylinder(parent,x,y,z,rt,rb,h,material){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,24),material);m.position.set(x,y,z);parent.add(m);return m;}
// shoulders and upper body
sphere(avatar,0,-1.23,0,1.08,.82,.48,shirt);
sphere(avatar,0,-.55,0,.32,.42,.3,skin);
const collar=cylinder(avatar,0,-.93,.02,.23,.34,.22,dark); collar.rotation.x=Math.PI/2;
// head and ears
const head=new THREE.Group(); head.position.set(0,.55,0); avatar.add(head);
sphere(head,0,0,0,.72,.91,.61,skin);
sphere(head,0,.55,-.02,.75,.48,.62,hair);
sphere(head,-.54,.18,.01,.16,.25,.13,skin); sphere(head,.54,.18,.01,.16,.25,.13,skin);
// hair fringe
sphere(head,-.3,.52,.45,.36,.19,.19,hair); sphere(head,.08,.59,.48,.4,.18,.16,hair); sphere(head,.39,.45,.43,.25,.2,.17,hair);
// eyes with lids
const eyes=[];
for(const x of [-.27,.27]){sphere(head,x,.13,.535,.115,.12,.045,white);const e=sphere(head,x,.13,.58,.055,.07,.025,iris);eyes.push(e);sphere(head,x,.13,.602,.025,.04,.012,dark);}
sphere(head,0,-.03,.59,.07,.12,.07,skin);
const mouth=sphere(head,0,-.31,.545,.14,.025,.025,mat(0x7d3440));
for(const x of [-.9,.9]){const arm=cylinder(avatar,x,-1.3,0,.18,.14,.95,shirt);arm.rotation.z=x<0?-.22:.22;sphere(avatar,x*1.03,-1.78,.02,.16,.18,.16,skin);}
const badge=sphere(avatar,-.42,-1.12,.46,.095,.095,.035,gold);
function resize(){const w=mount.clientWidth,h=mount.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(mount);resize();
let t=0, talking=false, listening=false;
window.setNeelState=(s)=>{talking=s==='speaking';listening=s==='listening';document.querySelector('#avatarState').textContent= listening?'در حال گوش دادن':talking?'در حال صحبت':'آماده گفتگو';mount.classList.toggle('listening',listening);};
function animate(){requestAnimationFrame(animate);t+=.016;avatar.position.y=Math.sin(t*1.5)*.045;avatar.rotation.y=Math.sin(t*.55)*.13+(listening?-.12:0);head.rotation.y=Math.sin(t*.8)*.08;head.rotation.x=Math.sin(t*.65)*.025;const blink=(Math.sin(t*1.7)>0.994)?0.12:1;eyes.forEach(e=>e.scale.y=.07*blink);mouth.scale.y=talking?(.035+Math.abs(Math.sin(t*12))*.07):.025;renderer.render(scene,camera);}
animate();

const messages=document.querySelector('#messages'), form=document.querySelector('#chatForm'), input=document.querySelector('#prompt');
function addMessage(text,who='user'){const el=document.createElement('article');el.className='message '+who;const av=document.createElement('div');av.className='message-avatar';av.textContent=who==='neel'?'N':'شما';const body=document.createElement('div');const name=document.createElement('b');name.textContent=who==='neel'?'نیل':'شما';const p=document.createElement('p');p.textContent=text;body.append(name,p);el.append(av,body);messages.append(el);messages.scrollTop=messages.scrollHeight;}
function localReply(q){if(/سلام|درود/.test(q))return 'سلام! خوشحالم که گفتگو رو شروع کردیم. دوست داری از چه موضوعی شروع کنیم؟';if(/عمران|سازه|فونداسیون|پی|نقشه/.test(q))return 'برای بررسی مهندسی، مسئله رو مرحله‌به‌مرحله مشخص می‌کنیم: اول نوع سازه و هدف، بعد نقشه یا اطلاعات موجود، و در نهایت فرضیات و محاسبات. توجه کن که در این نسخه هنوز موتور هوش مصنوعی و محاسبات مهندسی متصل نیست.';if(/انگلیسی|زبان/.test(q))return 'برای شروع زبان، می‌تونیم هر روز چند واژه و جمله کاربردی تمرین کنیم. این نسخه فعلاً پاسخ‌های پایه و نمایشی دارد و هنوز مدل مکالمه هوشمند به آن وصل نشده.';return 'پیامت دریافت شد. رابط نیل و گفتار در این نسخه آزمایشی فعال‌اند، اما هنوز مدل هوش مصنوعی آنلاین یا آفلاین به هسته متصل نشده است؛ بنابراین نمی‌خواهم پاسخ ساختگی را به‌عنوان پاسخ هوشمند جا بزنم.';}
form.addEventListener('submit',e=>{e.preventDefault();const q=input.value.trim();if(!q)return;addMessage(q);input.value='';window.setNeelState('thinking');setTimeout(()=>{const a=localReply(q);addMessage(a,'neel');window.setNeelState('idle');if('speechSynthesis'in window){const u=new SpeechSynthesisUtterance(a);u.lang='fa-IR';u.rate=.96;u.onstart=()=>window.setNeelState('speaking');u.onend=()=>window.setNeelState('idle');speechSynthesis.cancel();speechSynthesis.speak(u);}},350);});
document.querySelectorAll('[data-prompt]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.prompt;form.requestSubmit();}));
document.querySelector('#micBtn').addEventListener('click',()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){addMessage('مرورگر فعلی از تشخیص گفتار پشتیبانی نمی‌کند. می‌توانی از صفحه‌کلید صوتی گوشی استفاده کنی.','neel');return;}const rec=new SR();rec.lang='fa-IR';rec.interimResults=false;rec.onstart=()=>window.setNeelState('listening');rec.onresult=e=>{input.value=e.results[0][0].transcript;window.setNeelState('idle');form.requestSubmit();};rec.onerror=()=>window.setNeelState('idle');rec.onend=()=>window.setNeelState('idle');rec.start();});
document.querySelector('#photoInput').addEventListener('change',e=>{const f=e.target.files?.[0];if(!f)return;const url=URL.createObjectURL(f);const box=document.querySelector('#photoPreview');box.hidden=false;box.replaceChildren();const img=document.createElement('img');img.src=url;img.alt='تصویر انتخاب‌شده';const label=document.createElement('span');label.textContent='تصویر انتخاب شد؛ تحلیل هوشمند تصویر هنوز فعال نیست.';box.append(img,label);});
let deferred;const install=document.querySelector('#installBtn');window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;install.hidden=false;});install.addEventListener('click',async()=>{if(!deferred)return;deferred.prompt();await deferred.userChoice;deferred=null;install.hidden=true;});
if('serviceWorker'in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
