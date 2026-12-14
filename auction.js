(() => {
  document.querySelectorAll('.switcher').forEach(group=>{
    const buttons=[...group.querySelectorAll('button')];
    function choose(index){
      buttons.forEach((button,i)=>{
        button.setAttribute('aria-pressed',String(i===index));
        document.getElementById(button.getAttribute('aria-controls')).hidden=i!==index;
      });
    }
    buttons.forEach((button,i)=>{
      button.addEventListener('click',()=>choose(i));
      button.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
        e.preventDefault();
        const index=(i+buttons.length+(e.key==='ArrowLeft'?-1:1))%buttons.length;
        choose(index);
        buttons[index].focus();
      });
    });
  });
  const dialog=document.getElementById('original');
  for (const link of document.querySelectorAll('.source-chart,.chart-link')) {
    link.addEventListener('click',event=>{
      if(!dialog.showModal||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      dialog.showModal();
    });
  }
  dialog.addEventListener('click',event=>{
    const box=dialog.getBoundingClientRect();
    if(event.target===dialog&&(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom))dialog.close();
  });
})();
