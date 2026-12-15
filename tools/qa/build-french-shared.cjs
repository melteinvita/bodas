const fs=require('node:fs');
function frenchSharedCSS(source){
  // Conservative top-level CSS parser. Only remove a qualified rule if every
  // selector begins with a mutually exclusive, non-French body theme class.
  const allowed=new Set(['french-romance','sobre']);
  function scan(s,start,targets){
    let quote='',round=0,square=0,brace=0;
    for(let i=start;i<s.length;i++){
      const c=s[i],n=s[i+1];
      if(quote){if(c==='\\')i++;else if(c===quote)quote='';continue;}
      if(c==='/'&&n==='*'){const end=s.indexOf('*/',i+2);if(end<0)throw Error('unterminated CSS comment');i=end+1;continue;}
      if(c==='"'||c==="'"){quote=c;continue;}
      if(c==='\\'){i++;continue;}
      if(!round&&!square&&!brace&&targets.includes(c))return i;
      if(c==='(')round++;else if(c===')')round--;
      else if(c==='[')square++;else if(c===']')square--;
      else if(c==='{')brace++;else if(c==='}')brace--;
    }
    return -1;
  }
  function allOtherThemes(header){
    let p=0,parts=[];
    while(p<header.length){const i=scan(header,p,',');parts.push(header.slice(p,i<0?header.length:i).trim());if(i<0)break;p=i+1;}
    return parts.length>0&&parts.every(sel=>{const m=sel.match(/^body\.theme-([a-z0-9-]+)(?=$|[\s.#:\[>+~])/i);return m&&!allowed.has(m[1].toLowerCase());});
  }
  function filter(s){
    let p=0,out='';
    while(p<s.length){
      if(/\s/.test(s[p])){p++;continue;}
      if(s.slice(p,p+2)==='/*'){const i=s.indexOf('*/',p+2);if(i<0)throw Error('comment');p=i+2;continue;}
      const i=scan(s,p,'{;');
      if(i<0){if(s.slice(p).trim())throw Error('unparsed CSS tail');break;}
      const h=s.slice(p,i).trim();
      if(s[i]===';'){out+=h+';\n';p=i+1;continue;}
      const e=scan(s,i+1,'}');if(e<0)throw Error('unclosed block '+h.slice(0,100));
      const b=s.slice(i+1,e);
      if(/^@(media|supports|layer|container)\b/i.test(h)){const inner=filter(b);if(inner.trim())out+=h+'{\n'+inner+'}\n';}
      else if(h.startsWith('@')||!allOtherThemes(h))out+=h+'{'+b+'}\n';
      p=e+1;
    }
    return out;
  }
  return filter(source);
}
const paths=["css/invitacion.css","css/plantillas-v2.css","css/plantillas-v3.css"];
const output="/* GENERATED: node tools/qa/build-french-shared.cjs. Shared sources remain canonical. */\n"+paths.map(p=>frenchSharedCSS(fs.readFileSync(p,'utf8'))).join('\n');
const file='css/french-shared.generated.css';
if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==output)throw Error('French shared CSS stale; rebuild from canonical sources');console.log('French shared CSS is current');}else fs.writeFileSync(file,output);
