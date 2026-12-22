const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const names={home:"Overview",chat:"AI Chat",solve:"Question Solver",writer:"AI Writer",code:"Code Assistant",translate:"Translator",studio:"Creative Studio",settings:"Settings & Setup"};
let history=[],busy=false,attachments=[],speakResponses=true,recognition=null;
function toast(t){let e=$("#toast");e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2500)}
function go(p){if(!names[p])return;$$(".page").forEach(x=>x.classList.toggle("active",x.id==="page-"+p));$$(".nav").forEach(x=>x.classList.toggle("active",x.dataset.page===p));$("#crumb").textContent=names[p];$("#sidebar").classList.remove("open");scrollTo({top:0,behavior:"smooth"})}
$$("[data-page]").forEach(b=>b.onclick=()=>go(b.dataset.page));$$("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));$("#menu").onclick=()=>$("#sidebar").classList.toggle("open");
function welcome(){ $("#messages").innerHTML=`<div class="welcome"><div class="welcomeV animated-logo"><span class="logo-ring"></span><b>V</b></div><h2>What can I help you with?</h2><p>I'm here to explain, solve, brainstorm and build with you.</p><div class="suggest"><button data-prompt="Explain artificial intelligence in simple words with examples.">Explain AI simply ↗</button><button data-prompt="Help me plan a beginner-friendly website project.">Plan a website project ↗</button><button data-prompt="Teach me a useful programming concept step by step.">Learn programming ↗</button></div></div>`;$$("[data-prompt]").forEach(b=>b.onclick=()=>{$("#chatInput").value=b.dataset.prompt;send()})}
welcome();
async function status(){try{let d=await(await fetch("/api/status")).json();$("#dot").className=d.ready?"online":"";$("#statusText").textContent=d.ready?"AI connected":"AI setup needed";$("#statusSub").textContent=d.ready?"Server ready · "+d.model:"Add API key in .env";$("#settingStatus").textContent=d.ready?"Connected and ready":"Not connected yet";$("#settingDetail").textContent=d.ready?"Server configured with "+d.model:"Copy .env.example to .env, add your key, then restart the server."}catch{$("#statusText").textContent="Server unavailable";$("#statusSub").textContent="Start the Node server";$("#settingStatus").textContent="Server unavailable";$("#settingDetail").textContent="Run npm start and refresh this page."}}
status();$("#refresh").onclick=status;
function bubble(role,text){let r=document.createElement("div");r.style.cssText="margin:12px 0;max-width:95%;margin-left:"+(role==="user"?"auto":"0");let tag=document.createElement("small");tag.textContent=role==="user"?"YOU":"VEXORA AI";tag.style.cssText="display:block;color:#a895ff;font-size:9px;margin-bottom:5px";let body=document.createElement("div");body.textContent=text;body.style.cssText="white-space:pre-wrap;background:"+(role==="user"?"#292545":"#1a2032")+";padding:12px;border-radius:9px;color:#e5e8f7;font-size:11px;line-height:1.7";r.append(tag,body);$("#messages").append(r);$("#messages").scrollTop=$("#messages").scrollHeight}
async function ask(message,mode="chat",past=[],files=[]){let r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message,mode,history:past,attachments:files})});let d=await r.json();if(!r.ok)throw Error(d.error||"Request failed");return d.reply}
async function send(){if(busy)return;let m=$("#chatInput").value.trim();if(!m&&!attachments.length)return;if(!m)m="Please analyze the attached file(s) and tell me what they contain.";$("#chatInput").value="";busy=true;bubble("user",m);let wait=document.createElement("p");wait.textContent="VEXORA is thinking…";wait.style.color="#a895ff";$("#messages").append(wait);try{let a=await ask(m,"chat",history,attachments);wait.remove();bubble("assistant",a);speak(a);history.push({role:"user",content:m},{role:"assistant",content:a});history=history.slice(-10);clearAttachments()}catch(e){wait.remove();bubble("assistant",e.message)}finally{busy=false}}
$("#chatForm").onsubmit=e=>{e.preventDefault();send()};$("#chatInput").onkeydown=e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}};
async function feature(input,mode,target,button,prompt){let text=$(input).value.trim();if(!text){toast("Please enter some text first.");return}let b=$(button),old=b.textContent;b.disabled=true;b.textContent="Working...";$(target).textContent="VEXORA is working on it…";try{let answer=await ask(prompt(text),mode);$(target).textContent=answer;let c=document.createElement("button");c.textContent="Copy result";c.onclick=async()=>{try{await navigator.clipboard.writeText(answer);toast("Copied to clipboard")}catch{toast("Clipboard unavailable")}};$(target).append(c)}catch(e){$(target).textContent=e.message}finally{b.disabled=false;b.textContent=old}}
$("#solveBtn").onclick=()=>feature("#solveInput","solve","#solveResult","#solveBtn",x=>x);
$("#writerBtn").onclick=()=>feature("#writerInput","writer","#writerResult","#writerBtn",x=>$("#writerTask").value+" in a "+$("#writerTone").value+" tone:\\n\\n"+x);
$("#codeBtn").onclick=()=>feature("#codeInput","code","#codeResult","#codeBtn",x=>"Language: "+$("#codeLang").value+"\\nTask: "+$("#codeTask").value+"\\n\\n"+x);
$("#translateBtn").onclick=()=>feature("#translateInput","translate","#translateResult","#translateBtn",x=>"Translate from "+$("#fromLang").value+" to "+$("#toLang").value+". Return translation and preserve meaning:\\n\\n"+x);
$("#studioBtn").onclick=()=>feature("#studioInput","studio","#studioResult","#studioBtn",x=>"Create a detailed image-generation prompt. Style: "+$("#studioStyle").value+". Aspect ratio: "+$("#studioRatio").value+". Include subject, composition, lighting, environment, palette and visual details. Produce prompt only; do not claim to render an image. Idea: "+x);
$("#newChat").onclick=()=>{history=[];welcome();go("chat")};

function renderAttachments(){
 let box=$("#attachmentPreview");
 box.innerHTML="";
 attachments.forEach((file,index)=>{
  let chip=document.createElement("div");
  chip.className="attachment-chip";
  let name=document.createElement("span");
  name.textContent=file.name+" · "+Math.max(1,Math.round(file.size/1024))+" KB";
  let remove=document.createElement("button");
  remove.type="button";
  remove.textContent="×";
  remove.title="Remove file";
  remove.onclick=()=>{attachments.splice(index,1);renderAttachments()};
  chip.append(name,remove);
  box.append(chip);
 });
}

function clearAttachments(){attachments=[];$("#fileInput").value="";renderAttachments()}

$("#fileBtn").onclick=()=>$("#fileInput").click();
$("#fileInput").onchange=async()=>{
 let files=[...$("#fileInput").files];
 if(!files.length)return;
 if(attachments.length+files.length>5){toast("You can attach up to 5 files.");$("#fileInput").value="";return}
 for(const file of files){
  if(file.size>12*1024*1024){toast(file.name+" is larger than 12 MB.");continue}
  let textKinds=/^(text\/|application\/(json|javascript|x-javascript)|application\/xml)/;
  let textExtension=/\.(txt|md|csv|json|js|jsx|ts|tsx|html|css|xml|yml|yaml|log)$/i;
  if(textKinds.test(file.type)||textExtension.test(file.name)){
   try{
    let text=await file.text();
    attachments.push({kind:"text",name:file.name,size:file.size,text:text.slice(0,100000)});
   }catch{toast("Could not read "+file.name)}
  }else{
   let data=await new Promise((resolve,reject)=>{
    let reader=new FileReader();
    reader.onload=()=>resolve(String(reader.result).split(",")[1]||"");
    reader.onerror=reject;
    reader.readAsDataURL(file);
   });
   attachments.push({kind:"file",name:file.name,size:file.size,mimeType:file.type||"application/octet-stream",data});
  }
 }
 renderAttachments();
 $("#fileInput").value="";
};

function speak(text){
 if(!speakResponses||!("speechSynthesis" in window)||!text)return;
 speechSynthesis.cancel();
 let utterance=new SpeechSynthesisUtterance(text.replace(/[#*`]/g," ").slice(0,4000));
 let lang=navigator.language||"en-US";
 utterance.lang=lang.toLowerCase().startsWith("ur")?"ur-PK":lang;
 utterance.rate=.95;
 speechSynthesis.speak(utterance);
}

$("#speakBtn").onclick=()=>{
 speakResponses=!speakResponses;
 $("#speakBtn").classList.toggle("active",speakResponses);
 $("#speakBtn").textContent=speakResponses?"🔊":"🔇";
 if(!speakResponses&&"speechSynthesis" in window)speechSynthesis.cancel();
 toast(speakResponses?"Voice answers enabled":"Voice answers muted");
};

const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SpeechRecognition){
 recognition=new SpeechRecognition();
 recognition.continuous=false;
 recognition.interimResults=true;
 recognition.lang=navigator.language&&navigator.language.startsWith("ur")?"ur-PK":navigator.language||"en-US";
 recognition.onstart=()=>{ $("#micBtn").classList.add("listening");$("#voiceStatus").textContent="Listening… speak now";};
 recognition.onend=()=>{ $("#micBtn").classList.remove("listening");$("#voiceStatus").textContent="Enter to send · Shift + Enter for a new line";};
 recognition.onresult=event=>{
  let transcript="";
  for(let i=event.resultIndex;i<event.results.length;i++)transcript+=event.results[i][0].transcript;
  $("#chatInput").value=transcript.trim();
  if(event.results[event.results.length-1].isFinal&&!busy)send();
 };
 recognition.onerror=event=>{toast(event.error==="not-allowed"?"Microphone permission denied":"Voice recognition unavailable")};
}else{
 $("#micBtn").onclick=()=>toast("Voice recognition is not supported in this browser.");
}
$("#micBtn").onclick=()=>{
 if(!recognition)return;
 if($("#micBtn").classList.contains("listening"))recognition.stop();
 else{
  if(busy)return;
  try{recognition.start()}catch{toast("Voice recognition is already running")}
 }
};
