import {PAGES_DATA,PAGE_RENDERERS,appShell,ROLES,setCurrentRole} from './pages.js';
import {toast} from './components.js';
const SESSION_KEY='bloomiq-ui-preview-v2';

// ===== TEMPORARY DEMO LOGIN BLOCK — REMOVE AFTER WEBSITE REVIEW =====
// Frontend-only access for reviewing the static UI. This is NOT production authentication.
const TEMP_DEMO_LOGIN = {
  enabled: true,
  email: 'admin@bloomiq.com',
  password: 'Password@123'
};
function isTemporaryDemoLogin(email, password) {
  return TEMP_DEMO_LOGIN.enabled &&
    email.toLowerCase() === TEMP_DEMO_LOGIN.email &&
    password === TEMP_DEMO_LOGIN.password;
}
// ===== END TEMPORARY DEMO LOGIN BLOCK =====
// Preview-only session. Production must use the authenticated user and role returned by the backend; the server must enforce every permission.
export function readSession(){try{return JSON.parse(sessionStorage.getItem(SESSION_KEY)||'null')}catch{return null}}
export function writeSession(role){sessionStorage.setItem(SESSION_KEY,JSON.stringify({role,authenticated:true}));setCurrentRole(role)}
export function clearSession(){sessionStorage.removeItem(SESSION_KEY)}
export function canAccess(page,role){return page.public||Boolean(ROLES[role]?.pages.includes(page.id))}
export function resolveRoute(){const path=decodeURIComponent(location.hash.replace(/^#/, '')||'/sign-in');return PAGES_DATA.find(p=>p.path===path)||PAGES_DATA.find(p=>p.id===28)}
export function navigate(path){if(location.hash!==`#${path}`)location.hash=path}
export function render(){let page=resolveRoute(),session=readSession();if(!page.public&&!session?.authenticated){navigate('/sign-in');return}if(session?.role)setCurrentRole(session.role);if(!canAccess(page,session?.role)){page=PAGES_DATA.find(p=>p.id===28)}const view=PAGE_RENDERERS[page.id]?.()||'';document.title=`${page.label} | BloomIQ`;const root=document.querySelector('#app');root.innerHTML=[1,2,3,28].includes(page.id)?view:appShell(page,view);root.querySelector('main')?.setAttribute('id','main-content');root.querySelectorAll('a,button,input,textarea').forEach((el,i)=>{if(!el.dataset.testid&&(['button','submit'].includes(el.type)||el.matches('a[data-page]')))el.dataset.testid=el.matches('a')?'nav-link':`control-${i}`});document.querySelector('.sidebar')?.setAttribute('aria-label','Workspace sidebar');bindPageEvents(page)}
function bindPageEvents(page){document.querySelectorAll('[data-go]').forEach(el=>el.addEventListener('click',()=>{const target=PAGES_DATA.find(p=>p.id===Number(el.dataset.go));if(target)navigate(target.path)}));document.querySelectorAll('[data-action]').forEach(el=>el.addEventListener('click',()=>{const a=el.dataset.action;if(a==='logout'){clearSession();navigate('/sign-in')}else if(a==='collapse')document.body.classList.toggle('sidebar-collapsed');else if(a==='open-mobile'){const s=document.querySelector('#sidebar');s?.classList.add('mobile-open');document.querySelector('#sidebarBackdrop')?.classList.add('active');s?.querySelector('a')?.focus()}else if(a==='close-mobile'||a==='close-mobile'){document.querySelector('#sidebar')?.classList.remove('mobile-open');document.querySelector('#sidebarBackdrop')?.classList.remove('active')}else toast(a==='notifications'?'Notifications will appear when the backend notification service is connected.':'This action will connect to the existing backend.')}));
 document.querySelectorAll('[data-custom-select]').forEach(root=>{const trigger=root.querySelector('[data-select-trigger]'),menu=root.querySelector('.custom-select-menu'),value=root.querySelector('.custom-select-value'),label=root.querySelector('[data-select-label]');const opts=[...root.querySelectorAll('[data-select-option]')];function close(){menu.hidden=true;trigger.setAttribute('aria-expanded','false')}function choose(i){const o=opts[i];if(!o)return;value.value=o.dataset.selectOption;label.textContent=o.textContent.trim();opts.forEach(x=>x.setAttribute('aria-selected',String(x===o)));close();trigger.focus()}trigger?.addEventListener('click',()=>{menu.hidden=!menu.hidden;trigger.setAttribute('aria-expanded',String(!menu.hidden));if(!menu.hidden)opts[0]?.focus()});opts.forEach((o,i)=>{o.tabIndex=-1;o.addEventListener('click',()=>choose(i));o.addEventListener('keydown',e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();opts[(i+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length]?.focus()}else if(e.key==='Enter'||e.key===' '){e.preventDefault();choose(i)}else if(e.key==='Escape'){close();trigger.focus()}})});trigger?.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();menu.hidden=false;trigger.setAttribute('aria-expanded','true');opts[0]?.focus()}})});
 document.querySelectorAll('form').forEach(form=>form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;if(form.id==='signInForm'){const email=form.elements.email.value.trim().toLowerCase();const password=form.elements.password.value;if(typeof isTemporaryDemoLogin==='function'&&isTemporaryDemoLogin(email,password)){// The temporary demo account represents an Administrator only. In production, use the role returned by the authenticated backend user record.
writeSession('preview');const destination=PAGES_DATA.find(p=>p.id===6);navigate(destination?.path||'/unauthorized')}else toast('Unable to sign in. Check your account details.')}else toast('Saved in preview only. Backend connection will be added by your teammate.')}));
 const file=document.querySelector('#materialFile');file?.addEventListener('change',()=>{const f=file.files?.[0],out=document.querySelector('#fileSelected');if(!f){out.textContent='No file selected.';return}if(f.type!=='application/pdf'&&!f.name.toLowerCase().endsWith('.pdf')){file.value='';out.textContent='Only PDF files are accepted.';toast('Please choose a PDF file.');return}if(f.size>10*1024*1024){file.value='';out.textContent='File exceeds the 10 MB limit.';toast('Maximum PDF size is 10 MB.');return}out.textContent=`${f.name} · ${(f.size/1024/1024).toFixed(2)} MB`;});
 document.querySelectorAll('[data-table-search]').forEach(input=>input.addEventListener('input',()=>{const table=input.closest('.content-panel')?.querySelector('table');if(table){const rows=[...table.tBodies[0].rows];rows.forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(input.value.toLowerCase()))}}));
 const search=document.querySelector('#globalSearch');search?.addEventListener('input',()=>document.querySelectorAll('.nav-link').forEach(a=>a.hidden=!!search.value&&!a.textContent.toLowerCase().includes(search.value.toLowerCase())));
}
window.addEventListener('hashchange',render);window.addEventListener('DOMContentLoaded',()=>{if(!location.hash)location.hash='#/sign-in';else render()});
