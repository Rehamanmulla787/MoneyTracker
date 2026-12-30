// Only handle the dashboard document. Leave Firebase and account requests alone.
self.addEventListener('fetch',event=>{
 const request=event.request;
 const url=new URL(request.url);
 if(request.mode!=='navigate'||request.method!=='GET'||url.origin!==self.location.origin||!['/','/index.html'].includes(url.pathname))return;
 event.respondWith(fetch(request).catch(()=>new Response(
 '<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Money Tracker</title><body style="padding:2rem;background:#0e4d40;color:white;font:18px system-ui"><h1>Money Tracker</h1><p>Connect to the internet to load your entries.</p><a style="color:#c8f25c" href="/">Try again</a></body>',
 {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}})));
});
