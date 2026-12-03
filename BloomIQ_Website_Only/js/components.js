export function escapeHtml(value=''){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));}
export function toast(message){const el=document.querySelector('#toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),3200)}
export function confirmAction(message){return window.confirm(message)}
export function tableSkeleton(rows=3){return `<div aria-label="Loading" class="table-state">${Array.from({length:rows},()=>'<div class="skeleton" style="margin:12px auto;max-width:90%"></div>').join('')}</div>`}
