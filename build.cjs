const fs=require('fs')
const read=n=>fs.readFileSync(n,'utf8').replace(/^\uFEFF/,'')
;(async()=>{
 const files={}
 for(let n of ['sun','orbit0','desk','table','glass','garden','shade'])files[n]='data:image/webp;base64,'+fs.readFileSync('media/'+n+'.webp').toString('base64')
 const js='const THREE=(()=>{let exports={};\n'+read('three.cjs')+'\nreturn exports})();\nconst files='+JSON.stringify(files)+',model64="'+fs.readFileSync('house.gz').toString('base64')+'";\n'+['profile.js','scene.js','app.js','camera.js'].map(read).join('\n').replace('page.innerHTML=body;', "page.innerHTML=body.replace(/media\\/([a-z0-9]+)\\.webp/g,(_,k)=>files[k]);")
 new Function(js)
 const css=(read('style.css')+read('live.css')).replace(/url\(media\/([a-z0-9]+)\.webp\)/g,(_,k)=>'url('+files[k]+')')
 const html=read('template.html').replace(/<body>/,()=>'<style>'+css+'</style><body>').replace(/<script src=.*<\/script>/,()=>'<script>'+js.replace(/<\/script/gi,'<\\/script')+'</script><!-- '+read('THREE-LICENSE.txt')+' -->')
 fs.writeFileSync('index.html',html)
})()
