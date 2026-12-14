(() => {
 const $=s=>document.querySelector(s);
 const views=[...document.querySelectorAll('.switch button')];
 function changeView(which){
   views.forEach((btn,i)=>{
     btn.setAttribute('aria-pressed',String(i===which));
     document.getElementById(btn.getAttribute('aria-controls')).hidden=i!==which;
   });
 }
 views.forEach((btn,i)=>{
   btn.addEventListener('click',()=>changeView(i));
   btn.addEventListener('keydown',e=>{
     if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;
     e.preventDefault();
     const next=(i+(e.key==='ArrowRight'?1:-1)+views.length)%views.length;
     changeView(next);
     views[next].focus();
   });
 });
 const details=$('#evidence'), large=$('#lightbox');
 function modal(dialog,event){
   if(!dialog.showModal || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return;
   event.preventDefault();dialog.showModal();dialog.scrollTop=0;
 }
 document.querySelectorAll('.numbers,.proof').forEach(btn=>btn.addEventListener('click',e=>modal(details,e)));
 details.querySelector('.read').addEventListener('click',()=>details.close());
 document.querySelectorAll('.zoom').forEach(link=>link.addEventListener('click',event=>{
   const description=link.dataset.description || link.querySelector('img').alt;
   large.querySelector('img').src=link.href;
   large.querySelector('img').alt=description;
   $('#legend').textContent=description;
   modal(large,event);
 }));
 for(const d of [details,large])d.addEventListener('click',e=>{
   const r=d.getBoundingClientRect();
   if(e.target===d&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))d.close();
 });
 const subtotal=$('#subtotal'), rates=[...document.querySelectorAll('.rates button')];
 let rate=15;
 function money(cents){return 'CA$'+(cents/100).toFixed(2)}
 function render(){
   const value=Number(subtotal.value);
   rates.forEach(btn=>btn.setAttribute('aria-pressed',String(Number(btn.dataset.rate)===rate)));
   $('#amount').value=money(value);
   subtotal.setAttribute('aria-valuetext',money(value));
   $('#gap').textContent=value<5000?'Add '+money(5000-value)+' to unlock '+rate+'% off.':rate+'% off unlocked. You save '+money(Math.round(value*rate/100))+'.';
 }
 subtotal.addEventListener('input',render);
 rates.forEach(btn=>btn.addEventListener('click',()=>{rate=Number(btn.dataset.rate);render()}));
 $('#threshold').addEventListener('click',()=>{subtotal.value=5000;render()});
 $('#reset').addEventListener('click',()=>{rate=15;subtotal.value=1799;render()});
 render();
})();
