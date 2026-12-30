/* Запуск: мир, объёмная карта, затем меню и правила из 2D-игры */
import{M}from'./world.js';
import'./board3.js';
import'./ops3.js';
import'./set3.js';
import'./goals3.js';
await new Promise((ok,no)=>{const s=document.createElement('script');s.src='game/ui.js';s.onload=ok;s.onerror=()=>no(new Error('не загрузился game/ui.js'));document.body.appendChild(s)});
while(M.job)await M.job;T3.ready=1;setTimeout(()=>PIC3.all(),1500);