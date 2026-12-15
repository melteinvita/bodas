/* Shared MELTEINVITA policy, independent of template. Demo adapter is not authorization. */
(function(){
'use strict';
const addMonths=(iso,count)=>{
 const [y,m,d]=iso.split('-').map(Number);
 const target=new Date(Date.UTC(y,m-1+count,1));
 const day=Math.min(d,new Date(Date.UTC(target.getUTCFullYear(),target.getUTCMonth()+1,0)).getUTCDate());
 return [target.getUTCFullYear(),String(target.getUTCMonth()+1).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
};
function schedule(w){
 if(!w||!/^\d{4}-\d{2}-\d{2}$/.test(w.date)||!/^\d{2}:\d{2}$/.test(w.time))throw Error('Wedding date/time required');
 const civil=window.WeddingDates.madridDate;
 const start=+civil(w.date,w.time);let end=+civil(w.date,w.endTime||'23:30');
 if(end<=start)end=+civil(addDays(w.date,1),w.endTime||'23:30');
 return {start,end,anniversary:+civil(addMonths(w.date,12),w.time),expires:+civil(addMonths(w.date,18),w.time)};
}
function addDays(iso,n){const date=new Date(iso+'T12:00:00Z');date.setUTCDate(date.getUTCDate()+n);return date.toISOString().slice(0,10)}
function phase(w,now=Date.now()){const s=schedule(w);return now>=s.expires?'expired':now>=s.anniversary?'anniversary':now>=s.end?'after':now>=s.start?'day':'before'}
function canRead(type,stage){return type==='wedding'?['day','after','anniversary'].includes(stage):type==='anniversary'&&stage==='anniversary'}
function demoScope(value){return /^[a-z0-9][a-z0-9-]{0,63}$/.test(value||'')?value:'mediterranean-organic'}
window.MelCorePolicy=Object.freeze({addMonths,schedule,phase,canRead,demoScope});
})();

