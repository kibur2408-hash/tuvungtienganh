const starterWords = [
 {id:1,en:"beautiful",vi:"xinh đẹp",topic:"Daily life",example:"She has a beautiful smile.",image:""},
 {id:2,en:"improve",vi:"cải thiện",topic:"Study",example:"I want to improve my English.",image:""},
 {id:3,en:"journey",vi:"hành trình",topic:"Travel",example:"The journey was very exciting.",image:""},
 {id:4,en:"delicious",vi:"ngon",topic:"Food",example:"This soup is delicious.",image:""},
 {id:5,en:"environment",vi:"môi trường",topic:"Nature",example:"We should protect the environment.",image:""},
 {id:6,en:"confident",vi:"tự tin",topic:"Personality",example:"She feels confident when speaking English.",image:""},
 {id:7,en:"convenient",vi:"thuận tiện",topic:"Daily life",example:"Online shopping is convenient.",image:""},
 {id:8,en:"experience",vi:"kinh nghiệm; trải nghiệm",topic:"Daily life",example:"It was a wonderful experience.",image:""}
];
let words = loadWords();
let known = new Set(JSON.parse(localStorage.getItem("wordspace-known")||"[]"));
let reviewCount = Number(localStorage.getItem("wordspace-reviews")||0);
let editingId = null, flashIndex = 0, game = null;

function loadWords(){try{const saved=JSON.parse(localStorage.getItem("wordspace-words"));return Array.isArray(saved)?saved:starterWords}catch{return starterWords}}
function save(){localStorage.setItem("wordspace-words",JSON.stringify(words));localStorage.setItem("wordspace-known",JSON.stringify([...known]));localStorage.setItem("wordspace-reviews",String(reviewCount));updateStats()}
function normalize(s){return String(s||"").toLocaleLowerCase("vi").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").replace(/[.,!?;:]/g,"").trim().replace(/\s+/g," ")}
function imageUrl(w){return w.image||`https://loremflickr.com/480/320/${encodeURIComponent(w.en)},object/all`}
function updateStats(){document.getElementById("wordCount").textContent=words.length;document.getElementById("reviewCount").textContent=reviewCount;document.getElementById("knownCount").textContent=known.size}
function renderWords(){
 const grid=document.getElementById("wordGrid"),q=normalize(document.getElementById("searchInput").value),cat=document.getElementById("categoryFilter").value;
 const filtered=words.filter(w=>(normalize(w.en).includes(q)||normalize(w.vi).includes(q))&&(cat==="all"||w.topic===cat));
 grid.innerHTML=filtered.map(w=>`<article class="word-card"><img src="${escapeAttr(imageUrl(w))}" alt="Minh họa ${escapeAttr(w.en)}" loading="lazy" onerror="this.src='https://placehold.co/480x320/f1f1ef/777?text=English+word'"><div class="word-card-body"><div class="word-top"><h3>${escapeHtml(w.en)}</h3><span class="tag">${escapeHtml(w.topic||"General")}</span></div><p class="word-meaning">${escapeHtml(w.vi)}</p>${w.example?`<p class="word-example">“${escapeHtml(w.example)}”</p>`:""}<div class="word-actions"><button class="mini-btn" data-edit="${w.id}">Sửa</button><button class="mini-btn" data-delete="${w.id}">Xóa</button></div></div></article>`).join("");
 document.getElementById("emptyState").hidden=filtered.length>0;
 grid.hidden=filtered.length===0;
 const select=document.getElementById("categoryFilter"),current=select.value,cats=[...new Set(words.map(w=>w.topic).filter(Boolean))];
 select.innerHTML='<option value="all">Tất cả chủ đề</option>'+cats.map(c=>`<option value="${escapeAttr(c)}">${escapeHtml(c)}</option>`).join("");select.value=cats.includes(current)?current:"all";
 updateStats();
}
function escapeHtml(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function escapeAttr(s){return escapeHtml(s)}
function openDialog(w=null){editingId=w?.id??null;document.getElementById("dialogTitle").textContent=w?"Chỉnh sửa từ":"Thêm từ mới";document.getElementById("englishInput").value=w?.en||"";document.getElementById("vietnameseInput").value=w?.vi||"";document.getElementById("topicInput").value=w?.topic||"";document.getElementById("exampleInput").value=w?.example||"";document.getElementById("imageInput").value=w?.image||"";document.getElementById("wordDialog").showModal()}
function closeDialog(){document.getElementById("wordDialog").close()}
function setView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===name+"View"));document.querySelectorAll(".nav-btn").forEach(b=>b.classList.toggle("active",b.dataset.view===name));if(name==="flashcards")renderFlashcard()}
document.querySelectorAll(".nav-btn").forEach(b=>b.addEventListener("click",()=>setView(b.dataset.view)));
["addBtn","heroAddBtn","emptyAddBtn"].forEach(id=>document.getElementById(id).addEventListener("click",()=>openDialog()));
document.getElementById("closeDialog").onclick=closeDialog;document.getElementById("cancelDialog").onclick=closeDialog;
document.getElementById("wordForm").addEventListener("submit",e=>{e.preventDefault();const item={id:editingId||Date.now(),en:document.getElementById("englishInput").value.trim(),vi:document.getElementById("vietnameseInput").value.trim(),topic:document.getElementById("topicInput").value.trim()||"General",example:document.getElementById("exampleInput").value.trim(),image:document.getElementById("imageInput").value.trim()};if(!item.en||!item.vi)return;if(editingId){words=words.map(w=>w.id===editingId?item:w)}else words.push(item);save();renderWords();renderFlashcard();closeDialog()});
document.getElementById("wordGrid").addEventListener("click",e=>{const edit=e.target.dataset.edit,del=e.target.dataset.delete;if(edit){const w=words.find(x=>x.id==edit);openDialog(w)}if(del&&confirm("Bạn có chắc muốn xóa từ này?")){words=words.filter(w=>w.id!=del);known.delete(Number(del));save();renderWords();renderFlashcard()}});
document.getElementById("searchInput").addEventListener("input",renderWords);document.getElementById("categoryFilter").addEventListener("change",renderWords);

function renderFlashcard(){if(!words.length){document.getElementById("flashWord").textContent="Chưa có từ";document.getElementById("flashMeaning").textContent="Hãy thêm từ vựng trước";document.getElementById("flashImage").removeAttribute("src");document.getElementById("cardPosition").textContent="0 / 0";return}flashIndex=(flashIndex+words.length)%words.length;const w=words[flashIndex];document.getElementById("flashcard").classList.remove("flipped");document.getElementById("flashWord").textContent=w.en;document.getElementById("flashMeaning").textContent=w.vi;document.getElementById("flashExample").textContent=w.example||"Hãy tự đặt một câu với từ này.";document.getElementById("flashImage").src=imageUrl(w);document.getElementById("cardPosition").textContent=`${flashIndex+1} / ${words.length}`;document.getElementById("cardProgress").style.width=`${((flashIndex+1)/words.length)*100}%`}
function flip(){document.getElementById("flashcard").classList.toggle("flipped");reviewCount++;save()}
document.getElementById("flashcard").onclick=flip;document.getElementById("flipCard").onclick=flip;document.getElementById("prevCard").onclick=()=>{flashIndex--;renderFlashcard()};document.getElementById("nextCard").onclick=()=>{flashIndex++;renderFlashcard()};
document.getElementById("knownBtn").onclick=()=>{if(words[flashIndex]){known.add(words[flashIndex].id);save();flashIndex++;renderFlashcard()}};document.getElementById("unknownBtn").onclick=()=>{if(words[flashIndex]){known.delete(words[flashIndex].id);save();flashIndex++;renderFlashcard()}};

const field=document.getElementById("gameField"),answer=document.getElementById("answerInput");
function updateGameHud(){document.getElementById("score").textContent=game.score;document.getElementById("lives").textContent="♥ ".repeat(game.lives).trim()||"0";document.getElementById("level").textContent=1+Math.floor(game.score/5)}
function startGame(){if(words.length<1){alert("Hãy thêm ít nhất một từ vựng trước khi chơi.");return}stopLoop();field.querySelectorAll(".falling-word").forEach(x=>x.remove());game={score:0,lives:3,current:null,y:0,last:performance.now(),lastSpawn:0,speed:0.035,active:true,raf:0};document.getElementById("gameIntro").hidden=true;document.getElementById("gameOver").hidden=true;answer.disabled=false;document.getElementById("submitAnswer").disabled=false;document.getElementById("hintBtn").disabled=false;document.getElementById("stopGameBtn").disabled=false;document.getElementById("hintText").textContent="Gợi ý sẽ xuất hiện ở đây.";answer.value="";answer.focus();updateGameHud();spawnWord();game.raf=requestAnimationFrame(tick)}
function spawnWord(){if(!game?.active)return;const pool=words.filter(w=>w.id!==game.current?.id);const w=(pool.length?pool:words)[Math.floor(Math.random()*(pool.length?pool:words).length)];game.current=w;game.y=0;const el=document.createElement("div");el.className="falling-word";el.id="fallingWord";el.textContent=w.en;el.style.left=`${18+Math.random()*64}%`;field.appendChild(el)}
function tick(now){if(!game?.active)return;const dt=Math.min(now-game.last,50);game.last=now;const el=document.getElementById("fallingWord");if(el){game.y+=dt*(game.speed+Math.floor(game.score/5)*0.006);el.style.top=game.y+"px";if(game.y>field.clientHeight-75){el.remove();game.lives--;updateGameHud();if(game.lives<=0){endGame()}else{document.getElementById("hintText").textContent="Từ vừa rơi mất rồi. Cố lên nhé!";spawnWord()}}}if(game?.active)game.raf=requestAnimationFrame(tick)}
function stopLoop(){if(game?.raf)cancelAnimationFrame(game.raf)}
function endGame(){if(!game)return;game.active=false;stopLoop();document.getElementById("fallingWord")?.remove();answer.disabled=true;document.getElementById("submitAnswer").disabled=true;document.getElementById("hintBtn").disabled=true;document.getElementById("stopGameBtn").disabled=true;document.getElementById("finalScore").textContent=game.score;document.getElementById("gameOver").hidden=false}
function checkAnswer(){if(!game?.active||!game.current)return;const typed=normalize(answer.value);if(!typed)return;const options=game.current.vi.split(/[;,/]/).map(normalize);if(options.some(x=>x===typed)){game.score++;reviewCount++;save();document.getElementById("fallingWord")?.remove();document.getElementById("hintText").textContent="Chính xác! +1 điểm.";answer.value="";updateGameHud();spawnWord()}else{document.getElementById("hintText").textContent="Chưa đúng, thử lại nhé. Bạn có thể dùng Gợi ý.";answer.select()}}
document.getElementById("startGameBtn").onclick=startGame;document.getElementById("restartGameBtn").onclick=startGame;document.getElementById("submitAnswer").onclick=checkAnswer;answer.addEventListener("keydown",e=>{if(e.key==="Enter")checkAnswer()});
document.getElementById("hintBtn").onclick=()=>{if(game?.active&&game.current){const vi=game.current.vi;const first=vi.split(/[;,/]/)[0].trim();document.getElementById("hintText").textContent=`Gợi ý: ${first.length} ký tự — bắt đầu bằng “${first.charAt(0)}”.`;}};document.getElementById("stopGameBtn").onclick=()=>{if(game?.active){game.active=false;stopLoop();document.getElementById("fallingWord")?.remove();document.getElementById("gameIntro").hidden=false;document.getElementById("gameIntro").querySelector("h3").textContent="Bạn đã dừng trò chơi";answer.disabled=true;document.getElementById("submitAnswer").disabled=true;document.getElementById("hintBtn").disabled=true;document.getElementById("stopGameBtn").disabled=true}};
renderWords();renderFlashcard();updateStats();
