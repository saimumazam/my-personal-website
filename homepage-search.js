/* Lightweight on-site search: navigate to existing pages; no external data or tracking. */
(function(){
  const form=document.getElementById("premiumSiteSearch");
  const input=document.getElementById("premiumSearchInput");
  const button=form?.querySelector("button[type=submit]");
  if(!form||!input)return;
  const destinations=[
    {terms:["home collection","sample collection","booking","book","appointment","blood collection"],url:"service-hub.html#booking"},
    {terms:["laboratory","lab","diagnostic","testing"],url:"laboratory.html"},
    {terms:["pathology","test catalogue","test list"],url:"pathology-tests.html"},
    {terms:["healthcare","health","patient","care"],url:"healthcare.html"},
    {terms:["feedback","reviews"],url:"service-hub.html#reviews"},
    {terms:["faq","questions","frequently asked"],url:"service-hub.html#faq"},
    {terms:["contact","whatsapp","email"],url:"index.html#contact"},
    {terms:["services","support"],url:"service-hub.html"},
    {terms:["about","profile"],url:"about.html"},
    {terms:["service areas","areas","location"],url:"service-areas.html"},
    {terms:["resources","projects"],url:"projects.html"}
  ];
  function isCompact(){return window.matchMedia("(max-width: 680px)").matches;}
  function openSearch(){form.classList.add("search-open");input.focus();renderSuggestions();}
  // Capture before focus-within can move the compact search control.
  form.addEventListener("pointerdown",function(event){
    if(event.target.closest("button[type=submit]") && isCompact() && !form.classList.contains("search-open")){
      event.preventDefault();openSearch();
    }
  },true);
  form.addEventListener("click",function(event){
    if(event.target.closest("button[type=submit]") && isCompact() && !form.classList.contains("search-open")){
      event.preventDefault();openSearch();
    }
  },true);
  document.addEventListener("keydown",function(event){
    if(event.key==="/" && !event.ctrlKey && !event.metaKey && !event.altKey && !event.target.closest("input,textarea,select,[contenteditable]")){
      event.preventDefault();openSearch();
    }
  });
  input.addEventListener("keydown",function(event){
    if(event.key==="Escape"){
      form.classList.remove("search-open");suggestions.hidden=true;empty.hidden=true;input.setAttribute("aria-expanded","false");input.blur();button?.focus();
    }
  });
  document.addEventListener("pointerdown",function(event){
    if(isCompact()&&!form.contains(event.target)){form.classList.remove("search-open");suggestions.hidden=true;empty.hidden=true;input.setAttribute("aria-expanded","false");}
  });
  const suggestions=document.createElement("div");
  suggestions.className="premium-search-suggestions";
  suggestions.id="premiumSearchSuggestions";
  suggestions.setAttribute("aria-label","Suggested pages");
  suggestions.hidden=true;
  form.appendChild(suggestions);
  input.setAttribute("aria-controls",suggestions.id);
  input.setAttribute("aria-expanded","false");
  const labels=[
    ["Home Collection Booking","service-hub.html#booking"],
    ["Healthcare Services","healthcare.html"],
    ["Laboratory Information","laboratory.html"],
    ["Pathology Catalogue","pathology-tests.html"],
    ["Services & Support","service-hub.html"],
    ["Contact Us","index.html#contact"],
    ["Frequently Asked Questions","service-hub.html#faq"],
    ["Patient Feedback","service-hub.html#reviews"],
    ["Service Areas","service-areas.html"],
    ["About","about.html"],
    ["Resources & Projects","projects.html"]
  ];
  function renderSuggestions(){
    const q=input.value.trim().toLowerCase();
    suggestions.replaceChildren();
    if(!q){suggestions.hidden=true;empty.hidden=true;input.setAttribute("aria-expanded","false");return;}
    const matches=labels.map(([label,url])=>{
      const name=label.toLowerCase();
      const terms=destinations.filter(item=>item.url===url).flatMap(item=>item.terms);
      const score=name===q?100:name.startsWith(q)?80:terms.some(term=>term===q)?70:name.includes(q)?60:terms.some(term=>term.startsWith(q))?50:terms.some(term=>term.includes(q))?30:0;
      return {label,url,score};
    }).filter(item=>item.score>0).sort((a,b)=>b.score-a.score).slice(0,5);
    matches.forEach(({label,url})=>{
      const link=document.createElement("a");
      link.href=url;link.textContent=label;
      suggestions.appendChild(link);
    });
    suggestions.hidden=matches.length===0;
    empty.hidden=matches.length>0;
    empty.textContent=matches.length? "": "No matching pages. Try healthcare, laboratory, booking or contact.";
    input.setAttribute("aria-expanded",String(matches.length>0));
  }
  input.addEventListener("input",renderSuggestions);
  input.addEventListener("keydown",event=>{
    if(event.key==="ArrowDown"&&!suggestions.hidden){
      event.preventDefault();suggestions.querySelector("a")?.focus();
    }
  });
  suggestions.addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();suggestions.hidden=true;input.setAttribute("aria-expanded","false");input.focus();}
    if(event.key==="ArrowDown"||event.key==="ArrowUp"){
      const links=Array.from(suggestions.querySelectorAll("a"));
      const index=links.indexOf(document.activeElement);
      if(index>=0){event.preventDefault();const next=index+(event.key==="ArrowDown"?1:-1);if(next<0){input.focus();}else{links[Math.min(next,links.length-1)]?.focus();}}
    }
  });
  document.addEventListener("pointerdown",event=>{
    if(!form.contains(event.target)){suggestions.hidden=true;empty.hidden=true;input.setAttribute("aria-expanded","false");}
  });
  const empty=document.createElement("p");
  empty.className="premium-search-empty";
  empty.setAttribute("role","status");
  empty.hidden=true;
  form.appendChild(empty);
  const status=document.createElement("span");
  status.className="premium-sr-only";status.setAttribute("role","status");form.appendChild(status);
  form.addEventListener("submit",function(event){
    event.preventDefault();
    const query=input.value.trim().toLowerCase().replace(/\s+/g," ");
    if(!query){input.focus();return;}
    const exact=destinations.find(item=>item.terms.some(term=>query===term));
    const match=exact||destinations.find(item=>item.terms.some(term=>query.includes(term)||term.includes(query)));
    if(match){window.location.assign(match.url);}
    else{status.textContent="No matching section found. Try healthcare, laboratory, booking or contact.";input.setCustomValidity("No matching section. Try healthcare, laboratory, booking or contact.");input.reportValidity();setTimeout(()=>input.setCustomValidity(""),1500);}
  });
  input.addEventListener("input",()=>{input.setCustomValidity("");status.textContent="";});
})();
