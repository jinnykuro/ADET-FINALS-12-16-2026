// ===== Simulated data (resets on refresh) =====
const pet = (id,name,type,breed,age,img,status='Available',city='Bacolod',km=10) =>
  ({id,name,type,breed,age,img,status,city,km,fav:false,history:[],sex:id%2?'Female':'Male',health:'Healthy, vaccinated'});
const db = {
  user:{name:'Juan Dela Cruz',email:'owner@petpal.com',role:'owner'},
  accounts:[{name:'Juan Dela Cruz',email:'owner@petpal.com',password:'petpal123',role:'owner'},
    {name:'Admin',email:'admin@petpal.com',password:'petpal123',role:'admin'},
    {name:'Dr. Mark',email:'vet@petpal.com',password:'petpal123',role:'vet'}],
  pets:[pet(1,'Nely','Dog','Husky',3,'nely'),pet(2,'Ruby','Dog','Mixed Breed',4,'ruby','Available','Talisay',20),
    pet(3,'Luke','Dog','Mixed Breed',2,'luke','Available','Silay',30),pet(4,'Lola','Dog','Golden Retriever',5,'lola'),
    pet(5,'Bella','Dog','Aspin',2,'bella')],
  training:[['Milo','Golden Retriever',4,'milo','Active Training'],['Milk','Golden Retriever',2,'milk','Intermediate'],['Lilia','Spaniel',1,'lilia','Basic Command'],['Carmel','Dachshund',4,'carmel','Agility Training']]
    .map(([pet,breed,age,img,type],id)=>({id,pet,breed,age,img,type,date:'2026-12-18',time:'10:20'})),
  visits:[{pet:'Max',reason:'Regular Checkup',when:'Dec 16, 9:00'}],
  notes:['Bogart’s flea and tick preventive is due soon.'],
  filter:{type:'',city:'',km:50}, query:'', tab:'All', draft:{}, plan:null
};
// Shelter records shown only to the admin
[['Mark','Aspin',3,'bella'],['Jerwin','Golden Retriever',2,'milo'],['JM','Spaniel',1,'lilia'],['Mark','Dachshund',4,'carmel']]
  .forEach(([n,b,a,i],k)=>db.pets.unshift({...pet(100+k,n,'Dog',b,a,i),listed:false}));
const records = {
  diagnoses:[['Annual wellness check-up','Healthy weight 12.4 kg','Oct 24, 2026'],['Mild ear infection','Otitis externa, treated','Aug 30, 2026'],['Vaccination follow-up','DHPP and rabies booster','Jun 25, 2026']],
  treatment:[['Annual wellness check-up','Healthy weight 12.4 kg','Oct 24, 2026'],['Dental scaling and polishing','Complete prophylaxis','May 2026'],['Deworming schedule','Routine oral dewormer','Oct 24, 2026']],
  prescription:[['Amoxicillin 200 mg','Oral suspension, twice daily for 7 days','Past'],['Otic solution drops','3 drops in left ear, once daily','Past'],['NexGard Chewable','Monthly flea and tick preventive','Active']]
};

const patients = {Bogart:['Maltese–Shih Tzu','bogart',85],Mochi:['Dog','mochi'],Pixie:['Cat','pixie'],Max:['German Shepherd']};
const health = {Bogart:records};
const chart = name => health[name] ||= {diagnoses:[],treatment:[],prescription:[]};
const fees = [['Pet service',300],['Pet training',200],['Vet',250]], TAX = 50;
Object.assign(db,{patient:'Bogart',due:[0,1,2],receipts:[]});
const log = (p,text) => p.history.unshift(`${text} (${db.user.name}, ${new Date().toLocaleString()})`);
// Rule-based recommendations using breed, age and health condition
function recommend({breed,age,cond,type}){
  const large=/retriever|husky|shepherd/i.test(breed), longCoat=/husky|retriever|persian|shih|maltese|spaniel/i.test(breed);
  const joint=/joint|hip|arthritis/i.test(cond), weight=/obes|overweight/i.test(cond), skin=/skin|itch|allerg/i.test(cond);
  const dog=type=='Dog';
  return [
    ['Nutrition & Diet Plan',[(age<1?'Growth':age>7?'Senior':'Adult')+` formula suited to a ${esc(breed)}`,weight?'Measured, lower-calorie portions set by your vet':joint?'Ask your vet about joint supplements':skin?'Ask your vet about a sensitive-skin diet':'Measured meals and fresh water']],
    ['Exercise & Activity Guidelines',[joint?'Gentle, low-impact walks; avoid jumping':weight?'Short, frequent activity, increased gradually':dog?(large?'45-minute walk or fetch':'20-minute leash walk'):'Two short wand-toy sessions','Puzzle game for mental activity']],
    ['Grooming & Hygiene',[longCoat?'Brush the undercoat daily':'Brush the coat weekly',skin?'Check skin often and use vet-approved shampoo':'Check and wipe paw pads']],
    ['General Care & Preventive Health',['Keep vaccines and deworming up to date',age>7?'Vet check every 6 months':'Yearly vet check']]
  ];
}

// ===== Helpers =====
const $ = s => document.querySelector(s);
const icon = (name,cls='') => `<img class="ic ${cls}" src="img/icons/${name}.png" alt="">`;
const esc = v => String(v??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const go = r => location.hash = r;
const toast = m => { const t=$('#toast'); t.textContent=m; t.style.display='block'; setTimeout(()=>t.style.display='none',2200); };
const find = id => db.pets.find(p=>p.id==id);
const head = (title,extra='') => `<header><button class="icon" data-act="back" aria-label="Back">${icon('back')}</button><h1>${title}</h1>${extra}</header>`;
const btn = (text,to,cls='') => `<button class="btn ${cls}" data-go="${to}">${text}</button>`;
const submit = text => `<button class="btn">${text}</button>`;
const field = (label,name,type='text',value='',extra='required') => `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const select = (label,name,opts,value) => `<label>${label}<select name="${name}">${opts.map(o=>`<option ${o==value?'selected':''}>${esc(o)}</option>`).join('')}</select></label>`;
const radios = (name,opts) => opts.map(o=>`<label class="choice"><input type="radio" name="${name}" value="${o}" required>${o}</label>`).join('');
const card = (title,sub,extra='',attr='',img='') => `<div class="card" ${attr}>${img?`<img src="img/${img}.jpg" alt="">`:''}<div><b>${esc(title)}</b><small>${esc(sub)}</small>${extra}</div></div>`;
const tag = t => `<span class="tag">${esc(t)}</span>`;
const done = (title,body,to,label) => `<div class="done">${icon('check','big')}<h1>${title}</h1>${body}</div>${btn(label,to)}`;
const home = () => ({owner:'home',admin:'dashboard',vet:'vet'})[db.user.role];
const tiles = list => `<div class="grid">${list.map(p=>`<button class="tile" data-go="pet/${p.id}">${p.img?`<img src="img/${p.img}.jpg" alt="${esc(p.name)}">`:''}<div><b>${esc(p.name)}</b><small>${esc(p.breed)}</small></div></button>`).join('')||'<p>No pets match. Try a wider search.</p>'}</div>`;
const matches = p => `${p.name} ${p.breed}`.toLowerCase().includes(db.query.toLowerCase());
const searchBox = `<div class="input">${icon('search')}<input id="search" type="search" placeholder="Search name or breed" aria-label="Search"></div>`;
// List that the search box refreshes without redrawing the page
const lists = {
  search:()=>tiles(db.pets.filter(p=>p.status=='Available'&&matches(p))),
  admin:()=>db.pets.filter(p=>matches(p)&&(db.tab=='All'?p.status!='Archived':p.status==db.tab))
    .map(p=>card(p.name,`${p.type}, ${p.breed}, ${p.age} yrs`,tag(p.status),`data-go="manage/${p.id}" role="button" tabindex="0"`,p.img)).join('')||'<p>No records here.</p>',
  training:()=>db.training.filter(t=>matches({name:t.pet,breed:t.breed}))
    .map(t=>card(t.pet,`Dog ${t.breed} - ${t.age} YEARS`,tag(t.type)+`<details><summary aria-label="Options">•••</summary>${t.date} ${t.time} <br>${esc(t.notes||'No session details.')}<br>${db.user.role=='admin'?`<button data-act="delTraining" data-id="${t.id}">Delete</button>`:''}</details>`,'',t.img)).join('')||'<p>No sessions yet.</p>'
};
const listBox = key => `${searchBox}<div id="list" data-list="${key}">${lists[key]()}</div>`;

// ===== Screens =====
const logo = '<div class="logo">🐾<h1>Pet Pal</h1></div>';
const input = (icon,name,type,hint,extra='') => `<div class="input"><span>${icon}</span><input name="${name}" type="${type}" placeholder="${hint}" aria-label="${hint}" required ${type=='password'&&hint.includes('6')?'minlength="6"':''}>${extra}</div>`;
const pills = (name,opts,value,cols,show=o=>o) => `<div class="pills" style="--cols:${cols}">${opts.map(o=>`<label class="pill"><input type="radio" name="${name}" value="${o}" ${o==value?'checked':''} required><span>${show(o)}</span></label>`).join('')}</div>`;
const lines = rows => rows.map(([a,b])=>`<div class="row"><span class="grow">${a}</span><span>${b}</span></div>`).join('');
const weekdays = () => [...Array(9).keys()].map(n=>new Date(Date.now()+(n+1)*864e5)).filter(d=>d.getDay()%6).slice(0,5).map(d=>d.toDateString().slice(0,10));
const banner = p => `<div class="banner row"><button class="bare" data-go="admin" aria-label="Back">${icon('back')}</button><div class="grow"><h1>${esc(p.name)}</h1>${esc(p.type)}, ${esc(p.breed)}, ${p.age} yrs</div>${p.img?`<img src="img/${p.img}.jpg" alt="">`:''}</div>`;

const screens = {
  login:()=>`${logo}<form data-form="login">${input(icon('mail'),'email','email','Email Address')}${input(icon('lock'),'password','password','Password','<button type="button" data-act="eye" aria-label="Show password">👁</button>')}${submit('Log in')}</form>
    <p class="mid">Don’t Have an Account? <a href="#register">Sign Up</a></p><p class="mid">Or Continue with Account</p><div class="social">${['facebook','google','mail'].map(s=>`<button data-act="social" aria-label="${s}">${icon(s)}</button>`).join('')}</div>`,
  register:()=>`${logo}<h2 class="mid">Create Your Account</h2><form data-form="register">${input(icon('user'),'name','text','Full Name')}${input(icon('mail'),'email','email','Email Address')}${input(icon('phone'),'phone','tel','Contact Number')}${input(icon('lock'),'password','password','Password (6+ characters)','<button type="button" data-act="eye" aria-label="Show password">👁</button>')}${submit('Register →')}</form><p class="mid">Already have an account? <a href="#login">Log in</a></p>`,
  home:()=>{const f=db.filter; return `<div class="row"><span class="grow">Hi there!</span><button class="round" data-go="profile" aria-label="Profile">${icon('user')}</button></div><div class="row"><h1 class="grow">Find a new friend</h1><button class="on" data-go="filter" aria-label="Filter">⚙</button></div>
    <img class="cover" src="img/cover-home.jpg" alt=""><div class="shortcuts">${[[icon('calendar'),'Book','book'],['✨','AI Care','ai'],['🩺','Health','splash'],['🎓','Training','training'],[icon('card'),'Payment','payment']].map(([i,t,r])=>`<button data-go="${r}"><span>${i}</span>${t}</button>`).join('')}</div>
    ${tiles(db.pets.filter(p=>p.listed!==false&&p.status=='Available'&&(!f.type||p.type==f.type)&&p.city.toLowerCase().includes(f.city.toLowerCase())&&p.km<=f.km))}`},
  filter:()=>`${head('Filter')}<form data-form="filter"><h2>Pet Category</h2>${pills('type',['Dog','Cat','Other'],db.filter.type,3)}${field('Pet Location','city','text',db.filter.city,'placeholder="📍 Enter City"')}
    <label>Distance Radius: <output>${db.filter.km}</output> km<input type="range" name="km" min="1" max="50" value="${db.filter.km}" oninput="this.previousElementSibling.value=this.value"></label><small>Find your new companion, a little closer to home.</small>${submit('SHOW RESULTS')}</form>`,
  pet:id=>{const p=find(id); return `${head('Details')}<div class="photo">${p.img?`<img class="hero" src="img/${p.img}.jpg" alt="${esc(p.name)}">`:''}<button class="round" data-act="fav" data-id="${id}" aria-label="Favorite">${icon(p.fav?'heart-full':'heart')}</button></div><h1>${esc(p.name)}</h1><small>${esc(p.breed)}</small><div class="grid"><div class="box"><small>Age</small><b>${p.age} years</b></div><div class="box"><small>Size</small><b>Medium</b></div></div>${lines([['Gender',p.sex],['Health condition',esc(p.health)],['Adoption status',p.status]])}<h2>About ${esc(p.name)}</h2><p>${esc(p.name)} is a gentle, curious pet who loves sunny walks and a good cuddle. Ready to find a forever family.</p>${p.status=='Available'?`<button class="btn" data-act="adopt" data-id="${id}">Adopt Now</button>`:tag(p.status)}`},
  search:()=>head('Search')+listBox('search'),
  profile:()=>`${head('Profile')}${card(db.user.name,db.user.email,tag(db.user.role))}<h2>Favorites</h2>${tiles(db.pets.filter(p=>p.fav))}${btn('Settings','settings')}`,
  settings:()=>`${head('Settings')}<form data-form="settings">${field('Display name','name','text',db.user.name)}${submit('Save changes')}</form>`,
  notifications:()=>head('Notifications')+db.notes.map(n=>card('Reminder',n)).join(''),
  menu:()=>`<div class="drawer"><div class="row"><h2 class="grow">🐾 Pet Pal</h2><button class="bare" data-act="closeMenu" aria-label="Close menu">✕</button></div>${card(db.user.name,db.user.role=='owner'?'Pet Owner':'Staff Member')}${[[icon('home')+' Dashboard / Records',home()],...(db.user.role=='admin'?[['＋ New Pet Record','edit'],['♻ Adoption Status','admin']]:[['🩺 Health Records','splash']]),['✨ AI Care Plan','ai'],[icon('calendar')+' Schedule & Bookings','book'],[icon('card')+' Payment & Invoices','payment'],['⚙ Settings','settings']].map(([t,r])=>`<button class="bare wide" data-go="${r}">${t.replace(/^(<img[^>]*>|\S+) /,'<span>$1</span>')}</button>`).join('')}<button class="bare wide out" data-act="logout">Logout ›</button></div>`,
  book:()=>`${head('Book a Pet Visit')}<form data-form="book"><p>Select your Pet</p>${pills('pet',['Mochi','Pixie'],'Mochi',2,n=>`<img class="av" src="img/${n.toLowerCase()}.jpg" alt="">${n}`)}<h2>Reason for Visit</h2>${radios('reason',['Wellness Checkup','Vaccination','Sick or Injured','Dental Cleaning'])}${submit('Schedule Visit')}</form>`,
  schedule:()=>`${head('Pick a Date and Time')}<form data-form="schedule"><div class="row"><b class="grow">${new Date().toLocaleString('en',{month:'long',year:'numeric'}).toUpperCase()}</b><span>Dr. Mark</span></div>${pills('date',weekdays(),db.draft.date,5,d=>`${icon(d.slice(0,3).toLowerCase(),'day')}<br>${d.slice(8)}`)}<h2>Time</h2>${pills('time',['9:00','9:30','10:00','10:30','11:00','11:30','1:00','1:30','2:00','5:00'],db.draft.time,3)}<div class="summary">Your Selection<b><br>${db.draft.date} at ${db.draft.time}</b><br>${db.draft.pet} • ${db.draft.reason}</div>${submit('Confirm Booking')}</form>`,
  payment:()=>`${head('Payment')}<p>Select Payment Method</p><form data-form="pay">${[['GCash',icon('gcash')+' Gcash  +63 9** *** ****'],['Card',icon('card')+' Card  **** ****'],['Pay',icon('card')+' Pay']].map(([v,t])=>`<label class="choice"><input type="radio" name="method" value="${v}" required>${t}</label>`).join('')}<button type="button" class="choice mid" data-go="addcard">＋ Add Payment Method</button><div class="box"><b>Payment Summary</b>${fees.map(([n,a],i)=>`<label class="row"><input class="fee" type="checkbox" name="item${i}" value="${a}" ${db.due.includes(i)?'checked':''}><span class="grow">${n}</span>+ ₱${a}</label>`).join('')}${lines([['Tax','+ ₱'+TAX],['<b>Total</b>',`<b id="total">₱${db.due.reduce((s,i)=>s+fees[i][1],TAX)}</b>`]])}</div>${submit('Schedule Visit →')}</form>${btn('Receipt history','receipts')}`,
  addcard:()=>`${head('Add card')}<p class="notice">Demo only. Do not enter a real card.</p><form data-form="card">${field('Card name','name')}${field('Card number','num','text','','required pattern="[0-9 ]{16,19}" placeholder="0000 0000 0000 0000"')}${field('Expiry date','exp','text','','required pattern="(0[1-9]|1[0-2])/[0-9]{2}" placeholder="MM/YY"')}${field('CVV','cvv','password','','required pattern="[0-9]{3}"')}${submit('Add card')}</form>`,
  cardadded:()=>done('Payment card added','','payment','Continue'),
  success:()=>{const r=db.draft; return done('Payment Successful!',`<div class="box left"><h2>Payment Method</h2><small>Transaction Details</small><hr>${lines([['ID',r.ref],['Date',r.date],['Payment Method',r.method],...r.items,['Tax','₱'+TAX],['Amount','₱'+r.total],['Status',tag('Success')]])}</div><button class="btn" data-act="save">${icon('download','white')} Download receipt</button>`,home(),'Back to home')},
  training:()=>head('PET TRAINING')+listBox('training')+(db.user.role=='admin'?btn('+ Create Training Session','session'):''),
  session:()=>`${head('CREATE TRAINING SESSION')}<form data-form="session"><div class="strip">${db.training.filter((t,i,a)=>a.findIndex(x=>x.pet==t.pet)==i).map(t=>`<label class="pill"><input type="radio" name="pet" value="${esc(t.pet)}" required><span><img src="img/${t.img}.jpg" alt=""><b>${esc(t.pet)}</b><small>${t.breed}</small></span></label>`).join('')}</div><h2>Training Schedule</h2><div class="grid">${field('Date','date','date')}${field('Time','time','time')}</div>${select('Training Type','type',['Basic Command','Intermediate','Agility Training'])}<label>Session Details<textarea name="notes"></textarea></label>${submit('Save Training Session')}</form>`,
  saved:()=>{const t=db.training.at(-1); return done('Training Session Saved!',`<p>${esc(t.pet)} training session has been successfully scheduled.</p><div class="box left"><b>Session Summary</b><p><span class="tag">${icon('calendar')} ${t.date}</span> <span class="tag">${t.time}</span></p><small>Training type</small><b>${t.type}</b><small>Trainer location</small><b>On-site Training</b></div>`,home(),'Back to Home')},
  admin:()=>`${head('Admin Shelter','<button class="bare" data-go="menu" aria-label="Menu">☰</button>')}${listBox('admin').replace('<div id',`<div class="chips">${['All','Pending','Available','Adopted','Archived'].map(t=>`<button class="${db.tab==t?'on':''}" data-act="tab" data-id="${t}">${t}</button>`).join('')}</div><div id`)}<button class="btn fit" data-go="edit">+ New Pet</button>`,
  edit:id=>{const p=find(id)||{}; return `${head(p.id?'Edit Pet Record':'New Pet Record')}<form data-form="pet" data-id="${p.id||''}">${field('Name','name','text',p.name)}<p><b>Species</b></p>${pills('type',['Dog','Cat','Others'],p.type||'Dog',3)}${field('Breed','breed','text',p.breed)}${select('Sex','sex',['Male','Female'],p.sex)}${field('Age','age','number',p.age,'required min="0" max="40"')}${field('Health Condition','health','text',p.health)}${select('Adoption Status','status',['Available','Pending','Adopted'],p.status)}${submit('Save Records')}<button type="button" class="btn red" data-act="back">Cancel</button></form>`},
  manage:id=>{const p=find(id); return `${banner(p)}<div class="box">${lines([['Gender',p.sex],['Health',esc(p.health)]])}</div><h2>Adoption Status</h2><form data-form="status" data-id="${id}">${[['Available','Open adoption application to use'],['Pending','Adoption application under review'],['Adopted','Pet has gone to a permanent home']].map(([v,s])=>`<label class="choice"><input type="radio" name="status" value="${v}" ${p.status==v?'checked':''} required><span><b>${v}</b><small>${s}</small></span></label>`).join('')}${submit('Update status')}</form><div class="row">${btn('Edit','edit/'+id)}${btn('History','history/'+id)}<button class="btn red" data-act="sheet">Archive</button></div>
    <dialog><h2>Archive this record?</h2><form data-form="archive" data-id="${id}"><label>Reason<textarea name="reason" required>Inactive - no longer at shelter</textarea></label><div class="row"><button type="button" class="btn red" data-act="close">Cancel</button>${submit('Archive')}</div></form></dialog>`},
  vet:()=>`<button class="bare" data-go="menu" aria-label="Menu">☰</button><h1>Good morning,<br>Dr. Mark</h1><small>Manage Veterinary Appointments</small><img class="cover" src="img/cover-vet.jpg" alt=""><h2>${icon('calendar')} Veterinary Appointments</h2><p>Tap a patient to open their health records.</p>${db.visits.map(v=>card(v.pet,`${v.reason}, ${v.when}`,tag('Upcoming'),`data-act="patient" data-id="${esc(v.pet)}" role="button" tabindex="0"`,patients[v.pet]?.[1])).join('')}`,
  health:()=>{const vet=db.user.role=='vet', [breed,img,score]=patients[db.patient]||['Patient']; return `<div class="row"><button class="bare" data-go="menu" aria-label="Menu">☰</button><span class="grow"></span><button class="bare" data-go="notifications" aria-label="Notifications">🔔</button></div>${vet?'':`<div class="chips">${Object.keys(patients).filter(n=>n!='Max').map(n=>`<button class="${n==db.patient?'on':''}" data-act="patient" data-id="${n}">${n}</button>`).join('')}</div>`}<div class="summary row"><div class="grow"><h1>${esc(db.patient)}</h1>${breed}${score?`<h2>${score}%</h2><progress value="${score}" max="100"></progress>Health Score`:''}</div>${img?`<img src="img/${img}.jpg" alt="">`:''}</div>${[['diagnoses','📋'],['treatment','💉'],['prescription','💊']].map(([k,i])=>`<button class="box row wide" data-go="record/${k}"><span>${i}</span><b class="grow">${k.toUpperCase()}</b><span>❯</span></button>`).join('')}`},
  record:k=>`${head(k.toUpperCase())}<small>${esc(db.patient)}</small>${chart(db.patient)[k].map(r=>card(r[0],r[1],tag(r[2]))).join('')||'<p>No records yet.</p>'}${db.user.role=='vet'?`<form class="box" data-form="record" data-id="${k}">${field(k=='prescription'?'Medication':'Title','title')}${field(k=='prescription'?'Dosage and instructions':'Details','details')}${submit('Save record')}</form>`:''}`,
  ai:()=>`<div class="aihead">${head('Pet Pal AI','🤖')}<small>Pet Care Recommendations</small></div><p class="notice">Sample recommendations only. They do not replace professional veterinary advice.</p><img class="cover" src="img/cover-vet.jpg" alt=""><form data-form="ai">${field('Pet name','name')}${select('Species','type',['Dog','Cat'])}${field('Breed','breed')}${field('Age (years)','age','number','','required min="0" max="40"')}${field('Health condition','cond')}${submit('Generate recommendation')}</form>`,
  plan:()=>{const p=db.plan; return `<div class="aihead">${head('Pet Pal AI','🤖')}<small>Pet Care Recommendations</small></div><p class="notice">Notice: AI-generated health recommendations do not replace professional veterinary advice.</p><h2>AI-Recommendations</h2>${card(p.name,`${p.type}, ${p.breed}, ${p.age} years`,tag(p.cond))}${recommend(p).map(([a,b],i)=>`<div class="box tone${i}"><b>${a}</b>${b.map(t=>`<p>▪ ${t}</p>`).join('')}</div>`).join('')}<div class="row"><button class="btn" data-act="save">${icon('download','white')} Save Report</button><button class="btn" data-act="share">${icon('share','white')} Share Summary</button></div>${btn('Home',home())}`},
  available:()=>`${head('Available Schedules')}<form data-form="available">${weekdays().slice(0,3).map((d,i)=>`<div class="box"><div class="row"><b class="grow">${d}</b><b>${8-i*2} slot open</b></div><small>Dr. Mark</small>${pills('slot',['9:00','1:00','5:00'].map(t=>d+' | '+t),'',3,t=>t.split('| ')[1])}</div>`).join('')}${submit('CONTINUE')}</form>`,
  dashboard:()=>`<h1>Good morning,<br>Admin!</h1><small>Manage Adoptions and Training Sessions</small><img class="cover" src="img/cover-admin.jpg" alt="">${[['Pet Adoption Management','Oversee adoption applications, status, and pending records','admin'],['Pet Training Management','Schedule and monitor basic obedience and agility training sessions','training']].map(([t,s,r])=>`<div class="box">🏠<h2>${t}</h2><small>${s}</small><button class="on" data-go="${r}">View →</button></div>`).join('')}`,
  history:id=>{const p=find(id); return `${banner(p)}<h2>Change History (${p.history.length})</h2><ul class="timeline">${p.history.map(h=>`<li>${esc(h)}</li>`).join('')}</ul>${btn('Back to records','admin')}`},
  splash:()=>`<div class="splash"><h1>PETPAL</h1><img src="img/bogart.jpg" alt="Bogart"><button class="btn" data-go="health">View record</button></div>`,
  receipts:()=>head('Receipt history')+(db.receipts.map(r=>card('Transaction '+r.ref,`${r.date}, ${r.method}, ₱${r.total}`,'',`data-act="receipt" data-id="${r.ref}" role="button" tabindex="0"`)).join('')||'<p>No payments yet.</p>')
};

// ===== Router =====
let lastRoute;
const tabs = {
  owner:[[icon('home'),'Home','home'],[icon('search'),'Search','search'],[icon('calendar'),'Book','book'],[icon('user'),'Profile','profile'],['☰','Menu','menu']],
  admin:[[icon('home'),'Home','dashboard'],['🐾','Records','admin'],['＋','New pet','edit'],['🎓','Training','training'],['☰','Menu','menu']],
  vet:[[icon('home'),'Home','vet'],['🩺','Health','health'],['🔔','Alerts','notifications'],[icon('user'),'Profile','profile'],['☰','Menu','menu']]
};
const navBar = current => `<nav>${tabs[db.user.role].map(([i,t,r])=>`<button data-go="${r}" ${r==current?'aria-current="page"':''}><span>${i}</span>${t}</button>`).join('')}</nav>`;
function render(){
  let [name,id] = location.hash.slice(1).split('/');
  if(!screens[name] || (!db.logged && name!='register') || (name=='schedule'&&!db.draft.time)) name='login';
  if((name=='plan'&&!db.plan)||(name=='success'&&!db.draft.ref)) name=home();
  if(['dashboard','admin','edit','manage','history','session'].includes(name) && db.user.role!='admin') name=home();
  db.query='';
  const changed = location.hash!==lastRoute; lastRoute=location.hash;
  $('#app').innerHTML = `<div class="${changed?'enter':''}">${screens[name](id)}</div>` + (db.logged?navBar(name):'');
  if(changed) scrollTo(0,0);
}

// ===== Form actions =====
const forms = {
  login:d=>{const a=db.accounts.find(a=>a.email==d.email&&a.password==d.password); if(!a) return toast('Wrong email or password'); db.user=a; db.logged=true; db.patient=a.role=='vet'?db.visits[0].pet:'Bogart'; go(home())},
  register:d=>{if(db.accounts.some(a=>a.email==d.email)) return toast('That email is already registered'); db.accounts.push({...d,role:'owner'}); toast('Account created. Log in.'); go('login')},
  filter:d=>{db.filter={type:d.type=='Any'?'':d.type,city:d.city,km:+d.km}; go('home')},
  settings:d=>{db.user.name=d.name; toast('Changes saved')},
  book:d=>{db.draft=d; go('available')},
  available:d=>{const [date,time]=d.slot.split(' | '); Object.assign(db.draft,{date,time}); go('schedule')},
  schedule:d=>{db.due=[2]; db.visits.push({pet:db.draft.pet,reason:db.draft.reason,when:`${d.date}, ${d.time}, Dr. Mark`}); toast('Booking confirmed'); go('payment')},
  pay:d=>{const items=fees.flatMap(([name,a],i)=>d['item'+i]?[[name,'₱'+a]]:[]);
    if(!items.length) return toast('Select at least one service');
    const total=fees.reduce((s,[,a],i)=>s+(d['item'+i]?a:0),TAX);
    db.draft={method:d.method,ref:Date.now()%1000000,date:new Date().toLocaleDateString(),items,total}; db.receipts.unshift(db.draft); db.due=[0,1,2]; go('success')},
  card:()=>go('cardadded'),
  session:d=>{db.training.push({...db.training.find(t=>t.pet==d.pet),...d,id:Date.now()}); go('saved')},
  pet:(d,id)=>{const p=find(id);
    if(p){ Object.keys(d).forEach(k=>{if(String(p[k])!=d[k]) log(p,`${k}: ${p[k]} → ${d[k]}`)}); Object.assign(p,d); }
    else { const n={...pet(Date.now(),d.name,d.type,d.breed,d.age,''),...d}; log(n,'Record created'); db.pets.push(n); }
    toast('Record saved'); go('admin')},
  record:(d,k)=>{chart(db.patient)[k].unshift([d.title,d.details,new Date().toDateString().slice(4)]); toast('Record saved'); render()},
  status:(d,id)=>{const p=find(id); log(p,`Status: ${p.status} → ${d.status}`); p.status=d.status; render()},
  archive:(d,id)=>{const p=find(id); log(p,`Archived: ${d.reason}`); p.status='Archived'; toast('Record archived'); go('admin')},
  ai:d=>{db.plan=d; go('plan')}
};

// ===== Button actions =====
const actions = {
  closeMenu:()=>$('#drawer').close(),
  patient:(el,id)=>{db.patient=id; location.hash=='#health'?render():go('health')},
  receipt:(el,id)=>{db.draft=db.receipts.find(r=>r.ref==id); go('success')},
  sheet:()=>$('#app dialog').showModal(),
  close:()=>$('#app dialog').close(),
  back:()=>history.back(),
  logout:()=>{db.logged=false; go('login')},
  eye:el=>{const i=$('[name=password]'); i.type=i.type=='password'?'text':'password'},
  social:()=>toast('Social login is not available in this demo'),
  fav:(el,id)=>{const p=find(id); p.fav=!p.fav; render()},
  adopt:(el,id)=>{const p=find(id); p.status='Pending'; log(p,'Status: Available → Pending'); toast('Application sent'); render()},
  tab:(el,id)=>{db.tab=id; render()},
  delTraining:(el,id)=>{if(el.textContent!='Tap again to delete') return el.textContent='Tap again to delete'; db.training=db.training.filter(t=>t.id!=id); render()},
  save:()=>{const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([$('#app').innerText])); a.download='petpal-report.txt'; a.click()},
  share:()=>navigator.clipboard.writeText(`PetPal care plan for ${db.plan.name} (${db.plan.cond})`).then(()=>toast('Summary copied'),()=>toast('Copy not allowed by this browser'))
};

function openMenu(){ const d=$('#drawer'); d.innerHTML=screens.menu(); d.showModal(); }
document.addEventListener('click',e=>{
  const drawer=$('#drawer');
  if(e.target===drawer) return drawer.close(); // tap outside the menu
  if(e.target.closest('#drawer [data-go], #drawer [data-act]')) drawer.close();
  const el=e.target.closest('[data-act],[data-go]'); if(!el) return;
  if(el.dataset.act) actions[el.dataset.act](el,el.dataset.id); else if(el.dataset.go=='menu') openMenu(); else go(el.dataset.go);
});
document.addEventListener('keydown',e=>{ if(e.key=='Enter'&&e.target.matches('div[role=button]')) e.target.click(); });
document.addEventListener('input',e=>{ if(e.target.id=='search'){ db.query=e.target.value; const l=$('#list'); l.innerHTML=lists[l.dataset.list](); }});
document.addEventListener('change',e=>{ if(e.target.matches('.fee')) $('#total').textContent='₱'+[...document.querySelectorAll('.fee:checked')].reduce((s,c)=>s+ +c.value,TAX); });
document.addEventListener('submit',e=>{ e.preventDefault(); const f=e.target; forms[f.dataset.form](Object.fromEntries(new FormData(f)),f.dataset.id); });
addEventListener('hashchange',render);
render();
