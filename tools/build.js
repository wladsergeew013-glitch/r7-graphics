'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
process.chdir(path.join(__dirname,'..'));
const pkg = require('../package.json');
const config = require('../plugin/config.json');
if (config.version!==pkg.version || require('../plugin/hub.json').id!==pkg.name) throw Error('Package metadata mismatch');
const read = file=>fs.readFileSync(file,'utf8');
const dir = 'dist/app';
fs.mkdirSync('dist',{recursive:true});
const tmp = fs.mkdtempSync('dist/build-');
for(const f of ['config.json','hub.json','icon.png','icon@2x.png','NOTICE.txt']) fs.copyFileSync('plugin/'+f,tmp+'/'+f);
fs.copyFileSync('LICENSE',tmp+'/LICENSE');
const scripts = {};
// Include all local assets in one document so the same entry works in Hub and R7.
function script(text) {return '<script>'+text.replace(/<\/script/gi,'<\\/script')+'\n</script>'}
let html = read('plugin/index.html');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('plugin/style.css')+'</style>')
  .replace(/<script src="([\w.-]+\.js)"><\/script>/g,(_,name)=>script(scripts[name]??read('plugin/'+name)));
fs.writeFileSync(tmp+'/index.html',html);
const archive=path.resolve('dist',pkg.name+'.plugin');
fs.rmSync(archive,{force:true});
execFileSync('zip',['-q','-X','-r',archive,'.'],{cwd:tmp,stdio:'inherit'});
fs.rmSync(dir,{force:true,recursive:true});
fs.renameSync(tmp,dir);
const installer = path.resolve('plugin', path.basename(archive));
fs.copyFileSync(archive, installer);
console.log(installer);
