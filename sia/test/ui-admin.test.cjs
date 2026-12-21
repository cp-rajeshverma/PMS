/* UI test: the Admin screen (compliance packs, templates, model routing) against a temporary copy of the repository. Run: node sia/test/ui-admin.test.cjs */
const fs=require('fs'),path=require('path'),fx=require('./fixture.cjs').build(),H=fx.tmp;process.on('exit',()=>require('./fixture.cjs').clean(fx.tmp));
global.window={};const C=require(H+'/sia/web/js/core.js');global.window.SIA=C;C.views={};
const R=(root)=>p=>path.join(root,p);const sia=R(H+'/sia'),repo=R(H+'/repo');
const mk=(h)=>({
 list:async(hd,p)=>{const d=h(hd)(p||'');return fs.readdirSync(d,{withFileTypes:true}).map(e=>({name:e.name,kind:e.isDirectory()?'directory':'file'}))},
 readText:async(hd,p)=>fs.readFileSync(h(hd)(p),'utf8'),
 exists:async(hd,p)=>fs.existsSync(h(hd)(p)),
 writeNew:async(hd,p,t)=>{const f=h(hd)(p);if(fs.existsSync(f))throw new Error('exists');fs.writeFileSync(f,t)},
 appendLine:async(hd,p,t)=>fs.appendFileSync(h(hd)(p),t+'\n')});
const fsx=mk(hd=>hd==='SIA'?sia:repo);
const ctx={state:{sia:'SIA',repo:'REPO',cfg:C.parseYaml(fs.readFileSync(H+'/sia/sia-config.yaml','utf8'))},fs:fsx,refresh:async()=>{}};
const t=(n,c)=>{console.log(c?'ok   ':'FAIL ',n);if(!c)process.exitCode=1;};
require(H+'/sia/web/js/admin.js');
(async()=>{
 const el={innerHTML:'',onclick:null,onchange:null};
 C.views.admin(el,'compliance',ctx);await new Promise(r=>setTimeout(r,200));
 t('compliance page lists the five packs',['TMF','HIPAA','PCIDSS','TOGAF','SAFE'].every(i=>el.innerHTML.includes('data-id="'+i+'"')));
 t('save disabled before any change',/data-ad="save" disabled/.test(el.innerHTML));
 el.onchange({target:{dataset:{ad:'pick',id:'TOGAF'},checked:true}});el.onchange({target:{dataset:{ad:'pick',id:'SAFE'},checked:true}});
 t('save enabled after ticking',!/data-ad="save" disabled/.test(el.innerHTML));
 el.onclick({target:{closest:()=>({dataset:{ad:'save'}})}});await new Promise(r=>setTimeout(r,200));
 t('profile revision r0.1 written',fs.existsSync(H+'/sia/admin/project-profile-r0.1.yaml')&&/SAFE/.test(fs.readFileSync(H+'/sia/admin/project-profile-r0.1.yaml','utf8')));
 t('event line written',/Compliance packs chosen: SAFE, TOGAF/.test(fs.readFileSync(H+'/sia/events.log','utf8')));
 t('page shows the file in force',el.innerHTML.includes('project-profile-r0.1.yaml'));
 el.onchange({target:{dataset:{ad:'pick',id:'SAFE'},checked:false}});el.onclick({target:{closest:()=>({dataset:{ad:'save'}})}});await new Promise(r=>setTimeout(r,200));
 t('second save is r0.2, first kept',fs.existsSync(H+'/sia/admin/project-profile-r0.2.yaml')&&fs.existsSync(H+'/sia/admin/project-profile-r0.1.yaml'));
 const hl=await C.adminCompliance(ctx,3,'HLD'),br=await C.adminCompliance(ctx,2,'BRD'),st=await C.adminCompliance(ctx,4,'STORY');
 t('HLD prompt gets TOGAF rules',hl.includes('TOGAF-02')&&!hl.includes('SAFE-01'));t('BRD prompt gets only the BRD rule',br.includes('TOGAF-04')&&!br.includes('TOGAF-02'));t('story stage gets nothing (SAFe unticked)',st==='');
 el.innerHTML='';C.views.admin(el,'templates',ctx);await new Promise(r=>setTimeout(r,300));
 t('templates page lists template files',el.innerHTML.includes('hld-part02-module-functional-template.md')&&el.innerHTML.includes('prompt templates'));
 el.onclick({target:{closest:()=>({dataset:{ad:'outline',p:'03-hld/hld-part02-module-functional-template.md'}})}});await new Promise(r=>setTimeout(r,200));
 t('structure shown',el.innerHTML.includes('Document control'));

 // ---- LLM routing
 el.innerHTML='';C.views.admin(el,'llm',ctx);await new Promise(r=>setTimeout(r,200));
 t('llm page renders with no profiles',el.innerHTML.includes('Model profiles')&&el.innerHTML.includes('Save settings'));
 const clk=(d)=>el.onclick({target:{closest:()=>({dataset:d})}});const chg=(d,v)=>el.onchange({target:{dataset:d,value:v}});
 clk({ad:'padd'});chg({ad:'pf',i:'0',f:'id'},'main-a');chg({ad:'pf',i:'0',f:'provider'},'anthropic');chg({ad:'pf',i:'0',f:'model'},'m2');chg({ad:'pf',i:'0',f:'max_prompt_chars'},'200000');chg({ad:'pf',i:'0',f:'key_env'},'ANTHROPIC_API_KEY');
 clk({ad:'padd'});chg({ad:'pf',i:'1',f:'id'},'long-g');chg({ad:'pf',i:'1',f:'provider'},'google');chg({ad:'pf',i:'1',f:'model'},'m1');chg({ad:'pf',i:'1',f:'max_prompt_chars'},'900000');chg({ad:'pf',i:'1',f:'key_env'},'GOOGLE_API_KEY');
 clk({ad:'radd'});chg({ad:'rf',i:'0',f:'prompt_type'},'HLD');chg({ad:'rf',i:'0',f:'stage'},'3');chg({ad:'rf',i:'0',f:'chunk'},'F-B');chg({ad:'rf',i:'0',f:'use'},'main-a, long-g');
 t('save enabled when valid',!/data-ad="lsave" disabled/.test(el.innerHTML));
 t('try panel skips the small model for 215000 characters',/<s>main-a<\/s>/.test(el.innerHTML)&&/<b>long-g<\/b>/.test(el.innerHTML));
 chg({ad:'pf',i:'0',f:'key_env'},'sk-abc');t('a key typed by mistake blocks saving',/never the key itself/.test(el.innerHTML)&&/data-ad="lsave" disabled/.test(el.innerHTML));
 chg({ad:'pf',i:'0',f:'key_env'},'ANTHROPIC_API_KEY');
 clk({ad:'lsave'});await new Promise(r=>setTimeout(r,200));
 t('llm revision r0.1 written without any key',fs.existsSync(H+'/sia/admin/llm-routing-r0.1.yaml')&&!/sk-/.test(fs.readFileSync(H+'/sia/admin/llm-routing-r0.1.yaml','utf8')));
 const rt=await C.adminRoute(ctx,{type:'HLD',stage:3,chunk:'F-B',chars:215000});t('factory route is long-g first',rt.first==='long-g'&&rt.rule==='R1');
 clk({ad:'rup',i:'0'});chg({ad:'pf',i:'0',f:'model'},'m2b');clk({ad:'lsave'});await new Promise(r=>setTimeout(r,200));
 t('second save is r0.2, first kept',fs.existsSync(H+'/sia/admin/llm-routing-r0.2.yaml')&&fs.existsSync(H+'/sia/admin/llm-routing-r0.1.yaml'));
})().catch(e=>console.log('ERR',e.stack));
