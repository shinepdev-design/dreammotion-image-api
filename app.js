const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
let mode="prompt-image", mediaFile=null, mediaUrl=null, toastTimer=null;
const STORAGE="dreammotion_history_v1";
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function getHistory(){try{return JSON.parse(localStorage.getItem(STORAGE)||"[]")}catch{return[]}}
function saveHistory(a){localStorage.setItem(STORAGE,JSON.stringify(a));renderGallery()}
function showView(id){$$(".view").forEach(v=>v.classList.toggle("active",v.id===id));$$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.view===id));window.scrollTo({top:0,behavior:"smooth"})}
$$(".nav-item").forEach(b=>b.addEventListener("click",()=>showView(b.dataset.view)));
$("#settingsTop").addEventListener("click",()=>showView("settingsView"));
function setMode(next){mode=next;$$(".mode").forEach(b=>{const on=b.dataset.mode===mode;b.classList.toggle("active",on);b.setAttribute("aria-selected",String(on))});const needsUpload=mode==="image"||mode==="video";$("#uploadPanel").hidden=!needsUpload;$("#uploadHint").textContent=mode==="image"?"JPG, PNG or WEBP image":"MP4, MOV or WEBM video";$("#mediaInput").accept=mode==="image"?"image/*":"video/*";$("#mediaInput").value="";mediaFile=null;if(mediaUrl)URL.revokeObjectURL(mediaUrl);mediaUrl=null;$("#mediaPreview").hidden=true;$("#mediaPreview").innerHTML="";const isImage=mode==="prompt-image";$("#settingsHeading").textContent=isImage?"Image settings":"Video settings";$("#duration").closest("div").hidden=isImage;$("#durationLabel").textContent="DURATION";$("#generateBtn").innerHTML=`<span>✦</span> Generate ${isImage?"image":"video"} <span class="btn-arrow">→</span>`;$("#prompt").placeholder=isImage?"A photorealistic portrait of a Kerala village at sunrise, soft natural light, intricate details, professional photography...":"A cinematic aerial shot of a quiet Kerala beach at golden hour, gentle waves, warm sunlight, realistic film look..."}
$$(".mode").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.mode)));
$("#prompt").addEventListener("input",()=>$("#promptCount").textContent=`${$("#prompt").value.length} / 1200`);
$("#clearPrompt").addEventListener("click",()=>{$("#prompt").value="";$("#promptCount").textContent="0 / 1200"});
$("#mediaInput").addEventListener("change",e=>{const f=e.target.files?.[0];if(!f)return;mediaFile=f;if(mediaUrl)URL.revokeObjectURL(mediaUrl);mediaUrl=URL.createObjectURL(f);const p=$("#mediaPreview");p.hidden=false;p.innerHTML="";const el=document.createElement(mode==="image"?"img":"video");el.src=mediaUrl;if(mode==="video")el.controls=true;p.append(el);const label=document.createElement("p");label.className="muted small";label.textContent=`${f.name} · ${(f.size/1024/1024).toFixed(1)} MB`;p.append($("#generateBtn").addEventListener("click", async () => {
  const prompt = $("#prompt").value.trim();

  if (!prompt) {
    toast("Please enter a prompt first.");
    $("#prompt").focus();
    return;
  }

  if (mode !== "prompt-image") {
    toast("Image generation is currently enabled for Prompt to Image mode.");
    return;
  }

  const btn = $("#generateBtn");
  btn.disabled = true;
  btn.textContent = "Generating image...";

  try {
    const response = await fetch(
      "https://dreammotion-image-api.shinepdev.workers.dev/",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt })
      }
    );

    const result = await response.json();

    if (!response.ok || !result.image) {
      throw new Error(result.error || "Image generation failed.");
    }

    const item = {
      id: Date.now(),
      mode,
      prompt,
      image: result.image,
      negative: $("#negative").value,
      ratio: $("#ratio").value,
      duration: $("#duration").value,
      quality: $("#quality").value,
      style: $("#style").value,
      created: new Date().toISOString(),
      fileName: null
    };

    const a = getHistory();
    a.unshift(item);
    saveHistory(a);
    toast("Image generated successfully!");

  } catch (error) {
    toast(error.message || "Image generation failed.");
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>✦</span> Generate image <span class="btn-arrow">→</span>';
  }
});
function renderGallery(){const items=getHistory();$("#galleryCount").textContent=`${items.length} ${items.length===1?"item":"items"}`;const g=$("#galleryGrid");g.innerHTML="";if(!items.length){g.innerHTML='<div class="empty-state"><span>▧</span><strong>Your gallery is waiting</strong><p>Save a prompt from the Create tab to see it here.</p></div>';return}items.forEach(item=>{const card=document.createElement("article");card.className="creation-card";const thumb=document.createElement("div");thumb.className="creation-thumb";thumb.textContent=item.mode==="prompt-image"?"✧":item.mode==="text"?"✦":item.mode==="image"?"▧":"▶";const body=document.createElement("div");body.className="creation-body";const title=document.createElement("strong");const modeName=item.mode==="prompt-image"?"Prompt to Image":item.mode==="text"?"Text to Video":item.mode==="image"?"Image to Video":"Video to Video";title.textContent=`${modeName} · ${item.style}`;const p=document.createElement("p");p.textContent=item.prompt;const meta=document.createElement("p");meta.textContent=`${new Date(item.created).toLocaleString()} · Prompt saved (not generated)`;const actions=document.createElement("div");actions.className="creation-actions";const copy=document.createElement("button");copy.className="mini-btn";copy.textContent="Copy prompt";copy.onclick=()=>{navigator.clipboard?.writeText(item.prompt).then(()=>toast("Prompt copied."),()=>toast("Copy not available in this browser."))};const del=document.createElement("button");del.className="mini-btn";del.textContent="Delete";del.onclick=()=>saveHistory(getHistory().filter(x=>x.id!==item.id));actions.append(copy,del);body.append(title,p,meta,actions);card.append(thumb,body);g.append(card)})}
$("#clearGallery").addEventListener("click",()=>{if(confirm("Clear all saved prompt history?"))saveHistory([])});
$$(".style-card").forEach(b=>b.addEventListener("click",()=>{const s=b.dataset.style;$("#style").value=s;showView("createView");toast(`${s} style selected.`)}));
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
setMode("prompt-image");renderGallery();
