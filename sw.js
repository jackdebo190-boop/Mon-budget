var C="mon-budget-v2";
self.addEventListener("install",function(){self.skipWaiting();});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k.indexOf("mon-budget-")===0&&k!==C;}).map(function(k){return caches.delete(k);}));
  }).then(function(){return self.clients.claim();}));
});
self.addEventListener("message",function(e){
  var d=e.data;
  if(d&&d.type==="cache"&&d.url){
    e.waitUntil(caches.open(C).then(function(c){return c.add(d.url);}).catch(function(){}));
  }
});
self.addEventListener("fetch",function(e){
  var r=e.request;
  if(r.method!=="GET")return;
  e.respondWith(
    fetch(r).then(function(res){
      if(res&&res.ok&&new URL(r.url).origin===self.location.origin){
        var cp=res.clone();
        caches.open(C).then(function(c){c.put(r,cp);});
      }
      return res;
    }).catch(function(){
      return caches.match(r,{ignoreSearch:true}).then(function(m){return m||new Response("",{status:504});});
    })
  );
});
