self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",()=>{});
const badge=async()=>{const n=(await self.registration.getNotifications()).length;if(self.navigator.setAppBadge)await (n?self.navigator.setAppBadge(n):self.navigator.clearAppBadge()).catch(()=>{})};
const show=(i,silent)=>self.registration.showNotification(String(i.title||"새 견적"),{body:String(i.body||""),tag:String(i.id),data:{id:String(i.id)},icon:"icon-192.png",badge:"badge.png",lang:"ko",silent:!!silent});
// 견적 1건 = 알림 1개. 휴대폰이 알림 개수를 아이콘 숫자로 보여 준다.
// sync면 items가 '아직 견적을 안 보낸 건' 전체 목록이라, 목록에 없는 알림은 지운다
self.addEventListener("push",e=>e.waitUntil((async()=>{
  let d=null;try{d=e.data&&e.data.json()}catch(x){}
  if(!d||!Array.isArray(d.items))d={items:[{id:"n"+Date.now(),title:"새 견적이 들어왔어요",body:"눌러서 확인하세요"}]};
  const old=await self.registration.getNotifications(),items=d.items.slice(0,24);let shown=0;
  if(d.sync)for(const n of old)if(!items.some(i=>String(i.id)===n.tag))n.close();
  for(const i of items)if(!old.some(n=>n.tag===String(i.id))){await show(i);shown++}
  if(!shown&&items.length)await show(items[0],true);
  await badge();
})()));
self.addEventListener("notificationclick",e=>{const id=(e.notification.data||{}).id||"";e.waitUntil(self.clients.openWindow("./"+(/^Q-[\d-]+$/.test(id)?"?q="+id:"")))});
