import express from "express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
app.use(helmet({contentSecurityPolicy:false}));
app.use(express.json({limit:"20mb"}));
app.use(express.static(path.join(root,"public")));
app.use("/api/",rateLimit({windowMs:60000,limit:12,standardHeaders:"draft-7",legacyHeaders:false}));

const modes = {
 chat:"You are VEXORA AI, a helpful general assistant. Be accurate, clear and friendly.",
 solve:"You are VEXORA AI Study Solver. Solve the question carefully, show steps, explain the reasoning and finish with a clearly labelled final answer.",
 writer:"You are VEXORA AI Writer. Create original, polished writing and follow the requested tone and format.",
 code:"You are VEXORA AI Code Assistant. Explain code clearly, give runnable beginner-friendly examples and prioritize secure code. Never help steal credentials, access accounts without permission or deploy malware.",
 translate:"You are VEXORA AI Translator. Translate faithfully, preserving meaning and tone.",
 studio:"You are VEXORA Creative Studio. Turn ideas into detailed image-generation prompts. Do not claim to render images."
};
app.get("/api/status",(_req,res)=>{
 const apiKey=process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY||process.env.OPENAI_API_KEY;
 res.json({ready:!!apiKey,model:process.env.GEMINI_MODEL||"gemini-3.5-flash-lite"});
});
app.post("/api/chat",async(req,res)=>{
 const {message,history=[],mode="chat",attachments=[]}=req.body||{};
 if(typeof message!=="string"||!message.trim()||message.length>12000)return res.status(400).json({error:"Enter a message (maximum 12,000 characters)."});
 const apiKey=process.env.GEMINI_API_KEY||process.env.GOOGLE_API_KEY;
 if(!apiKey)return res.status(503).json({error:"AI is not connected. Add GEMINI_API_KEY from Google AI Studio to .env, then restart VEXORA."});
 try{
  const safe=Array.isArray(history)?history.slice(-10).filter(x=>x&&["user","assistant"].includes(x.role)&&typeof x.content==="string").map(x=>({role:x.role,content:x.content.slice(0,5000)})):[];
  const model=process.env.GEMINI_MODEL||"gemini-3.5-flash-lite";
  const parts=[{text:message.trim()}];
  if(Array.isArray(attachments)){
   for(const attachment of attachments.slice(0,5)){
    if(attachment?.kind==="text"&&typeof attachment.text==="string"){
     parts.push({text:`\n\n[Attached file: ${String(attachment.name||"file").slice(0,200)}]\n${attachment.text.slice(0,100000)}`});
    }else if(attachment?.mimeType&&typeof attachment.data==="string"){
     parts.push({inlineData:{mimeType:attachment.mimeType.slice(0,100),data:attachment.data.slice(0,20*1024*1024)}});
    }
   }
  }
  const contents=[...safe.map(x=>({role:x.role==="assistant"?"model":"user",parts:[{text:x.content}]})),{role:"user",parts}];
  const response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,{
   method:"POST",
   headers:{
    "Content-Type":"application/json",
    "x-goog-api-key":apiKey
   },
   body:JSON.stringify({
    systemInstruction:{parts:[{text:modes[mode]||modes.chat}]},
    contents
   })
  });
  const result=await response.json();
  if(!response.ok){
   console.error("Gemini request failed:",result?.error?.message||response.status);
   return res.status(response.status===401||response.status===403?503:500).json({error:"AI request failed. Check the Gemini API key, model access and API account usage."});
  }
  const reply=result?.candidates?.[0]?.content?.parts?.map(part=>part.text||"").join("").trim();
  res.json({reply:reply||"No text response was returned."});
 }catch(err){console.error("AI request failed:",err?.message||err);res.status(500).json({error:"AI request failed. Check the API key, model access and API account usage."});}
});
app.get("*",(_req,res)=>res.sendFile(path.join(root,"public","index.html")));
app.listen(process.env.PORT||3000,()=>console.log(`VEXORA AI running at http://localhost:${process.env.PORT||3000}`));
