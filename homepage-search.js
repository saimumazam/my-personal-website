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
    {terms:["faq","questions","how it works","process"],url:"service-hub.html#faq"},
    {terms:["contact","whatsapp","email"],url:"index.html#contact"},
    {terms:["services","support"],url:"service-hub.html"},
    {terms:["about","profile"],url:"about.html"},
    {terms:["service areas","areas","location"],url:"service-areas.html"},
    {terms:["resources","projects"],url:"projects.html"}
  ];
  function isCompact(){return window.matchMedia("(max-width: 680px)").matches;}
  button?.addEventListener("click",function(event){
    if(isCompact()&&!form.classList.contains("search-open")){
      event.preventDefault();form.classList.add("search-open");input.focus();
    }
  });
  input.addEventListener("keydown",function(event){
    if(event.key==="Escape"&&isCompact()){
      form.classList.remove("search-open");input.blur();button?.focus();
    }
  });
  document.addEventListener("pointerdown",function(event){
    if(isCompact()&&!form.contains(event.target))form.classList.remove("search-open");
  });
  const status=document.createElement("span");
  status.className="premium-sr-only";status.setAttribute("role","status");form.appendChild(status);
  form.addEventListener("submit",function(event){
    event.preventDefault();
    const query=input.value.trim().toLowerCase().replace(/\s+/g," ");
    if(!query)return;
    const exact=destinations.find(item=>item.terms.some(term=>query===term));
    const match=exact||destinations.find(item=>item.terms.some(term=>query.includes(term)||term.includes(query)));
    if(match){window.location.assign(match.url);}
    else{status.textContent="No matching section found. Try healthcare, laboratory, booking or contact.";input.setCustomValidity("No matching section. Try healthcare, laboratory, booking or contact.");input.reportValidity();setTimeout(()=>input.setCustomValidity(""),1500);}
  });
  input.addEventListener("input",()=>input.setCustomValidity(""));
})();
