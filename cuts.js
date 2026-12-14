(() => {
  const films = {
    social:{
      name:'Social cut', poster:1,
      note:'I saved the cat for the last few seconds so the scale of the bite becomes the joke.',
      shots:[[0,'Shadow'],[6,'Bite'],[9,'Sleeve'],[12,'Reveal']]
    },
    campaign:{
      name:'Campaign film', poster:0,
      note:'I let the viewer see the damage first. The sleeve appears when the drawer opens, about nine seconds in.',
      shots:[[0,'Damage'],[9,'Sleeve'],[19,'Detail'],[22,'Reaction']]
    }
  };
  const $=s=>document.querySelector(s);
  const player=$('#player'), watch=$('#watch'), theatre=$('.theatre'), rail=$('.shot-list');
  const buttons=[...document.querySelectorAll('.cuts button')];
  let key='social', mode='idle', sequence=0, audioMuted=false;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  function paint(){
    const film=films[key];
    player.setAttribute('aria-label','Cat Proof '+film.name.toLowerCase());
    watch.setAttribute('aria-label','Play the '+film.name.toLowerCase()+' from the start');
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.file===key)));
    $('#cut-name').textContent=film.name;
    $('#cut-note').textContent=film.note;
    rail.replaceChildren(...film.shots.map(([time,label],i)=>{
      const b=document.createElement('button');
      b.type='button';
      const stamp='0:'+String(time).padStart(2,'0');
      b.setAttribute('aria-label','Play '+label.toLowerCase()+' at '+time+' seconds');
      b.innerHTML='<img alt="" src="assets/'+key+'-'+i+'.jpg"><span><b>'+label+'</b><small>'+stamp+'</small></span>';
      b.addEventListener('click',()=>play(key,time));
      return b;
    }));
    mark();
  }
  function mark(){
    const t=player.currentTime;
    films[key].shots.forEach(([start],i,arr)=>{
      const on=mode!=='idle' && t>=start && (i+1===arr.length||t<arr[i+1][0]);
      if(on)rail.children[i].setAttribute('aria-current','true');
      else rail.children[i].removeAttribute('aria-current');
    });
  }
  function idle(){
    ++sequence;
    mode='idle';
    player.pause();
    player.controls=false;
    player.muted=audioMuted;
    watch.hidden=false;
    theatre.classList.remove('hovering');
    player.preload='none';
    player.load();
    mark();
  }
  function play(id,when=0,preview=false){
    const attempt=++sequence;
    player.pause();
    mode=preview?'preview':'watch';
    if(id!==key){
      key=id;
      player.poster='assets/'+id+'-'+films[id].poster+'.jpg';
      player.src='assets/'+id+'.mp4';
      paint();
    }
    player.controls=!preview;
    watch.hidden=!preview;
    theatre.classList.toggle('hovering',preview);
    player.muted=preview||audioMuted;
    player.currentTime=when;
    const task=player.play();
    if(task)task.catch(()=>{
      if(sequence!==attempt)return;
      if(preview)idle();
      else {
        player.controls=true;
        $('#cut-note').textContent='Use the player controls to start the film.';
      }
    });
    if(!preview)$('#cut-note').textContent=films[id].note;
    mark();
  }
  buttons.forEach(b=>b.addEventListener('click',()=>play(b.dataset.file)));
  watch.addEventListener('click',()=>{play(key);player.focus({preventScroll:true})});
  theatre.addEventListener('pointerenter',e=>{
    if(e.pointerType==='mouse'&&!reduce.matches&&mode==='idle'&&!document.hidden)play(key,0,true);
  });
  function stopPreview(){if(mode==='preview')idle()}
  function pause(){stopPreview();player.pause()}
  theatre.addEventListener('pointerleave',stopPreview);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stopPreview()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.addEventListener('pagehide',pause);
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)pause()}).observe(theatre);
  player.addEventListener('volumechange',()=>{if(mode==='watch')audioMuted=player.muted});
  player.addEventListener('timeupdate',mark);
  player.addEventListener('ended',idle);
  $('#jump').addEventListener('click',()=>{
    theatre.scrollIntoView({block:'center',behavior:'instant'});
    play('campaign',19);
    player.focus({preventScroll:true});
  });
  const dialog=$('#gallery');
  document.querySelectorAll('[data-name]').forEach(a=>a.addEventListener('click',e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!dialog.showModal)return;
    e.preventDefault();
    pause();
    $('#gallery-label').textContent=a.dataset.name;
    const img=$('#gallery img');
    img.alt=a.querySelector('img')?.alt||'The coiled cable sleeve on a light floor';
    img.src=a.href;
    dialog.showModal();
  }));
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>$('#gallery img').removeAttribute('src'));
  paint();
  player.controls=false;
  watch.hidden=false;
})();
