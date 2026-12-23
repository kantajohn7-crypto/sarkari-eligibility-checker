if(typeof document!=="undefined"){
  var $=function(id){return document.getElementById(id);};
  function daysLeft(o){
    var ms=new Date(o.expires)-new Date();
    var d=Math.ceil(ms/86400000);
    if(d<0)return null;
    if(d===0)return {text:"Last day today",cls:"urgent"};
    if(d===1)return {text:"1 day left",cls:"urgent"};
    if(d<=3)return {text:d+" days left",cls:"urgent"};
    if(d<=7)return {text:d+" days left",cls:"soon"};
    return {text:d+" days left",cls:""};
  }

  function qualBucket(o){var e=Number(o.edu||0);if(e<=10)return "10th";if(e===12)return "12th";if(e===13||e===14)return "iti-diploma";if(e===15||e===16)return "graduate";return "postgraduate";}
  function statusChips(o){
    var live=liveOpenings();var newest=live.slice(-8).map(function(x){return x.id;});
    var dl=daysLeft(o);var out="";
    if(o.featured)out+='<span class="statusChip newChip">Featured</span>';
    if(o.statusLabel)out+='<span class="statusChip extendedChip">'+escHtml(o.statusLabel)+'</span>';
    else if(newest.indexOf(o.id)>-1)out+='<span class="statusChip newChip">New</span>';
    if(!o.statusLabel&&/extended/i.test(o.lastDate||""))out+='<span class="statusChip extendedChip">Extended</span>';
    if(o.closingSoon||(dl&&(dl.text==="Last day today"||parseInt(dl.text,10)<=7)))out+='<span class="statusChip closingChip">Closing'+(dl?": "+dl.text:" soon")+'</span>';
    return out?'<div class="statusChips">'+out+'</div>':"";
  }
  function sortByLastDate(list){return list.slice().sort(function(a,b){return new Date(a.expires)-new Date(b.expires);});}

  function domainOf(o){return typeof domainOfOpening==="function"?domainOfOpening(o):(o.category||"Other");}
  var memoryStore={};
  function cleanIds(v){var out=[];if(Array.isArray(v))v.forEach(function(id){id=String(id);if(out.indexOf(id)<0)out.push(id);});return out;}
  function loadSet(key){
    if(Object.prototype.hasOwnProperty.call(memoryStore,key))return memoryStore[key].slice();
    try{return cleanIds(JSON.parse(localStorage.getItem(key)||"[]"));}catch(e){return[];}
  }
  function saveSet(key,v){
    var ids=cleanIds(v),raw=JSON.stringify(ids);
    try{
      localStorage.setItem(key,raw);
      if(localStorage.getItem(key)===raw){delete memoryStore[key];return true;}
    }catch(e){}
    memoryStore[key]=ids;
    return false;
  }
  var saveToastTimer=null;
  function showSaveToast(msg){
    var toast=$("saveToast");
    if(!toast){
      toast=document.createElement("div");toast.id="saveToast";toast.className="saveToast";
      toast.setAttribute("role","status");toast.setAttribute("aria-live","polite");
      document.body.appendChild(toast);
    }
    toast.textContent=msg;toast.hidden=false;toast.classList.add("show");
    if(saveToastTimer)clearTimeout(saveToastTimer);
    saveToastTimer=setTimeout(function(){toast.classList.remove("show");toast.hidden=true;},3000);
  }
  function savedJobs(){var ids=loadSet("gj_saved_jobs").filter(function(id){return OPENINGS.some(function(o){return o.id===id;});});return ids;}
  function compareJobs(){return loadSet("gj_compare_jobs").filter(function(id){return OPENINGS.some(function(o){return o.id===id;});}).slice(0,2);}
  function isSaved(id){return savedJobs().indexOf(id)>-1;}
  function isCompared(id){return compareJobs().indexOf(id)>-1;}
  function jobActionButtons(o){
    return '<div class="jobActions"><button type="button" class="miniBtn saveBtn'+(isSaved(o.id)?" active":"")+'" data-save="'+o.id+'" aria-pressed="'+isSaved(o.id)+'">'+(isSaved(o.id)?"♥ Saved":"♡ Save")+'</button>'
      +'<button type="button" class="miniBtn compareBtn'+(isCompared(o.id)?" active":"")+'" data-compare="'+o.id+'" aria-pressed="'+isCompared(o.id)+'">'+(isCompared(o.id)?"✓ Comparing":"Compare")+'</button>'
      +'</div>';
  }
  function refreshJobButtons(){
    document.querySelectorAll("[data-save]").forEach(function(b){
      var id=b.getAttribute("data-save"),on=isSaved(id);
      var opening=OPENINGS.filter(function(o){return o.id===id;})[0];
      b.classList.toggle("active",on);b.setAttribute("aria-pressed",on);
      b.textContent=on?"♥ Saved":"♡ Save";
      b.title=on?"Tap to remove from Saved Jobs":"Tap to save this job on this device";
      b.setAttribute("aria-label",(on?"Remove from Saved Jobs: ":"Save job: ")+(opening?opening.name:id));
    });
    document.querySelectorAll("[data-compare]").forEach(function(b){var on=isCompared(b.getAttribute("data-compare"));b.classList.toggle("active",on);b.setAttribute("aria-pressed",on);b.textContent=on?"✓ Comparing":"Compare";});
    var savedCount=savedJobs().length;
    var sc=$("savedTileCount");if(sc)sc.textContent=savedCount+" saved";
    var bn=$("bottomSavedLabel");if(bn)bn.textContent=savedCount?"Saved ("+savedCount+")":"Saved";
    renderCompareBar();
  }
  function renderCompareBar(){
    var bar=$("compareBar");
    if(!bar){bar=document.createElement("div");bar.id="compareBar";bar.className="compareBar";document.body.appendChild(bar);}
    var ids=compareJobs();
    if(!ids.length){bar.hidden=true;bar.innerHTML="";return;}
    var names=ids.map(function(id){var o=OPENINGS.filter(function(x){return x.id===id;})[0];return o?o.name:id;});
    bar.hidden=false;
    bar.innerHTML='<span><b>Compare:</b> '+names.map(escHtml).join(" vs ")+'</span><button type="button" id="compareOpenBtn" '+(ids.length<2?"disabled":"")+'>Compare Now</button><button type="button" id="compareClearBtn">Clear</button>';
    var ob=$("compareOpenBtn");if(ob)ob.addEventListener("click",openCompare);
    var cb=$("compareClearBtn");if(cb)cb.addEventListener("click",function(){saveSet("gj_compare_jobs",[]);refreshJobButtons();});
  }
  function openCompare(){
    var ids=compareJobs();if(ids.length<2)return;
    var jobs=ids.slice(0,2).map(function(id){return OPENINGS.filter(function(x){return x.id===id;})[0];}).filter(Boolean);
    if(jobs.length<2)return;
    function row(label,fn){return "<tr><th>"+label+"</th>"+jobs.map(function(o){return "<td>"+fn(o)+"</td>";}).join("")+"</tr>";}
    var html='<div class="guideHero"><p class="eyebrow">Compare Jobs</p><h2>Side-by-side comparison</h2><p>Only verified opening data shown here. Fee and exact criteria: check official notification.</p></div>'
      +'<div class="card compareWrap"><table class="compareTable"><thead><tr><th>Point</th>'+jobs.map(function(o){return "<th>"+escHtml(o.name)+"</th>";}).join("")+"</tr></thead><tbody>"
      +row("Government",function(o){return escHtml(o.gov==="central"?"Central Government":"State Government"+(o.stateName?" · "+o.stateName:""));})
      +row("Domain",function(o){return escHtml(domainOf(o));})
      +row("Vacancy",function(o){return escHtml(o.vacancy);})
      +row("Education",function(o){return escHtml(o.eduText);})
      +row("Age",function(o){return escHtml(o.ageText);})
      +row("Physical / Typing",function(o){return escHtml(o.physicalText||"Check official notification");})
      +row("Last date",function(o){return "<b>"+escHtml(o.lastDate)+"</b>";})
      +row("Selection",function(o){return escHtml(APPLY_STAGES[o.id]||"As per official notification");})
      +row("Official link",function(o){return '<a href="'+escHtml(o.link)+'" rel="noopener" target="_blank">Direct Apply - Official</a>';})
      +"</tbody></table></div>";
    if(!$("applyGuide"))openApplyGuide(jobs[0].id,null);
    $("applyGuideContent").innerHTML=html;$("applyGuide").hidden=false;document.body.style.overflow="hidden";$("applyGuide").scrollTop=0;$("guideBackBtn").focus();
  }
  document.addEventListener("click",function(ev){
    var sv=ev.target.closest?ev.target.closest("[data-save]"):null;
    if(sv){
      var id=sv.getAttribute("data-save"),arr=savedJobs(),i=arr.indexOf(id),nowSaved=i<0;
      if(nowSaved)arr.push(id);else arr.splice(i,1);
      var persisted=saveSet("gj_saved_jobs",arr);
      refreshJobButtons();renderSavedPage();
      ["openingSearch","homeSearch"].forEach(function(searchId){
        var searchEl=$(searchId);if(searchEl)searchEl.dispatchEvent(new Event("input"));
      });
      refreshJobButtons();
      var opening=OPENINGS.filter(function(o){return o.id===id;})[0];
      var label=opening?opening.name:"Job";
      showSaveToast(persisted
        ?(nowSaved?"♥ Saved: "+label+" — see Saved Jobs":"Removed from Saved Jobs: "+label)
        :(nowSaved?"♥ Saved for this visit: "+label+". Browser storage is blocked, so it may not stay after reload.":"Removed for this visit: "+label+". Browser storage is blocked."));
      return;
    }
    var cp=ev.target.closest?ev.target.closest("[data-compare]"):null;
    if(cp){var cid=cp.getAttribute("data-compare"),carr=compareJobs(),ci=carr.indexOf(cid);
      if(ci>-1)carr.splice(ci,1);else{if(carr.length>=2)carr.shift();carr.push(cid);}
      saveSet("gj_compare_jobs",carr);refreshJobButtons();return;}
  });
  function renderSavedPage(){
    var host=$("savedList");if(!host)return;
    var ids=savedJobs();
    var jobs=ids.map(function(id){return OPENINGS.filter(function(x){return x.id===id;})[0];}).filter(Boolean);
    var closedCount=jobs.filter(function(o){return new Date(o.expires)<=new Date();}).length;
    var cnt=$("savedCount");if(cnt)cnt.textContent=jobs.length+" saved job"+(jobs.length===1?"":"s")+(closedCount?" · "+closedCount+" closed":"");
    var ordered=jobs.slice().sort(function(a,b){
      var aClosed=new Date(a.expires)<=new Date(),bClosed=new Date(b.expires)<=new Date();
      return aClosed===bClosed?new Date(a.expires)-new Date(b.expires):aClosed?1:-1;
    });
    host.innerHTML=jobs.length?ordered.map(function(o){
      var closed=new Date(o.expires)<=new Date();
      return (closed?'<p class="small"><b>Closed:</b> last date has passed for the next opening below.</p>':"")+openingCard(o);
    }).join(""):'<div class="card"><h3>No saved jobs yet</h3><p>Tap <b>♡ Save</b> on any opening and it will appear here on this device.</p><p><a href="central.html">See Central Openings</a> · <a href="state-wise.html">See State-wise Openings</a></p></div>';
    refreshJobButtons();
  }

  var lastCheck=null;
  function scopeLabel(scope,p){var st=selectedStateName(p);return scope==="central"?"Central Government":scope==="state"?st+" (Selected State)":scope==="all"?"Central + All States":"Central + "+st;}
  function renderEligibilityResults(scope,scroll){
    if(!lastCheck)return;
    scope=scope||"central-state";
    var p=lastCheck.profile;
    var res=lastCheck.res.filter(function(r){return inEligibilityScope(r,p,scope);});
    var matched=lastCheck.matched.filter(function(o){return inEligibilityScope(o,p,scope);});
    var stateName=selectedStateName(p);
    var label={ok:"You appear eligible",near:"Close, but there is a shortfall",no:"Not eligible for this exam"};
    function matchLabel(o){return o.status==="ok"?(o.verifyOnly?"Eligible - verify subject/marks":"Eligible"):o.status==="near"?"Close - gap found":"Not eligible";}
    var summary=resultSummary(p,res,matched);
    function govCounts(test){var list=lastCheck.matched.filter(test);return {total:list.length,ok:list.filter(function(o){return o.status==="ok";}).length,close:list.filter(function(o){return o.status==="near";}).length,no:list.filter(function(o){return o.status==="no";}).length};}
    var centralCounts=govCounts(function(o){return o.gov==="central";}),stateCounts=govCounts(function(o){return o.gov==="state"&&o.state===p.state;}),otherCounts=govCounts(function(o){return o.gov==="state"&&o.state!==p.state;});
    var totalEligible=centralCounts.ok+stateCounts.ok,allEligible=totalEligible+otherCounts.ok;
    var html='<section class="dashboard"><p class="eyebrow">Your Result Dashboard</p><h2 tabindex="-1" id="resultHeading">'+(summary.counts.matched?summary.counts.matched+" "+scopeLabel(scope,p)+" opening"+(summary.counts.matched===1?"":"s")+" you are eligible for":summary.counts.closeGap?"You are close to "+summary.counts.closeGap+" "+scopeLabel(scope,p)+" opening"+(summary.counts.closeGap===1?"":"s"):"No "+scopeLabel(scope,p)+" opening matches yet")+'</h2>';
    html+='<p class="sub">Showing '+scopeLabel(scope,p)+' openings only.'+(scope==="all"?"":" Other states are excluded.")+' <b>Eligible</b> means every detail you entered fits. Before applying, verify subject, marks, experience and documents in the official notification.</p>';
    html+='<div class="govSplit" aria-label="Eligible openings by government"><div class="govSplitCard centralSplit"><span>Central Government</span><b>'+centralCounts.ok+' eligible</b><small>'+centralCounts.close+' close · '+centralCounts.no+' not eligible · '+centralCounts.total+' total</small></div><div class="govSplitCard stateSplit"><span>'+escHtml(stateName)+' (Selected State)</span><b>'+stateCounts.ok+' eligible</b><small>'+stateCounts.close+' close · '+stateCounts.no+' not eligible · '+stateCounts.total+' total</small></div></div>';
    if(scope==="all")html+='<div class="govSplitCard stateSplit" style="margin:8px 0"><span>Other States</span><b>'+otherCounts.ok+' eligible</b><small>'+otherCounts.close+' close \u00b7 '+otherCounts.no+' not eligible \u00b7 '+otherCounts.total+' total</small></div>';
    html+='<p class="govSplitTotal">'+(scope==="all"?"Total eligible: <b>"+allEligible+"</b> = "+centralCounts.ok+" Central + "+stateCounts.ok+" "+escHtml(stateName)+" + "+otherCounts.ok+" Other States":"Total eligible: <b>"+totalEligible+"</b> = "+centralCounts.ok+" Central + "+stateCounts.ok+" "+escHtml(stateName))+"</p>";
    html+='<div class="scopeFilters" role="group" aria-label="Show openings">'+[["central-state","Central + "+stateName],["central","Central Government"],["state",stateName+" only"],["all","All States"]].map(function(x){
      var n=x[0]==="all"?allEligible:x[0]==="central"?centralCounts.ok:x[0]==="state"?stateCounts.ok:totalEligible;
      return '<button type="button" data-scope="'+x[0]+'" class="'+(scope===x[0]?"active":"")+'" aria-pressed="'+(scope===x[0])+'">'+x[1]+' eligible <span>'+n+'</span></button>';
    }).join("")+'</div>';
    html+='<div class="profileChips">'+profileLabels(p).map(function(x){return "<span>"+escHtml(x)+"</span>";}).join("")+"</div>";
    html+='<div class="stats"><div class="stat"><b>'+summary.counts.ok+'</b><span>Eligible</span></div><div class="stat"><b>'+summary.counts.closeGap+'</b><span>Close - gap</span></div><div class="stat"><b>'+summary.counts.no+'</b><span>Not eligible</span></div></div>';
    html+='<div class="dashGrid"><div class="dashPanel"><h3>Top Matched Openings</h3>';
    if(summary.top.length){html+="<ul>"+summary.top.map(function(o){return "<li><b>"+escHtml(o.name)+'</b> <span class="badge '+o.status+'">'+matchLabel(o)+'</span><br><span class="deadline">Last date: '+escHtml(o.lastDate)+"</span></li>";}).join("")+"</ul>";}
    else html+="<p>No eligible or close opening in this selection right now. Try Central + "+escHtml(stateName)+" or All States, review the gaps, and check again when a new notification arrives.</p>";
    html+='</div><div class="dashPanel"><h3>Gaps and Next Steps</h3><ul>'+summary.gaps.map(function(g){return "<li>"+escHtml(g)+"</li>";}).join("")+"</ul></div></div></section>";
    html+="<h2>Current Openings Matched to Your Profile</h2><p class=\"small\">"+scopeLabel(scope,p)+" openings, automatically matched from your details above. Apply only through the official website before the last date.</p>";
    if(!matched.length)html+='<div class="card"><p>No current opening in this selection is open right now.</p></div>';
    function matchedCard(o){
      var mdl=daysLeft(o);
      html+='<div class="card match"><div class="cardTop"><span class="gov '+o.gov+'">'+(o.gov==="central"?"Central Government"+(o.stateName?" · "+escHtml(o.stateName):""):"State Government"+(o.stateName?" · "+escHtml(o.stateName):""))+'</span>'+(mdl?'<span class="daysPill '+mdl.cls+'">'+mdl.text+'</span>':"")+'</div><h3>'+escHtml(o.name)+' <span class="badge '+o.status+'">'+matchLabel(o)+"</span></h3>";
      html+='<div class="details"><div><b>Post:</b> '+escHtml(o.name)+'</div><div><b>Vacancy:</b> '+escHtml(o.vacancy)+'</div><div><b>Qualification:</b> '+escHtml(o.eduText)+'</div><div><b>Age:</b> '+escHtml(o.ageText)+'</div><div><b>Physical / Typing:</b> '+escHtml(o.physicalText)+'</div><div><b>Last date:</b> '+escHtml(o.lastDate)+"</div></div>";
      html+='<span class="lastdate">Last date: '+escHtml(o.lastDate)+"</span><ul>";
      o.reasons.forEach(function(k){html+="<li>"+escHtml(k)+"</li>";});
      if(o.status!=="no")html+='</ul><div class="applyRow"><a class="apply" href="'+escHtml(o.link)+'" rel="noopener" target="_blank">Direct Apply - Official Website</a><button type="button" class="howBtn" data-how="'+o.id+'">How to Apply A-Z</button><button type="button" class="howBtn detailBtn" data-detail="'+o.id+'">View Details</button></div>'+jobActionButtons(o)+'</div>';
      else html+='</ul><p class="small">You do not appear eligible for this opening from the details entered. <a href="'+escHtml(o.link)+'" rel="noopener" target="_blank">Check the official notification</a> before deciding.</p>'+jobActionButtons(o)+'</div>';
    }
    ["central","state"].forEach(function(gov){
      if((scope==="central"||scope==="state")&&scope!==gov)return;
      var group=matched.filter(function(o){return o.gov===gov;});
      if(!group.length)return;
      var eligible=group.filter(function(o){return o.status==="ok";}).length;
      var close=group.filter(function(o){return o.status==="near";}).length;
      html+='<div class="sectionHead '+(gov==="central"?"centralHead":"stateHead")+' resultGroupHead"><div><h3>'+(gov==="central"?"Central Government Openings":scope==="all"?"State-wise Openings (All States)":escHtml(stateName)+" Openings (Selected State)")+'</h3><p>'+eligible+' eligible, '+close+' close with a gap. Direct Apply and step-by-step How to Apply A-Z are given with every matched or close opening.</p></div><span class="sectionCount">'+group.length+' openings</span></div>';
      group.forEach(matchedCard);
    });
    html+="<h2>Your Exam Eligibility Result</h2>";
    function examCard(r){
      html+='<div class="card exam"><span class="gov '+r.gov+'">'+(r.gov==="central"?"Central Government":"State Government"+(r.stateName?" \u00b7 "+escHtml(r.stateName):""))+'</span><h3>'+escHtml(r.name)+' <span class="badge '+r.status+'">'+label[r.status]+"</span></h3>";
      html+='<div class="details"><div><b>Post:</b> '+escHtml(r.post)+'</div><div><b>Vacancy:</b> '+escHtml(r.vacancyText)+'</div><div><b>Qualification:</b> '+escHtml(r.eduText)+'</div><div><b>Age:</b> '+escHtml(r.ageText)+'</div><div><b>Physical / Typing:</b> '+escHtml(r.physicalText)+'</div><div><b>Last date:</b> As per latest official notification</div></div><ul>';
      r.gaps.forEach(function(k){html+="<li>"+escHtml(k)+"</li>";});
      html+="</ul><p><b>"+escHtml(r.next)+'</b></p><p class="small">'+escHtml(r.note)+' Check the official notification before applying.</p>';
      if(r.status!=="no")html+='<div class="applyRow"><a class="apply" href="'+escHtml(r.link)+'" rel="noopener" target="_blank">Direct Apply / Official Website</a><button type="button" class="howBtn" data-how="'+r.id+'">How to Apply A-Z</button></div></div>';
      else html+='<p class="small"><a href="'+escHtml(r.link)+'" rel="noopener" target="_blank">Check the official website</a> for the latest notification.</p></div>';
    }
    ["central","state"].forEach(function(gov){
      if((scope==="central"||scope==="state")&&scope!==gov)return;
      var group=res.filter(function(r){return r.gov===gov;});
      if(!group.length)return;
      html+='<div class="sectionHead '+(gov==="central"?"centralHead":"stateHead")+' resultGroupHead"><div><h3>'+(gov==="central"?"Central Government Exams":scope==="all"?"State Government Exams (All States)":escHtml(stateName)+" Exams (Selected State)")+'</h3><p>Eligible or close exams include Direct Apply and step-by-step How to Apply A-Z.</p></div><span class="sectionCount">'+group.length+' exams</span></div>';
      group.forEach(examCard);
    });
    $("results").innerHTML=html;
    var lines=["Government Job Eligibility Result ("+scopeLabel(scope,p)+")","Profile: "+profileLabels(p).join(" | "),
      "Matched openings: "+summary.counts.ok+" eligible (verify subject, marks, experience and documents in official notification), "+summary.counts.closeGap+" close with a gap, "+summary.counts.no+" not eligible",
      "Central Government: "+centralCounts.ok+" eligible, "+centralCounts.close+" close, "+centralCounts.no+" not eligible (total "+centralCounts.total+")",
      stateName+" (Selected State): "+stateCounts.ok+" eligible, "+stateCounts.close+" close, "+stateCounts.no+" not eligible (total "+stateCounts.total+")"];
    if(scope==="all")lines.push("Other States: "+otherCounts.ok+" eligible, "+otherCounts.close+" close, "+otherCounts.no+" not eligible (total "+otherCounts.total+")");
    lines.push(scope==="all"?"Total eligible: "+allEligible+" = "+centralCounts.ok+" Central + "+stateCounts.ok+" "+stateName+" + "+otherCounts.ok+" Other States":"Total eligible: "+totalEligible+" = "+centralCounts.ok+" Central + "+stateCounts.ok+" "+stateName,"","Top matched openings:");
    if(summary.top.length)summary.top.forEach(function(o){lines.push("- "+o.name+": "+matchLabel(o)+" | Last date: "+o.lastDate);});
    else lines.push("- No eligible or close current opening in this selection right now.");
    lines.push("","Gaps and next steps:");
    summary.gaps.forEach(function(g){lines.push("- "+g);});
    lines.push("","Exam eligibility:");
    res.forEach(function(r){lines.push("- "+r.name+": "+label[r.status]);});
    lines.push("","Check your eligibility and matched current openings: https://kantajohn7-crypto.github.io/eligibility.html","Apply only through the official website. No job is guaranteed.");
    $("shareText").value=lines.join("\n");
    window.__lastResult={profile:profileLabels(p),scope:scope,summary:summary,govCounts:{central:centralCounts,state:stateCounts,other:otherCounts,stateName:stateName,selectedState:p.state,totalEligible:scope==="all"?allEligible:totalEligible,centralPlusSelectedEligible:totalEligible,allEligible:allEligible},matched:matched,res:res,text:$("shareText").value};
    $("shareCard").hidden=false;
    if(scroll){
      var heading=$("resultHeading");
      $("results").scrollIntoView({behavior:"smooth",block:"start"});
      if(heading)heading.focus({preventScroll:true});
    }
  }
  function formError(msg,el){
    var box=$("formError");
    if(box){box.textContent=msg;box.hidden=!msg;}
    if(msg&&el){el.focus();el.scrollIntoView({behavior:"smooth",block:"center"});}
    return !msg;
  }
  function runEligibilityCheck(){
    var p={gender:$("gender").value,dob:$("dob").value,category:$("category").value,
      education:parseInt($("education").value,10),eduKey:$("education").value,eduType:($("education").value.split(":")[1]||"general"),
      height:parseFloat($("height").value)||null,chest:$("gender").value==="M"?(parseFloat($("chest").value)||null):null,
      state:$("state").value,typingWpm:parseFloat($("typingWpm").value)||0,typingLayout:$("typingLayout").value};
    var age=ageYears(p.dob,new Date());
    if(!p.dob||age===null)return formError("Please fill a valid Date of Birth first. Age is calculated from it.",$("dob"));
    if(age<10||age>80)return formError("Please check your Date of Birth. The age calculated is "+age.toFixed(1)+" years.",$("dob"));
    if(p.height!==null&&(p.height<100||p.height>230))return formError("Please enter height in centimetres, for example 168.",$("height"));
    if(p.chest!==null&&(p.chest<50||p.chest>150))return formError("Please enter chest in centimetres, for example 79.",$("chest"));
    var scope=$("govScope")?$("govScope").value:"central-state";
    if(!p.state&&(scope==="central-state"||scope==="state"))return formError("Please select your state first, or choose Central Government only / All States.",$("state"));
    if(p.typingWpm<0||p.typingWpm>150)return formError("Please enter typing speed in words per minute, for example 30.",$("typingWpm"));
    formError("");
    lastCheck={profile:p,res:evaluate(p,new Date()),matched:matchOpenings(p,new Date())};
    renderEligibilityResults($("govScope")?$("govScope").value:"central-state",true);
  }
  if($("checkBtn")){
    $("checkBtn").addEventListener("click",runEligibilityCheck);
    ["gender","dob","category","education","height","chest","state","typingWpm","typingLayout","govScope"].forEach(function(id){
      var el=$(id);if(!el)return;
      el.addEventListener("keydown",function(ev){if(ev.key==="Enter"){ev.preventDefault();runEligibilityCheck();}});
      el.addEventListener("change",function(){formError("");});
    });
    var dobEl=$("dob");if(dobEl)dobEl.max=new Date().toISOString().slice(0,10);
    var genderEl=$("gender"),chestEl=$("chest");
    function syncChest(){if(chestEl){chestEl.disabled=genderEl.value!=="M";chestEl.placeholder=genderEl.value==="M"?"e.g. 79":"Male only";}}
    if(genderEl)genderEl.addEventListener("change",syncChest);syncChest();
    function syncScopeLabels(){
      var sel=$("govScope"),stEl=$("state");if(!sel||!stEl)return;
      var st=stEl.value?selectedStateName({state:stEl.value}):"Selected State",cur=sel.value||"central-state";
      sel.innerHTML='<option value="central-state">Central + '+escHtml(st)+' (Selected State) - Default</option><option value="central">Central Government only</option><option value="state">'+escHtml(st)+' only (Selected State)</option><option value="all">All States - Central + All State Government</option>';
      sel.value=["central-state","central","state","all"].indexOf(cur)>-1?cur:"central-state";
      var hint=$("scopeHint");if(hint)hint.textContent=stEl.value?("Default: Central Government + "+st+" openings only. Other states will not show unless you choose All States."):"Select your state above. Default: Central Government + your selected state only. Other states will not show unless you choose All States.";
    }
    syncScopeLabels();
    if($("state"))$("state").addEventListener("change",function(){syncScopeLabels();if(lastCheck){lastCheck.profile.state=$("state").value;lastCheck.res=evaluate(lastCheck.profile,new Date());lastCheck.matched=matchOpenings(lastCheck.profile,new Date());renderEligibilityResults($("govScope")?$("govScope").value:"central-state",false);}});
    if($("govScope"))$("govScope").addEventListener("change",function(){if(lastCheck)renderEligibilityResults($("govScope").value,false);});
    document.addEventListener("click",function(ev){
      var b=ev.target.closest?ev.target.closest("[data-scope]"):null;
      if(!b)return;
      var scope=b.getAttribute("data-scope");
      if($("govScope"))$("govScope").value=scope;
      renderEligibilityResults(scope,false);
    });
  }

  var lastGuideTrigger=null;
  function addGuideJobButtons(id){
    var opening=OPENINGS.filter(function(o){return o.id===id;})[0];
    var hero=document.querySelector("#applyGuideContent .guideHero");
    if(!opening||!hero||hero.querySelector("[data-save]"))return;
    var wrap=document.createElement("div");wrap.innerHTML=jobActionButtons(opening);
    hero.appendChild(wrap.firstChild);refreshJobButtons();
  }
  function openApplyGuide(id,trigger){
    var html=applyGuideHtml(id);if(!html)return;
    if(!$("applyGuide")){
      var sec=document.createElement("section");sec.id="applyGuide";sec.className="guideView";sec.hidden=true;
      sec.innerHTML='<div class="guideInner"><button type="button" class="backBtn" id="guideBackBtn">&larr; Back</button><div id="applyGuideContent"></div><button type="button" class="backBtn" id="guideBackBtn2">&larr; Back</button></div>';
      document.body.appendChild(sec);
      $("guideBackBtn").addEventListener("click",closeApplyGuide);
      $("guideBackBtn2").addEventListener("click",closeApplyGuide);
    }
    lastGuideTrigger=trigger||null;
    $("applyGuideContent").innerHTML=html;addGuideJobButtons(id);
    $("applyGuide").hidden=false;
    document.body.style.overflow="hidden";
    $("applyGuide").scrollTop=0;
    $("guideBackBtn").focus();
  }
  function closeApplyGuide(){
    if(!$("applyGuide"))return;
    $("applyGuide").hidden=true;
    document.body.style.overflow="";
    if(lastGuideTrigger&&lastGuideTrigger.focus)lastGuideTrigger.focus();
  }
  function openOpeningDetail(id,trigger){
    var html=openingDetailHtml(id);if(!html)return;
    if(!$("applyGuide"))openApplyGuide(id,trigger);
    lastGuideTrigger=trigger||null;$("applyGuideContent").innerHTML=html;addGuideJobButtons(id);$("applyGuide").hidden=false;document.body.style.overflow="hidden";$("applyGuide").scrollTop=0;$("guideBackBtn").focus();
  }
  document.addEventListener("click",function(ev){
    var detail=ev.target.closest?ev.target.closest("[data-detail]"):null;
    if(detail){openOpeningDetail(detail.getAttribute("data-detail"),detail);return;}
    var btn=ev.target.closest?ev.target.closest("[data-how]"):null;
    if(btn){openApplyGuide(btn.getAttribute("data-how"),btn);}
  });
  if($("guideBackBtn"))$("guideBackBtn").addEventListener("click",closeApplyGuide);
  if($("guideBackBtn2"))$("guideBackBtn2").addEventListener("click",closeApplyGuide);
  document.addEventListener("keydown",function(ev){if(ev.key==="Escape"&&$("applyGuide")&&!$("applyGuide").hidden)closeApplyGuide();});
  if($("waBtn"))$("waBtn").addEventListener("click",function(){
    window.open("https://wa.me/?text="+encodeURIComponent($("shareText").value),"_blank");
  });
  // Multi-page helpers: counts, home search, closing soon, listing render
  function liveOpenings(){var now=new Date();return OPENINGS.filter(function(o){return new Date(o.expires)>now;});}
  function openingCard(o){
    var dl=daysLeft(o);
    return '<div class="card opening" data-id="'+o.id+'" data-domain="'+escHtml(domainOf(o))+'" data-qual="'+qualBucket(o)+'" data-gov="'+o.gov+'"'+(o.state?' data-state="'+o.state+'"':'')+' data-expires="'+o.expires+'">'
      +'<div class="cardTop"><span class="gov '+o.gov+'">'+(o.gov==="central"?"Central Government"+(o.stateName?" · "+escHtml(o.stateName):""):"State Government"+(o.stateName?" · "+escHtml(o.stateName):""))+'</span>'
      +(dl?'<span class="daysPill '+dl.cls+'">'+dl.text+'</span>':"")+'</div>'+statusChips(o)
      +'<h3>'+escHtml(o.name)+'</h3>'
      +(o.org?'<p class="small"><b>Organisation:</b> '+escHtml(o.org)+(o.location?" · "+escHtml(o.location):"")+'</p>':"")
      +(o.description?'<p>'+escHtml(o.description)+'</p>':"")
      +'<div class="metaChips"><span><b>Vacancy:</b> '+escHtml(o.vacancy)+'</span><span><b>Education:</b> '+escHtml(o.eduText)+'</span><span><b>Age:</b> '+escHtml(o.ageText)+'</span>'+(o.salary?'<span><b>Pay:</b> '+escHtml(o.salary)+'</span>':"")+(o.feeText?'<span><b>Fee:</b> '+escHtml(o.feeText)+'</span>':"")+'</div>'
      +'<p class="small"><b>Physical / Typing:</b> '+escHtml(o.physicalText||"Check official notification")+'</p>'
      +(o.selectionProcess?'<p class="small"><b>Selection:</b> '+escHtml(o.selectionProcess)+'</p>':"")
      +(o.tags?'<p class="small">'+escHtml(o.tags)+'</p>':"")
      +'<span class="lastdate">Last date: '+escHtml(o.lastDate)+'</span>'
      +'<div class="applyRow"><a class="apply" href="'+escHtml(o.link)+'" rel="noopener" target="_blank">Direct Apply - Official Website</a><button type="button" class="howBtn" data-how="'+o.id+'">How to Apply A-Z</button><button type="button" class="howBtn detailBtn" data-detail="'+o.id+'">View Details</button></div>'+jobActionButtons(o)+'</div>';
  }
  (function(){
    var live=liveOpenings();
    var central=live.filter(function(o){return o.gov==="central";});
    var state=live.filter(function(o){return o.gov==="state";});
    function setText(id,txt){var el=$(id);if(el)el.textContent=txt;}
    setText("openingsCount",live.length+" current openings");
    setText("centralChip",central.length+" Central Government openings");
    setText("stateChip",state.length+" State Government openings");
    setText("centralCount",central.length+" openings");
    setText("stateCount",state.length+" openings");
    setText("centralCardCount",central.length+" open");
    setText("stateCardCount",state.length+" open");
    setText("totalCardCount",live.length+" open");
    var closingCount=live.filter(function(o){return (new Date(o.expires)-new Date())<=7*86400000;}).length;
    setText("closingTileCount",closingCount+" closing in 7 days");setText("latestTileCount",Math.min(8,live.length)+" new");
    setText("centralTileCount",central.length+" open");setText("stateTileCount",state.length+" open");
    setText("eligibilityTileCount",live.length+" matched checks");setText("subscribeTileCount","Free alerts");
    document.querySelectorAll(".lastVerifiedNote").forEach(function(el){el.textContent=SITE_META.verifiedNote;});
    // listing containers
    var cc=$("centralList"); if(cc)cc.innerHTML=sortByLastDate(central).map(openingCard).join("");
    var sc=$("stateList");
    if(sc){
      var groups={}; state.forEach(function(o){(groups[o.state]=groups[o.state]||[]).push(o);});
      var order=Object.keys(groups).sort(function(a,b){return groups[a][0].stateName.localeCompare(groups[b][0].stateName);});
      sc.innerHTML=order.map(function(code){
        return '<div class="stateGroup" data-state-group="'+code+'" id="state-'+code+'"><div class="stateGroupHead"><h4>'+escHtml(groups[code][0].stateName)+'</h4><span data-state-count="'+code+'">'+groups[code].length+' openings</span></div>'+sortByLastDate(groups[code]).map(openingCard).join("")+'</div>';
      }).join("");
    }
    var closing=$("closingSoon");
    if(closing){
      var soon=live.slice().sort(function(a,b){return new Date(a.expires)-new Date(b.expires);}).slice(0,6);
      closing.innerHTML=soon.map(openingCard).join("");
    }
    var latest=$("latestOpenings");
    if(latest){
      latest.innerHTML=live.slice(-6).reverse().map(openingCard).join("");
    }

    // Qualification quick filters (original UI, based only on our data)
    var qualDefs=[["all","All"],["10th","10th"],["12th","12th"],["iti-diploma","ITI / Diploma"],["graduate","Graduate"],["postgraduate","Post Graduate / PhD"]];
    var filterHost=document.querySelector(".filterPanel");
    if(filterHost&&!$("qualFilters")){
      var qwrap=document.createElement("div");qwrap.className="qualWrap";
      var domains=["All Domains"].concat(typeof DOMAIN_CATEGORIES!=="undefined"?DOMAIN_CATEGORIES:["SSC","Railway","Banking","Police","Defence","Teaching","Health","Engineering","Court","PSU","Other"]);
      qwrap.innerHTML='<p class="qualTitle">Quick filter by qualification</p><div class="qualFilters" id="qualFilters" role="group" aria-label="Qualification quick filters">'+qualDefs.map(function(q){var n=q[0]==="all"?live.length:live.filter(function(o){return qualBucket(o)===q[0];}).length;return '<button type="button" data-qual-filter="'+q[0]+'" class="'+(q[0]==="all"?"active":"")+'">'+q[1]+' <span>'+n+'</span></button>';}).join("")+'</div><div class="extraFilters"><label>Department / Domain <select id="domainFilter">'+domains.map(function(d){return '<option value="'+d+'">'+d+(d==="All Domains"?"":" ("+live.filter(function(o){return domainOf(o)===d;}).length+")")+'</option>';}).join("")+'</select></label><label class="checkPill"><input type="checkbox" id="closing7Filter"> Closing in 7 days</label><label class="checkPill"><input type="checkbox" id="savedOnlyFilter"> ♥ Saved only</label></div><p class="small sortNote">Openings are sorted by last date, earliest first. Save and compare choices stay only in this browser.</p>';
      var homeRes=filterHost.querySelector(".searchResults");if(homeRes)filterHost.insertBefore(qwrap,homeRes);else filterHost.appendChild(qwrap);
      qwrap.addEventListener("click",function(ev){
        var b=ev.target.closest("[data-qual-filter]");if(!b)return;
        window.__qualFilter=b.getAttribute("data-qual-filter");
        qwrap.querySelectorAll("[data-qual-filter]").forEach(function(x){x.classList.toggle("active",x===b);x.setAttribute("aria-pressed",x===b);});
        var search=$("openingSearch");if(search)search.dispatchEvent(new Event("input"));
var hs=$("homeSearch");if(hs)hs.dispatchEvent(new Event("input"));
      });
    }
    ["domainFilter","closing7Filter","savedOnlyFilter"].forEach(function(id){var el=$(id);if(el)el.addEventListener("change",function(){var se=$("openingSearch");if(se)se.dispatchEvent(new Event("input"));var hs=$("homeSearch");if(hs)hs.dispatchEvent(new Event("input"));});});
    var homeSearch=$("homeSearch"), homeResults=$("homeSearchResults");
    if(homeSearch&&homeResults){
      homeSearch.addEventListener("input",function(){
        var q=homeSearch.value.trim().toLowerCase();
        var dom0=$("domainFilter"),c70=$("closing7Filter"),sv0=$("savedOnlyFilter");
        var extraActive=(dom0&&dom0.value!=="All Domains")||(c70&&c70.checked)||(sv0&&sv0.checked)||(window.__qualFilter&&window.__qualFilter!=="all");
        if(!q&&!extraActive){homeResults.innerHTML="";return;}
        var domEl=$("domainFilter"),c7El=$("closing7Filter"),svEl=$("savedOnlyFilter");
        var hits=sortByLastDate(live.filter(function(o){return (!window.__qualFilter||window.__qualFilter==="all"||qualBucket(o)===window.__qualFilter)&&(!domEl||domEl.value==="All Domains"||domainOf(o)===domEl.value)&&(!c7El||!c7El.checked||(new Date(o.expires)-new Date())<=7*86400000)&&(!svEl||!svEl.checked||isSaved(o.id))&&(JSON.stringify(o)+" "+domainOf(o)).toLowerCase().indexOf(q)>-1;}));hits=hits.slice(0,12);
        homeResults.innerHTML=hits.length?hits.map(openingCard).join(""):'<p class="noResults">No opening found. Try Police, SSC, Railway or Graduate.</p>';
      });
    }
    renderSavedPage();refreshJobButtons();
    // re-run card expiry/filter counts after dynamic render by dispatching input on search if present
    var s=$("openingSearch"); if(s)s.dispatchEvent(new Event("input"));
  })();

  (function(){
    var now=new Date(),counts={all:0,central:0,state:0},current="all";
    OPENINGS.forEach(function(o){if(new Date(o.expires)>now){counts.all++;counts[o.gov]++;}});
    document.querySelectorAll(".opening[data-expires]").forEach(function(card){
      var inSavedList=card.closest&&card.closest("#savedList");
      if(!inSavedList&&new Date(card.getAttribute("data-expires"))<=now){card.hidden=true;card.setAttribute("data-expired","1");}
    });
    var chip=$("openingsCount");
    if(chip)chip.textContent=counts.all+" current openings";
    var centralChip=$("centralChip");
    if(centralChip)centralChip.textContent=counts.central+" Central Government openings";
    var centralCount=$("centralCount");
    if(centralCount)centralCount.textContent=counts.central+" opening"+(counts.central===1?"":"s");
    var stateCount=$("stateCount");
    if(stateCount)stateCount.textContent=counts.state+" opening"+(counts.state===1?"":"s");
    var stateCounts={};
    OPENINGS.forEach(function(o){if(o.gov==="state"&&o.state&&new Date(o.expires)>now)stateCounts[o.state]=(stateCounts[o.state]||0)+1;});
    document.querySelectorAll("[data-state-count]").forEach(function(el){
      var n=stateCounts[el.getAttribute("data-state-count")]||0;
      el.textContent=n+" opening"+(n===1?"":"s");
    });
    var stateChip=$("stateChip");
    if(stateChip)stateChip.textContent=counts.state+" State Government openings";
    function applyFilter(f){
      current=f;var shown=0;
      var sel=$("stateFilter");var stateSel=sel?sel.value:"all";
      var searchEl=$("openingSearch");var q=searchEl?searchEl.value.trim().toLowerCase():"";
      document.querySelectorAll(".opening[data-expires]").forEach(function(card){
        if(card.closest&&card.closest("#savedList")){card.hidden=false;return;}
        var live=!card.getAttribute("data-expired");
        var domEl=$("domainFilter"),c7El=$("closing7Filter"),svEl=$("savedOnlyFilter");
        var show=live&&(!window.__qualFilter||window.__qualFilter==="all"||card.getAttribute("data-qual")===window.__qualFilter)&&(!domEl||domEl.value==="All Domains"||card.getAttribute("data-domain")===domEl.value)&&(!c7El||!c7El.checked||(new Date(card.getAttribute("data-expires"))-new Date())<=7*86400000)&&(!svEl||!svEl.checked||isSaved(card.getAttribute("data-id")))&&(f==="all"||card.getAttribute("data-gov")===f)&&(card.getAttribute("data-gov")!=="state"||stateSel==="all"||card.getAttribute("data-state")===stateSel)&&(!q||card.textContent.toLowerCase().indexOf(q)>-1);
        card.hidden=!show;if(show)shown++;
      });
      document.querySelectorAll("[data-state-group]").forEach(function(group){
        var any=false;
        group.querySelectorAll(".opening").forEach(function(card){if(!card.hidden)any=true;});
        group.hidden=!any;
      });
      document.querySelectorAll("[data-gov-section]").forEach(function(section){
        var gov=section.getAttribute("data-gov-section");
        var any=false;
        section.querySelectorAll(".opening").forEach(function(card){if(!card.hidden)any=true;});
        section.hidden=!any||counts[gov]===0||(f!=="all"&&f!==gov);
      });
      document.querySelectorAll("[data-filter]").forEach(function(b){
        b.classList.toggle("active",b.getAttribute("data-filter")===f);
      });
      var nr=$("noResults");if(nr)nr.hidden=shown>0;
      var fc=$("filterCount");
      if(fc){var cardGovs={};document.querySelectorAll(".opening[data-expires]").forEach(function(c){cardGovs[c.getAttribute("data-gov")]=1;});
        var scopeText=f!=="all"?(f==="central"?"Central Government openings":"State Government openings"):cardGovs.central&&!cardGovs.state?"Central Government openings":cardGovs.state&&!cardGovs.central?"State Government openings":"current openings";
        fc.textContent="Showing "+shown+" "+scopeText+" ("+counts.central+" Central, "+counts.state+" State across "+Object.keys(stateCounts).length+" states).";}
    }
    document.querySelectorAll("[data-filter]").forEach(function(b){
      b.addEventListener("click",function(){applyFilter(b.getAttribute("data-filter"));});
    });
    var stateFilterEl=$("stateFilter");
    if(stateFilterEl)stateFilterEl.addEventListener("change",function(){
      if(stateFilterEl.value!=="all"&&current==="central")applyFilter("state");
      else applyFilter(current);
    });
    var searchInput=$("openingSearch");
    if(searchInput)searchInput.addEventListener("input",function(){applyFilter(current);});
    try{var qs=new URLSearchParams(location.search).get("state");if(qs&&stateFilterEl&&Array.prototype.some.call(stateFilterEl.options,function(o){return o.value===qs;}))stateFilterEl.value=qs;}catch(e){}
    applyFilter("all");
  })();
  function toast(msg){$("shareToast").textContent=msg;}
  function copyResult(){
    var text=$("shareText").value;
    if(navigator.clipboard&&navigator.clipboard.writeText){
      return navigator.clipboard.writeText(text).then(function(){toast("Result copied.");});
    }
    $("shareText").select();document.execCommand("copy");toast("Result copied.");return Promise.resolve();
  }
  if($("copyBtn"))$("copyBtn").addEventListener("click",function(){copyResult().catch(function(){toast("Copy failed. Open the preview and copy manually.");});});
  if($("nativeShareBtn"))$("nativeShareBtn").addEventListener("click",function(){
    var data={title:"Government Job Eligibility Result",text:$("shareText").value,url:"https://kantajohn7-crypto.github.io/"};
    if(navigator.share){navigator.share(data).then(function(){toast("Result shared.");}).catch(function(){});}
    else copyResult().then(function(){toast("Sharing is not available here, so the result was copied.");});
  });
  if($("downloadBtn"))$("downloadBtn").addEventListener("click",function(){
    var esc=function(x){return String(x).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
    var d=window.__lastResult||{text:$("shareText").value,profile:[],summary:{counts:{ok:0,near:0,no:0},top:[],gaps:[]},govCounts:{central:{ok:0,close:0,no:0,total:0},state:{ok:0,close:0,no:0,total:0},other:{ok:0,close:0,no:0,total:0},stateName:"Selected State",totalEligible:0}};
    var top=d.summary.top.map(function(o){return "<li><b>"+esc(o.name)+"</b> - "+esc(o.lastDate)+"</li>";}).join("")||"<li>No eligible or close opening right now.</li>";
    var gaps=d.summary.gaps.map(function(g){return "<li>"+esc(g)+"</li>";}).join("");
    var card="<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Government Job Eligibility Result</title><style>body{font-family:Arial,sans-serif;background:#eef3f5;margin:0;padding:24px;color:#16202e}.card{max-width:720px;margin:auto;background:#fff;border-radius:18px;padding:28px;box-shadow:0 10px 30px rgba(0,0,0,.12)}h1{color:#0f4c5c}.stats{display:flex;gap:10px}.stats div{flex:1;background:#eaf4f1;border-radius:12px;padding:14px;text-align:center}.stats b{font-size:28px;display:block}a{color:#0f4c5c;font-weight:bold}</style></head><body><main class=\"card\"><h1>Government Job Eligibility Result</h1><p>"+esc(d.profile.join(" | "))+"</p><div class=\"stats\"><div><b>"+d.summary.counts.ok+"</b>Eligible</div><div><b>"+d.summary.counts.closeGap+"</b>Close</div><div><b>"+d.summary.counts.no+"</b>Not eligible</div></div><h2>Central and State Eligible</h2><p><b>Central Government:</b> "+d.govCounts.central.ok+" eligible, "+d.govCounts.central.close+" close, "+d.govCounts.central.no+" not eligible</p><p><b>"+esc(d.govCounts.stateName||"Selected State")+" (Selected State):</b> "+d.govCounts.state.ok+" eligible, "+d.govCounts.state.close+" close, "+d.govCounts.state.no+" not eligible</p>"+(d.scope==="all"&&d.govCounts.other?"<p><b>Other States:</b> "+d.govCounts.other.ok+" eligible, "+d.govCounts.other.close+" close, "+d.govCounts.other.no+" not eligible</p>":"")+"<p><b>Total eligible:</b> "+d.govCounts.totalEligible+" = "+d.govCounts.central.ok+" Central + "+d.govCounts.state.ok+" "+esc(d.govCounts.stateName||"Selected State")+(d.scope==="all"&&d.govCounts.other?" + "+d.govCounts.other.ok+" Other States":"")+"</p><h2>Top Matched Openings</h2><ul>"+top+"</ul><h2>Gaps and Next Steps</h2><ul>"+gaps+"</ul><p><a href=\"https://kantajohn7-crypto.github.io/\">Check again or share with a friend</a></p><p>Apply only through the official website. No job is guaranteed.</p></main></body></html>";
    var blob=new Blob([card],{type:"text/html"});var a=document.createElement("a");
    a.href=URL.createObjectURL(blob);a.download="government-job-eligibility-result.html";document.body.appendChild(a);a.click();a.remove();
    setTimeout(function(){URL.revokeObjectURL(a.href);},1000);toast("Result card downloaded.");
  });
  if($("printBtn"))$("printBtn").addEventListener("click",function(){window.print();});
  (function(){
    var links=Array.prototype.slice.call(document.querySelectorAll(".topNav a[data-nav]"));
    function setActive(id){
      links.forEach(function(a){
        var on=a.getAttribute("data-nav")===id;
        a.classList.toggle("active",on);
        if(on){a.setAttribute("aria-current","true");var bar=a.parentElement;if(bar)bar.scrollLeft=Math.max(0,a.offsetLeft-(bar.clientWidth-a.offsetWidth)/2);}
        else a.removeAttribute("aria-current");
      });
    }
    links.forEach(function(a){a.addEventListener("click",function(){setActive(a.getAttribute("data-nav"));});});
    if("IntersectionObserver" in window){
      var observer=new IntersectionObserver(function(entries){
        entries.forEach(function(entry){if(entry.isIntersecting)setActive(entry.target.id);});
      },{rootMargin:"-90px 0px -62% 0px",threshold:0});
      links.forEach(function(a){var el=document.getElementById(a.getAttribute("data-nav"));if(el)observer.observe(el);});
    }
  })();


  (function(){
    var page=(location.pathname.split("/").pop()||"index.html");
    if(page==="")page="index.html";
    var items=[
      ["index.html","Home","\u2302"],["central.html","Central","\u2605"],["state-wise.html","States","\u25A6"],
      ["eligibility.html","Check","\u2713"],["saved.html","Saved","\u2665"],["subscribe.html","Subscribe","\u2709"]
    ];
    var nav=document.createElement("nav");
    nav.className="bottomNav";nav.setAttribute("aria-label","Main pages");
    nav.innerHTML=items.map(function(it){
      var label=it[0]==="saved.html"?'<span id="bottomSavedLabel">'+it[1]+"</span>":it[1];
      return '<a href="'+it[0]+'"'+(page===it[0]?' class="active" aria-current="page"':"")+'><span class="bnIcon">'+it[2]+'</span>'+label+"</a>";
    }).join("");
    document.body.appendChild(nav);refreshJobButtons();
  })();

  window.addEventListener("storage",function(ev){
    if(ev.key!=="gj_saved_jobs"&&ev.key!=="gj_compare_jobs")return;
    delete memoryStore[ev.key];
    refreshJobButtons();renderSavedPage();
    ["openingSearch","homeSearch"].forEach(function(searchId){
      var searchEl=$(searchId);if(searchEl)searchEl.dispatchEvent(new Event("input"));
    });
    refreshJobButtons();
  });
  (function(){
    if(typeof CATEGORY_UPDATES!=="undefined"){document.querySelectorAll('a[href="admit-card.html"] small,a[href="result.html"] small').forEach(function(el){var cat=el.closest("a").getAttribute("href").replace(".html","");el.textContent=CATEGORY_UPDATES.filter(function(u){return u.cat===cat;}).length+" verified updates";});}
    var panel=document.querySelector(".updatesPanel[data-category]");
    if(!panel||typeof CATEGORY_UPDATES==="undefined")return;
    var cat=panel.getAttribute("data-category");
    var all=CATEGORY_UPDATES.filter(function(u){return u.cat===cat;});
    var host=$("categoryUpdates"),search=$("categorySearch"),countEl=$("categoryCount");
    var current="all";
    function label(u){return u.gov==="central"?"Central Government":"State Government"+(u.stateName?" - "+u.stateName:"");}
    function render(){
      var q=search?search.value.trim().toLowerCase():"";
      var hits=all.filter(function(u){
        var govOk=current==="all"||u.gov===current;
        var text=JSON.stringify(u).toLowerCase();
        return govOk&&(!q||text.indexOf(q)>-1);
      });
      panel.querySelectorAll("[data-update-filter]").forEach(function(b){
        var f=b.getAttribute("data-update-filter");
        var n=f==="all"?all.length:all.filter(function(u){return u.gov===f;}).length;
        var span=b.querySelector("span");if(span)span.textContent=n;
        b.classList.toggle("active",f===current);b.setAttribute("aria-pressed",f===current?"true":"false");
      });
      if(countEl)countEl.textContent="Showing "+hits.length+" of "+all.length+" verified updates";
      if(!host)return;
      host.innerHTML=hits.length?hits.slice().sort(function(a,b){return (b.featured?1:0)-(a.featured?1:0);}).map(function(u){
        var buttons=u.cat==='admit-card'?'<div class="updateActions"><a class="updateLink downloadLink" href="'+escHtml(u.downloadLink||u.link)+'" rel="noopener" target="_blank">Download Admit Card</a><a class="updateLink officialLink" href="'+escHtml(u.officialLink||u.link)+'" rel="noopener" target="_blank">Official Website</a></div>':'<a class="updateLink" href="'+escHtml(u.link)+'" rel="noopener" target="_blank">Open Official Website</a>';return '<article class="updateCard"><div class="updateTop"><span class="govBadge '+u.gov+'">'+escHtml(label(u))+'</span><span class="statusBadge">'+escHtml(u.status)+'</span>'+(u.featured?'<span class="statusBadge">Featured</span>':"")+'</div><h3>'+escHtml(u.title)+'</h3><p class="updateMeta"><b>'+escHtml(u.org)+'</b><br>'+escHtml(u.date)+'</p><p>'+escHtml(u.action)+'</p>'+buttons+'</article>';
      }).join(""):'<div class="noUpdates">No update found for this search/filter. Try SSC, UPSC, IBPS, Railway or JSSC, or use Official Sources below.</div>';
    }
    panel.querySelectorAll("[data-update-filter]").forEach(function(b){b.addEventListener("click",function(){current=b.getAttribute("data-update-filter");render();});});
    if(search)search.addEventListener("input",render);
    render();
  })();

}

/* ===== Advanced Premium Features 23 Dec 2026 ===== */
(function(){
  var $=function(id){return document.getElementById(id);};
  try{
    var savedTheme=localStorage.getItem("gj_theme");
    if(savedTheme)document.documentElement.setAttribute("data-theme",savedTheme);
    else if(window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.setAttribute("data-theme","dark");
    var fs=parseFloat(localStorage.getItem("gj_font")||"16");if(fs>=14&&fs<=20)document.documentElement.style.fontSize=fs+"px";
  }catch(e){}
  var skip=document.createElement("a");skip.className="skipLink";skip.href="#mainContent";skip.textContent="Skip to main content";document.body.insertBefore(skip,document.body.firstChild);
  var main=document.querySelector("main");if(main&&!main.id)main.id="mainContent";
  var bar=document.createElement("div");bar.className="readProgress";bar.setAttribute("aria-hidden","true");document.body.appendChild(bar);
  var util=document.createElement("div");util.className="utilityBar";
  util.innerHTML='<button type="button" id="themeBtn" aria-label="Toggle dark mode" title="Dark / Light">◐</button><button type="button" id="fontMinus" aria-label="Decrease text size" title="Smaller text">A-</button><button type="button" id="fontPlus" aria-label="Increase text size" title="Bigger text">A+</button><button type="button" id="topBtn" aria-label="Back to top" title="Back to top">↑</button>';
  document.body.appendChild(util);
  function onScroll(){var h=document.documentElement;var max=h.scrollHeight-h.clientHeight;bar.style.width=(max>0?(h.scrollTop/max*100):0)+"%";$("topBtn").style.opacity=h.scrollTop>500?"1":".45";}
  addEventListener("scroll",onScroll,{passive:true});onScroll();
  $("topBtn").addEventListener("click",function(){scrollTo({top:0,behavior:"smooth"});});
  $("themeBtn").addEventListener("click",function(){var dark=document.documentElement.getAttribute("data-theme")==="dark";document.documentElement.setAttribute("data-theme",dark?"light":"dark");try{localStorage.setItem("gj_theme",dark?"light":"dark");}catch(e){}});
  function font(delta){var cur=parseFloat(getComputedStyle(document.documentElement).fontSize)||16;cur=Math.min(20,Math.max(14,cur+delta));document.documentElement.style.fontSize=cur+"px";try{localStorage.setItem("gj_font",cur);}catch(e){}}
  $("fontMinus").addEventListener("click",function(){font(-1);});
  $("fontPlus").addEventListener("click",function(){font(1);});
  document.addEventListener("keydown",function(ev){
    if(ev.key==="/"&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){var s=$("homeSearch")||$("openingSearch");if(s){ev.preventDefault();s.focus();}}
  });
  // Search suggestions + popular searches + clear
  var search=$("homeSearch")||$("openingSearch");
  if(search&&typeof OPENINGS!=="undefined"){
    var terms={};OPENINGS.forEach(function(o){[o.org,o.stateName,o.eduText].forEach(function(x){if(x)terms[String(x).slice(0,60)]=1;});});
    ["Police","SSC","Railway","Banking","Graduate","12th Pass","Teaching","Court","Defence"].forEach(function(x){terms[x]=1;});
    var dl=document.createElement("datalist");dl.id="searchSuggestions";
    dl.innerHTML=Object.keys(terms).slice(0,120).map(function(x){return '<option value="'+x.replace(/"/g,"&quot;")+'">';}).join("");
    document.body.appendChild(dl);search.setAttribute("list","searchSuggestions");search.setAttribute("aria-label","Search openings");
    var wrap=search.closest(".searchWrap")||search.parentElement;
    if(wrap&&!wrap.querySelector(".popularSearches")){
      var pop=document.createElement("div");pop.className="popularSearches";
      pop.innerHTML="<span>Popular:</span>"+["Police","SSC","Railway","Graduate","Banking","Teaching"].map(function(x){return '<button type="button" data-pop="'+x+'">'+x+"</button>";}).join("")+'<button type="button" class="searchClear" id="clearSearchBtn">Clear search and filters</button>';
      wrap.appendChild(pop);
      pop.addEventListener("click",function(ev){
        var b=ev.target.closest("[data-pop]");
        if(b){search.value=b.getAttribute("data-pop");search.dispatchEvent(new Event("input",{bubbles:true}));search.focus();return;}
        if(ev.target.id==="clearSearchBtn"){
          search.value="";window.__qualFilter="all";
          document.querySelectorAll("[data-qual-filter]").forEach(function(x){x.classList.toggle("active",x.getAttribute("data-qual-filter")==="all");});
          ["domainFilter"].forEach(function(id){var el=$(id);if(el)el.selectedIndex=0;});
          ["closing7Filter","savedOnlyFilter"].forEach(function(id){var el=$(id);if(el)el.checked=false;});
          search.dispatchEvent(new Event("input",{bubbles:true}));
        }
      });
    }
  }
  // Advanced toolbar: sort + view + visible count, works on rendered cards
  function savedView(){try{return localStorage.getItem("gj_view")==="list"?"list":"card";}catch(e){return "card";}}
  function applyView(mode){
    document.body.classList.toggle("listView",mode==="list");
    document.body.setAttribute("data-view",mode);
    var g=$("viewGrid"),l=$("viewList");
    if(g){g.classList.toggle("active",mode==="card");g.setAttribute("aria-pressed",mode==="card"?"true":"false");}
    if(l){l.classList.toggle("active",mode==="list");l.setAttribute("aria-pressed",mode==="list"?"true":"false");}
    try{localStorage.setItem("gj_view",mode);}catch(e){}
  }
  applyView(savedView());
  var filterPanel=document.querySelector(".filterPanel");
  var viewHost=filterPanel||document.querySelector("#categoryUpdates,#savedList,#results");
  if(viewHost&&!$("advToolbar")){
    var tb=document.createElement("div");tb.className="advToolbar";tb.id="advToolbar";
    tb.innerHTML='<label>Sort <select id="advSort" aria-label="Sort openings"><option value="date">Last date first</option><option value="vacancy">Most vacancies</option><option value="name">Name A-Z</option></select></label>'
      +'<button type="button" id="viewGrid" class="active" aria-pressed="true">Card view</button><button type="button" id="viewList" aria-pressed="false">List view</button>'
      +'<span class="advCount" id="advCount" aria-live="polite"></span>';
    if(filterPanel)filterPanel.appendChild(tb);else viewHost.parentNode.insertBefore(tb,viewHost);
    function vacancyNum(card){var m=(card.textContent.match(/Vacancy:\s*([\d,]+)/)||[])[1];return m?parseInt(m.replace(/,/g,""),10):0;}
    function applySort(){
      var mode=$("advSort").value;
      document.querySelectorAll("#centralList,#homeSearchResults,#closingSoon,#latestOpenings,.stateGroup").forEach(function(host){
        var cards=Array.prototype.slice.call(host.querySelectorAll(":scope > .card.opening"));
        if(cards.length<2)return;
        cards.sort(function(a,b){
          if(mode==="vacancy")return vacancyNum(b)-vacancyNum(a);
          if(mode==="name")return (a.querySelector("h3")||{}).textContent.localeCompare((b.querySelector("h3")||{}).textContent);
          return new Date(a.getAttribute("data-expires"))-new Date(b.getAttribute("data-expires"));
        });
        cards.forEach(function(c){host.appendChild(c);});
      });
      updateCount();
    }
    function updateCount(){
      var visible=Array.prototype.slice.call(document.querySelectorAll(".card.opening,.updateCard")).filter(function(c){return !c.hidden&&c.offsetParent!==null;}).length;
      var txt=visible+" cards visible";if($("advCount").textContent!==txt)$("advCount").textContent=txt;
    }
    $("advSort").addEventListener("change",applySort);
    applyView(savedView());
    $("viewGrid").addEventListener("click",function(){applyView("card");});
    $("viewList").addEventListener("click",function(){applyView("list");});
    new MutationObserver(function(){updateCount();decorateCards();}).observe(document.body,{childList:true,subtree:true});
    updateCount();
  }
  // Deadline meter + share button on every opening card
  function decorateCards(){
    document.querySelectorAll(".card.opening:not([data-adv])").forEach(function(card){
      card.setAttribute("data-adv","1");
      var exp=new Date(card.getAttribute("data-expires"));var days=Math.ceil((exp-new Date())/86400000);
      if(!isNaN(days)&&days>=0){
        var pct=Math.max(4,Math.min(100,100-(days/45*100)));
        var meter=document.createElement("div");
        meter.innerHTML='<div class="deadlineMeter" role="img" aria-label="'+days+' days left to apply"><i style="width:'+pct+'%"></i></div><div class="deadlineMeterLabel">'+(days===0?"Last day today":days+" day"+(days===1?"":"s")+" left to apply")+"</div>";
        var ld=card.querySelector(".lastdate");if(ld)ld.parentNode.insertBefore(meter,ld.nextSibling);else card.appendChild(meter);
      }
      var actions=card.querySelector(".jobActions")||card.querySelector(".applyRow");
      if(actions&&!card.querySelector(".shareJobBtn")){
        var b=document.createElement("button");b.type="button";b.className="shareJobBtn";b.textContent="Share";
        b.setAttribute("aria-label","Share this opening");
        b.addEventListener("click",function(){
          var title=(card.querySelector("h3")||{}).textContent||"Government job opening";
          var link=(card.querySelector("a.apply")||{}).href||location.href;
          var text=title+" - apply only on the official website: "+link;
          if(navigator.share)navigator.share({title:title,text:text,url:link}).catch(function(){});
          else if(navigator.clipboard)navigator.clipboard.writeText(text).then(function(){b.textContent="Copied";setTimeout(function(){b.textContent="Share";},1600);});
        });
        actions.appendChild(b);
      }
    });
  }
  decorateCards();
  // Reveal on scroll
  if("IntersectionObserver" in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("shown");io.unobserve(e.target);}});},{threshold:.06});
    document.querySelectorAll(".pageCard,.shortcutTile,.sectionTitle").forEach(function(el){el.classList.add("reveal");io.observe(el);});
  }
  // Eligibility: profile progress, live age, remember profile on this device only
  var fields=["gender","dob","category","education","height","chest","state","typingSpeed","typingLayout","govScope"];
  if($("dob")&&$("checkBtn")){
    var host=$("checkBtn").parentElement;
    var prog=document.createElement("div");
    prog.innerHTML='<p class="small"><b>Profile completion:</b> <span id="profilePct">0%</span></p><div class="profileProgress"><i id="profileBar"></i></div><p class="ageLive" id="ageLive" aria-live="polite"></p><button type="button" class="searchClear" id="clearProfileBtn">Clear saved profile from this device</button>';
    host.insertBefore(prog,$("checkBtn"));
    try{
      var saved=JSON.parse(localStorage.getItem("gj_profile")||"null");
      if(saved)fields.forEach(function(id){var el=$(id);if(el&&saved[id]!=null&&saved[id]!=="")el.value=saved[id];});
      var stSaved=$("state");if(stSaved)stSaved.dispatchEvent(new Event("change",{bubbles:true}));
    }catch(e){}
    function refreshProfile(){
      var filled=0,total=0,data={};
      fields.forEach(function(id){var el=$(id);if(!el||el.disabled)return;total++;data[id]=el.value;if(el.value)filled++;});
      var pct=total?Math.round(filled/total*100):0;
      $("profilePct").textContent=pct+"%";$("profileBar").style.width=pct+"%";
      var dob=$("dob").value;
      if(dob){var d=new Date(dob),now=new Date();var age=now.getFullYear()-d.getFullYear()-((now.getMonth()<d.getMonth()||(now.getMonth()===d.getMonth()&&now.getDate()<d.getDate()))?1:0);
        $("ageLive").textContent=age>=0&&age<100?("Your age today: "+age+" years. Age limits are checked on each notification cut-off date."):"";}
      try{localStorage.setItem("gj_profile",JSON.stringify(data));}catch(e){}
    }
    fields.forEach(function(id){var el=$(id);if(el){el.addEventListener("change",refreshProfile);el.addEventListener("input",refreshProfile);}});
    $("clearProfileBtn").addEventListener("click",function(){try{localStorage.removeItem("gj_profile");}catch(e){}fields.forEach(function(id){var el=$(id);if(el&&(el.tagName==="INPUT"||id==="state"))el.value="";if(el&&id==="govScope")el.value="central-state";});var stClear=$("state");if(stClear)stClear.dispatchEvent(new Event("change",{bubbles:true}));refreshProfile();});
    refreshProfile();
  }
})();

