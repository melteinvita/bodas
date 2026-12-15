/* Essence only. One editorial SVG for preview and the downloadable PNG. */
(()=>{
  const button=document.querySelector('#save-keepsake'),status=document.querySelector('#keepsake-status'),img=document.querySelector('.keepsake-art img');
  const first=document.querySelector('#firstName').textContent.trim(),second=document.querySelector('#secondName').textContent.trim().replace(/^&\s*/,'');
  const date=document.querySelector('#weddingDate').textContent.trim();
  const initials=[first,second].map(s=>Array.from(s)[0]||'');
  const title=document.querySelector('.keepsake-type strong');
  title.replaceChildren(document.createTextNode(first+' &'),document.createElement('br'),document.createTextNode(second+'.'));
  document.querySelector('.keepsake-type span').textContent=date.toUpperCase();
  const context=document.createElement('canvas').getContext('2d');
  const ns='http://www.w3.org/2000/svg';
  let activeUrl;
  function fit(){
    for(let size=112;size>=24;size-=2){
      context.font=size+'px Georgia';
      function wrap(value){
        const lines=[];let line='';
        for(const word of value.split(/\s+/)){
          const joined=line?line+' '+word:word;
          if(context.measureText(joined).width<=860){line=joined;continue}
          if(line){lines.push(line);line=''}
          for(const ch of Array.from(word)){
            if(line&&context.measureText(line+ch).width>860){lines.push(line);line=''}
            line+=ch;
          }
        }
        if(line)lines.push(line);return lines;
      }
      const a=wrap(first),b=wrap(second),lineHeight=size*1.1,ampHeight=size*.78;
      const height=(a.length+b.length)*lineHeight+ampHeight;
      if(height<=425||size===24)return {size,a,b,lineHeight,ampHeight,height};
    }
  }
  function artwork(){
    const en=document.documentElement.lang==='en',val=document.documentElement.lang==='ca-ES-valencia';
    const svg=document.createElementNS(ns,'svg');
    function node(tag,attrs={},value){
      const el=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));
      if(value!==undefined)el.textContent=value;svg.append(el);return el;
    }
    for(const [k,v] of Object.entries({xmlns:ns,width:1080,height:1350,viewBox:'0 0 1080 1350'}))svg.setAttribute(k,v);
    node('rect',{width:1080,height:1350,fill:'#723b3b'});
    node('rect',{x:42,y:42,width:996,height:1266,fill:'none',stroke:'#e1c49b','stroke-width':2});
    node('rect',{x:54,y:54,width:972,height:1242,fill:'none',stroke:'#e1c49b','stroke-width':.8});
    const text=(x,y,s,size,extra={})=>node('text',{x,y,fill:'#fff6e8','text-anchor':'middle','font-family':'Georgia, serif','font-size':size,...extra},s);
    const small=(x,y,s,size)=>text(x,y,s,size,{'font-family':'Arial, sans-serif','letter-spacing':4,fill:'#e1c49b'});
    small(540,148,en?'A DAY TO REMEMBER':val?'UN DIA PER RECORDAR':'UN DÍA PARA RECORDAR',26);
    for(const r of [142,132])node('ellipse',{cx:540,cy:358,rx:r,ry:r+15,fill:'none',stroke:'#e1c49b','stroke-width':r===142?1.8:1});
    node('path',{d:'M511 445L570 271',fill:'none',stroke:'#e1c49b','stroke-width':1.5});
    text(478,352,initials[0],92,{'font-style':'italic',fill:'#e1c49b'});
    text(602,407,initials[1],92,{'font-style':'italic',fill:'#e1c49b'});
    const f=fit();let y=783-f.height/2+f.size*.78;
    for(const line of f.a){text(540,y,line,f.size);y+=f.lineHeight}
    text(540,y-f.size*.12,'&',f.size*.58,{'font-style':'italic',fill:'#e1c49b'});
    y+=f.ampHeight;
    for(const line of f.b){text(540,y,line,f.size);y+=f.lineHeight}
    node('path',{d:'M410 1080H670',stroke:'#e1c49b','stroke-width':1.3});
    small(540,1142,date.toUpperCase(),30);
    text(540,1210,en?'Our story continues.':val?'Una història que continua.':'Una historia que continúa.',33,{'font-style':'italic'});
    return new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'});
  }
  function refresh(){
    const previous=activeUrl;
    activeUrl=URL.createObjectURL(artwork());img.src=activeUrl;
    if(previous)URL.revokeObjectURL(previous);
  }
  refresh();
  document.addEventListener('mel-language-change',()=>queueMicrotask(refresh));
  button.addEventListener('click',async()=>{
    if(button.disabled)return;button.disabled=true;
    const en=document.documentElement.lang==='en',val=document.documentElement.lang==='ca-ES-valencia';
    status.textContent=en?'Preparing the keepsake…':val?'Preparant el record…':'Preparando el recuerdo…';
    try{
      await img.decode();const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1350;
      canvas.getContext('2d').drawImage(img,0,0,1080,1350);
      const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('PNG');
      const file=new File([blob],'postal-melteinvita.png',{type:'image/png'});
      if(navigator.canShare?.({files:[file]})&&navigator.share){
        try{await navigator.share({files:[file]});status.textContent=en?'Keepsake ready.':val?'Postal preparada.':'Postal preparada.';return}
        catch(e){if(e.name==='AbortError'){status.textContent='';return}}
      }
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),15000);
      status.textContent=en?'Keepsake ready to save.':val?'Postal preparada per guardar.':'Postal preparada para guardar.';
    }catch{status.textContent=en?'Could not prepare the keepsake. Try again.':val?'No s’ha pogut preparar la postal. Torna-ho a provar.':'No se pudo preparar la postal. Prueba de nuevo.'}
    finally{button.disabled=false}
  });
})();
