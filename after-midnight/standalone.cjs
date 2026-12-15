// Run from after-midnight with Node.js. Do not edit the generated copies.
const fs=require('node:fs')
fs.mkdirSync('standalone',{recursive:true})
const read=path=>fs.readFileSync(path,'utf8')
for(const mode of ['portrait','memory','vow','editor']){
 const html=read(mode+'.html')
 .replace('<link rel="stylesheet" href="night.css">',()=>'<style>'+read('night.css')+'</style>')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>'+read(src)+'</script>')
 .replace(/assets\/art-\d+\.webp/g,path=>'data:image/webp;base64,'+fs.readFileSync(path).toString('base64'))
 fs.writeFileSync('standalone/'+mode+'.html',html)
}
