const $=id=>document.getElementById(id),r2=n=>Math.round(n*100)/100,rs=n=>'₹'+Math.abs(r2(n)).toLocaleString('en-IN');
let items=[],col=null,ready=false,tab='p',who=null,dir='in',edit=null,armed=false,session=0;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const today=()=>{const d=new Date();return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
const day=s=>s.split('-').reverse().join('/');
const sum=(a,k)=>r2(a.filter(x=>x.dir==k).reduce((s,x)=>s+x.amt,0));
const of=n=>items.filter(x=>x.name==n);
const names=()=>[...new Set(items.map(x=>x.name))];
const status=n=>n>0?'You need to return':n<0?'You will get back':'All settled';
const sorted=a=>[...a].sort((a,b)=>a.date.localeCompare(b.date)||a.at-b.at);
const meta=x=>[day(x.date),x.method,x.note].filter(Boolean).join(', ');
function progress(p,q){const big=Math.max(p,q),small=Math.min(p,q);return{pct:big?small/big*100:0,text:p>=q?rs(q)+' of '+rs(p)+' returned':rs(p)+' of '+rs(q)+' got back'}}
function bubble(x,showName){const b=el('button','bubble'+(x.dir=='out'?' sent':''));b.append(el('small','',(showName?x.name+', ':'')+(x.dir=='in'?'Received':'Sent')),el('b',x.dir,rs(x.amt)),el('small','',meta(x)));b.onclick=()=>open(x.dir,x);return b}
function btn(text,cls,fn){const b=el('button',cls,text);b.onclick=fn;return b}
function draw(){
 if(who&&!of(who).length)who=null;
 $('home').hidden=!!who;$('person').hidden=!who;
 let owe=0,get=0;for(const n of names()){const v=r2(sum(of(n),'in')-sum(of(n),'out'));v>0?owe+=v:get-=v}
 $('owe').textContent=rs(owe);$('get').textContent=rs(get);
 $('tp').className=tab=='p'?'on':'';$('th').className=tab=='h'?'on':'';$('month').hidden=tab=='p';
 const q=$('q').value.trim().toLowerCase(),m=$('month').value;
 const rows=tab=='p'?names().filter(n=>n.toLowerCase().includes(q)).map(n=>{
   const p=sum(of(n),'in'),s=sum(of(n),'out'),g=progress(p,s),b=btn('','card',()=>{who=n;draw();scrollTo(0,0)}),top=el('div','flex'),mid=el('div','g',n),right=el('b',p>s?'out':'in',rs(p-s)),bar=el('div','bar'),i=el('i');
   mid.append(el('small','',status(r2(p-s))));top.append(el('span','av',n[0].toUpperCase()),mid,right);i.style.width=g.pct+'%';bar.append(i);b.append(top,bar,el('small','',g.text));return b})
  :sorted(items).reverse().filter(x=>(x.name+' '+(x.note||'')).toLowerCase().includes(q)&&(!m||x.date.startsWith(m))).map(x=>bubble(x,true));
 $('list').replaceChildren(...rows);
 if(!rows.length&&ready)$('list').append(el('p','',items.length?'Nothing matches your search.':'No entries yet. Tap “Add entry” to start.'));
 if(who){const a=of(who),p=sum(a,'in'),s=sum(a,'out'),g=progress(p,s);
  $('pname').textContent=who;$('pstat').textContent=status(r2(p-s));$('pbal').textContent=rs(p-s);$('pbal').className=p>s?'out':'in';$('pbar').style.width=g.pct+'%';$('pprog').textContent=g.text;
  $('chat').replaceChildren(...sorted(a).map(x=>bubble(x)))}
 $('dock').replaceChildren(...(who?[btn('Received','primary g',()=>open('in')),btn('Sent','primary g',()=>open('out'))]:[btn('+ Add entry','primary g',()=>open('in'))]));
 for(const b of $('dock').children)b.disabled=!ready;
}
function setDir(k){dir=k;$('in').className=k=='in'?'on':'';$('out').className=k=='out'?'on':''}
function open(k,x){if(!ready||!col)return;edit=x||null;armed=false;setDir(k);$('name').value=x?x.name:who||'';$('amt').value=x?x.amt:'';$('method').value=x&&x.method||'UPI';$('note').value=x?x.note||'':'';$('date').value=x?x.date:today();$('del').hidden=!x;$('del').textContent='Delete';$('err').textContent='';$('save').disabled=false;$('del').disabled=false;$('names').replaceChildren(...names().map(n=>new Option(n)));$('shade').hidden=false}
const shut=()=>$('shade').hidden=true;
$('close').onclick=shut;$('in').onclick=()=>setDir('in');$('out').onclick=()=>setDir('out');
for(const v of [50,100,500,1000,5000,10000])$('chips').append(btn(rs(v),'',()=>$('amt').value=v));
$('tp').onclick=()=>{tab='p';draw()};$('th').onclick=()=>{tab='h';draw()};$('q').oninput=$('month').oninput=draw;
$('back').onclick=()=>{who=null;draw()};
const link=()=>{const t=encodeURIComponent($('text').value);$('wa').href='https://wa.me/?text='+t;$('tg').href='https://t.me/share/url?url=&text='+t;$('sms').href='sms:?&body='+t;$('mail').href='mailto:?subject=Hisaab&body='+t};
$('more').hidden=!navigator.share;
$('more').onclick=async()=>{try{await navigator.share({text:$('text').value})}catch(e){if(e.name!='AbortError'){$('more').textContent='Pick an app below';$('more').disabled=true}}};
function compose(full){
 const a=of(who),v=r2(sum(a,'in')-sum(a,'out'));
 let t='Hi '+who+', '+(v>0?'I still have to return '+rs(v)+' to you.':v<0?rs(v)+' is pending from your side.':'our hisaab is all settled.');
 if(full)t+='\n\n'+sorted(a).slice(-15).map(x=>day(x.date)+': '+(x.dir=='in'?'you sent me ':'I sent you ')+rs(x.amt)).join('\n')+(a.length>15?'\n(last 15 entries)':'');
 $('text').value=t+'\n\nPlease check once.';$('s1').className='g'+(full?'':' on');$('s2').className='g'+(full?' on':'');$('copy').textContent='Copy message';link()}
$('share').onclick=()=>{compose(false);$('sshade').hidden=false};
$('s1').onclick=()=>compose(false);$('s2').onclick=()=>compose(true);$('text').oninput=link;
$('sclose').onclick=()=>$('sshade').hidden=true;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('text').value);$('copy').textContent='Copied'}catch(e){$('text').select();$('copy').textContent='Select and copy the text above'}};
$('save').onclick=async()=>{
 if(!ready||!col)return;
 const name=$('name').value.trim(),amt=r2(+$('amt').value),date=$('date').value;
 if(!name||!Number.isFinite(amt)||!(amt>0)||!date){$('err').textContent='Enter a name, amount and date.';return}
 const id=edit?edit.id:'t'+Date.now()+Math.floor(Math.random()*1e4),x={name,amt,dir,date,method:$('method').value,note:$('note').value.trim(),at:edit?edit.at:Date.now()};
 const current=session;
 $('save').disabled=true;$('del').disabled=true;
 $('err').textContent='Saving entry…';
 try{await col.doc(id).set(x);if(current===session)shut()}
 catch(e){if(current===session){$('err').textContent='Could not save: '+dbMessage(e);$('save').disabled=false;$('del').disabled=false}}
};
$('del').onclick=async()=>{
 if(!ready||!col||!edit)return;
 if(!armed){armed=true;$('del').textContent='Tap again to delete';return}
 const current=session;
 $('del').disabled=true;$('save').disabled=true;$('err').textContent='Deleting entry…';
 try{await col.doc(edit.id).delete();if(current===session)shut()}
 catch(e){if(current===session){$('err').textContent='Could not delete: '+dbMessage(e);$('del').disabled=false;$('save').disabled=false}}
};
function done(){ready=true;draw()}
draw();
// Existing Firebase project. On Vercel, auth helpers are reverse-proxied to the same origin.
const firebaseConfig = {
  apiKey: "AIzaSyCqqP0pLLkKr5NMxJXx3nFUe3_3qR3t7Jc",
  authDomain: "moneytracker-19e42.firebaseapp.com",
  projectId: "moneytracker-19e42",
  storageBucket: "moneytracker-19e42.firebasestorage.app",
  messagingSenderId: "579953846593",
  appId: "1:579953846593:web:4d696939831b2add9ed9c0",
  measurementId: "G-FEJL2LRSNY"
};

// The Vercel rewrites forward Firebase helper requests without changing the URL.
// Local development uses the original Firebase domain and Google popup.
const sameOriginAuth=location.protocol==='https:' &&
 !['localhost','127.0.0.1','[::1]'].includes(location.hostname);
if(sameOriginAuth)firebaseConfig.authDomain=location.host;

const REDIRECT_FLAG='moneytracker.google.redirect';
function markRedirect(value){
 try{if(value)sessionStorage.setItem(REDIRECT_FLAG,'1');else sessionStorage.removeItem(REDIRECT_FLAG)}catch{}
}
function hadRedirect(){
 try{return sessionStorage.getItem(REDIRECT_FLAG)==='1'}catch{return false}
}
function authMessage(message='',error=false){
 $('lerr').textContent=message;
 $('lerr').classList.toggle('error',error);
}
function accountMessage(message='',error=false){
 $('account-status').textContent=message;
 $('account-status').classList.toggle('error',error);
}
function authError(e){
 const messages={
  'auth/popup-blocked':'Your browser blocked the popup. Use the main Continue with Google button for full-page sign-in.',
  'auth/popup-closed-by-user':'The Google sign-in window was closed. Please try again.',
  'auth/cancelled-popup-request':'Google sign-in was canceled. Please try again.',
  'auth/unauthorized-domain':'This website is not an authorized Firebase domain. Add this exact hostname in Firebase Authentication settings.',
  'auth/operation-not-allowed':'This sign-in method is disabled. Enable Google and Email/Password in Firebase Authentication.',
  'auth/operation-not-supported-in-this-environment':'Open the deployed HTTPS website in a normal browser tab.',
  'auth/account-exists-with-different-credential':'This email already uses another sign-in method. Sign in using that method first.',
  'auth/email-already-in-use':'An account already exists for this email. Try signing in or use Forgot password.',
  'auth/invalid-email':'Enter a valid email address.',
  'auth/invalid-credential':'Incorrect email or password. Please check your details or reset your password.',
  'auth/user-not-found':'Incorrect email or password. Please check your details or reset your password.',
  'auth/wrong-password':'Incorrect email or password. Please check your details or reset your password.',
  'auth/weak-password':'Choose a password with at least 6 characters.',
  'auth/password-does-not-meet-requirements':'Your password does not meet this project’s password requirements.',
  'auth/too-many-requests':'Too many attempts. Please wait a little and try again.',
  'auth/network-request-failed':'Network error. Check your connection and try again.',
  'auth/web-storage-unsupported':'Browser storage is unavailable. Open the site in a normal browser tab and enable site storage.',
  'auth/user-disabled':'This account has been disabled.',
  'auth/requires-recent-login':'Please sign out, sign in again, and retry.',
  'auth/provider-already-linked':'This account already has an email/password sign-in method.',
  'auth/credential-already-in-use':'This sign-in method is already connected to another account.'
 };
 return (messages[e?.code]||'Authentication could not be completed. Please try again.')+(e?.code?' ('+e.code+')':'');
}
function dbMessage(e){
 if(e?.code==='permission-denied')return 'Access denied. Publish the included Firestore security rules in your Firebase project.';
 if(e?.code==='unavailable')return 'Database unavailable. Check your internet connection and try again.';
 return 'Please check that Cloud Firestore is enabled and try again.'+(e?.code?' ('+e.code+')':'');
}

const accountDialog=$('account-dialog');
$('profile').onclick=()=>accountDialog.showModal();
$('profile-close').onclick=()=>accountDialog.close();
accountDialog.onclick=e=>{
 if(e.target!==accountDialog)return;
 const r=accountDialog.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)accountDialog.close();
};
accountDialog.onclose=()=>{
 $('link-password-form').reset();
 $('link-password-form').hidden=true;
 $('add-password').disabled=$('link-submit').disabled;
 accountMessage();
};
let authMode='signin',authBusy=true;
const authButtons=['google','google-popup','auth-submit','forgot','switch-auth'];
function setAuthBusy(busy){
 authBusy=busy;
 for(const id of authButtons)$(id).disabled=busy;
 for(const id of ['email','password','confirm-password'])$(id).disabled=busy;
 $('auth-submit').textContent=busy?'Please wait…':authMode==='signup'?'Create account':'Sign in';
}
function setAuthMode(mode){
 authMode=mode;
 const signup=mode==='signup';
 $('auth-title').textContent='Money Tracker';
 document.querySelector('.auth-subtitle').textContent=signup?'Create your account to get started.':'Sign in to manage your money.';
 $('confirm-field').hidden=!signup;
 $('confirm-password').required=signup;
 $('confirm-password').value='';
 $('password').autocomplete=signup?'new-password':'current-password';
 $('password').minLength=signup?6:1;
 $('password').value='';
 $('auth-submit').textContent=signup?'Create account':'Sign in';
 $('switch-auth').textContent=signup?'Back to sign in':'Create an account';
 $('forgot').hidden=signup;
 authMessage();
}
$('switch-auth').onclick=()=>{if(!authBusy)setAuthMode(authMode==='signin'?'signup':'signin')};
$('auth-retry').onclick=()=>location.reload();

(async()=>{
 try{
  const v='https://www.gstatic.com/firebasejs/10.12.2/';
  const [A,Au,F]=await Promise.all(['app','auth','firestore'].map(n=>import(v+'firebase-'+n+'.js')));
  const app=A.initializeApp(firebaseConfig);
  const auth=Au.getAuth(app);
  // Keep the session across refreshes when supported. Firebase can fall back to
  // session/memory persistence on browsers where local storage is unavailable.
  try{await Au.setPersistence(auth,Au.browserLocalPersistence)}
  catch{try{await Au.setPersistence(auth,Au.browserSessionPersistence)}catch{}}
  const provider=new Au.GoogleAuthProvider();
  provider.setCustomParameters({prompt:'select_account'});

  async function googleSignIn(usePopup){
   if(authBusy)return;
   authMessage();
   setAuthBusy(true);
   try{
    if(usePopup||!sameOriginAuth){
     await Au.signInWithPopup(auth,provider);
    }else{
     markRedirect(true);
     await Au.signInWithRedirect(auth,provider);
     return;
    }
   }catch(e){
    markRedirect(false);
    authMessage(authError(e),true);
   }
   if(!auth.currentUser)setAuthBusy(false);
  }
  $('google').onclick=()=>googleSignIn(false);
  $('google-popup').onclick=()=>googleSignIn(true);
  $('google-popup').hidden=!sameOriginAuth;
  $('auth-form').onsubmit=async e=>{
   e.preventDefault();
   if(authBusy)return;
   const email=$('email').value.trim(),password=$('password').value;
   if(authMode==='signup'&&(password.length<6||password!==$('confirm-password').value)){
    authMessage('Use at least 6 characters and enter the same password twice.',true);return;
   }
   authMessage();setAuthBusy(true);
   try{
    if(authMode==='signup')await Au.createUserWithEmailAndPassword(auth,email,password);
    else await Au.signInWithEmailAndPassword(auth,email,password);
   }catch(e){authMessage(authError(e),true)}
   finally{if(!auth.currentUser)setAuthBusy(false)}
  };
  $('forgot').onclick=async()=>{
   if(authBusy)return;
   const email=$('email').value.trim();
   if(!email||!$('email').checkValidity()){
    authMessage('Enter your email address first, then select Forgot password.',true);$('email').focus();return;
   }
   authMessage();setAuthBusy(true);
   try{
    await Au.sendPasswordResetEmail(auth,email);
    authMessage('If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.');
   }catch(e){
    if(e?.code==='auth/user-not-found')authMessage('If an account exists for this email, a password reset link has been sent. Check your inbox and spam folder.');
    else authMessage(authError(e),true);
   }finally{setAuthBusy(false)}
  };

  // Process Google's return before revealing the login form.
  let redirectError=null,redirectMissing=false;
  const wasRedirect=hadRedirect();
  try{
   const result=await Au.getRedirectResult(auth);
   redirectMissing=wasRedirect&&!result&&!auth.currentUser;
  }catch(e){redirectError=e}
  finally{markRedirect(false)}
  await auth.authStateReady();

  let stop=null;
  let db=null;
  function clearAccount(){
   if(accountDialog.open)accountDialog.close();
   session++;
   if(stop){stop();stop=null}
   items=[];col=null;ready=false;who=null;edit=null;tab='p';armed=false;
   $('q').value='';$('month').value='';
   $('shade').hidden=true;$('sshade').hidden=true;
   $('name').value='';$('amt').value='';$('note').value='';$('text').value='';
   $('chat').replaceChildren();for(const id of ['pname','pstat','pbal','pprog'])$(id).textContent='';$('pbar').style.width='0%';
   $('db-retry').hidden=true;
   $('link-password-form').hidden=true;
   $('link-password-form').reset();
   $('link-submit').disabled=false;$('link-cancel').disabled=false;
   $('add-password').disabled=false;
   $('account-email').textContent='';accountMessage();
   draw();
  }
  function loadEntries(user){
   if(stop){stop();stop=null}
   const current=++session;
   items=[];ready=false;col=null;who=null;edit=null;draw();
   $('msg').textContent='Loading your entries…';$('db-retry').hidden=true;
   const failed=e=>{
    if(current!==session)return;
    ready=false;col=null;draw();
    $('msg').textContent='Database error: '+dbMessage(e);$('db-retry').hidden=false;
   };
   try{
    // Use the default in-memory cache rather than leaving a persistent
    // local copy of financial records on a shared device.
    db=db||F.getFirestore(app);
    const ref=F.collection(db,'users',user.uid,'entries');
    col={doc:id=>({set:x=>F.setDoc(F.doc(ref,id),x),delete:()=>F.deleteDoc(F.doc(ref,id))})};
    stop=F.onSnapshot(ref,{includeMetadataChanges:true},q=>{
     if(current!==session)return;
     items=q.docs.map(d=>({...d.data(),id:d.id}));
     $('msg').textContent=q.metadata.hasPendingWrites?'Syncing changes…':q.metadata.fromCache?'Showing cached entries. Reconnecting…':'';
     done();
    },failed);
   }catch(e){failed(e)}
  }
  $('db-retry').onclick=()=>{if(auth.currentUser)loadEntries(auth.currentUser)};
  $('logout').onclick=async()=>{
   $('logout').disabled=true;
   try{await Au.signOut(auth)}catch(e){accountMessage(authError(e),true)}
   finally{$('logout').disabled=false}
  };
  $('add-password').onclick=()=>{
   $('link-password-form').hidden=false;$('add-password').disabled=true;accountMessage();
   $('link-password').focus();
  };
  $('link-cancel').onclick=()=>{
   $('link-password-form').hidden=true;$('link-password-form').reset();$('add-password').disabled=false;
   accountMessage();
  };
  $('link-password-form').onsubmit=async e=>{
   e.preventDefault();
   const user=auth.currentUser,pw=$('link-password').value;
   if(!user||!user.email)return;
   if(pw.length<6||pw!==$('link-confirm').value){
    accountMessage('Use at least 6 characters and enter the same password twice.',true);return;
   }
   $('link-submit').disabled=true;$('link-cancel').disabled=true;
   accountMessage('Adding password…');
   try{
    await Au.linkWithCredential(user,Au.EmailAuthProvider.credential(user.email,pw));
    if(auth.currentUser?.uid!==user.uid)return;
    $('link-password-form').hidden=true;$('link-password-form').reset();$('add-password').hidden=true;
    accountMessage('Password added. You can now sign in with either Google or your email and password.');
   }catch(e){if(auth.currentUser?.uid===user.uid)accountMessage(authError(e),true)}
   finally{if($('link-password-form').hidden)$('add-password').disabled=false;$('link-submit').disabled=false;$('link-cancel').disabled=false}
  };
  let firstState=true;
  Au.onAuthStateChanged(auth,user=>{
   clearAccount();
   $('auth-loading').hidden=true;
   if(user){
    $('login').hidden=true;$('app').hidden=false;
    $('auth-form').reset();
    $('account-email').textContent=user.email||'Signed-in account';
    $('add-password').hidden=!user.email||user.providerData.some(p=>p.providerId==='password');
    loadEntries(user);
   }else{
    $('app').hidden=true;$('login').hidden=false;$('auth-controls').hidden=false;
    setAuthMode('signin');setAuthBusy(false);
    if(firstState&&redirectError)authMessage(authError(redirectError),true);
    else if(firstState&&redirectMissing)authMessage('Google returned without a session. Check the Vercel auth rewrite and the exact Google OAuth redirect URI in the setup guide.',true);
   }
   firstState=false;
  },e=>{
   clearAccount();$('app').hidden=true;$('login').hidden=false;$('auth-loading').hidden=true;
   $('auth-controls').hidden=true;$('auth-retry').hidden=false;authMessage(authError(e),true);
  });
 }catch(e){
  $('auth-loading').hidden=true;$('auth-controls').hidden=true;$('auth-retry').hidden=false;
  authMessage('Could not initialize Firebase. Check your internet connection and Firebase configuration. '+(e?.code||''),true);
 }
})();
