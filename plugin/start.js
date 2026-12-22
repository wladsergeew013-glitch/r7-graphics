'use strict';
if (window.Asc?.plugin) {
  Asc.plugin.init = () => window.focus();
  Asc.plugin.button = () => Asc.plugin.executeCommand('close','');
}
const lab = createLab(id=>document.getElementById(id));
window.addEventListener('pagehide',()=>lab.leave());
