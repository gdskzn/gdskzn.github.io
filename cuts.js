const player=document.querySelector('#player'),cuts=document.querySelectorAll('.cuts button');
const notes=['The 30-second film gives the damaged charger a close-up before introducing the sleeve.', 'The 18-second social cut opens on a shadow. The dinosaur turns a familiar pet problem into a visual joke.'];
cuts.forEach((button,index)=>button.addEventListener('click',()=>{
 if(button.getAttribute('aria-pressed')!=='true'){
  cuts.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  player.pause();
  player.poster='assets/'+button.dataset.frame+'.jpg';
  player.src='assets/'+button.dataset.file+'.mp4';
  player.setAttribute('aria-label',index?'Cat Proof social cut':'Cat Proof campaign film');
  document.querySelector('#cut-note').textContent=notes[index];
 }
 player.play().catch(()=>{});
}));
