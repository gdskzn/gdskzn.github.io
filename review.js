(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const products = ['Desk lamp','Storage bin','Tote bag','Garden hose','Phone stand','Bath mat','Cable sleeve','Lunch bag','Plant pot','Wall clock'];
  const colours = ['Black','White','Slate','Sand','Blue','Olive','Pink','Green','Red','Yellow'];
  const fields = ['Stock','Price','Description'];
  const money = cents => '$' + (cents / 100).toFixed(2);
  const display = (n, value) => n === 1 ? money(value) : String(value || (value === 0 ? '0' : 'Missing'));
  const codes = {held:'On hold',fixed:'Corrected',ok:'Matched',pending:'Needs review'};
  const items = Array.from({length:100}, (_,i) => {
    const name = products[i%10], colour = colours[Math.floor(i/10)];
    const source = [12+i%23, i === 0 ? 1499 : 999+(i%14)*200, name+', '+colour.toLowerCase()];
    return {sku:'DEMO-'+String(i+1).padStart(3,'0'), name, source, draft:source.slice()};
  });
  // Deliberately seeded sample errors, one per affected record. Prices are integer cents.
  items[0].draft[1] = 14990;
  items[14].draft[0] = -3;
  items[38].draft[2] = 'Plant pot, blue';
  items[56].draft[2] = '';
  items[93].draft[0] = 31;

  const tests = [v => Number.isInteger(v) && v>=0, v => Number.isInteger(v) && v>0, v => v.trim().length>0];
  for (const row of items) row.invalid = tests.findIndex((check,i) => !check(row.draft[i]));
  for (const row of items) {
    row.mismatch = row.invalid < 0 ? row.draft.findIndex((v,i) => v!==row.source[i]) : -1;
    row.flag = Math.max(row.invalid,row.mismatch);
  }
  const queue = items.filter(row=>row.flag>=0);
  const history = [];
  const out = r => r.status==='fixed' ? r.source : r.draft;
  const ready = r => r.status==='fixed'||r.status==='ok';
  const toggle = (el, show) => {el.hidden=!show;};
  byId('valid-count').textContent = queue.filter(r=>r.invalid>=0).length;
  byId('diff-count').textContent = queue.filter(r=>r.mismatch>=0).length;

  function renderTable(){
    if (byId('catalogue').hidden) return;
    const filter=byId('filter').value;
    const rows=items.filter(r=>filter==='all'||(filter==='ready' ? ready(r) : r.status===filter));
    byId('rows').innerHTML=rows.map(r=>{
      const v=out(r);
      return '<tr><td>'+r.sku+'</td><td>'+(v[2]||'Missing')+'</td><td>'+v[0]+'</td><td>'+money(v[1])+'</td><td class="'+r.status+'">'+codes[r.status]+'</td></tr>';
    }).join('')||'<tr><td colspan="5">No products match this filter.</td></tr>';
  }
  function render(action=''){
    const active=queue[history.length], remaining=queue.length-history.length;
    byId('remaining').textContent=remaining;
    byId('undo').disabled=!history.length;
    document.querySelector('.progress span').style.width=(100*history.length/queue.length)+'%';
    for(const selector of ['.question','.decision']) toggle(document.querySelector(selector),!!active);
    toggle(byId('finished'),!active);
    if(active){
      const r=active, f=r.flag;
      byId('sku').textContent=r.sku+'   /   '+(r.invalid>=0?'Invalid field':'Source mismatch');
      byId('item').textContent=r.name;
      byId('reason').textContent=r.invalid>=0 ? ['Stock can’t be negative.','The price must be positive.','The description is missing.'][f] :
        ['The draft offers more units than the catalogue shows.','The draft price is ten times the catalogue price.','The draft lists a different colour.'][f];
      byId('pair').innerHTML=fields.map((name,i)=>'<tr'+(i===f?' class="flag"':'')+'><th scope="row">'+name+'</th><td>'+display(i,r.draft[i])+'</td><td>'+display(i,r.source[i])+'</td></tr>').join('');
      byId('announce').textContent=action+' '+remaining+' left. '+r.name+'. '+byId('reason').textContent+' Draft '+display(f,r.draft[f])+'. Catalogue '+display(f,r.source[f])+'.';
    } else {
      const fixed=history.filter(r=>r.status==='fixed').length, held=history.length-fixed;
      byId('result').textContent=items.filter(ready).length+' products ready for export';
      byId('summary').textContent=(items.length-queue.length)+' matched the catalogue. You corrected '+fixed+' and held back '+held+'. Only ready products go into the sample file.';
      byId('announce').textContent=byId('result').textContent+'. '+byId('summary').textContent;
      byId('download').focus({preventScroll:true});
    }
    renderTable();
  }
  function decide(status){
    const current=queue[history.length];
    if(!current) return;
    current.status=status;
    history.push(current);
    render(current.name+(status==='fixed'?' corrected.':' held.'));
  }
  function reset(){
    items.forEach(r=>r.status=r.flag<0?'ok':'pending');
    history.length=0;
    byId('filter').value='all';
    byId('catalogue').hidden=true;
    byId('browse').setAttribute('aria-expanded','false');
    byId('browse').textContent='View all 100 rows';
    render();
  }
  byId('correct').onclick=()=>decide('fixed');
  byId('hold').onclick=()=>decide('held');
  byId('reset').onclick=()=>{reset();byId('correct').focus({preventScroll:true})};
  byId('undo').onclick=()=>{
    if(!history.length)return;
    history.pop().status='pending';
    render('Undone.');
    byId('correct').focus({preventScroll:true});
  };
  byId('filter').onchange=renderTable;
  byId('browse').onclick=()=>{
    const show=byId('catalogue').hidden;
    toggle(byId('catalogue'),show);
    byId('browse').setAttribute('aria-expanded',String(show));
    byId('browse').textContent=show?'Hide catalogue':'View all 100 rows';
    renderTable();
  };
  byId('download').onclick=()=>{
    if(history.length!==queue.length) return;
    const rows=items.filter(ready);
    const csv=['SKU,Stock,Price_CAD,Description',...rows.map(r=>{
      const [qty,cents,desc]=out(r);
      return [r.sku,qty,(cents/100).toFixed(2),'"'+desc.replaceAll('"','""')+'"'].join(',');
    })].join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    a.download='Guangda-Liu-Sample-'+rows.length+'-products.csv';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  };
  reset();
  document.querySelector('.bench').hidden=false;
})();
