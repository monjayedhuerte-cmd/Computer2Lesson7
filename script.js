let currentPage='home';
const completed = new Set();
let typeIndex=0, tfIndex=0, tfScore=0, matchIndex=0;
let booting=false;

function $(id){return document.getElementById(id)}
function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  $(id).classList.add('active');
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.toggle('active',n.dataset.page===id));
  currentPage=id;
  if(window.innerWidth<900) $('sidebar').classList.remove('open');
  window.scrollTo({top:0,behavior:'smooth'});
  if(id==='steps') initSequence();
  if(id==='games') initGames();
}
function toggleMenu(){ $('sidebar').classList.toggle('open') }
function complete(key){
  completed.add(key);
  const pct=Math.min(100,Math.round((completed.size/8)*100));
  $('progressBar').style.width=pct+'%'; $('progressText').textContent=pct+'%';
  if(completed.size>=2) unlock('badgeExplorer');
  if(completed.size>=5) unlock('badgeThinker');
  if(completed.size>=8) unlock('badgeReady');
}
function unlock(id){$(id).classList.remove('locked');$(id).classList.add('unlocked')}
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2200)}

const concepts={
 cpu:['🧠','The CPU wakes up','When the CPU is switched on, the computer still needs software loaded into memory before it can execute commands.','Ask: What must the computer prepare before it can follow our commands?'],
 bios:['🔍','BIOS checks','The BIOS (Basic Input/Output System) performs an initial check of input/output devices, main memory, disk drives, and related components.','Ask: What is the computer checking before it continues?'],
 os:['🧩','Operating System loads','The operating system is loaded into main memory. It begins working and executes initial files and instructions.','Ask: Why does the computer need the OS?'],
 drivers:['🔌','Devices become ready','During system configuration, drivers are loaded into main memory. Drivers help peripheral devices function.','Ask: What devices need software help to work correctly?'],
 bootdevice:['💾','Boot device','A boot device is a device that loads the operating system and contains instructions/files needed to start the computer.','Ask: Where might a computer find the files it needs to start?']
};
function openConcept(key,btn){
  document.querySelectorAll('.concept').forEach(x=>x.classList.remove('active'));btn.classList.add('active');
  const c=concepts[key];
  $('conceptDisplay').innerHTML=`<div class="display-icon">${c[0]}</div><h3>${c[1]}</h3><p>${c[2]}</p><div class="micro-question"><span>THINK</span><p>${c[3]}</p></div>`;
  complete('explore-'+key);
}
function defineWord(word,meaning){$('definitionPop').innerHTML=`<b style="color:var(--cyan)">${word}</b> — ${meaning}`;complete('vocab')}

function log(msg){const el=$('consoleLog');el.insertAdjacentHTML('beforeend',`<div>&gt; ${msg}</div>`);el.scrollTop=el.scrollHeight}
function startBoot(){
  if(booting)return; booting=true;
  $('bootModeBadge').textContent='COLD BOOT';$('systemStatus').textContent='BOOTING...';
  $('terminalBody').innerHTML='<div class="big-terminal">POWER ON</div><div>Startup signal detected.</div>';
  $('labScreen').style.boxShadow='0 0 25px rgba(55,215,255,.15)';
  $('consoleLog').innerHTML='';
  const stages=[
    ['Startup','Power supplies the main components.'],
    ['BIOS / POST','BIOS performs an initial check of input/output devices, memory and drives.'],
    ['Loading OS','The operating system is loaded into main memory.'],
    ['System Configuration','Drivers are loaded to help peripheral devices function.'],
    ['READY','The computer is ready for the user.']
  ];
  stages.forEach((s,i)=>setTimeout(()=>{
    $('terminalBody').innerHTML=`<div class="big-terminal">${s[0]}</div><div>${s[1]}</div>`;
    log(s[0]+': '+s[1]);
    if(i===stages.length-1){
      booting=false;$('bootModeBadge').textContent='READY';$('systemStatus').textContent='SYSTEM READY';complete('bootlab');toast('Boot complete. Now explain what happened.');
    }
  },i*1100));
}
function warmBoot(){
  if(booting)return;
  $('bootModeBadge').textContent='WARM BOOT';$('systemStatus').textContent='RESTARTING...';
  $('terminalBody').innerHTML='<div class="big-terminal">RESTART</div><div>Warm boot: the computer is already ON.</div>';
  $('consoleLog').innerHTML='<div>&gt; Warm boot selected.</div>';
  complete('warmboot');
  setTimeout(()=>startBoot(),900);
}
function shutdownSim(){
  booting=false;$('bootModeBadge').textContent='OFF';$('systemStatus').textContent='SYSTEM OFF';
  $('terminalBody').innerHTML='<div class="big-terminal">SYSTEM OFF</div><div>Shutdown completed safely.</div>';
  log('Shutdown: computer is now OFF.');
  complete('shutdown');toast('Computer shut down safely.');
}

const typeQs=[
 ['The computer is OFF. You press the power button.','cold'],
 ['The computer is ON. You choose Restart.','warm'],
 ['The computer starts from its initial state after being OFF.','cold'],
 ['The computer is already ON and needs to restart.','warm']
];
function newTypeQuestion(){typeIndex=(typeIndex+1)%typeQs.length;$('typeQuestion').textContent=typeQs[typeIndex][0];$('typeFeedback').textContent='';$('typeFeedback').className='feedback'}
function typeAnswer(ans){
  const correct=typeQs[typeIndex][1]===ans;
  $('typeFeedback').textContent=correct?'✓ Correct! Explain what clue helped you decide.':'✗ Try again. Look at whether the computer was OFF or already ON.';
  $('typeFeedback').className='feedback '+(correct?'good':'bad');
  if(correct)complete('types');
}

const stages=[
 {id:'startup',title:'Startup',desc:'Switching power ON supplies electricity to main components such as BIOS and processor.'},
 {id:'bios',title:'BIOS: Power-On Self-Test',desc:'BIOS performs an initial check of input/output devices, memory, disk drives, and related parts.'},
 {id:'os',title:'Loading of OS',desc:'The operating system is loaded into main memory and begins working.'},
 {id:'config',title:'System Configuration',desc:'Drivers are loaded into main memory to help peripheral devices function.'}
];
function initSequence(){
  const bank=$('sequenceBank'),target=$('sequenceTarget');
  if(target.dataset.ready)return;
  target.dataset.ready='1';
  [...stages].sort(()=>Math.random()-.5).forEach(s=>addStage(s,bank));
}
function addStage(s,parent){
  const el=document.createElement('div');el.className='stage';el.draggable=true;el.dataset.id=s.id;
  el.innerHTML=`<b>${s.title}</b><small>${s.desc}</small>`;
  el.addEventListener('dragstart',e=>e.dataTransfer.setData('text/plain',s.id));
  parent.appendChild(el);
}
document.addEventListener('dragover',e=>{if(e.target.closest('.sequence-target'))e.preventDefault()});
document.addEventListener('drop',e=>{
  const target=e.target.closest('.sequence-target'); if(!target)return;e.preventDefault();
  const id=e.dataTransfer.getData('text/plain');const el=document.querySelector(`.stage[data-id="${id}"]`);
  if(el){target.querySelector('.drop-hint')?.remove();target.appendChild(el)}
});
function resetSequence(){ $('sequenceBank').innerHTML='';$('sequenceTarget').innerHTML='<div class="drop-hint">Drop the stages here in order: 1 → 2 → 3 → 4</div>';$('sequenceTarget').dataset.ready='';initSequence();$('sequenceFeedback').textContent=''}
function checkSequence(){
  const ids=[...$('sequenceTarget').querySelectorAll('.stage')].map(x=>x.dataset.id);
  const correct=['startup','bios','os','config'];
  if(ids.length!==4){$('sequenceFeedback').textContent='Add all four stages before checking.';return}
  const ok=ids.every((v,i)=>v===correct[i]);
  $('sequenceFeedback').textContent=ok?'✓ Excellent! You built the boot sequence in the correct order. Now explain each stage to a partner.':'Not quite. Think about what must happen before the OS can load, and what happens after the OS begins working.';
  $('sequenceFeedback').style.color=ok?'var(--green)':'var(--yellow)';
  if(ok){complete('sequence');toast('Sequence mastered!')}
}

function loginUser(){
  const u=$('username').value.trim(),p=$('password').value;
  if(u==='explorer'&&p==='computer3'){
    $('loginForm').classList.add('hidden');$('loggedPanel').classList.remove('hidden');$('accountStatus').textContent='UNLOCKED • Logged in';$('accountStatus').style.color='var(--green)';complete('login');toast('Login successful!');
  }else{toast('Hint: explorer / computer3')}
}
function logoutUser(){$('loginForm').classList.remove('hidden');$('loggedPanel').classList.add('hidden');$('accountStatus').textContent='LOCKED • Please log in';$('accountStatus').style.color='var(--yellow)';$('username').value='';$('password').value='';complete('logout');toast('You logged out.')}
function shutdownAccount(){logoutUser();shutdownSim();complete('account-shutdown')}
function matchAction(key){
 const map={username:'✓ User Name — the name the computer uses to identify the user.',password:'✓ Password — a secret word or code used with the user name.',login:'✓ Logging In — entering the correct user name and password.',logout:'✓ Log Out — done when you finish using the computer.',shutdown:'✓ Shut Down — the action used to turn the computer off safely.'};
 $('matchFeedback').textContent=map[key];$('matchFeedback').className='feedback good';complete('matching')
}

const tf=[
 ['Booting is the process of starting the computer.',true],
 ['A warm boot means starting a computer that was completely OFF.',false],
 ['BIOS performs an initial check during the boot process.',true],
 ['The operating system is loaded into main memory during booting.',true],
 ['Drivers can help peripheral devices function.',true]
];
function initGames(){if(!$('tfQuestion').textContent){loadTF();loadMatch()}}
function loadTF(){$('tfQuestion').textContent=tf[tfIndex][0];$('tfCount').textContent=tfIndex+1}
function answerTF(ans){
 const ok=ans===tf[tfIndex][1];$('tfFeedback').textContent=ok?'✓ Correct!':'✗ Not this time. Re-read the clue in Explore.';
 $('tfFeedback').className='feedback '+(ok?'good':'bad');if(ok)tfScore++;
 setTimeout(()=>{tfIndex++;if(tfIndex>=tf.length){$('tfQuestion').textContent=`Round complete! Score: ${tfScore}/${tf.length}`;$('tfFeedback').textContent='';if(tfScore>=4){complete('truefalse');toast('True/False badge progress unlocked!')}}else{loadTF()}},650);
}
const matchData=[
 ['Computer knows me by this name.','User Name'],
 ['A secret word Computer and I know.','Password'],
 ['I can do this if I type the correct user name and password.','Logging in'],
 ['When I finish using a computer, I do this.','Log out'],
 ['To turn off the computer I have to do this.','Shut down']
];
function loadMatch(){
 $('matchClue').textContent=matchData[matchIndex][0];
 const opts=[matchData[matchIndex][1],...['User Name','Password','Logging in','Log out','Shut down'].filter(x=>x!==matchData[matchIndex][1]).sort(()=>Math.random()-.5).slice(0,2)].sort(()=>Math.random()-.5);
 $('matchChoices').innerHTML=opts.map(x=>`<button onclick="answerMatch('${x}')">${x}</button>`).join('');
}
function answerMatch(x){
 const ok=x===matchData[matchIndex][1];$('gameMatchFeedback').textContent=ok?'✓ Correct!':'✗ Try another choice.';
 $('gameMatchFeedback').className='feedback '+(ok?'good':'bad');
 if(ok){matchIndex++;if(matchIndex>=matchData.length){complete('game-match');$('matchClue').textContent='Mission complete!';$('matchChoices').innerHTML='';}else setTimeout(loadMatch,500)}
}
function quizAnswer(i){const f=$('quizFeedback');if(i===0){f.textContent='✓ Correct. The OS provides the working software environment the computer needs to execute commands.';f.className='feedback good';complete('quiz')}else{f.textContent='✗ Think about what software the computer needs before it can execute commands.';f.className='feedback bad'}}
function showGame(id,btn){document.querySelectorAll('.game-panel').forEach(p=>p.classList.remove('active'));$('game-'+id).classList.add('active');document.querySelectorAll('.game-tab').forEach(b=>b.classList.remove('active'));btn.classList.add('active');if(id==='match')loadMatch()}
function copyPrompt(btn){navigator.clipboard?.writeText(btn.textContent);toast('Prompt copied for your facilitator notes.');complete('teacher')}
window.addEventListener('load',()=>{setTimeout(()=>$('bootScreen').classList.add('hide'),900);initGames()});
