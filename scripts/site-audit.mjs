// Static site integrity checks. Run: node scripts/site-audit.mjs
import {readFileSync,existsSync} from "node:fs";
import {resolve,dirname} from "node:path";
const root=resolve(import.meta.dirname,"..");
const pages=["index.html","about.html","healthcare.html","laboratory.html","pathology-tests.html","service-hub.html","projects.html","skills.html","experience.html","professional-skills.html","highlights.html","service-areas.html"];
const html=new Map(pages.map(p=>[p,readFileSync(resolve(root,p),"utf8")]));
const problems=[];
for(const [page,source] of html){
  for(const [tag,count] of [["main",1],["footer",1]]){
    const opens=[...source.matchAll(new RegExp("<"+tag+"(?:\\s|>)","gi"))].length;
    const closes=[...source.matchAll(new RegExp("</"+tag+">","gi"))].length;
    if(opens!==count||closes!==count)problems.push(page+": expected one "+tag+" element");
  }
  if(!source.includes('id="main-content"')||!source.includes('href="#main-content"'))problems.push(page+": missing skip navigation");
  for(const m of source.matchAll(/(?:href|src)="([^"]+)"/g)){
    const value=m[1];
    if(/^(https?:|mailto:|tel:|data:|javascript:)/i.test(value))continue;
    const [file,fragment]=value.split("#");
    const path=file.split("?")[0];
    const target=path||page;
    if(path && !existsSync(resolve(root,dirname(page),path)))problems.push(page+": missing resource "+path);
    if(fragment && fragment!=="top" && html.has(target)){
      const targetHtml=html.get(target);
      if(!targetHtml.includes('id="'+decodeURIComponent(fragment)+'"'))problems.push(page+": missing anchor "+value);
    }
  }
}
const search=readFileSync(resolve(root,"homepage-search.js"),"utf8");
if(search.includes("service-hub.html#workflow"))problems.push("Search contains removed workflow anchor");
if(!search.includes("function openSearch()"))problems.push("Search opener is undefined");
const service=html.get("service-hub.html");
for(const id of ["homeBookingForm","feedbackForm","collectionDate","patientPhone","reviewMessage","bookingFormStatus","feedbackFormStatus"]){
  if(!service.includes('id="'+id+'"'))problems.push("Service Hub missing "+id);
}
if(problems.length){console.error(problems.join("\n"));process.exitCode=1;}
else console.log("Site audit passed: "+pages.length+" pages, navigation anchors, assets, and form IDs.");
