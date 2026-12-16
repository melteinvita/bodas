/* Guest demo only: not authenticated, no data leaves the browser. */
(()=>{
 const form=document.querySelector('#bg-rsvp-form'), box=document.querySelector('#bg-companions');
 const saved=new Map();
 const add=(name,label,tag,items=[])=>{const l=document.createElement('label'), el=document.createElement(tag);l.textContent=label;el.name=name;el.required=tag==='select';if(tag==='select'){for(const [v,t] of items){const o=new Option(t,v);el.add(o)}}else el.maxLength=500;el.value=saved.get(name)||'';el.oninput=()=>saved.set(name,el.value);l.append(el);return l};
 const extend=()=>{for(const child of [...box.children]){if(child.tagName!=='LABEL')continue;const input=child.querySelector('input');if(!input)continue;const i=input.name.split('_').at(-1);const card=document.createElement('fieldset');card.className='bg-companion-card';const legend=document.createElement('legend');legend.textContent='Acompañante '+(Number(i)+1);card.append(legend);child.replaceWith(card);card.append(child,add('companion_menu_'+i,'Menú','select',[['','Selecciona el menú'],['general','General'],['vegetariano','Vegetariano'],['vegano','Vegano'],['infantil','Infantil']]),add('companion_allergies_'+i,'Alergias o intolerancias','textarea'));}};
 form.elements.companions.addEventListener('change',extend);extend();
 for(const a of document.querySelectorAll('#inside img'))if(!a.hasAttribute('alt'))a.alt='';
 for(const id of ['bg-rsvp-form','bg-song','bg-message']){const f=document.getElementById(id);const out=f.querySelector('output');if(out){out.setAttribute('role','status');out.setAttribute('aria-live','polite')}}
 // The calendar is an actual file rather than a navigation to a data URL.
 const calendar=document.querySelector('#bg-calendar');if(calendar)calendar.setAttribute('download','boda-olivia-william-demo.ics');
})();
