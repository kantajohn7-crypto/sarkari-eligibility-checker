"use strict";
var SITE_META={lastVerified:"23 December 2026",verifiedNote:"Openings last verified against official sources on 23 December 2026. Dates can change by corrigendum, so confirm on the official website before applying."};
function ageYears(dobStr, onDate){
  if(!dobStr) return null;
  var dob=new Date(dobStr+"T00:00:00"); if(isNaN(dob)) return null;
  var ms=onDate-dob; if(ms<0) return null;
  return ms/(365.2425*24*3600*1000);
}
function isVerifyOnlyReason(r){
  return /^check (the )?official/i.test(r)||/within|appears|matches|sufficient|enough for/i.test(r)&&!/gap|short|outside|below/i.test(r);
}
function hasRealGap(reasons){
  return reasons.some(function(r){
    if(/^check (the )?official/i.test(r)) return false;
    return /\bgap\b|short|outside|below|enter your|not enough|less than|exceed|over the age|\babove\b|\bover\b|not eligible|does not fit/i.test(r);
  });
}
var STATE_NAMES={UP:"Uttar Pradesh",JH:"Jharkhand",BR:"Bihar",MP:"Madhya Pradesh",RJ:"Rajasthan",DL:"Delhi",UK:"Uttarakhand",WB:"West Bengal",TN:"Tamil Nadu",HP:"Himachal Pradesh",TG:"Telangana",LA:"Ladakh (UT)",AS:"Assam",GA:"Goa",OD:"Odisha",GJ:"Gujarat",DNH:"Dadra and Nagar Haveli and Daman and Diu (UT)",JK:"Jammu & Kashmir (UT)",KA:"Karnataka",AP:"Andhra Pradesh",KL:"Kerala",ML:"Meghalaya",MZ:"Mizoram",SK:"Sikkim",OTHER:"Other State"};
function selectedStateName(p){return STATE_NAMES[p&&p.state]||"Selected State";}
function inEligibilityScope(item,p,scope){
  scope=scope||"central-state";
  if(scope==="all")return true;
  if(scope==="central")return item.gov==="central";
  if(scope==="state")return item.gov==="state"&&item.state===p.state;
  return item.gov==="central"||(item.gov==="state"&&item.state===p.state);
}

/* Canonical job-domain categories shared by the public site and the admin desk.
   Every opening gets exactly one category, so category counts and filters
   can never show 0 for a domain that has openings. */
var DOMAIN_CATEGORIES=["SSC","Railway","Banking","Police","Defence","Teaching","Health","Engineering","Court","PSU","Other"];
function normalizeDomainCategory(c){
  if(!c)return "";
  var n=String(c).trim().toLowerCase().replace(/\s+/g," ");
  var map={"ssc":"SSC","railway":"Railway","railways":"Railway","banking":"Banking","bank":"Banking","banks":"Banking","police":"Police","defence":"Defence","defense":"Defence","teaching":"Teaching","teacher":"Teaching","education":"Teaching","health":"Health","medical":"Health","engineering":"Engineering","court":"Court","judicial":"Court","legal":"Court","psu":"PSU","other":"Other"};
  return map[n]||"";
}
function domainOfOpening(o){
  if(!o)return "Other";
  var stored=normalizeDomainCategory(o.category);
  if(stored)return stored;
  if(o.category&&String(o.category).trim()&&!/police\s*\/\s*defen[cs]e/i.test(o.category))return String(o.category).trim();
  var n=((o.name||"")+" "+(o.org||"")+" "+(o.postTitle||"")+" "+(o.id||"")).toLowerCase();
  if(/court|judicial|nclt|legislative counsel|legal officer|advocate/.test(n))return "Court";
  if(/\bbank\b|banking|ibps|\brbi\b|nabard|\bsbi\b|reserve bank/.test(n))return "Banking";
  if(/\bnda\b|\bcds\b|coast guard|navy|naval|\barmy\b|air force|defence|defense|\bbsf\b|border security|capf|assam rifles|military/.test(n))return "Defence";
  if(/police|constable|sub-inspector|sub inspector|fireman|fire officer|forest guard|warder|uniformed/.test(n))return "Police";
  if(/railway|\brrb\b|loco pilot/.test(n))return "Railway";
  if(/\bssc\b|staff selection/.test(n))return "SSC";
  if(/nurse|nursing|medical|doctor|health|ayush|pharmacist|veterinary|hospital|aiims|mbbs|ophthalmic|livestock|food safety/.test(n))return "Health";
  if(/non-teaching|non teaching/.test(n))return "Other";
  if(/teacher|professor|faculty|\btet\b|education development officer|school/.test(n))return "Teaching";
  if(/bhel|nhpc|sjvn|wapcos|mazagon|national seeds|\bnlc\b|iocl|ucil|grse|heavy water|apgcl|coal india|steel authority|power grid|ntpc|ongc/.test(n))return "PSU";
  if(/engineer|engineering|technician|technical|junior engineer|scientist|research|\bjrf\b|draftsman|surveyor|cartographer|informatics|agriculture officer|technology manager|project associate|scientific|barc|csir/.test(n))return "Engineering";
  if(/university|\biim\b|\bnit\b|\biit\b|\biiit\b|tutor|instructor/.test(n))return "Teaching";
  return "Other";
}

var EXAMS=[
 {id:"sscgd",name:"SSC GD Constable",gov:"central",post:"Constable (GD) in CAPFs, SSF and Rifleman in Assam Rifles",vacancyText:"Vacancies vary by notification",ageText:"18-23 years",physicalText:"Height/chest and running as shown in your result",link:"https://ssc.gov.in",edu:10,eduText:"10th pass",ageMin:18,ageMax:23,relax:{OBC:3,SC:5,ST:5},
  height:{M:170,F:157},heightST:{M:162.5,F:150},chest:80,chestST:76,
  run:{M:"5 km in 24 minutes",F:"1.6 km in 8.5 minutes"},typing:null,
  note:"Hill-region, North-East and some other groups get height relaxation; check the official notification."},
 {id:"uppolice",name:"UP Police Constable",gov:"state",state:"UP",stateName:"Uttar Pradesh",post:"Constable Civil Police and Special Security Force",vacancyText:"2,954 vacancies in current opening",ageText:"Male 18-22, Female 18-25 as on 1 July 2026",physicalText:"Height/chest and running as shown in your result",link:"https://uppbpb.gov.in/Home/DirectRecruitment?drId=6",edu:12,eduText:"12th pass",ageMin:18,ageMaxByGender:{M:22,F:25},ageMaxExclusive:true,
  relax:{OBC:5,SC:5,ST:5},relaxStateOnly:"UP",ageOn:"2026-07-01",
  height:{M:168,F:152},heightST:{M:160,F:147},chest:79,chestST:77,
  run:{M:"4.8 km in 25 minutes",F:"2.4 km in 14 minutes"},typing:null,
  note:"Age relaxation is only for UP domicile candidates. Confirm the physical standards in the new notification."},
 {id:"chsl",name:"SSC CHSL (Clerk / DEO)",gov:"central",post:"Lower Division Clerk, Junior Secretariat Assistant and Data Entry Operator",vacancyText:"Vacancies vary by notification",ageText:"18-27 years",physicalText:"Typing Hindi 30 wpm or English 35 wpm for LDC/JSA; DEO speed as per notification",link:"https://ssc.gov.in",edu:12,eduText:"12th pass",ageMin:18,ageMax:27,relax:{OBC:3,SC:5,ST:5},
  height:null,chest:null,run:null,typing:{hindi:30,english:35},
  note:"Confirm the Hindi typing layout in the notification; Mangal is generally used."},
 {id:"ntpc",name:"Railway RRB NTPC (12th pass)",gov:"central",post:"Under Graduate NTPC posts",vacancyText:"Vacancies vary by notification",ageText:"18-30 years",physicalText:"Typing only for typist posts: Hindi 25 wpm or English 30 wpm",link:"https://www.rrbapply.gov.in/",edu:12,eduText:"12th pass (generally 50% marks, relaxation for SC/ST/PwBD)",ageMin:18,ageMax:30,relax:{OBC:3,SC:5,ST:5},
  height:null,chest:null,run:null,typing:{hindi:25,english:30},
  note:"Typing is required only for typist posts, not for all posts."},
 {id:"cgl",name:"SSC CGL",gov:"central",post:"Group B and Group C posts in Central Government ministries and departments",vacancyText:"Vacancies vary by notification",ageText:"18-32 years, varies by post (many posts 18-27 or 18-30)",physicalText:"No running/height for most posts; DEST/typing and physical standards only for specified posts, check official notification",link:"https://ssc.gov.in",edu:15,eduText:"Graduate in any discipline",ageMin:18,ageMax:32,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,skill:"Post-wise age limit and DEST/typing requirement: check official notification. Many posts close at 27 or 30 years, so age above 27 is close, not automatically eligible for every post.",note:"Standards from SSC CGL 2026 notification summary; post-wise rules are final."},
 {id:"mts",name:"SSC MTS and Havaldar",gov:"central",post:"Multi-Tasking Staff and Havaldar",vacancyText:"Vacancies vary by notification",ageText:"MTS 18-25 years; Havaldar 18-27 years",physicalText:"Havaldar physical standards and PET as per notification; MTS typing not required",link:"https://ssc.gov.in",edu:10,eduText:"10th pass",ageMin:18,ageMax:25,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,skill:"Havaldar age limit is 18-27 and physical test applies; check official notification.",note:"Standards from SSC MTS 2026 eligibility summary."},
 {id:"steno",name:"SSC Stenographer Grade C and D",gov:"central",post:"Stenographer Grade C and Grade D",vacancyText:"Vacancies vary by notification",ageText:"Grade C 18-30 years; Grade D 18-27 years",physicalText:"Shorthand dictation Grade C 100 wpm, Grade D 80 wpm, then transcription on computer",link:"https://ssc.gov.in",edu:12,eduText:"12th pass",ageMin:18,ageMax:30,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,skill:"Shorthand skill is compulsory and is not collected in this form: Grade C 100 wpm, Grade D 80 wpm. Grade D age limit is 27, so age above 27 is close for Grade C only.",note:"Standards from SSC Stenographer 2026 notification summary."},
 {id:"ibpspo",name:"IBPS PO / Management Trainee",gov:"central",post:"Probationary Officer / Management Trainee in participating public sector banks",vacancyText:"Vacancies vary by notification",ageText:"20-30 years",physicalText:"No physical or typing test stated; computer knowledge is expected for banking work",link:"https://www.ibps.in",edu:15,eduText:"Graduate in any discipline",ageMin:20,ageMax:30,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,note:"Standards from IBPS CRP PO/MT-XVI notification summary."},
 {id:"ibpsclerk",name:"IBPS Clerk / Customer Service Associate",gov:"central",post:"Customer Service Associate in participating public sector banks",vacancyText:"Vacancies vary by notification and State/UT",ageText:"20-28 years",physicalText:"No physical test; computer literacy and local language proficiency required",link:"https://www.ibps.in",edu:15,eduText:"Graduate in any discipline",ageMin:20,ageMax:28,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,skill:"Computer literacy and proficiency in the local language of the State/UT applied for: check official notification.",note:"Standards from IBPS CRP CSA-XVI notification summary."},
 {id:"groupd",name:"Railway RRB Group D Level 1",gov:"central",post:"Track Maintainer, Pointsman and Assistant posts",vacancyText:"Vacancies vary by notification",ageText:"18-33 years",physicalText:"Physical Efficiency Test and medical standards as per CEN; typing not required",link:"https://www.rrbapply.gov.in/",edu:10,eduText:"10th pass, or ITI, or National Apprenticeship Certificate",ageMin:18,ageMax:33,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,skill:"PET and medical standard differ by post: check official notification.",note:"Standards from RRB Group D CEN 09/2025 summary."},
 {id:"alp",name:"Railway RRB Assistant Loco Pilot",gov:"central",post:"Assistant Loco Pilot",vacancyText:"Vacancies vary by notification",ageText:"18-30 years",physicalText:"A-1 medical standard including vision; aptitude test as per CEN",link:"https://www.rrbapply.gov.in/",edu:10,eduText:"10th plus ITI/Act Apprenticeship in notified trade, or Diploma/Degree in specified engineering branches",ageMin:18,ageMax:30,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,skill:"ITI trade or engineering diploma/degree branch is not collected in this form: check official notification. Only 10th pass is not enough.",note:"Standards from RRB ALP CEN 01/2026 summary."},
 {id:"gds",name:"India Post Gramin Dak Sevak",gov:"central",post:"Branch Postmaster, Assistant Branch Postmaster and Dak Sevak",vacancyText:"Vacancies vary by notification and postal circle",ageText:"18-40 years",physicalText:"Cycling ability and basic computer knowledge required; selection by Class 10 merit in recent notification",link:"https://www.indiapost.gov.in",edu:10,eduText:"10th pass with Mathematics and English, and local language studied up to Class 10",ageMin:18,ageMax:40,relax:{OBC:3,SC:5,ST:5},height:null,chest:null,run:null,typing:null,skill:"Local language, computer knowledge and cycling ability are not collected in this form: check official notification.",note:"Standards from India Post GDS Schedule-II July 2026 notification summary. GDS engagement terms differ from regular Central Government service; read the notification."},
 {id:"upsi2",name:"UP Police Sub-Inspector",gov:"state",state:"UP",stateName:"Uttar Pradesh",post:"Sub-Inspector Civil Police and equivalent posts as per notification",vacancyText:"1,668 vacancies in current opening",ageText:"21-28 years as on 1 July 2026",physicalText:"Physical standards and running: check official notification",link:"https://uppbpb.gov.in/Home/DirectRecruitment?drId=6",edu:15,eduText:"Graduate",ageMin:21,ageMax:28,relax:{OBC:5,SC:5,ST:5},relaxStateOnly:"UP",ageOn:"2026-07-01",height:null,chest:null,run:null,typing:null,skill:"Physical standards for Sub-Inspector are not verified on this page: check official notification.",note:"Age and education from current UP Police Sub-Inspector opening on this page."}

];
function evaluate(p, today){
  today=today||new Date();
  var age=ageYears(p.dob,today);
  return EXAMS.map(function(ex){
    var gaps=[],hardFail=false,near=false;
    var age=ex.ageOn?ageYears(p.dob,new Date(ex.ageOn+"T00:00:00")):ageYears(p.dob,today);
    var relax=0;
    if(ex.relax[p.category] && (!ex.relaxStateOnly || p.state===ex.relaxStateOnly)) relax=ex.relax[p.category];
    var ageMax=(ex.ageMaxByGender?ex.ageMaxByGender[p.gender]:ex.ageMax)+relax;
    var yearsLeft=null;
    if(age===null){gaps.push("Enter your date of birth; age is calculated from it.");hardFail=true;}
    else{
      yearsLeft=Math.max(0,ageMax-age);
      if(age<ex.ageMin){gaps.push("Your age is currently "+age.toFixed(1)+" years; at least "+ex.ageMin+" is required. You need to wait about "+(ex.ageMin-age).toFixed(1)+" years.");near=true;}
      else if(ex.ageMaxExclusive ? age>=ageMax : age>ageMax){gaps.push("Your age is "+age.toFixed(1)+" years and the limit is "+ageMax+". You are over the age limit for this exam.");hardFail=true;}
      else gaps.push("Your age is within the limit. About "+yearsLeft.toFixed(1)+" years of eligibility remain (final as per the cut-off date).");
    }
    if(p.education<ex.edu){gaps.push("Education is below the requirement: "+ex.eduText+" is required.");hardFail=true;}
    if(ex.height){
      var hReq=(p.category==="ST"?ex.heightST:ex.height)[p.gender];
      if(!p.height){gaps.push("Enter your height; at least "+hReq+" cm is required.");near=true;}
      else if(p.height<hReq){gaps.push("Height is "+(hReq-p.height).toFixed(1)+" cm short ("+hReq+" cm is required).");hardFail=true;}
      else gaps.push("Height is sufficient ("+p.height+" cm; "+hReq+" cm is required).");
    }
    if(ex.chest && p.gender==="M"){
      var cReq=p.category==="ST"?ex.chestST:ex.chest;
      if(!p.chest){gaps.push("Enter your chest measurement; at least "+cReq+" cm unexpanded is required, with a 5 cm expansion difference.");near=true;}
      else if(p.chest<cReq){gaps.push("Chest is "+(cReq-p.chest).toFixed(1)+" cm short ("+cReq+" cm is required). Exercise can improve it.");near=true;}
      else gaps.push("Chest is sufficient ("+p.chest+" cm; "+cReq+" cm is required). A 5 cm expansion difference is also required.");
    }
    if(ex.run) gaps.push("Running target: "+ex.run[p.gender]+" (qualifying only).");
    if(ex.typing){
      var target=null,lang=null;
      if(p.typingLayout==="english"){target=ex.typing.english;lang="English";}
      else if(p.typingLayout!=="none"){target=ex.typing.hindi;lang="Hindi";}
      if(!target){gaps.push("You need to learn typing: Hindi "+ex.typing.hindi+" wpm or English "+ex.typing.english+" wpm.");near=true;}
      else if(!p.typingWpm || p.typingWpm<target){
        gaps.push(lang+" typing is "+(target-(p.typingWpm||0))+" wpm short (target "+target+" wpm). Daily practice will get you there.");near=true;
        if(p.typingLayout==="krutidev"||p.typingLayout==="remington")
          gaps.push("Please note: your layout is "+(p.typingLayout==="krutidev"?"KrutiDev":"Remington")+". Check the exam layout in the official notification; if it differs, your speed will drop.");
      }
      else{gaps.push(lang+" typing is sufficient ("+p.typingWpm+" wpm; target "+target+" wpm). Confirm the layout in the notification.");
        if(p.typingLayout==="krutidev"||p.typingLayout==="remington"){gaps.push("Please note: your layout is "+(p.typingLayout==="krutidev"?"KrutiDev":"Remington")+". If the exam layout differs, your speed will drop.");near=true;}}
    }
    if(ex.skill){gaps.push(ex.skill);near=true;}
    var status=hardFail?"no":(near?"near":"ok");
    var next=hardFail?"Do not spend a year on this exam; look at another exam where you have no shortfall."
      :near?"Next step: practice daily on the shortfall above, then check again."
      :"Next step: apply as soon as the official notification is out and start preparing for the written test and running.";
    return {id:ex.id,name:ex.name,gov:ex.gov,state:ex.state||"",stateName:ex.stateName||"",post:ex.post,vacancyText:ex.vacancyText,eduText:ex.eduText,ageText:ex.ageText,physicalText:ex.physicalText,link:ex.link,status:status,gaps:gaps,next:next,note:ex.note,yearsLeft:yearsLeft};
  });
}

var OPENINGS=[
 {id:"nda",gov:"central",name:"UPSC NDA and Naval Academy (I) 2027",vacancy:"394 vacancies (tentative)",edu:12,eduText:"12th pass; Physics, Chemistry and Mathematics for Air Force/Navy",
  ageText:"Unmarried candidates born between 1 July 2008 and 1 July 2011",lastDate:"24 Dec 2026, 6:00 PM (extended)",expires:"2026-12-24T18:00:00+05:30",
  link:"https://upsconline.nic.in",linkText:"Apply on the official website",physicalText:"SSB, medical and physical standards as per notification; typing not required",
  check:function(p,age){var r=[],hard=false,near=false;var dob=new Date(p.dob+"T00:00:00");
    if(p.education<12){r.push("Education gap: 12th pass is required.");hard=true;}
    if(dob<new Date("2008-07-01T00:00:00")||dob>new Date("2011-07-01T00:00:00")){r.push("Date of birth is outside 1 July 2008 to 1 July 2011.");hard=true;}
    else r.push("Date of birth is within the stated range.");
    r.push("Check official notification: unmarried status, subject requirement for your wing, and medical/physical standards are not collected in this form.");near=true;
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"cds",gov:"central",name:"UPSC CDS (I) 2027",vacancy:"451 vacancies (tentative)",edu:15,eduText:"Graduate (subject requirements vary by academy)",
  ageText:"Varies by academy, generally born between 2003 and 2009",lastDate:"24 Dec 2026, 6:00 PM (extended)",expires:"2026-12-24T18:00:00+05:30",
  link:"https://upsconline.nic.in",linkText:"Apply on the official website",physicalText:"SSB, medical and physical standards as per academy; typing not required",
  check:function(p,age){var r=[],hard=false;var y=new Date(p.dob+"T00:00:00").getFullYear();
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    if(y<2003||y>2009){r.push("Birth year is outside the general 2003-2009 range stated for academies.");hard=true;}
    else r.push("Birth year is within the general range stated.");
    r.push("Check official notification: exact date-of-birth range, subject requirement and marital status differ by academy.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"rbi",gov:"central",name:"RBI Grade A Officer (General) 2026",vacancy:"40 vacancies",edu:15,eduText:"Graduate with at least 55% marks (45% for SC/ST/PwBD) or a Post-Graduate degree",
  ageText:"21 years completed and under 28 as on 1 Dec 2026",lastDate:"24 Dec 2026, 6:00 PM",expires:"2026-12-24T18:00:00+05:30",
  link:"https://www.rbi.org.in/scripts/Bs_viewcontent.aspx?Id=5241",linkText:"Read the official RBI notification",physicalText:"No physical/typing test stated",
  check:function(p,age){var r=[],hard=false,near=false;var a=ageYears(p.dob,new Date("2026-12-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 Dec 2026; 21 years completed is required.");near=true;}
    else if(a>=28){r.push("Age is "+a.toFixed(1)+" years on 1 Dec 2026; under 28 is required. Check official notification for any category relaxation.");hard=true;}
    else r.push("Age is within 21 to under 28 on 1 Dec 2026.");
    r.push("Check official notification: your percentage of marks is not collected in this form.");near=true;
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"icg",gov:"central",name:"Indian Coast Guard Assistant Commandant 2028 Course",vacancy:"170 vacancies (tentative)",edu:15,eduText:"Graduate; Mathematics and Physics in 12th for General Duty",
  ageText:"21-25 years as on 1 July 2027",lastDate:"3 Jan 2027 (confirm the date on the portal)",expires:"2027-01-03T23:59:59+05:30",
  link:"https://joinindiancoastguard.cdac.in",linkText:"Apply on the official website",physicalText:"Physical fitness, medical and branch standards as per notification; typing not required",
  check:function(p,age){var r=[],hard=false,near=false;var a=ageYears(p.dob,new Date("2027-07-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2027; at least 21 is required.");near=true;}
    else if(a>=26){r.push("Age is "+a.toFixed(1)+" years on 1 July 2027, above the 21-25 range. Check official notification for any category relaxation.");hard=true;}
    else r.push("Age is within the 21-25 range on 1 July 2027.");
    r.push("Check official notification: 12th subjects, branch eligibility and physical/medical standards are not collected in this form.");near=true;
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"upsi",gov:"state",state:"UP",stateName:"Uttar Pradesh",name:"UP Police Sub-Inspector 2026",vacancy:"1,668 vacancies",edu:15,eduText:"Graduate",
  ageText:"21-28 years as on 1 July 2026 (5 years relaxation for UP SC/ST/OBC candidates)",lastDate:"4 Jan 2027",expires:"2027-01-04T23:59:59+05:30",
  link:"https://uppbpb.gov.in/Home/DirectRecruitment?drId=6",linkText:"Apply on the official website",physicalText:"Physical standards and running: check official notification",
  check:function(p,age){var r=[],hard=false,near=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    var relax=(p.state==="UP"&&p.category!=="GEN")?5:0;var max=29+relax;
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 21 is required.");near=true;}
    else if(a>=max){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, above the limit for your category/state.");hard=true;}
    else r.push("Age is within the limit on 1 July 2026"+(relax?" with UP category relaxation":"")+".");
    r.push("Check official notification: physical standards for Sub-Inspector are not verified on this page.");near=true;
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"upconstable",gov:"state",state:"UP",stateName:"Uttar Pradesh",name:"UP Police Constable 2026",vacancy:"2,954 vacancies (Civil Police 2,060; Special Security Force 894, Male only)",edu:12,eduText:"12th pass",
  ageText:"As on 1 July 2026, Male 18-22 and Female 18-25 (5 years relaxation for UP SC/ST/OBC candidates)",lastDate:"10 Jan 2027",expires:"2027-01-10T23:59:59+05:30",
  link:"https://uppbpb.gov.in/Home/DirectRecruitment?drId=6",linkText:"Apply on the official website",physicalText:"Height/chest and running as shown in your result; typing not required",
  check:function(p,age){var r=[],hard=false,near=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    var relax=(p.state==="UP"&&p.category!=="GEN")?5:0;var max=(p.gender==="M"?22:25)+relax;
    if(p.education<12){r.push("Education gap: 12th pass is required.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 18 is required.");near=true;}
    else if(a>=max){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, above the "+(p.gender==="M"?"Male":"Female")+" limit for your category/state.");hard=true;}
    else r.push("Age is within the limit on 1 July 2026"+(relax?" with UP category relaxation":"")+".");
    var hReq=(p.category==="ST"?{M:160,F:147}:{M:168,F:152})[p.gender];
    if(!p.height){r.push("Enter your height; at least "+hReq+" cm is required as per the standards on this page.");near=true;}
    else if(p.height<hReq){r.push("Height gap: "+(hReq-p.height).toFixed(1)+" cm short ("+hReq+" cm is required).");hard=true;}
    else r.push("Height is sufficient ("+p.height+" cm; "+hReq+" cm is required).");
    if(p.gender==="M"){var cReq=p.category==="ST"?77:79;
      if(!p.chest){r.push("Enter your chest measurement; at least "+cReq+" cm unexpanded is required.");near=true;}
      else if(p.chest<cReq){r.push("Chest gap: "+(cReq-p.chest).toFixed(1)+" cm short ("+cReq+" cm is required).");near=true;}
      else r.push("Chest is sufficient ("+p.chest+" cm; "+cReq+" cm is required).");
    }else r.push("Civil Police posts are open to Female candidates; Special Security Force posts are Male only.");
    r.push("Running target: "+(p.gender==="M"?"4.8 km in 25 minutes":"2.4 km in 14 minutes")+". Confirm physical standards in the official notification.");
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"erapprentice",gov:"central",name:"Railway Eastern Railway Act Apprentice 2026-27",vacancy:"3,304 training slots (training, not a permanent railway job)",edu:10,eduText:"10th with at least 50% marks plus an ITI certificate",
  ageText:"15 years completed and under 24",lastDate:"21 Jan 2027, 6:00 PM",expires:"2027-01-21T18:00:00+05:30",
  link:"https://www.rrcer.org/notice_board.html",linkText:"View the official notice board",physicalText:"Medical fitness as per notice; typing not required",
  check:function(p,age){var r=[],hard=false,near=false;
    if(p.education<10){r.push("Education gap: 10th pass plus ITI certificate is required.");hard=true;}
    if(age<15){r.push("Age gap: "+age.toFixed(1)+" years; 15 years completed is required.");near=true;}
    else if(age>=24){r.push("Age is "+age.toFixed(1)+" years; under 24 is required. Check official notification for the exact cut-off date and any relaxation.");hard=true;}
    else r.push("Age appears within 15 to under 24; check official notification for the exact cut-off date.");
    r.push("Check official notification: 10th percentage and ITI trade/certificate are not collected in this form.");near=true;
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"bhel",gov:"central",name:"BHEL Engineer/Executive Trainee and Supervisor Trainee 2026",vacancy:"415 vacancies (200 Engineer/Executive Trainee; 215 Supervisor Trainee, tentative)",edu:15,eduText:"B.E./B.Tech, CA/CMA or PG in HR for Engineer/Executive Trainee; Diploma in Engineering, B.Com or BBA-type degree for Supervisor Trainee, with prescribed marks",
  ageText:"Maximum 27 years as on 1 Nov 2026 (29 for Executive Trainee Finance/HR and some PG cases); SC/ST 5 years, OBC (NCL) 3 years relaxation",physicalText:"Medical fitness as per advertisement; typing not required",lastDate:"28 Dec 2026, 11:45 PM",expires:"2026-12-28T23:45:00+05:30",
  link:"https://careers.bhel.in",linkText:"Apply on the official BHEL careers website",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2026-11-01T00:00:00"));var relax=p.category==="OBC"?3:(p.category==="SC"||p.category==="ST")?5:0;
    if(p.education<12){r.push("Education gap: Diploma or Degree as per post is required.");hard=true;}
    else r.push("Check official notification: exact degree/diploma branch and percentage of marks are not collected in this form.");
    if(a>29+relax){r.push("Age is "+a.toFixed(1)+" years on 1 Nov 2026, above even the 29-year post limit for your category.");hard=true;}
    else if(a>27+relax)r.push("Age is "+a.toFixed(1)+" years on 1 Nov 2026; only posts with 29-year limit may fit, check official notification.");
    else r.push("Age is within the 27-year limit on 1 Nov 2026 for your category.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"mdl",gov:"central",name:"Mazagon Dock Shipbuilders Apprentice 2026-27",vacancy:"200 apprenticeship seats (110 Engineering Graduate, 60 General Stream Graduate, 30 Engineering Diploma); training, not a permanent job",edu:15,eduText:"Prescribed Engineering degree/diploma or B.Com/BBA/BCA/BSW/BEM, passed on or after 1 Apr 2022",
  ageText:"18-27 years as on 1 Mar 2027; SC/ST 5 years, OBC (NCL) 3 years relaxation",physicalText:"Medical fitness as per notice; typing not required",lastDate:"6 Jan 2027",expires:"2027-01-06T23:59:59+05:30",
  link:"https://mazagondock.in",linkText:"Apply on the official Mazagon Dock website",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2027-03-01T00:00:00"));var relax=p.category==="OBC"?3:(p.category==="SC"||p.category==="ST")?5:0;
    if(p.education<12){r.push("Education gap: prescribed Diploma or Degree is required.");hard=true;}
    else r.push("Check official notification: exact degree/diploma branch and pass-out year on or after 1 Apr 2022 are not collected in this form.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Mar 2027; at least 18 is required.");near=true;}
    else if(a>27+relax){r.push("Age is "+a.toFixed(1)+" years on 1 Mar 2027, above the limit for your category.");hard=true;}
    else r.push("Age is within the limit on 1 Mar 2027 for your category.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"nsc",gov:"central",name:"National Seeds Corporation Trainee and Management Trainee 2026",vacancy:"177 vacancies (Trainee Agriculture 87, Marketing 39, Accounts 11, Quality Control 4; Diploma Trainee 12; Management Trainee 14; Junior Officer I Official Language 10)",edu:15,eduText:"B.Sc. Agriculture, B.Com, Diploma in Agriculture/Mechanical Engineering, MBA/PG or Master's degree as per post, with prescribed marks",
  ageText:"18-27 years as on 8 Jan 2027 (30 for Junior Officer I); SC/ST 5 years, OBC 3 years relaxation",physicalText:"No physical/typing test stated; computer-based test as per advertisement",lastDate:"8 Jan 2027",expires:"2027-01-08T23:59:59+05:30",
  link:"https://www.indiaseeds.com",linkText:"Apply on the official National Seeds Corporation website",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2027-01-08T00:00:00"));var relax=p.category==="OBC"?3:(p.category==="SC"||p.category==="ST")?5:0;
    if(p.education<12){r.push("Education gap: prescribed Diploma or Degree is required.");hard=true;}
    else r.push("Check official notification: exact subject/degree and percentage of marks are not collected in this form.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 8 Jan 2027; at least 18 is required.");near=true;}
    else if(a>30+relax){r.push("Age is "+a.toFixed(1)+" years on 8 Jan 2027, above even the 30-year post limit for your category.");hard=true;}
    else if(a>27+relax)r.push("Age is "+a.toFixed(1)+" years on 8 Jan 2027; only Junior Officer I with 30-year limit may fit, check official notification.");
    else r.push("Age is within the 27-year limit on 8 Jan 2027 for your category.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"rrcsports",gov:"central",name:"Eastern Railway Sports Quota 2026-27",vacancy:"60 vacancies (Level 4/5: 5; Level 2/3: 16; Level 1: 39)",edu:10,eduText:"Graduate for Level 4/5; 12th pass or 10th plus ITI/NAC/apprenticeship for Level 2/3; 10th pass or ITI/NAC for Level 1, plus recognised sports achievement on or after 1 Apr 2024",
  ageText:"18-25 years as on 1 Jan 2027, no age relaxation",physicalText:"Field trial and sports achievement assessment; medical standards as per notification; typing not required",lastDate:"8 Jan 2027, 6:00 PM",expires:"2027-01-08T18:00:00+05:30",
  link:"https://www.rrcer.org",linkText:"Apply on the official RRC Eastern Railway website",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2027-01-01T00:00:00"));
    if(p.education<10){r.push("Education gap: at least 10th pass or ITI/NAC is required.");hard=true;}
    else r.push("Education appears enough for Level 1; higher levels need 12th pass or Graduate as per post.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2027; at least 18 is required.");near=true;}
    else if(a>25){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2027, above 25. No age relaxation is allowed.");hard=true;}
    else r.push("Age is within 18-25 on 1 Jan 2027.");
    r.push("Check official notification: recognised sports achievement on or after 1 Apr 2024 is compulsory and is not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
,
 {id:"bpscaedo",gov:"state",state:"BR",stateName:"Bihar",name:"BPSC Assistant Education Development Officer 2026",vacancy:"935 vacancies",edu:15,eduText:"Graduate in any subject",
  ageText:"Minimum 21 on 1 Aug 2026; maximum on 1 Aug 2025: 37 unreserved men, 40 unreserved women and BC/EBC, 42 SC/ST",lastDate:"31 Dec 2026 (fee by 30 Dec 2026)",expires:"2026-12-31T23:59:59+05:30",
  link:"https://bpsconline.bihar.gov.in",linkText:"Apply on the official BPSC website",physicalText:"Written examination as per notification; no physical/typing test stated",
  check:function(p,age){var r=[],hard=false,near=false;var aMin=ageYears(p.dob,new Date("2026-08-01T00:00:00"));var aMax=ageYears(p.dob,new Date("2025-08-01T00:00:00"));
    var max=p.category==="SC"||p.category==="ST"?42:(p.category==="OBC"||p.gender==="F")?40:37;
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    if(aMin<21){r.push("Age gap: "+aMin.toFixed(1)+" years on 1 Aug 2026; at least 21 is required.");near=true;}
    else if(aMax>max){r.push("Age is "+aMax.toFixed(1)+" years on 1 Aug 2025, above the "+max+"-year limit for your category/gender. Check official notification for PwBD or Bihar Government employee relaxation.");hard=true;}
    else r.push("Age is within the stated limit for your category/gender.");
    r.push("Check official notification: Bihar reservation/domicile certificate rules and certificate issue date are not collected in this form.");near=true;
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"bpscagri",gov:"state",state:"BR",stateName:"Bihar",name:"BPSC Agriculture Assistant Director and Assistant Controller 2026",vacancy:"147 vacancies",edu:15,eduText:"Graduate in the prescribed subject for the post",
  ageText:"Minimum 21 on 1 Aug 2026; maximum 37 unreserved men, 40 unreserved women and BC/EBC, 42 SC/ST",lastDate:"12 Jan 2027 (fee by 11 Jan 2027)",expires:"2027-01-12T23:59:59+05:30",
  link:"https://bpsconline.bihar.gov.in",linkText:"Apply on the official BPSC website",physicalText:"Examination as per notification; no physical/typing test stated",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2026-08-01T00:00:00"));
    var max=p.category==="SC"||p.category==="ST"?42:(p.category==="OBC"||p.gender==="F")?40:37;
    if(p.education<15){r.push("Education gap: Graduate in the prescribed subject is required.");hard=true;}
    else r.push("Check official notification: your degree subject must match the post; subject is not collected in this form.");
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 Aug 2026; at least 21 is required.");near=true;}
    else if(a>max){r.push("Age is "+a.toFixed(1)+" years on 1 Aug 2026, above the "+max+"-year limit for your category/gender. Check official notification for earlier qualifying date or relaxation.");hard=true;}
    else r.push("Age is within the stated limit for your category/gender.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ukconstable",gov:"state",state:"UK",stateName:"Uttarakhand",name:"UKSSSC Uniformed Constable and Other Posts 2026",vacancy:"1,684 vacancies (revised 16 Dec 2026)",edu:12,eduText:"12th pass",
  ageText:"18-25 years on 1 July 2026 for Police Constable, PAC/IRB and Fireman; 18-28 years for Forest Guard and Special Tiger Guard; other posts up to 30 or 35 years",lastDate:"25 Dec 2026 for most posts (Forest Guard and Special Tiger Guard till 30 Dec 2026)",expires:"2026-12-30T23:59:59+05:30",
  link:"https://sssc.uk.gov.in",linkText:"Apply on the official UKSSSC website",physicalText:"Police height Male 165 cm, Female 152 cm (ST/hill relaxation); chest Male 78.8 cm unexpanded; physical test as per advertisement",
  check:function(p,age){var r=[],hard=false,near=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<12){r.push("Education gap: 12th pass is required.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 18 is required.");near=true;}
    else if(a>35){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, above even the 35-year post limit. Check official notification for category relaxation.");hard=true;}
    else if(a>25)r.push("Age is "+a.toFixed(1)+" years on 1 July 2026; Police/Fireman posts close at 25, Forest Guard and Special Tiger Guard are open up to 28, and specified other posts may fit. Check official notification.");
    else r.push("Age is within 18-25 on 1 July 2026 for the main constable posts.");
    var hReq=(p.category==="ST"?{M:157.5,F:147}:{M:165,F:152})[p.gender];
    if(!p.height){r.push("Enter your height; police posts require at least "+hReq+" cm for your category/gender, hill-area relaxation may apply.");near=true;}
    else if(p.height<hReq){r.push("Height gap: "+(hReq-p.height).toFixed(1)+" cm short for police posts ("+hReq+" cm is required; hill-area relaxation may apply).");near=true;}
    else r.push("Height is sufficient for police posts ("+p.height+" cm; "+hReq+" cm is required).");
    if(p.gender==="M"){var cReq=p.category==="ST"?76.5:78.8;
      if(!p.chest){r.push("Enter your chest measurement; police posts require at least "+cReq+" cm unexpanded.");near=true;}
      else if(p.chest<cReq){r.push("Chest gap: "+(cReq-p.chest).toFixed(1)+" cm short ("+cReq+" cm is required).");near=true;}
      else r.push("Chest is sufficient ("+p.chest+" cm; "+cReq+" cm is required).");}
    r.push("Check official notification: Uttarakhand domicile/employment registration/schooling condition and post-wise physical standards are not fully collected in this form.");near=true;
    return{status:hard?"no":(near?"near":"ok"),reasons:r};}},
 {id:"ukgraduate",gov:"state",state:"UK",stateName:"Uttarakhand",name:"UKSSSC Graduate Level Group C Posts 2026",vacancy:"293 vacancies",edu:15,eduText:"Graduate; some posts also need typing, computer certificate or prescribed subject",
  ageText:"21-42 years on 1 July 2026; Patwari 21-28, Lekhpal 21-35",lastDate:"10 Jan 2027",expires:"2027-01-10T23:59:59+05:30",
  link:"https://sssc.uk.gov.in",linkText:"Apply on the official UKSSSC website",physicalText:"Physical test for Patwari/Lekhpal; typing/computer requirement for specified posts",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    var relax=(p.state==="UK"&&(p.category==="SC"||p.category==="ST"))?5:0;
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 21 is required.");near=true;}
    else if(a>42+relax){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, above the 42-year limit for your category/state.");hard=true;}
    else if(a>28)r.push("Age is "+a.toFixed(1)+" years on 1 July 2026; Patwari closes at 28 and Lekhpal at 35, other posts go to 42. Check post-wise age in the official notification.");
    else r.push("Age is within 21-42 on 1 July 2026.");
    r.push("Check official notification: Uttarakhand domicile/employment registration/schooling condition, subject, typing and computer certificate differ by post.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ukdraftsman",gov:"state",state:"UK",stateName:"Uttarakhand",name:"UKSSSC Draftsman, Surveyor, Cartographer and Technical Posts 2026",vacancy:"186 vacancies (Advertisement No. 86/UKSSSC/2026)",edu:10,eduText:"Prescribed technical qualification for the post: Civil Engineering diploma, Draftsman/Surveyor/Cartographer diploma or ITI certificate as per advertisement",
  ageText:"18-42 years on 1 July 2026 for most posts; 21-42 for some posts",lastDate:"7 Jan 2027",expires:"2027-01-07T23:59:59+05:30",
  link:"https://sssc.uk.gov.in",linkText:"Apply on the official UKSSSC website",physicalText:"Written examination as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<10){r.push("Education gap: at least High School plus the prescribed technical diploma/certificate is required.");hard=true;}
    else r.push("Check official notification: the exact diploma/ITI certificate for your post is compulsory and is not collected in this form.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 18 is required (21 for some posts).");}
    else if(a>42){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, above the 42-year limit. Check official notification for category relaxation.");hard=true;}
    else r.push("Age is within 18-42 on 1 July 2026; some posts need minimum 21, check post-wise age.");
    r.push("Check official notification: Uttarakhand domicile/employment registration/schooling condition and fee are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"wblda",gov:"state",state:"WB",stateName:"West Bengal",name:"WBPSC Livestock Development Assistant 2026",vacancy:"270 vacancies",edu:10,eduText:"Madhyamik (10th) plus one-year Prani Sampad Bikash Prashikshan certificate recognised by the Board of Veterinary Education, West Bengal",
  ageText:"18-45 years on 1 Jan 2024; West Bengal SC/ST 5 years, OBC (NCL) 3 years relaxation",lastDate:"27 Dec 2026, 3:00 PM",expires:"2026-12-27T15:00:00+05:30",
  link:"https://psc.wb.gov.in",linkText:"Apply on the official WBPSC website",physicalText:"Physically fit, capable of hard work and cycling; Bengali or Nepali knowledge as per notification",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2024-01-01T00:00:00"));
    var relax=p.state==="WB"?(p.category==="SC"||p.category==="ST"?5:p.category==="OBC"?3:0):0;
    if(p.education<10){r.push("Education gap: Madhyamik (10th) plus the prescribed one-year certificate is required.");hard=true;}
    else r.push("Check official notification: the one-year Prani Sampad Bikash Prashikshan certificate is compulsory and is not collected in this form.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2024; at least 18 is required.");near=true;}
    else if(a>45+relax){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2024, above the limit for your category/state.");hard=true;}
    else r.push("Age is within the limit on 1 Jan 2024 for your category/state.");
    r.push("Check official notification: Bengali/Nepali knowledge, cycling and West Bengal certificate rules.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"wbvet",gov:"state",state:"WB",stateName:"West Bengal",name:"WBPSC Veterinary Officer and Related Posts 2026",vacancy:"237 vacancies",edu:15,eduText:"B.V.Sc & A.H. or B.V.Sc degree and registration with the West Bengal Veterinary Council",
  ageText:"Check official notification",lastDate:"29 Dec 2026, 3:00 PM",expires:"2026-12-29T15:00:00+05:30",
  link:"https://psc.wb.gov.in",linkText:"Apply on the official WBPSC website",physicalText:"Selection process as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: B.V.Sc & A.H. or B.V.Sc degree is required.");hard=true;}
    else r.push("Check official notification: veterinary degree, West Bengal Veterinary Council registration and age limit are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"tncts",gov:"state",state:"TN",stateName:"Tamil Nadu",name:"TNPSC Combined Technical Services Examination 2026",vacancy:"1,166 vacancies (tentative)",edu:15,eduText:"Prescribed degree for the post; adequate knowledge of Tamil required",
  ageText:"Minimum 21 on 1 July 2026; below 35 for Others, category concessions as per notification",lastDate:"6 Jan 2027, 11:59 PM",expires:"2027-01-06T23:59:59+05:30",
  link:"https://tnpscexams.in",linkText:"Apply on the official TNPSC examination portal",physicalText:"Written examination, certificate verification and counselling as per notification; typing not required",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<15){r.push("Education gap: prescribed degree for the post is required.");hard=true;}
    else r.push("Check official notification: degree branch/subject and Tamil knowledge must match the post; they are not collected in this form.");
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 21 is required.");near=true;}
    else if(a>=60){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026; candidates must not have completed 60 years.");hard=true;}
    else if(a>=35&&p.category==="GEN"){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026; Others category must be below 35. Check official notification for concessions.");hard=true;}
    else r.push("Age appears within the stated rule for your category; check post-wise age in the official notification.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ramgarhpeon",gov:"state",state:"JH",stateName:"Jharkhand",name:"Civil Court Ramgarh Peon/Orderly and Sweeper 2026",vacancy:"13 vacancies (Peon/Orderly 12; Sweeper 1 for SC), permanent Group-D, Pay Level-1 Rs 18,000-56,900",edu:10,eduText:"10th pass; Sweeper also needs 2 years of work experience",
  ageText:"Minimum 18 on 14 Dec 2026; maximum 35 General, 37 BC/EBC, 38 women, 40 SC/ST",lastDate:"13 Jan 2027, 5:00 PM (application must reach)",expires:"2027-01-13T17:00:00+05:30",
  link:"https://ramgarh.dcourts.gov.in/",linkText:"Open the official Civil Court Ramgarh website for notification and form",physicalText:"Offline handwritten application; screening test and interview as per notification; typing not required",
  customSteps:[["Download the official notification and form","Open the official Civil Court Ramgarh website, download Advertisement No. 01/2026 and the prescribed application/admit-card formats. Read post, category, age, documents and envelope instructions carefully."],["Confirm eligibility","Peon/Orderly needs 10th pass. Sweeper needs 10th pass plus 2 years of work experience and the single Sweeper post is for SC. Age is counted on 14 Dec 2026."],["Write the form by hand","Fill the prescribed format by hand in Hindi/Devanagari as instructed. Write name, date of birth, category, address, mobile number and post name exactly as in your documents. Apply for one post only if the notification says so."],["Attach documents and photos","Attach self-attested copies asked in the notification, such as 10th certificate/marksheet, age proof, category certificate if applicable, experience certificate for Sweeper, and passport-size photographs in the stated number."],["Prepare the stamped envelope","Include the self-addressed stamped envelope asked in the notification for the admit card. Write Advertisement No. 01/2026, post name and category clearly on the outer envelope."],["Submit offline before the deadline","Submit by hand on working days or send by Registered Post/Speed Post to the Judge-in-Charge, Civil Court, Chhatarmandu, Ramgarh, Jharkhand 825101. It must reach by 13 Jan 2027, 5:00 PM; late applications are not accepted."],["Keep proof and wait for admit card","Keep postal receipt/photocopy of the full application. Admit card comes by post in your self-addressed envelope as per notification; appear in screening test and interview with original documents."]],
  check:function(p,age){var r=[],hard=false,near=false;var a=ageYears(p.dob,new Date("2026-12-14T00:00:00"));var maxAge=p.category==="SC"||p.category==="ST"?40:p.gender==="F"?38:p.category==="OBC"?37:35;
    if(p.education<10){r.push("Education gap: 10th pass is required.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 14 Dec 2026; at least 18 is required.");near=true;}
    else if(a>maxAge){r.push("Age is "+a.toFixed(1)+" years on 14 Dec 2026; maximum for your category/gender appears to be "+maxAge+". Check official notification.");hard=true;}
    else r.push("Age and education appear within the stated rule for Peon/Orderly.");
    r.push("Check official notification: Sweeper needs 2 years of experience and is SC only; handwritten offline form and documents must reach by 13 Jan 2027, 5:00 PM.");near=true;
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ranchiapprentice",gov:"state",state:"JH",stateName:"Jharkhand",name:"Ranchi University Graduate Apprenticeship Training 2026",vacancy:"123 apprenticeship seats, one-year training, stipend Rs 13,650 per month; not a permanent job",edu:15,eduText:"Graduate from a recognised university/college of Jharkhand, passed in 2021-2025, with degree required for the chosen section",
  ageText:"Check official notification",lastDate:"5 Jan 2027",expires:"2027-01-05T23:59:59+05:30",
  link:"https://dhteapprenticeship.jharkhand.gov.in",linkText:"Apply on the official Jharkhand apprenticeship portal",physicalText:"No physical/typing test stated; NATS registration first, then Jharkhand portal application",
  customSteps:[["Read the Ranchi University notice","Open Ranchi University notifications and read Memo No. RU/R/8345/26 dated 21 Dec 2026. Confirm section, degree required, passing year 2021-2025 and Jharkhand university/college condition."],["Register on NATS","Register on the National Apprenticeship Training Scheme portal and save your NATS ID, login details and profile information."],["Apply on Jharkhand portal","Open the DHTE Jharkhand apprenticeship portal between 22 Dec 2026 and 5 Jan 2027, log in/register as instructed, enter NATS ID and apply for Ranchi University Graduate Apprenticeship Training."],["Fill marks and documents","Enter graduation marks/percentage correctly and upload documents asked on the portal. Degree subject/section must match the seat you choose."],["Submit and save proof","Preview, submit before 5 Jan 2027 and save/print the application proof. This is one-year apprenticeship training and does not guarantee regular appointment."]],
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    else r.push("Graduate education matches the basic requirement.");
    if(p.state!=="JH")r.push("Check official notification: graduation must be from a recognised university/college of Jharkhand and passing year must be 2021-2025; domicile alone is not the stated test.");
    else r.push("Check official notification: your graduation must be from Jharkhand and passed in 2021-2025, with the degree required for the chosen section.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"eastsinguacct",gov:"state",state:"JH",stateName:"Jharkhand",name:"East Singhbhum Accountant-cum-Computer Operator 2026",vacancy:"2 vacancies (District Level 1; Block Level 1), contract under PMAY-Gramin",edu:12,eduText:"Intermediate in Commerce plus DCA, Hindi and English typing, and work experience",
  ageText:"18-30 years as on 1 Jan 2026",lastDate:"31 Dec 2026",expires:"2026-12-31T23:59:59+05:30",
  link:"http://applyrdd.jharkhand.gov.in",linkText:"Apply on the official Jharkhand Rural Development portal",physicalText:"Hindi and English typing skill mandatory; selection as per official notice",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(p.education<12){r.push("Education gap: Intermediate in Commerce is required.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 18 is required.");near=true;}
    else if(a>30){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026; maximum 30 is stated. Check official notification.");hard=true;}
    else r.push("Age appears within 18-30 years on 1 Jan 2026.");
    r.push("Check official notification: Commerce subject, DCA diploma, Hindi/English typing and experience (1 year District Level, 6 months Block Level) are not fully collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"upscalc",gov:"central",name:"UPSC Assistant Legislative Counsel 2026 (Advt. 15/2026)",vacancy:"8 vacancies (UR 4, EWS 1, OBC 2, SC 1)",edu:15,eduText:"Law qualification and experience as per Advertisement No. 15/2026: check official notification",
  ageText:"Maximum 40 years as on 1 Jan 2027 (43 OBC, 45 SC)",physicalText:"No physical/typing test; selection as per notification",lastDate:"1 Jan 2027, 6:00 PM",expires:"2027-01-01T18:00:00+05:30",
  link:"https://upsconline.nic.in",linkText:"Apply on the official UPSC Online website",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-01T00:00:00"));var max=p.category==="OBC"?43:p.category==="SC"?45:40;
    if(p.education<15){r.push("Education gap: Graduate-level law qualification is required; check official notification.");hard=true;}
    else r.push("Check official notification: exact law qualification and experience are not collected in this form.");
    if(a>max){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2027, above the "+max+"-year limit for your category.");hard=true;}
    else r.push("Age is within the "+max+"-year limit on 1 Jan 2027 for your category.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"barcoces",gov:"central",name:"BARC OCES / DGFS 2027 Scientific Officer Training",vacancy:"Vacancies: check official notification (number not stated in the advertisement)",edu:15,eduText:"B.E./B.Tech/B.Sc. (Engineering)/5-year integrated M.Tech or M.Sc. in a listed subject with at least 60% marks",
  ageText:"18-26 years General on 1 Aug 2027; up to 29 OBC (NCL), up to 31 SC/ST",physicalText:"Medical fitness as per notification; screening by online examination or GATE, then interview",lastDate:"12 Jan 2027",expires:"2027-01-12T23:59:59+05:30",
  link:"https://www.barcocesexam.in",linkText:"Apply on the official BARC OCES website",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-08-01T00:00:00"));var max=p.category==="OBC"?29:(p.category==="SC"||p.category==="ST")?31:26;
    if(!(p.eduType==="btech"||p.education>=17)){r.push("Education gap: B.E./B.Tech or M.Sc. in a listed subject is required.");hard=true;} else r.push("Education level matches; branch/subject and 60% marks: check official notification.");
    r.push("Check official notification: your exact degree name, subject and 60% marks are not collected in this form.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Aug 2027; at least 18 is required.");}
    else if(a>max){r.push("Age is "+a.toFixed(1)+" years on 1 Aug 2027, above the "+max+"-year limit for your category.");hard=true;}
    else r.push("Age is within the "+max+"-year limit on 1 Aug 2027 for your category.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"upasi",gov:"state",state:"UP",stateName:"Uttar Pradesh",name:"UP Police SI (Confidential) and ASI Clerk/Accounts 2026",vacancy:"151 vacancies (SI Confidential 29; ASI Clerk 104; ASI Accounts 18)",edu:15,eduText:"Graduate; ASI Accounts needs Commerce degree, postgraduate diploma in accountancy or recognised equivalent; NIELIT O Level or equivalent",
  ageText:"Check official notification",physicalText:"Typing compulsory: SI Confidential Hindi 25 wpm, English 30 wpm, Hindi shorthand 80 wpm; ASI Clerk Hindi 25 wpm, English 30 wpm; ASI Accounts Hindi 15 wpm",lastDate:"17 Jan 2027",expires:"2027-01-17T23:59:59+05:30",
  link:"https://uppbpb.gov.in/Home/Notice",linkText:"Apply on the official UP Police Recruitment Board website",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: Graduate is required.");hard=true;}
    else r.push("Graduate education matches the basic requirement; ASI Accounts subject and O Level certificate: check official notification.");
    r.push("Check official notification: age limit, typing layout and shorthand requirement are not fully collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"uksi",gov:"state",state:"UK",stateName:"Uttarakhand",name:"UKSSSC Police Sub-Inspector and Other Uniformed Posts 2026",vacancy:"200 vacancies (SI Civil Police 93; SI Intelligence 19; Platoon Commander 81; Fire Station Second Officer 5; Sub Excise Inspector 2)",edu:15,eduText:"Graduate (B.Sc. for Fire Station Second Officer; Intermediate for Sub Excise Inspector)",
  ageText:"21-35 years for SI Civil Police; other posts check official notification",physicalText:"Physical measurement and efficiency test as per advertisement; typing not required",lastDate:"31 Dec 2026",expires:"2026-12-31T23:59:59+05:30",
  link:"https://sssc.uk.gov.in",linkText:"Apply on the official UKSSSC website",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: at least Intermediate is required, Graduate for most posts.");hard=true;}
    else if(p.education<15)r.push("Only Sub Excise Inspector (2 posts) accepts Intermediate; other posts need Graduate. Check official notification.");
    else r.push("Graduate education matches most posts; B.Sc. is needed for Fire Station Second Officer.");
    r.push("Check official notification: age cut-off, Uttarakhand domicile condition and physical standards are not fully collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"wbaudit",gov:"state",state:"WB",stateName:"West Bengal",name:"WBPSC West Bengal Audit and Accounts Service 2023",vacancy:"20 vacancies",edu:15,eduText:"Commerce Graduate, CA/CMA member or MBA in Finance as per notification",
  ageText:"Up to 41 years as on 1 Jan 2023; check official notification for relaxation",physicalText:"Written examination as per notification; typing not required",lastDate:"22 Dec 2026, 3:00 PM",expires:"2026-12-22T15:00:00+05:30",
  link:"https://psc.wb.gov.in",linkText:"Apply on the official WBPSC website",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2023-01-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Commerce Graduate or prescribed finance qualification is required.");hard=true;}
    else r.push("Check official notification: your degree subject must match; subject is not collected in this form.");
    if(a>41)r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2023, above 41; check official notification for category relaxation.");
    else r.push("Age is within 41 years on 1 Jan 2023.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"wbpharm",gov:"state",state:"WB",stateName:"West Bengal",name:"WBPSC Veterinary Pharmacist 2026",vacancy:"100 vacancies",edu:12,eduText:"Higher Secondary with Physics, Chemistry and Biology/Mathematics (45% together; 40% reserved) plus 2-year Diploma in Veterinary Pharmacy",
  ageText:"18-44 years on 1 Jan 2026; West Bengal SC/ST 5 years, OBC (NCL) 3 years relaxation",physicalText:"Bengali or Nepali spoken and written knowledge as per notification; typing not required",lastDate:"28 Dec 2026, 3:00 PM",expires:"2026-12-28T15:00:00+05:30",
  link:"https://psc.wb.gov.in",linkText:"Apply on the official WBPSC website",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));var relax=p.state==="WB"?(p.category==="SC"||p.category==="ST"?5:p.category==="OBC"?3:0):0;
    if(p.education<12){r.push("Education gap: Higher Secondary with science subjects plus Veterinary Pharmacy diploma is required.");hard=true;}
    else r.push("Check official notification: science subjects, percentage and 2-year Veterinary Pharmacy diploma are not collected in this form.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 18 is required.");}
    else if(a>44+relax){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above the limit for your category/state.");hard=true;}
    else r.push("Age is within the limit on 1 Jan 2026 for your category/state.");
    return{status:hard?"no":"near",reasons:r};}}
,
 {id:"bpscassoc",gov:"state",state:"BR",stateName:"Bihar",name:"BPSC Associate Professor (Physics, Chemistry, Mathematics) 2026",vacancy:"12 vacancies (Physics 5, Chemistry 4, Mathematics 3), Advt. 23/2026 to 25/2026",edu:19,eduText:"Ph.D. in the subject, First Class or equivalent at Bachelor's/Master's level, 6 research publications and 8 years experience",
  ageText:"Check official notification",lastDate:"22 Jan 2027 (fee by 21 Jan 2027)",expires:"2027-01-22T23:59:59+05:30",
  link:"https://bpsconline.bihar.gov.in",linkText:"Apply on the official BPSC website",physicalText:"Selection as per notification; no physical/typing test stated",
  check:function(p,age){var r=[],hard=false;
    if(p.education<19){r.push("Education gap: Ph.D. in Physics, Chemistry or Mathematics is required.");hard=true;} else r.push("PhD level matches; subject, publications and 8 years experience: check official notification.");
    r.push("Check official notification: Ph.D. subject, publications, 8 years experience and age limit are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"howrahayush",gov:"state",state:"WB",stateName:"West Bengal",name:"DHFWS Howrah AYUSH Doctor and Multipurpose Worker 2026",vacancy:"10 contractual vacancies (AYUSH Doctor Homoeopathy 3; Ayurveda 2; Multipurpose Worker 5)",edu:15,eduText:"BHMS/BAMS with West Bengal council registration for AYUSH Doctor; Graduate plus 1-year computer diploma for Multipurpose Worker",
  ageText:"21-50 years for AYUSH Doctor and 21-40 years for Multipurpose Worker as on 1 Jan 2026",lastDate:"6 Jan 2027, 11:59 PM (registration by 5 Jan 2027)",expires:"2027-01-06T23:59:59+05:30",
  link:"https://www.wbhealth.gov.in",linkText:"Apply on the official West Bengal Health website",physicalText:"Selection on academic marks and experience as per notice; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(p.education<15){r.push("Education gap: BHMS/BAMS degree or Graduate plus computer diploma is required.");hard=true;}
    else r.push("Check official notification: exact degree, council registration, computer diploma, West Bengal permanent residence and Bengali knowledge are not collected in this form.");
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 21 is required.");}
    else if(a>50){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above 50. Check official notification for relaxation.");hard=true;}
    else if(a>40)r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026; only AYUSH Doctor posts go to 50, Multipurpose Worker closes at 40.");
    else r.push("Age is within the stated limit on 1 Jan 2026.");
    return{status:hard?"no":"near",reasons:r};}},

 {id:"navybtech",gov:"central",name:"Indian Navy 10+2 (B.Tech) Cadet Entry July 2027",vacancy:"60 vacancies (tentative; Mechanical Engineering 30, Electronics and Communication Engineering 30)",edu:12,eduText:"12th pass with at least 70% aggregate in Physics, Chemistry and Mathematics, at least 50% in English in Class 10 or 12, and JEE (Main) 2026 B.E./B.Tech appearance compulsory",
  ageText:"Unmarried male and female candidates born between 2 January 2008 and 1 July 2010 (both dates inclusive)",lastDate:"11 Jan 2027",expires:"2027-01-11T23:59:59+05:30",
  link:"https://www.joinindiannavy.gov.in/",linkText:"Apply on the official Indian Navy website",physicalText:"Shortlisting on JEE (Main) 2026 CRL rank, then SSB interview and medical examination as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var dob=new Date(p.dob+"T00:00:00");
    if(p.education<12){r.push("Education gap: 12th pass is required.");hard=true;}
    if(dob<new Date("2008-01-02T00:00:00")||dob>new Date("2010-07-01T00:00:00")){r.push("Date of birth is outside 2 January 2008 to 1 July 2010.");hard=true;}
    else r.push("Date of birth is within the stated range.");
    r.push("Check official notification: 70% PCM aggregate, 50% English, JEE (Main) 2026 CRL rank, unmarried status and medical standards are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"hpallied",gov:"state",state:"HP",stateName:"Himachal Pradesh",name:"HPPSC Subordinate Allied Services (Group-C) Examination 2026",vacancy:"52 vacancies (Assistant State Taxes and Excise Officer 42; Election Kanungo 10), Advt. 71/12-2026",edu:15,eduText:"Bachelor's degree from a recognised university; matriculation and 10+2 from Himachal Pradesh unless Bonafide Himachali",
  ageText:"18-45 years as on 1 Jan 2026, with relaxation for specified Himachal Pradesh categories",lastDate:"18 Jan 2027, 11:59 PM (application and fee Rs 600)",expires:"2027-01-18T23:59:59+05:30",
  link:"https://hppsc.hp.gov.in/",linkText:"Apply on the official HPPSC website",physicalText:"Preliminary and Main written examination and document verification as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Bachelor's degree is required.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 18 is required.");}
    else if(a>45){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above 45. Check official notification for category relaxation.");hard=true;}
    else r.push("Age is within 18-45 on 1 Jan 2026.");
    r.push("Check official notification: Himachal Pradesh matriculation/10+2 or Bonafide Himachali condition and category relaxation are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"lssssbgrad",gov:"state",state:"LA",stateName:"Ladakh (UT)",name:"LSSSSB Graduate and Above Level Posts 2026",vacancy:"300 vacancies across 40 post codes (LSB2601 to LSB2640), Advt. LSSSSB/2026/01; post-wise break-up in Appendix-W and X",edu:15,eduText:"Graduate or above in the subject prescribed for the post code; UT of Ladakh domicile certificate compulsory",
  ageText:"18-40 years as on 1 Jan 2026, with relaxation for specified categories",lastDate:"22 Jan 2027, 6:00 PM (fee Rs 200 per post category by 23 Jan 2027, 6:00 PM)",expires:"2027-01-22T18:00:00+05:30",
  link:"https://lssssb.ladakh.gov.in/",linkText:"Apply on the official LSSSSB website",physicalText:"Tablet-Based Test as per notification; typing only where prescribed for the post code",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Graduate or above is required.");hard=true;}
    if(p.state!=="LA"){r.push("Domicile gap: only UT of Ladakh domicile certificate holders can apply.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 18 is required.");}
    else if(a>40){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above 40. Check official notification for category relaxation.");hard=true;}
    else r.push("Age is within 18-40 on 1 Jan 2026.");
    r.push("Check official notification: subject qualification for your post code and domicile certificate format are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"howrahnhm",gov:"state",state:"WB",stateName:"West Bengal",name:"DHFWS Howrah NHM Public Health Manager, Medical Officer AYUSH and Pharmacist 2026",vacancy:"28 contractual vacancies (Pharmacist RBSK 24; Public Health Manager NUHM 3; Medical Officer AYUSH RBSK 1), Notice DHFWS/HOW/2660",edu:12,eduText:"2-year D.Pharm with West Bengal Pharmacy Council registration for Pharmacist; Public Health Manager and Medical Officer AYUSH qualification as per notice; permanent West Bengal resident and Bengali knowledge required",
  ageText:"Check official notification (Pharmacist 18-40 years as on 1 Jan 2026)",lastDate:"6 Jan 2027, 11:59 PM (registration by 5 Jan 2027)",expires:"2027-01-06T23:59:59+05:30",
  link:"https://hr.wbhealth.gov.in/",linkText:"Apply on the official West Bengal Health portal",physicalText:"Selection on academic marks and experience as per notice; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: D.Pharm or the prescribed degree for the post is required.");hard=true;}
    else r.push("Check official notification: exact degree/diploma, council registration, West Bengal permanent residence, Bengali knowledge and age limit for your post are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"howrahnacp",gov:"state",state:"WB",stateName:"West Bengal",name:"DHFWS Howrah NACP Medical Officer, Counsellor, Pharmacist, Data Manager and Laboratory Technician 2026",vacancy:"8 contractual vacancies (Medical Officer ART 2; Counsellor ART 2; Data Manager ART 2; Pharmacist ART 1; Laboratory Technician ICTC 1), Notice DHFWS/HOW/2658",edu:12,eduText:"MBBS for Medical Officer; Graduate/Post-graduate in prescribed subject for Counsellor; Degree/Diploma in Pharmacy for Pharmacist; Graduate plus computer diploma/O Level for Data Manager; BMLT/DMLT for Laboratory Technician",
  ageText:"Check official notification",lastDate:"6 Jan 2027, 11:59 PM (registration by 5 Jan 2027)",expires:"2027-01-06T23:59:59+05:30",
  link:"https://hr.wbhealth.gov.in/",linkText:"Apply on the official West Bengal Health portal",physicalText:"Selection as per notice; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: prescribed degree/diploma for the post is required.");hard=true;}
    else r.push("Check official notification: exact degree, council registration, experience and age limit for your post are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"tgpsctech",gov:"state",state:"TG",stateName:"Telangana",name:"TGPSC Technical Assistant, Surveyor, Tracer and Other Technical Posts 2026",vacancy:"235 vacancies across 16 post codes, Notification No. 08/G/MS/2026; applications open 23 Dec 2026",edu:10,eduText:"ITI Trade Certificate in Draughtsman (Civil) for most posts; Diploma in Civil Engineering for Assistant Architectural Draughtsman; ITI Surveyor/Draughtsman with experience for Surveyor/Sub-Overseer; ITI Motor/Diesel Mechanism for Assistant Driller",
  ageText:"18-44 years as on 1 July 2026",lastDate:"20 Jan 2027, 5:00 PM (applications open 23 Dec 2026)",expires:"2027-01-20T17:00:00+05:30",
  link:"https://www.tgpsc.gov.in",linkText:"Apply on the official TGPSC website",physicalText:"Objective-type examination (OMR or computer-based) tentatively April 2027; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<10){r.push("Education gap: ITI trade certificate or diploma for the post code is required.");hard=true;}
    else r.push("Check official notification: ITI trade/diploma and experience for your post code are not collected in this form. Applications open on 23 Dec 2026.");
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 18 is required.");}
    else if(a>44){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, above 44. Check official notification for relaxation.");hard=true;}
    else r.push("Age is within 18-44 on 1 July 2026.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"rrcnrsports",gov:"central",name:"Northern Railway Sports Quota 2026-27",vacancy:"21 vacancies in Pay Levels 2 to 5, Employment Notice No. RRC/NR-04/2026-27/Sports Quota",edu:12,eduText:"12th pass or Graduate as prescribed for the pay level, with recognised sports achievement between 1 Apr 2024 and 25 Nov 2026",
  ageText:"18-25 years, no age relaxation",lastDate:"30 Dec 2026, 11:59 PM",expires:"2026-12-30T23:59:59+05:30",
  link:"https://www.rrcnr.org/",linkText:"Apply on the official RRC Northern Railway website",physicalText:"Sports trial (expected February 2027), document verification and medical examination as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: 12th pass or Graduate for the pay level is required.");hard=true;}
    if(age<18){r.push("Age gap: "+age.toFixed(1)+" years; at least 18 is required.");}
    else if(age>25){r.push("Age is "+age.toFixed(1)+" years, above 25. No age relaxation is stated.");hard=true;}
    else r.push("Age appears within 18-25; check official notification for the exact cut-off date.");
    r.push("Check official notification: sports achievement, game/event and pay-level qualification are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"rrcsecrsports",gov:"central",name:"South East Central Railway Sports Quota 2026-27",vacancy:"46 vacancies (21 Group C; 25 erstwhile Group D), Employment Notice No. RRC/SECR/02/2026",edu:10,eduText:"10th pass, 12th pass, ITI or Graduate as prescribed for the pay level, with the prescribed sports achievement",
  ageText:"18-25 years as on 1 Jan 2027",lastDate:"18 Jan 2027, 11:59 PM",expires:"2027-01-18T23:59:59+05:30",
  link:"https://secr.indianrailways.gov.in/",linkText:"Apply on the official South East Central Railway website",physicalText:"Sports trial, document verification and medical examination as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-01T00:00:00"));
    if(p.education<10){r.push("Education gap: at least 10th pass for the pay level is required.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2027; at least 18 is required.");}
    else if(a>25){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2027, above 25. Check official notification for any relaxation.");hard=true;}
    else r.push("Age is within 18-25 on 1 Jan 2027.");
    r.push("Check official notification: sports achievement, discipline and pay-level qualification are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"nitjfaculty",gov:"central",name:"NIT Jalandhar Faculty Recruitment 2026",vacancy:"86 regular faculty vacancies (Assistant Professor Grade-II 43; Assistant Professor 17; Associate Professor 17; Professor 9), Advt. Nos. 54/2026 to 90/2026",edu:19,eduText:"Ph.D. with first class in the preceding degrees, with experience as prescribed for the post level",
  ageText:"Check official notification",lastDate:"22 Jan 2027, 11:59 PM (fee Rs 2,000 General/OBC; Rs 1,000 SC/ST/EWS/PwD/women)",expires:"2027-01-22T23:59:59+05:30",
  link:"https://www.nitj.ac.in/",linkText:"Apply on the official NIT Jalandhar website",physicalText:"Presentation/interview and document verification as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<19){r.push("Education gap: Ph.D. is required for faculty posts.");hard=true;} else r.push("PhD level matches; discipline, first-class record and experience for the post level: check official notification.");
    r.push("Check official notification: Ph.D., first-class requirement, experience, department specialisation and age limit are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"bpscageqd",gov:"state",state:"BR",stateName:"Bihar",name:"BPSC Assistant Government Examiner of Questioned Documents 2026",vacancy:"6 vacancies, Advertisement No. 22/2026",edu:17,eduText:"Master's degree in Chemistry, Physics, Mathematics or Forensic Science, or equivalent",
  ageText:"Minimum 21 on 1 Aug 2026; maximum 37 unreserved men, 40 unreserved women and BC/EBC, 42 SC/ST",lastDate:"14 Jan 2027 (fee by 13 Jan 2027)",expires:"2027-01-14T23:59:59+05:30",
  link:"https://bpsconline.bihar.gov.in",linkText:"Apply on the official BPSC website",physicalText:"Selection on academic marks and interview as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-08-01T00:00:00"));var max=(p.category==="SC"||p.category==="ST")?42:(p.category==="OBC"||p.gender==="F")?40:37;
    if(p.education<17){r.push("Education gap: Master's degree in the prescribed subject is required.");hard=true;} else r.push("Master level matches; subject must be Chemistry, Physics, Mathematics or Forensic Science: check official notification.");
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 Aug 2026; at least 21 is required.");}
    else if(a>max){r.push("Age is "+a.toFixed(1)+" years on 1 Aug 2026, above "+max+" for your category. Check official notification for the special age clause.");hard=true;}
    else r.push("Age is within the limit on 1 Aug 2026.");
    r.push("Check official notification: Master's subject/equivalent route is not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"hprcacoach",gov:"state",state:"HP",stateName:"Himachal Pradesh",name:"HPRCA Junior Coach (Job Trainee) 2026",vacancy:"14 vacancies, Advertisement No. 19/2026; Job Trainee, Rs 23,000 per month",edu:15,eduText:"Bachelor's degree plus one-year SAI coaching diploma in the concerned game (Strength Conditioning and Fitness diploma for Gym Fitness); matriculation and 10+2 from Himachal Pradesh unless Bonafide Himachali",
  ageText:"18-45 years as on 1 Jan 2026, with relaxation as per advertisement",lastDate:"18 Jan 2027, 11:59 PM (fee Rs 800)",expires:"2027-01-18T23:59:59+05:30",
  link:"https://hprca.hp.gov.in",linkText:"Apply on the official HPRCA website",physicalText:"Computer-based/written screening test and document verification as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Bachelor's degree plus coaching diploma is required.");hard=true;}
    if(a<18){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 18 is required.");}
    else if(a>45){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above 45. Check official notification for category relaxation.");hard=true;}
    else r.push("Age is within 18-45 on 1 Jan 2026.");
    r.push("Check official notification: SAI coaching diploma, game and Himachal Pradesh schooling/Bonafide Himachali condition are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"apscaao",gov:"state",state:"AS",stateName:"Assam",name:"APSC Assistant Accounts Officer in APGCL 2026",vacancy:"12 vacancies, Advertisement No. 14/2026",edu:15,eduText:"B.Com with at least 55% marks, or B.Sc./B.A. with at least 55% marks and Mathematics or Statistics, plus computer application diploma of at least 3 months; permanent resident of Assam required",
  ageText:"21-38 years as on 1 Jan 2026 (41 OBC/MOBC, 43 SC/ST)",lastDate:"20 Jan 2027 (fee by 22 Jan 2027)",expires:"2027-01-20T23:59:59+05:30",
  link:"https://apscrecruitment.in",linkText:"Apply on the official APSC recruitment portal",physicalText:"Selection procedure to be notified by APSC as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));var max=(p.category==="SC"||p.category==="ST")?43:(p.category==="OBC"?41:38);
    if(p.education<15){r.push("Education gap: Bachelor's degree with the prescribed marks/subject is required.");hard=true;}
    if(p.state!=="AS"){r.push("Domicile gap: permanent resident of Assam is required.");hard=true;}
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 21 is required.");}
    else if(a>max){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above "+max+" for your category.");hard=true;}
    else r.push("Age is within the limit on 1 Jan 2026.");
    r.push("Check official notification: degree marks/subject and computer diploma are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"npcta",gov:"central",name:"National Productivity Council Technical Assistant 2026",vacancy:"15 vacancies (Technical Assistant (Accounts) 10; Technical Assistant 5), Group B Pay Level-6, Advertisement No. NPC/TA/1/2026",edu:15,eduText:"Degree in Commerce for Technical Assistant (Accounts); degree in Arts, Science, Commerce or Management for Technical Assistant",
  ageText:"Maximum 30 years as on 28 Dec 2026, relaxation as per advertisement",lastDate:"28 Dec 2026, 5:00 PM",expires:"2026-12-28T17:00:00+05:30",
  link:"https://npcrecruitments.in",linkText:"Apply on the official NPC recruitment portal",physicalText:"Written examination (Phase-I tentatively 24 Jan 2027) and descriptive paper as per advertisement; typing not required. Fee: check official notification",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-28T00:00:00"));
    if(p.education<15){r.push("Education gap: a Bachelor's degree in the prescribed stream is required.");hard=true;}
    if(a>30){r.push("Age is "+a.toFixed(1)+" years on 28 Dec 2026, above 30; check relaxation in the advertisement.");}
    else r.push("Age is within 30 years on 28 Dec 2026.");
    r.push("Check the official advertisement for subject, experience and fee conditions.");
    return{status:hard?"no":(r.length>1?"near":"yes"),reasons:r};}},
 {id:"uptet",gov:"state",state:"UP",stateName:"Uttar Pradesh",name:"UPTET Uttar Pradesh Teacher Eligibility Test 2026",vacancy:"Eligibility test, Paper I (Classes 1-5) and Paper II (Classes 6-8), Advertisement No. 10/2026; not a vacancy",edu:15,eduText:"Teacher-training qualification as prescribed for the chosen paper; check official notification. One Time Registration (OTR) compulsory",
  ageText:"Check official notification",lastDate:"23 Dec 2026 (form and fee; correction till 27 Dec 2026)",expires:"2026-12-23T23:59:59+05:30",
  link:"https://upessc.up.gov.in",linkText:"Apply on the official UPESSC website",physicalText:"Written eligibility test on 26-27 Feb 2027; no physical or typing test",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: graduation with the prescribed teacher-training qualification is generally required; check the official notification for your paper.");}
    r.push("Check the official notification for exact qualification for Paper I or Paper II before paying the fee.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"bseidc",gov:"state",state:"BR",stateName:"Bihar",name:"BSEIDC Assistant Engineer and Junior Engineer (Civil) 2026",vacancy:"264 contractual vacancies (Assistant Engineer (Civil) 42; Junior Engineer (Civil) 222), Advertisement No. 04/2026",edu:12,eduText:"Civil engineering diploma with experience for Junior Engineer; civil engineering degree with experience for Assistant Engineer, as prescribed in the advertisement",
  ageText:"Calculated as on 1 Dec 2026; check official notification for limits and relaxation",lastDate:"31 Dec 2026, 5:00 PM (fee Rs 1,000 per post)",expires:"2026-12-31T17:00:00+05:30",
  link:"https://bseidc.bihar.gov.in",linkText:"Apply on the official BSEIDC website (Career Notice)",physicalText:"Selection as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: civil engineering diploma or degree is required.");hard=true;}
    r.push("Check the official advertisement for experience years, age limits and category conditions.");
    return{status:hard?"no":"near",reasons:r};}}
,
 {id:"dunonteach",gov:"central",name:"University of Delhi Non-Teaching Technical Posts 2026",vacancy:"112 vacancies (Senior Technical Assistant 22; Technical Assistant 63; Laboratory Assistant 27), Advt. No. R&P/328/2026",edu:15,eduText:"Bachelor's or Master's degree in the relevant subject with prescribed laboratory/instrument experience (2-5 years by post)",
  ageText:"Maximum 35 years (Senior Technical Assistant) and 32 years (other posts) as on closing date",lastDate:"23 Dec 2026 (or two weeks from Employment News publication, whichever is later)",expires:"2026-12-23T23:59:59+05:30",
  link:"https://dunt.uod.ac.in",linkText:"Apply on the official University of Delhi recruitment portal",physicalText:"Selection as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: a Bachelor's or Master's degree in the relevant subject is required.");hard=true;}
    r.push("Check official notification: subject, experience years and age limit for your post code are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"nhpctrainee",gov:"central",name:"NHPC Trainee Engineer and Trainee Officer 2026 (GATE / UGC NET / CLAT PG)",vacancy:"291 vacancies (Trainee Engineer 205 Advt. 07/2026; Trainee Officer HR/PR/Law 41 Advt. 08/2026; E&C/Environment/IT/Geology/Geophysics 45 Advt. 09/2026)",edu:15,eduText:"B.E./B.Tech with at least 60% marks or prescribed PG qualification, with valid GATE 2025/2026, UGC NET or CLAT PG score as applicable",
  ageText:"Maximum 30 years as on 26 Dec 2026, relaxation as per advertisement",lastDate:"26 Dec 2026, 5:00 PM",expires:"2026-12-26T17:00:00+05:30",
  link:"https://nhpcindia.com/welcome/job",linkText:"Apply on the official NHPC careers page",physicalText:"Shortlisting on GATE/UGC NET/CLAT PG score, group discussion and interview; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-26T00:00:00"));
    if(p.education<15){r.push("Education gap: an engineering degree or prescribed PG qualification is required.");hard=true;}
    if(a>30){r.push("Age is "+a.toFixed(1)+" years on 26 Dec 2026, above 30; check relaxation in the advertisement.");}
    else r.push("Age is within 30 years on 26 Dec 2026.");
    r.push("Check official notification: GATE/UGC NET/CLAT PG score, discipline and marks are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"bobprof",gov:"central",name:"Bank of Baroda Professionals 2026 (Regular and Contract)",vacancy:"243 vacancies (105 regular Advt. 2026/22 including 103 Manager - AI Engineer; 138 contractual Advt. 2026/21)",edu:15,eduText:"Prescribed degree with post-wise experience; experienced professionals, not a fresher recruitment",
  ageText:"Post-wise as on 1 Dec 2026; check official notification",lastDate:"28 Dec 2026",expires:"2026-12-28T23:59:59+05:30",
  link:"https://bankofbaroda.bank.in/career/current-opportunities",linkText:"Apply on the official Bank of Baroda Current Opportunities page",physicalText:"Shortlisting and interview as per advertisement; typing not required. Fee Rs 850 General/OBC/EWS",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: a prescribed degree with experience is required.");hard=true;}
    r.push("Check official notification: post-wise qualification, experience years and age limit are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"asrbt3t4",gov:"central",name:"ASRB ICAR Technical Assistant (T-3) and Senior Technical Assistant (T-4) 2026",vacancy:"1,393 vacancies (T-3 in ICAR institutes 1,254; T-4 in KVKs 139), Notification F. No. 2(2)/2025-Exam, last date extended",edu:14,eduText:"Bachelor's degree in the prescribed subject for your functional group, or B.E./B.Tech/3-year diploma for engineering workshop groups",
  ageText:"21-30 years as on 17 Dec 2026, relaxation as per notification",lastDate:"31 Dec 2026, 11:59 PM (extended)",expires:"2026-12-31T23:59:59+05:30",
  link:"https://asrb.gov.in/",linkText:"Apply on the official ASRB website",physicalText:"Preliminary CBT tentatively February 2027, then Mains CBT; no interview; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-17T00:00:00"));
    if(p.education<14){r.push("Education gap: a prescribed Bachelor's degree or engineering diploma/degree is required.");hard=true;}
    if(a<21||a>30){r.push("Age is "+a.toFixed(1)+" years on 17 Dec 2026, outside 21-30; check relaxation in the notification.");}
    else r.push("Age is within 21-30 years on 17 Dec 2026.");
    r.push("Check official notification: functional group subject qualification is not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"jkssbjemech",gov:"state",state:"JK",stateName:"Jammu & Kashmir",name:"JKSSB Junior Engineer (Mechanical) 2026",vacancy:"127 vacancies, Public Works (R&B) Department, UT Cadre, Advertisement No. 10 of 2026; J&K domicile only",edu:14,eduText:"3-year Diploma in Mechanical Engineering, Mechanical Engineering degree or AMIE Section A and B; J&K domicile required",
  ageText:"Check official notification",lastDate:"1 Jan 2027, 11:59 PM (extended)",expires:"2027-01-01T23:59:59+05:30",
  link:"https://www.jkssb.nic.in/",linkText:"Apply on the official JKSSB website",physicalText:"Objective written examination and document verification; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<14){r.push("Education gap: mechanical engineering diploma or degree is required.");hard=true;}
    r.push("Check official notification: J&K domicile, age limit and category conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"jkssbjecivil",gov:"state",state:"JK",stateName:"Jammu & Kashmir",name:"JKSSB Junior Engineer (Civil) 2026",vacancy:"458 vacancies (Jal Shakti 282; Public Works R&B 176), Advertisement No. 11 of 2026; J&K domicile only",edu:14,eduText:"3-year Diploma in Civil Engineering, Civil Engineering degree or AMIE Section A and B; J&K domicile certificate required",
  ageText:"Maximum 40 years Open Merit, 43 years reserved categories, as on 1 Jan 2026",lastDate:"29 Dec 2026, 11:59 PM",expires:"2026-12-29T23:59:59+05:30",
  link:"https://www.jkssb.nic.in/",linkText:"Apply on the official JKSSB website",physicalText:"Objective written examination and document verification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(p.education<14){r.push("Education gap: civil engineering diploma or degree is required.");hard=true;}
    if(a>40){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above 40; check reserved-category limit in the advertisement.");}
    else r.push("Age is within 40 years on 1 Jan 2026.");
    r.push("Check official notification: J&K domicile certificate condition is not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ksfesfire",gov:"state",state:"KA",stateName:"Karnataka",name:"Karnataka Fire Fighter and Fire Station Officer (KSFES) 2026",vacancy:"490 vacancies (Fire Fighter 470; Fire Station Officer 20), Group-C, male candidates only",edu:10,eduText:"SSLC (10th) with Kannada as a subject or equivalent for Fire Fighter; prescribed higher qualification for Fire Station Officer",
  ageText:"Maximum 31 years for Fire Fighter (33 years SC/ST and specified categories)",lastDate:"22 Dec 2026 (fee till 23 Dec 2026)",expires:"2026-12-22T23:59:59+05:30",
  link:"https://cetonline.karnataka.gov.in/kea",linkText:"Apply on the official KEA website",physicalText:"Physical Standard Test, Physical Fitness Test, medical examination and document verification; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.gender!=="M"){r.push("Only male candidates can apply for these posts.");hard=true;}
    if(p.education<10){r.push("Education gap: SSLC (10th) pass is required for Fire Fighter.");hard=true;}
    r.push("Check official notification: Kannada subject condition, physical standards and age relaxation are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"keaaoaao",gov:"state",state:"KA",stateName:"Karnataka",name:"KEA Agriculture Officer and Assistant Agriculture Officer 2026",vacancy:"1,386 vacancies (RPC 1,082; Kalyana Karnataka 304), Group-B, revised notifications 17 Dec 2026; apply afresh",edu:15,eduText:"B.Sc. Agriculture / B.Sc. (Hons.) Agriculture (ICAR-recognised) for 85% posts; prescribed related degrees for 15% posts",
  ageText:"18-40 years General Merit, 43 years Category 2A/2B/3A/3B, 45 years SC/ST/Category-1 as on last date",lastDate:"31 Dec 2026 (fee till 1 Jan 2027)",expires:"2026-12-31T23:59:59+05:30",
  link:"https://cetonline.karnataka.gov.in/kea",linkText:"Apply on the official KEA website",physicalText:"Written examination and Kannada language test condition as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-31T00:00:00"));
    if(p.education<15){r.push("Education gap: an agriculture or prescribed related degree is required.");hard=true;}
    if(a<18||a>40){r.push("Age is "+a.toFixed(1)+" years on 31 Dec 2026, outside 18-40; check category limit in the notification.");}
    else r.push("Age is within 18-40 years on 31 Dec 2026.");
    r.push("Check official notification: ICAR-recognised degree, cadre and Kannada test condition are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"bomgeneralist",gov:"central",name:"Bank of Maharashtra Generalist Officer (Scale II) 2026-27",vacancy:"500 permanent vacancies, Project 2026-27, Notification AX1/HRM/Generalist Officer/Phase II/2026-27; experienced bank officers only",edu:15,eduText:"Graduate/CA as prescribed plus 3 years experience as an officer in a scheduled public or private sector bank",
  ageText:"22-35 years as on 31 Oct 2026, relaxation as per notification",lastDate:"31 Dec 2026",expires:"2026-12-31T23:59:59+05:30",
  link:"https://bankofmaharashtra.bank.in/current-openings",linkText:"Apply on the official Bank of Maharashtra Current Openings page",physicalText:"Online examination and interview as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-10-31T00:00:00"));
    if(p.education<15){r.push("Education gap: "+"Graduate/CA as prescribed plus 3 years experience as an officer in a scheduled public or private sector bank");hard=true;}
    if(a<22||a>35){r.push("Age is "+a.toFixed(1)+" years on 31 Oct 2026, outside 22-35; check relaxation in the notification.");}
    else r.push("Age is within 22-35 years on 31 Oct 2026.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"nabardgradea",gov:"central",name:"NABARD Assistant Manager Grade A 2026 (RDBS / Rajbhasha / Protocol and Security)",vacancy:"158 vacancies (RDBS 150; Rajbhasha 4; Protocol and Security 4), Advertisement No. 06 / Grade A / 2026-27; applications open 23 Dec 2026",edu:15,eduText:"Bachelor degree with 60% marks (55% SC/ST/PwBD), or Post Graduate/MBA/PGDM with 55% (50% SC/ST/PwBD), or prescribed professional qualification; discipline-wise conditions in detailed notification",
  ageText:"21-30 years for RDBS and Rajbhasha, 25-40 years for Protocol and Security, as on 1 Dec 2026",lastDate:"11 Jan 2027 (applications open 23 Dec 2026; Phase I 1 Feb 2027)",expires:"2027-01-11T23:59:59+05:30",
  link:"https://www.nabard.org/",linkText:"Apply on the official NABARD website from 23 Dec 2026",physicalText:"Phase I preliminary examination 1 Feb 2027, Phase II main examination and interview as per detailed notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Bachelor degree or prescribed professional qualification is required.");hard=true;}
    if(a<21||a>40){r.push("Age is "+a.toFixed(1)+" years on 1 Dec 2026, outside 21-40; RDBS/Rajbhasha close at 30 and Protocol and Security is 25-40, check relaxation in the notification.");}
    else r.push("Age is within 21-40 years on 1 Dec 2026; RDBS/Rajbhasha close at 30.");
    r.push("Check official notification: discipline, marks percentage, experience for Protocol and Security, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"sjvnapprentice",gov:"central",name:"SJVN Apprentice Training 2026 (Himachal Pradesh Domicile Only)",vacancy:"100 apprenticeship seats (Graduate 40; Diploma 25; ITI 35), Advt. 128/2026; Himachal Pradesh domicile only; last date extended",edu:10,eduText:"Prescribed engineering degree, diploma, or Class 10 plus ITI for the chosen stream; Himachal Pradesh domicile required",
  ageText:"18-30 years, relaxation as per advertisement",lastDate:"28 Dec 2026, 11:59 PM (extended)",expires:"2026-12-28T23:59:59+05:30",
  link:"https://www.sjvn.nic.in",linkText:"Apply on the official SJVN website (Career section)",physicalText:"Selection by academic merit and document verification as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-17T00:00:00"));
    if(p.education<10){r.push("Education gap: "+"Prescribed engineering degree, diploma, or Class 10 plus ITI for the chosen stream; Himachal Pradesh domicile required");hard=true;}
    if(a<18||a>30){r.push("Age is "+a.toFixed(1)+" years on 17 Dec 2026, outside 18-30; check relaxation in the notification.");}
    else r.push("Age is within 18-30 years on 17 Dec 2026.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"iimlyoga",gov:"central",name:"IIM Lucknow (Noida Campus) Yoga Instructor Part-Time 2026",vacancy:"1 contractual part-time vacancy, Advt. IIML/PERS/2026/125, Noida Campus",edu:15,eduText:"Graduation in Yoga, or Graduation in any discipline with 1-year Diploma in Yoga, plus 5 years relevant experience",
  ageText:"Maximum 45 years as on 29 Dec 2026",lastDate:"29 Dec 2026, 5:00 PM",expires:"2026-12-29T17:00:00+05:30",
  link:"https://www.iiml.ac.in",linkText:"Official IIM Lucknow website - read Advt. IIML/PERS/2026/125 and apply through its form link",physicalText:"Selection as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-29T00:00:00"));
    if(p.education<15){r.push("Education gap: "+"Graduation in Yoga, or Graduation in any discipline with 1-year Diploma in Yoga, plus 5 years relevant experience");hard=true;}
    if(a>45){r.push("Age is "+a.toFixed(1)+" years on 29 Dec 2026, outside maximum 45; check relaxation in the notification.");}
    else r.push("Age is within maximum 45 years on 29 Dec 2026.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"iitkgpjrf104",gov:"central",name:"IIT Kharagpur Junior Research Fellow (Research) 2026, Advt. 104",vacancy:"1 temporary project vacancy, Advt. IIT/SRIC/R/WAA/2026/104, Advanced Manufacturing Technology",edu:15,eduText:"Post Graduate Degree in Basic Science or Graduate/Post Graduate Degree in a Professional Course through prescribed national tests; check official notification",
  ageText:"Maximum 28 years as on 31 Dec 2026, relaxation as per notification",lastDate:"31 Dec 2026",expires:"2026-12-31T23:59:59+05:30",
  link:"https://erp.iitkgp.ac.in/SricWeb/temporaryJobs.htm",linkText:"Apply on the official IIT Kharagpur SRIC temporary jobs page",physicalText:"Shortlisting and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-31T00:00:00"));
    if(p.education<15){r.push("Education gap: "+"Post Graduate Degree in Basic Science or Graduate/Post Graduate Degree in a Professional Course through prescribed national tests; check official notification");hard=true;}
    if(a>28){r.push("Age is "+a.toFixed(1)+" years on 31 Dec 2026, outside maximum 28; check relaxation in the notification.");}
    else r.push("Age is within maximum 28 years on 31 Dec 2026.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"nitkkrjrf41",gov:"central",name:"NIT Kurukshetra Junior Research Fellow 2026, Advt. 41/2026",vacancy:"1 temporary project vacancy, Advt. 41/2026, DST-NPNST project, Mechanical Engineering",edu:16,eduText:"M.Tech./M.E. in listed disciplines with 60% or CGPA 6.5, or B.E./B.Tech in listed disciplines with 75% or 8.0 CGPA",
  ageText:"Check official notification",lastDate:"28 Dec 2026, 11:59 PM",expires:"2026-12-28T23:59:59+05:30",
  link:"https://nitkkr.ac.in/wp-content/uploads/2026/12/Advt.-41.2026.pdf",linkText:"Official NIT Kurukshetra Advt. 41/2026 - apply through the form link in it",physicalText:"Shortlisting and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<16){r.push("Education gap: "+"M.Tech./M.E. in listed disciplines with 60% or CGPA 6.5, or B.E./B.Tech in listed disciplines with 75% or 8.0 CGPA");hard=true;}
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"nitkkrjrf42",gov:"central",name:"NIT Kurukshetra Junior Research Fellow 2026, Advt. 42/2026 (UAV Crop Monitoring)",vacancy:"1 temporary project vacancy, Advt. 42/2026, ANRF PAIR SAKSHAM UAV crop monitoring project",edu:17,eduText:"Post-graduation in Engineering/Technology with 60% marks or CGPA 6.5 (General); check official notification for disciplines",
  ageText:"Maximum 32 years as on 28 Dec 2026",lastDate:"28 Dec 2026, 11:59 PM",expires:"2026-12-28T23:59:59+05:30",
  link:"https://nitkkr.ac.in",linkText:"Official NIT Kurukshetra website - read Advt. 42/2026 and apply through its form link",physicalText:"Shortlisting and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-28T00:00:00"));
    if(p.education<17){r.push("Education gap: "+"Post-graduation in Engineering/Technology with 60% marks or CGPA 6.5 (General); check official notification for disciplines");hard=true;}
    if(a>32){r.push("Age is "+a.toFixed(1)+" years on 28 Dec 2026, outside maximum 32; check relaxation in the notification.");}
    else r.push("Age is within maximum 32 years on 28 Dec 2026.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"tnrdpanchayat",gov:"state",state:"TN",stateName:"Tamil Nadu",name:"Tamil Nadu Village Panchayat Secretary 2026 (3 Districts Still Open)",vacancy:"257 vacancies still open in Chengalpattu 73, Kancheepuram 67, Tiruvallur 117 (of 2,060 in 37 districts; other districts closed)",edu:10,eduText:"SSLC (Class 10) pass and Tamil studied as a language at least up to Class 8",
  ageText:"18-35 years General as on 1 July 2026 (37 BC/BCM/MBC-DNC; 40 SC/SCA/ST/destitute widows)",lastDate:"26 Dec 2026, 11:59 PM (3 districts only)",expires:"2026-12-26T23:59:59+05:30",
  link:"https://tnrd.tn.gov.in",linkText:"Apply on the official TNRD website",physicalText:"Application scrutiny, shortlisting and interview as per district advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<10){r.push("Education gap: "+"SSLC (Class 10) pass and Tamil studied as a language at least up to Class 8");hard=true;}
    if(a<18||a>35){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, outside 18-35; check relaxation in the notification.");}
    else r.push("Age is within 18-35 years on 1 July 2026.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"kaaclpteacher",gov:"state",state:"AS",stateName:"Assam",name:"KAAC Assistant Teacher (Lower Primary) 2026, Karbi Anglong",vacancy:"131 vacancies, Advt. KAAC/CSB/Primary Education/TET/01/2026/01; offline application only",edu:12,eduText:"Higher Secondary plus D.El.Ed./B.El.Ed. and valid Special Sixth Schedule TET / Assam TET / Central TET (Lower Primary); check official notification",
  ageText:"Check official notification",lastDate:"31 Dec 2026, 5:00 PM (offline, must reach)",expires:"2026-12-31T17:00:00+05:30",
  link:"https://kaac.assam.gov.in",linkText:"Official KAAC website - download the advertisement",physicalText:"Viva-voce/interview and oral test as notified by CSB, KAAC; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: "+"Higher Secondary plus D.El.Ed./B.El.Ed. and valid Special Sixth Schedule TET / Assam TET / Central TET (Lower Primary); check official notification");hard=true;}
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"gsscadvt5",gov:"state",state:"GA",stateName:"Goa",name:"Goa GSSC Group C Posts 2026, Advertisement No. 5 of 2026",vacancy:"676 Group C vacancies including MTS 507, Light Vehicle Driver 52, Sailor 42; Advt. No. 5 of 2026",edu:10,eduText:"Class 10 (SSC) or ITI in relevant trade for most posts (post-wise conditions apply); Konkani knowledge essential; 15 years Goa residence certificate and Goa Employment Exchange registration required",
  ageText:"Not exceeding 45 years, relaxation as per advertisement",lastDate:"4 Jan 2027",expires:"2027-01-04T23:59:59+05:30",
  link:"https://gssc.goa.gov.in",linkText:"Apply on the official Goa Staff Selection Commission website",physicalText:"Two-tier Computer Based Test and post-wise tests as per advertisement; typing only where applicable",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-04T00:00:00"));
    if(p.education<10){r.push("Education gap: "+"Class 10 (SSC) or ITI in relevant trade for most posts (post-wise conditions apply); Konkani knowledge essential; 15 years Goa residence certificate and Goa Employment Exchange registration required");hard=true;}
    if(a>45){r.push("Age is "+a.toFixed(1)+" years on 4 Jan 2027, outside maximum 45; check relaxation in the notification.");}
    else r.push("Age is within maximum 45 years on 4 Jan 2027.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"gsscadvt6",gov:"state",state:"GA",stateName:"Goa",name:"Goa GSSC Food Safety Officer and Veterinary Assistant 2026, Advertisement No. 6 of 2026",vacancy:"32 Group C vacancies (Food Safety Officer 5; Veterinary Assistant 27), Advt. No. 6 of 2026",edu:12,eduText:"Prescribed degree for Food Safety Officer; Higher Secondary/technical diploma plus Stock Assistant training certificate for Veterinary Assistant; Konkani essential; 15 years Goa residence and Employment Exchange registration required",
  ageText:"Not exceeding 45 years, relaxation as per advertisement",lastDate:"5 Jan 2027",expires:"2027-01-05T23:59:59+05:30",
  link:"https://gssc.goa.gov.in",linkText:"Apply on the official Goa Staff Selection Commission website",physicalText:"Two-tier Computer Based Test and Computer Proficiency Test for Veterinary Assistant as per advertisement",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-05T00:00:00"));
    if(p.education<12){r.push("Education gap: "+"Prescribed degree for Food Safety Officer; Higher Secondary/technical diploma plus Stock Assistant training certificate for Veterinary Assistant; Konkani essential; 15 years Goa residence and Employment Exchange registration required");hard=true;}
    if(a>45){r.push("Age is "+a.toFixed(1)+" years on 5 Jan 2027, outside maximum 45; check relaxation in the notification.");}
    else r.push("Age is within maximum 45 years on 5 Jan 2027.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ossscophthalmic",gov:"state",state:"OD",stateName:"Odisha",name:"OSSSC Ophthalmic Officer 2026 (District Cadre, Group-C)",vacancy:"238 vacancies in 29 districts, Advt. IIE-103/2026-3282/OSSSC; registration till 27 Dec, submission till 31 Dec 2026 (extended)",edu:12,eduText:"+2 Science plus 2-year Certified Ophthalmic Assistant / Surgical Assistant course, valid Odisha Ophthalmic Officers Council registration, and Odia reading/writing/speaking",
  ageText:"21-42 years as on 5 Nov 2026, relaxation as per rules",lastDate:"31 Dec 2026 (register by 27 Dec 2026, extended)",expires:"2026-12-31T23:59:59+05:30",
  link:"https://www.osssc.gov.in",linkText:"Apply on the official OSSSC website",physicalText:"Written examination and document verification as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-11-05T00:00:00"));
    if(p.education<12){r.push("Education gap: "+"+2 Science plus 2-year Certified Ophthalmic Assistant / Surgical Assistant course, valid Odisha Ophthalmic Officers Council registration, and Odia reading/writing/speaking");hard=true;}
    if(a<21||a>42){r.push("Age is "+a.toFixed(1)+" years on 5 Nov 2026, outside 21-42; check relaxation in the notification.");}
    else r.push("Age is within 21-42 years on 5 Nov 2026.");
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"gujarattet1",gov:"state",state:"GJ",stateName:"Gujarat",name:"Gujarat Teacher Eligibility Test-I (TET-I) 2027, Classes 1 to 5",vacancy:"Eligibility test for Classes 1 to 5 primary teachers (not a direct appointment); OJAS Advt. SEB/202627/51, 52, 53",edu:12,eduText:"HSC plus PTC/D.El.Ed./B.El.Ed./D.Ed. (Special Education) as prescribed; check official notification",
  ageText:"Check official notification",lastDate:"25 Dec 2026, 11:59 PM (fee till 26 Dec 2026)",expires:"2026-12-25T23:59:59+05:30",
  link:"https://ojas.gujarat.gov.in",linkText:"Apply on the official OJAS Gujarat website",physicalText:"Offline OMR-based objective examination tentatively on 14 Feb 2027; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: "+"HSC plus PTC/D.El.Ed./B.El.Ed./D.Ed. (Special Education) as prescribed; check official notification");hard=true;}
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"dnhddteacher",gov:"state",state:"DNH",stateName:"Dadra and Nagar Haveli and Daman and Diu (UT)",name:"DNH and DD Samagra Shiksha Primary and Upper Primary Teacher 2026 (Contract)",vacancy:"221 short-term contract vacancies (Primary 101; Upper Primary 120), Samagra Shiksha; offline hard-copy application; last date extended",edu:12,eduText:"Check official notification for post-wise teacher qualification and TET/CTET conditions",
  ageText:"Check official notification (maximum 30 years as per advertisement summary)",lastDate:"31 Dec 2026 (offline, must reach; extended)",expires:"2026-12-31T23:59:59+05:30",
  link:"https://ddd.gov.in",linkText:"Official UT Administration website - download the advertisement and form",physicalText:"Document scrutiny/verification and contract engagement as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;
    r.push("Check official notification: exact qualification, domicile/language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"hwbmedical",gov:"central",name:"Heavy Water Board Medical Officer and Nurse (A) 2026",vacancy:"15 vacancies (Scientific Officer/C General Duty Medical Officer 6; Nurse (A) 9), Advertisement No. HWB/1/2026, Department of Atomic Energy",edu:14,eduText:"MBBS with registration and 1 year institutional experience for Medical Officer; B.Sc. Nursing with registration, or 12th plus GNM, registration and 1 year staff-nurse experience for Nurse (A)",
  ageText:"18-35 years for Medical Officer and 18-30 years for Nurse (A) as on 6 Jan 2027",lastDate:"6 Jan 2027",expires:"2027-01-06T23:59:59+05:30",
  link:"https://recruit.barc.gov.in",linkText:"Apply on the official BARC recruitment portal for HWB Advt. HWB/1/2026",physicalText:"Selection and medical fitness as per advertisement; typing not required. HWB vacancies only, not BARC",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-06T00:00:00"));
    if(p.education<14){r.push("Education gap: MBBS for Medical Officer, or B.Sc. Nursing / 12th plus GNM for Nurse (A), with registration and experience as stated.");hard=true;}
    if(a<18||a>35){r.push("Age is "+a.toFixed(1)+" years on 6 Jan 2027, outside 18-35; Nurse (A) closes at 30, check relaxation in the advertisement.");}
    else r.push("Age is within 18-35 years on 6 Jan 2027; Nurse (A) closes at 30.");
    r.push("Check official notification: exact qualification, registration, experience, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"rampurmts",gov:"central",name:"Rampur Raza Library Multi-Tasking Staff (MTS) 2026",vacancy:"1 vacancy, Pay Level-1 Rs 18,000-56,900, direct recruitment, Ministry of Culture; offline typed application only",edu:10,eduText:"10th pass or equivalent from a recognised board",
  ageText:"18-25 years, relaxation and cut-off date as per notification",lastDate:"11 Jan 2027 (offline, must reach)",expires:"2027-01-11T23:59:59+05:30",
  link:"https://culture.gov.in/offering/vacancies",linkText:"Official Ministry of Culture vacancies page - download notification and form",physicalText:"Offline typed application by Speed/Registered Post; selection as per notification",
  customSteps:[["Download the official notification and form","Open the Ministry of Culture vacancies page, download the Rampur Raza Library MTS advertisement and prescribed format. Read age cut-off, category, documents and last date carefully; the listing shows due date 11 Jan 2027."],["Confirm eligibility","10th pass or equivalent and age 18-25 years as per notification. Only one post is advertised, so check category/reservation in the notification before posting."],["Type the application","Fill the prescribed format by typing only. Handwritten applications are not accepted. Write name, date of birth, category, address and mobile number exactly as in your documents."],["Attach documents","Attach copies asked in the notification, such as 10th certificate/marksheet, age proof, category certificate if applicable and passport-size photographs in the stated number."],["Post it early","Send by Speed Post or Registered Post to The Director, Rampur Raza Library, Hamid Manzil, Qila, Rampur - 244901, Uttar Pradesh, so it reaches by 11 Jan 2027. Post early; late applications are not accepted."],["Keep proof","Keep the postal receipt and a photocopy of the full application, and check the official website for the selection process and result."]],
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-11T00:00:00"));
    if(p.education<10){r.push("Education gap: 10th pass or equivalent is required.");hard=true;}
    if(a<18||a>25){r.push("Age is "+a.toFixed(1)+" years, outside 18-25; check the cut-off date and relaxation in the notification.");}
    else r.push("Age is within 18-25 years; confirm the cut-off date in the notification.");
    r.push("Offline only: typed application by Speed/Registered Post must reach Rampur Raza Library by 11 Jan 2027.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"appsi",gov:"state",state:"AP",stateName:"Andhra Pradesh",name:"AP Police Sub-Inspector 2026 (Civil, AR and Special Protection Force)",vacancy:"378 vacancies (SI Civil 253; Reserve SI AR 116; SI Special Protection Force 9, men only), Rc.No.81/SLPRB/Rect.1/2026; last date extended",edu:15,eduText:"Degree from a recognised university as on 1 July 2026 (SC/ST: Intermediate pass and studied a degree course)",
  ageText:"21 to under 29 years as on 1 July 2026 after 16 Dec 2026 amendment",lastDate:"26 Dec 2026, 5:00 PM (extended)",expires:"2026-12-26T17:00:00+05:30",
  link:"https://slprb.ap.gov.in",linkText:"Apply on the official AP SLPRB website",physicalText:"Preliminary written test, physical measurement/efficiency tests, medical and document verification as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Degree is required (SC/ST: Intermediate pass and studied a degree course).");hard=true;}
    if(a<21||a>=29){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, outside 21 to under 29; check relaxation in the notification.");}
    else r.push("Age is within 21 to under 29 years on 1 July 2026.");
    r.push("Check official notification: physical standards, category, domicile and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"appconstable",gov:"state",state:"AP",stateName:"Andhra Pradesh",name:"AP Police Constable, Firemen and Warder 2026",vacancy:"1,156 vacancies (Constable Civil 542; Constable AR 285; Firemen 158 men only; Warder Men 150; Warder Women 21), Rc.No.91/SLPRB/Rect.2/2026; last date extended",edu:12,eduText:"Intermediate (12th) pass; check official notification for SC/ST condition",
  ageText:"Constable 18 to under 26 and Firemen/Warder 18 to under 34 years as on 1 July 2026 after 16 Dec 2026 amendment",lastDate:"26 Dec 2026, 5:00 PM (extended)",expires:"2026-12-26T17:00:00+05:30",
  link:"https://slprb.ap.gov.in",linkText:"Apply on the official AP SLPRB website",physicalText:"Preliminary written test, physical measurement/efficiency tests, medical and document verification as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<12){r.push("Education gap: Intermediate (12th) pass is required.");hard=true;}
    if(a<18||a>=34){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, outside 18 to under 34; Constable closes at under 26, check relaxation in the notification.");}
    else r.push("Age is within 18 to under 34 years on 1 July 2026; Constable closes at under 26.");
    r.push("Check official notification: physical standards, category, domicile and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"appscendow",gov:"state",state:"AP",stateName:"Andhra Pradesh",name:"APPSC Deputy Commissioner of Endowments 2026",vacancy:"6 vacancies (state-wide post), Notification No. 29/2026 dated 27 Nov 2026",edu:15,eduText:"At least 5 years of practice as an Advocate in the High Court of Andhra Pradesh or Supreme Court of India as on 27 Nov 2026; candidate must profess the Hindu religion as per notification",
  ageText:"28-44 years as on 1 July 2026",lastDate:"28 Dec 2026, 11:59 PM",expires:"2026-12-28T23:59:59+05:30",
  link:"https://psc.ap.gov.in",linkText:"Apply on the official APPSC website after OTPR",physicalText:"Written examination and document verification as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    if(p.education<15){r.push("Education gap: law degree with 5 years advocate practice as stated is required.");hard=true;}
    if(a<28||a>44){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, outside 28-44; check relaxation in the notification.");}
    else r.push("Age is within 28-44 years on 1 July 2026.");
    r.push("Check official notification: advocate practice, religion condition, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"keralapsc193",gov:"state",state:"KL",stateName:"Kerala",name:"Kerala PSC Category Nos. 193/2026 to 220/2026",vacancy:"62 confirmed vacancies plus anticipated vacancies, Extraordinary Gazette 30 Nov 2026; Cat. 202-220 are NCA community-restricted",edu:10,eduText:"Post-wise qualification for your category number; check official notification",
  ageText:"Post-wise age limit for your category number; check official notification",lastDate:"30 Dec 2026, 12:00 midnight",expires:"2026-12-30T23:59:59+05:30",
  link:"https://www.keralapsc.gov.in",linkText:"Apply through One Time Registration on the official Kerala PSC website",physicalText:"Written/physical/skill test only where prescribed for the category; no application fee",
  check:function(p,age){var r=[],hard=false;
    r.push("Check official notification: qualification, age, community (NCA categories 202-220), district and document conditions differ by category number and are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"sribs",gov:"state",state:"KL",stateName:"Kerala",name:"KSCSTE-SRIBS Principal Scientist and Junior Scientist 2026",vacancy:"4 vacancies (Principal Scientist 1; Junior Scientist Chemistry 1, Physics 1, Mathematics 1), KSCSTE-SRIBS Kottayam",edu:19,eduText:"Ph.D. in the prescribed discipline for every post; Principal Scientist also needs 7 years post-Ph.D. research experience",
  ageText:"Maximum 35 years Junior Scientist and 45 years Principal Scientist as on 3 Dec 2026",lastDate:"7 Jan 2027, 5:30 PM",expires:"2027-01-07T17:30:00+05:30",
  link:"https://www.sribs.res.in",linkText:"Apply through the form link on the official SRIBS website",physicalText:"Shortlisting and interview as per notification; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-03T00:00:00"));
    if(p.education<19){r.push("Education gap: Ph.D. in the prescribed discipline is required for every post.");hard=true;}
    if(a>45){r.push("Age is "+a.toFixed(1)+" years on 3 Dec 2026, above maximum 45; Junior Scientist closes at 35, check relaxation in the notification.");}
    else r.push("Age is within maximum 45 years on 3 Dec 2026; Junior Scientist closes at 35.");
    r.push("Check official notification: exact Ph.D. discipline, experience, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"mpscsteno",gov:"state",state:"ML",stateName:"Meghalaya",name:"Meghalaya PSC Stenographer Grade III 2026",vacancy:"18 vacancies (8 fresh; 10 unfilled in Meghalaya Secretariat), Advertisement No. 02/2026-2027",edu:15,eduText:"Graduate in any discipline with shorthand speed of at least 80 words per minute",
  ageText:"18-32 years as on 1 Jan 2026",lastDate:"26 Dec 2026, 5:00 PM",expires:"2026-12-26T17:00:00+05:30",
  link:"https://mpsc.meghalaya.gov.in",linkText:"Apply on the official Meghalaya PSC website",physicalText:"Shorthand skill test at 80 wpm and written examination as per advertisement",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(p.education<15){r.push("Education gap: Graduate with shorthand speed of at least 80 wpm is required.");hard=true;}
    if(a<18||a>32){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, outside 18-32; check relaxation in the advertisement.");}
    else r.push("Age is within 18-32 years on 1 Jan 2026.");
    r.push("Check official notification: shorthand skill, category/reservation, domicile and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"jkssbadvt4",gov:"state",state:"JK",stateName:"Jammu & Kashmir",name:"JKSSB Various Department Posts 2026, Advertisement No. 04 of 2026 (130 Posts)",vacancy:"130 UT/Divisional/District cadre vacancies in 6 departments (ARI and Trainings 42; Industries and Commerce 34; Home 21; Agriculture Production 17; Higher Education 15; Law 1), Advt. No. 04 of 2026; applications reopened 16 Dec 2026",edu:10,eduText:"Post-wise qualification for your Item No. 45 to 91 in Annexure-A; valid Jammu & Kashmir domicile certificate required; check official notification",
  ageText:"18-40 years Open Merit as on 1 Jan 2026 (43 SC/ST/RBA/ALC-IB/EWS/OBC; 42 PwBD; 48 ex-servicemen)",lastDate:"14 Jan 2027, 11:59 PM (form and fee)",expires:"2027-01-14T23:59:59+05:30",
  link:"https://jkssb.nic.in",linkText:"Apply on the official JKSSB website - live face capture is mandatory",
  physicalText:"Objective written/OMR examination as per advertisement; live face capture through camera is mandatory, uploaded photograph/screenshot is not allowed; fee Rs 600 (Rs 500 SC/ST-1/ST-2/EWS/PwBD)",
  customSteps:[["Read Advertisement No. 04 of 2026","Download the advertisement and the 15 Dec 2026 instructions notice from jkssb.nic.in. Find your Item No. 45 to 91 in Annexure-A and check qualification, cadre, category and domicile conditions."],["Confirm domicile and age","Valid Jammu & Kashmir domicile certificate is compulsory. Age is counted as on 1 Jan 2026: up to 40 Open Merit, 43 reserved categories stated in the advertisement."],["Register on JKSSB portal","Apply online only on jkssb.nic.in between 16 Dec 2026 and 14 Jan 2027, 11:59 PM. Use your own mobile number and email."],["Live face capture - no photo upload","Live face capture through laptop webcam or phone camera is mandatory for this advertisement. Uploaded photographs and screenshots are not allowed. Use latest Chrome/Edge/Firefox, even light, plain background, face centred and uncovered, and do not refresh during capture."],["Fill form and pay fee","Select the correct item number and cadre, fill details exactly as in documents, preview, and pay fee online: Rs 600, or Rs 500 for SC/ST-1/ST-2/EWS/PwBD. Fee last date is also 14 Jan 2027, 11:59 PM."],["Submit and save proof","Final-submit, download/print the application and fee receipt, and check jkssb.nic.in for syllabus, exam date and admit card."]],
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(a<18||a>40){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, outside 18-40 Open Merit; check category relaxation (up to 43) in the advertisement.");}
    else r.push("Age is within 18-40 years on 1 Jan 2026.");
    r.push("Check official notification: post-wise qualification by item number, J&K domicile certificate, category and document conditions are not collected in this form. Live face capture is mandatory; photo upload is not allowed.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"wapcos184",gov:"central",name:"WAPCOS Field Supervisor, Field Engineer and Expert Posts 2026 (184 Consultant Posts)",vacancy:"184 temporary consultant vacancies for TPI and RDSS projects (Field Supervisor 107; Field Engineer 26; Team Leader and other experts), Advt. WAPCOS/HR/TPI & RDSS/TECH/2026; not permanent appointment",edu:14,eduText:"Diploma/B.E./B.Tech in prescribed engineering discipline for most posts (some expert posts MCA/MBA/CA/CMA); relevant experience required, generally 2 years or more; check official notification",
  ageText:"Maximum 58 years; age and experience counted as on 1 Dec 2026",lastDate:"3 Jan 2027",expires:"2027-01-03T23:59:59+05:30",
  link:"https://rep.wapcos.co.in/careers/",linkText:"Apply on the official WAPCOS Recruitment and Empanelment Portal",
  physicalText:"Shortlisting/interview as per advertisement; temporary project consultant engagement only, no claim to permanent absorption; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-01T00:00:00"));
    if(p.education<14){r.push("Education gap: Diploma/B.E./B.Tech in the prescribed discipline (or MCA/MBA/CA/CMA for expert posts) is required.");hard=true;}
    if(a>58){r.push("Age is "+a.toFixed(1)+" years on 1 Dec 2026, above maximum 58.");}
    else r.push("Age is within maximum 58 years on 1 Dec 2026.");
    r.push("Check official notification: exact discipline, years of experience and project location differ by post and are not collected in this form. Temporary consultant posts only.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"mizoramhst",gov:"state",state:"MZ",stateName:"Mizoram",name:"Mizoram PSC High School Teacher 2026 (57 Posts)",vacancy:"57 vacancies (General 19; Mathematics 18; Science 20), Advertisement No. 27 of 2026-2027, School Education Department",edu:16,eduText:"Graduate with B.Ed. in the prescribed subject stream; separate application for each eligible stream; check official notification for language/computer conditions",
  ageText:"21-35 years as on 1 Aug 2026, relaxation as per advertisement",lastDate:"4 Feb 2027, 4:00 PM",expires:"2027-02-04T16:00:00+05:30",
  link:"https://mpsconline.mizoram.gov.in/",linkText:"Apply on the official Mizoram PSC online portal",
  physicalText:"Direct recruitment examination and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-08-01T00:00:00"));
    if(p.education<16){r.push("Education gap: Graduate with B.Ed. in the prescribed subject stream is required.");hard=true;}
    if(a<21||a>35){r.push("Age is "+a.toFixed(1)+" years on 1 Aug 2026, outside 21-35; check relaxation in the advertisement.");}
    else r.push("Age is within 21-35 years on 1 Aug 2026.");
    r.push("Check official notification: subject stream, language, computer, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"mizoraminformatics",gov:"state",state:"MZ",stateName:"Mizoram",name:"Mizoram PSC Informatics Officer 2026 (4 Posts)",vacancy:"4 Group A (Gazetted) vacancies, Advertisement No. 28 of 2026-2027, Information & Communication Technology Department",edu:16,eduText:"B.E./B.Tech (CS/IT/Electronics), M.Sc. (CS/IT), MCA or MBA with IT specialisation as prescribed; check official notification",
  ageText:"18-35 years, relaxation and cut-off date as per advertisement",lastDate:"21 Jan 2027, 4:00 PM",expires:"2027-01-21T16:00:00+05:30",
  link:"https://mpsconline.mizoram.gov.in/",linkText:"Apply on the official Mizoram PSC online portal",
  physicalText:"Direct recruitment examination and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-21T00:00:00"));
    if(p.education<16){r.push("Education gap: prescribed B.E./B.Tech, M.Sc., MCA or MBA (IT) qualification is required.");hard=true;}
    if(a<18||a>35){r.push("Age is "+a.toFixed(1)+" years, outside 18-35; check cut-off date and relaxation in the advertisement.");}
    else r.push("Age is within 18-35 years; confirm the cut-off date in the advertisement.");
    r.push("Check official notification: exact qualification, language, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"sikkimaeagri",gov:"state",state:"SK",stateName:"Sikkim",name:"Sikkim PSC Assistant Engineer (Agriculture) 2026 (7 Posts)",vacancy:"7 Junior Grade vacancies, Advertisement No. 24/SPSC/EXAM/2026, Sikkim State Agriculture Engineering Service; local candidates only",edu:16,eduText:"B.E./B.Tech in Agricultural Engineering; Sikkim Subject Certificate or Certificate of Identification required; check official notification",
  ageText:"21-40 years as on 31 Jan 2027",lastDate:"31 Jan 2027 (fee Rs 500 online)",expires:"2027-01-31T23:59:59+05:30",
  link:"https://spsc.sikkim.gov.in",linkText:"Apply on the official Sikkim PSC website",
  physicalText:"Written examination, document scrutiny and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-31T00:00:00"));
    if(p.education<16){r.push("Education gap: B.E./B.Tech in Agricultural Engineering is required.");hard=true;}
    if(a<21||a>40){r.push("Age is "+a.toFixed(1)+" years on 31 Jan 2027, outside 21-40; check relaxation in the advertisement.");}
    else r.push("Age is within 21-40 years on 31 Jan 2027.");
    r.push("Check official notification: only local Sikkim candidates with Subject Certificate/Certificate of Identification can apply; category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}


 ,{id:"sbisco37",gov:"central",name:"SBI Specialist Cadre Officer Market Research and Process Analyst 2026",vacancy:"4 fixed-term vacancies (Market Research Analyst 2; Process Analyst 2), Advt. CRPD/SCO/2026-27/37, Mumbai posting suggested",edu:17,eduText:"MBA/PGDM/PGDBM or Post-Graduate degree in prescribed subject with at least 60% marks, plus 3 years relevant experience",
  ageText:"27-35 years as on 30 Nov 2026",lastDate:"11 Jan 2027",expires:"2027-01-11T23:59:59+05:30",
  link:"https://sbi.bank.in/web/careers/current-openings",linkText:"Apply on the official SBI Current Openings page - Advt. CRPD/SCO/2026-27/37",
  physicalText:"Shortlisting and interview as per advertisement; fixed-term engagement, not permanent appointment; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-11-30T00:00:00"));
    if(p.education<17){r.push("Education gap: prescribed MBA/PGDM or Post-Graduate degree with 60% marks and 3 years experience is required.");hard=true;}
    if(a<27||a>35){r.push("Age is "+a.toFixed(1)+" years on 30 Nov 2026, outside 27-35; check relaxation in the advertisement.");}
    else r.push("Age is within 27-35 years on 30 Nov 2026.");
    r.push("Check official notification: exact subject, 60% marks, 3 years experience and category conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"sbirajbhasha",gov:"central",name:"SBI Rajbhasha Adhikari (Specialist Cadre Officer) 2026",vacancy:"21 regular vacancies, Advt. CRPD/SCO/2026-27/32; last date extended",edu:17,eduText:"Master's degree in Hindi/English combination as prescribed, plus at least 1 year full-time English-Hindi translation experience",
  ageText:"23-32 years as on 31 Oct 2026, relaxation as per advertisement",lastDate:"30 Dec 2026 (extended)",expires:"2026-12-30T23:59:59+05:30",
  link:"https://sbi.bank.in/web/careers/current-openings",linkText:"Apply on the official SBI Current Openings page - Advt. CRPD/SCO/2026-27/32",
  physicalText:"Online written test (tentatively January 2027) and interview; Hindi typing knowledge of Inscript or Remington (GAIL) layout needed",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-10-31T00:00:00"));
    if(p.education<17){r.push("Education gap: prescribed Master's degree plus 1 year translation experience is required.");hard=true;}
    if(a<23||a>32){r.push("Age is "+a.toFixed(1)+" years on 31 Oct 2026, outside 23-32; check relaxation in the advertisement.");}
    else r.push("Age is within 23-32 years on 31 Oct 2026.");
    r.push("Check official notification: Hindi/English subject combination, translation experience certificate and Hindi typing layout are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"sbisco3335",gov:"central",name:"SBI Specialist Cadre Officer DGM and Advisor Posts 2026",vacancy:"3 fixed-term vacancies (DGM Incident Response 1 Advt. CRPD/SCO/2026-27/35; Circle Defence Banking Advisor 1 and Circle Advisor CAPF 1 Advt. CRPD/SCO/2026-27/33)",edu:15,eduText:"DGM: B.E./B.Tech/MCA/M.E./M.Tech/M.Sc. in prescribed computing subject plus 15 years information-security experience; Advisors: retired Major General/Brigadier or IG-rank CAPF officer as prescribed",
  ageText:"Check official notification; eligibility counted as on 30 Nov 2026",lastDate:"31 Dec 2026",expires:"2026-12-31T23:59:59+05:30",
  link:"https://sbi.bank.in/web/careers/current-openings",linkText:"Apply on the official SBI Current Openings page - Advt. CRPD/SCO/2026-27/33 and 35",
  physicalText:"Shortlisting and interview as per advertisement; fixed-term engagement for experienced/retired officers only; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: prescribed degree for DGM post, or retired senior-officer rank for Advisor posts, is required.");hard=true;}
    r.push("Check official notification: 15 years experience for DGM, or retired rank condition for Advisor posts, age limit and category conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"aiimspatnafaculty",gov:"central",name:"AIIMS Patna Faculty Recruitment 2026 (42 Posts)",vacancy:"42 faculty vacancies including backlog (Professor, Additional Professor, Associate Professor and Assistant Professor), Advt. No. 2026/2 dated 22 Dec 2026",edu:17,eduText:"MD/MS/DM/M.Ch. in the concerned department, or Master degree plus Ph.D. for non-medical posts, with teaching/research experience as prescribed for the grade",
  ageText:"Maximum 50 years as on 5 Feb 2027, relaxation as per Government of India rules and not beyond 55 years",lastDate:"5 Feb 2027",expires:"2027-02-05T23:59:59+05:30",
  link:"https://www.aiimspatna.edu.in/",linkText:"Apply on the official AIIMS Patna website - Advt. No. 2026/2",
  physicalText:"Shortlisting, interview and document verification as per advertisement; separate application and fee for each post; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-02-05T00:00:00"));
    if(p.education<17){r.push("Education gap: MD/MS/DM/M.Ch. or Master plus Ph.D. with prescribed experience is required.");hard=true;}
    if(a>50){r.push("Age is "+a.toFixed(1)+" years on 5 Feb 2027, above 50; check relaxation in the advertisement (not beyond 55).");}
    else r.push("Age is within maximum 50 years on 5 Feb 2027.");
    r.push("Check official notification: department, exact qualification, experience years for your grade and category conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"iitkgpra101",gov:"central",name:"IIT Kharagpur Research Associate (Geology and Geophysics) 2026",vacancy:"1 temporary project vacancy, Advt. IIT/SRIC/R/POB/2026/101, DST-sponsored project; maximum 2 months or project termination, whichever is earlier",edu:17,eduText:"Ph.D./MD/MS/MDS or equivalent, or 3 years research/teaching/design experience after MVSc/M.Pharm/M.E./M.Tech with at least one SCI journal paper",
  ageText:"Maximum 35 years as on 5 Jan 2027, relaxation as per sponsor rules if applicable",lastDate:"5 Jan 2027",expires:"2027-01-05T23:59:59+05:30",
  link:"https://erp.iitkgp.ac.in/SricWeb/temporaryJobs.htm",linkText:"Apply on the official IIT Kharagpur SRIC temporary jobs page",
  physicalText:"Shortlisting and interview as per advertisement; temporary project assignment only; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-05T00:00:00"));
    if(p.education<17){r.push("Education gap: Ph.D./MD/MS/MDS, or M.Tech-level qualification with 3 years experience and SCI paper as stated, is required.");hard=true;}
    if(a>35){r.push("Age is "+a.toFixed(1)+" years on 5 Jan 2027, above maximum 35; check sponsor relaxation in the advertisement.");}
    else r.push("Age is within maximum 35 years on 5 Jan 2027.");
    r.push("Check official notification: exact qualification route, SCI paper and desired Electromagnetics/Magnetotellurics experience are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"iitkgpjrf102",gov:"central",name:"IIT Kharagpur Junior Research Fellow (Aerospace, DRDO Project) 2026",vacancy:"1 temporary project vacancy, Advt. IIT/SRIC/R/TCC/2026/102 dated 22 Dec 2026, DRDO-sponsored project; 24 months or project end, up to Rs 37,000/month",edu:15,eduText:"Bachelor degree in Engineering/Technology or Biology-related sciences, B.Pharm, or Master degree in Engineering/Technology, Biological sciences, medicine or M.Pharm, plus selection through CSIR-UGC NET/GATE or national-level examination as stated",
  ageText:"Maximum 35 years as on 5 Jan 2027, relaxation as per sponsor rules if applicable",lastDate:"5 Jan 2027",expires:"2027-01-05T23:59:59+05:30",
  link:"https://erp.iitkgp.ac.in/SricWeb/temporaryJobs.htm",linkText:"Apply on the official IIT Kharagpur SRIC temporary jobs page",
  physicalText:"Shortlisting and interview as per advertisement; temporary project appointment only; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-05T00:00:00"));
    if(p.education<15){r.push("Education gap: Bachelor/Master degree in the prescribed discipline is required.");hard=true;}
    if(a>35){r.push("Age is "+a.toFixed(1)+" years on 5 Jan 2027, above maximum 35; check sponsor relaxation in the advertisement.");}
    else r.push("Age is within maximum 35 years on 5 Jan 2027.");
    r.push("Check official notification: CSIR-UGC NET/GATE or national-level examination selection route and exact discipline are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"iimkassoc",gov:"central",name:"IIM Kozhikode Programme Associate 2026 (Kochi Campus)",vacancy:"2 contract vacancies, Advt. No. C-95/2026-IIMK.HR dated 22 Dec 2026; Rs 45,000/month consolidated plus allowances; initial 1 year",edu:17,eduText:"Post-Graduation in Management or allied discipline with minimum 5 years relevant work experience; MS Office, communication and data skills required",
  ageText:"Maximum 38 years, relaxation as per Government of India rules",lastDate:"11 Jan 2027, 5:00 PM",expires:"2027-01-11T17:00:00+05:30",
  link:"https://iimk.ac.in/",linkText:"Apply on the official IIM Kozhikode website careers page",
  physicalText:"Screening of applications and interview of shortlisted candidates; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<17){r.push("Education gap: Post-Graduation in Management or allied discipline is required.");hard=true;}
    if(age>38){r.push("Age is "+age.toFixed(1)+" years, above maximum 38; check relaxation in the advertisement.");}
    else r.push("Age is within maximum 38 years.");
    r.push("Check official notification: 5 years relevant experience and exact discipline/skills are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"rpcausms",gov:"central",name:"RPCAU Subject Matter Specialist (T-6) 2026",vacancy:"42 vacancies in 11 disciplines at Krishi Vigyan Kendras, Advt. No. RPCAU/04/2026 dated 21 Dec 2026; Pay Level 10, project co-terminus",edu:17,eduText:"Master degree in the relevant discipline or equivalent by 18 Jan 2027; NET not required; PhD and 2-3 years experience desirable",
  ageText:"Preferably below 35 years, minimum 18; relaxation as per UGC/Government of India norms",lastDate:"18 Jan 2027, 11:59 PM (online + signed PDF by email; fee Rs 1,000 UR/EWS/OBC, nil SC/ST/women/PwBD)",expires:"2027-01-18T23:59:59+05:30",
  link:"https://rpcau.ac.in/",linkText:"Apply through the official RPCAU website / SAMARTH portal link",
  physicalText:"Scorecard 80 marks plus interview 20 marks as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;
    if(p.education<17){r.push("Education gap: Master degree in the relevant discipline is required.");hard=true;}
    if(age>=35){r.push("Age is "+age.toFixed(1)+" years; advertisement prefers below 35, check relaxation rules in the official notification.");}
    else r.push("Age is below the preferred 35 years.");
    r.push("Check official notification: your discipline must match one of the 11 notified disciplines; also email the signed application PDF by the same last date.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"jkssbadvt12",gov:"state",state:"JK",stateName:"Jammu & Kashmir",name:"JKSSB Various Department Posts 2026, Advertisement No. 12 of 2026 (178 Posts)",vacancy:"178 UT/Divisional/District cadre vacancies in 8 departments (Health and Medical Education 89; Transport 32; Agriculture Production 27; Home 17; Tourism 9; Geology and Mining 2; Law 1; Science and Technology 1), Advt. No. 12 of 2026; applications open 19 Jan 2027",edu:10,eduText:"Post-wise qualification in Annexure-A of the advertisement; valid Jammu & Kashmir domicile certificate required; check official notification",
  ageText:"Maximum 40 years Open Merit as on 1 Jan 2026 (43 SC/ST/RBA/ALC-IB/EWS/OBC; 42 PwBD), not born after 1 Jan 2008",lastDate:"17 Feb 2027 (applications open 19 Jan 2027; fee Rs 600, Rs 500 SC/ST-1/ST-2/EWS/PwBD)",expires:"2027-02-17T23:59:59+05:30",
  link:"https://jkssb.nic.in",linkText:"Apply on the official JKSSB website from 19 Jan 2027",
  physicalText:"Objective written examination as per advertisement; typing/physical test only if prescribed for your post",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(a>40){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above 40 Open Merit; check category relaxation (up to 43) in the advertisement.");}
    else r.push("Age is within maximum 40 years on 1 Jan 2026.");
    r.push("Check official notification: post-wise qualification in Annexure-A, J&K domicile certificate and category conditions are not collected in this form. Applications open 19 Jan 2027.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"bpscart26",gov:"state",state:"BR",stateName:"Bihar",name:"BPSC District Art and Culture Officer 2026 (4 Posts)",vacancy:"4 vacancies, Advertisement No. 26/2026 dated 7 Dec 2026, Bihar Art and Culture Service; applications open 23 Dec 2026",edu:17,eduText:"Graduation plus PG Diploma in Dramatic Arts, or PG in Theatre/Dramatics, Dance, Music, Fine Arts or Art History",
  ageText:"21-37 years UR male, up to 40 BC/EBC and UR female, up to 42 SC/ST, as on 1 Aug 2026",lastDate:"22 Jan 2027 (fee by 21 Jan 2027; applications open 23 Dec 2026)",expires:"2027-01-22T23:59:59+05:30",
  link:"https://bpsconline.bihar.gov.in",linkText:"Apply on the official BPSC online portal after OTR - Advt. 26/2026",
  physicalText:"Preliminary examination, main examination and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-08-01T00:00:00"));
    if(p.education<17){r.push("Education gap: Graduation plus prescribed PG/PG Diploma in Dramatic Arts, Theatre, Dance, Music, Fine Arts or Art History is required.");hard=true;}
    if(a<21||a>42){r.push("Age is "+a.toFixed(1)+" years on 1 Aug 2026, outside 21-42; UR male closes at 37, check category limit in the advertisement.");}
    else r.push("Age is within 21-42 years on 1 Aug 2026; UR male closes at 37.");
    r.push("Check official notification: exact art subject, category/reservation and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"bpscexcav27",gov:"state",state:"BR",stateName:"Bihar",name:"BPSC Exploration and Excavation Officer 2026 (2 Posts)",vacancy:"2 vacancies (UR 1, BC 1), Advertisement No. 27/2026 dated 7 Dec 2026, Bihar Archaeology Service; applications open 23 Dec 2026",edu:17,eduText:"Master degree in Ancient Indian History and Culture, Archaeology, Ancient Indian and Asiatic Studies, or Ancient Indian History and Art History, plus PG Diploma in Museology/Archaeology with 55% or 3 years excavation/conservation/museum experience",
  ageText:"21-37 years UR male, up to 40 BC/EBC and UR female, up to 42 SC/ST, as on 1 Aug 2026",lastDate:"22 Jan 2027 (fee by 21 Jan 2027; applications open 23 Dec 2026)",expires:"2027-01-22T23:59:59+05:30",
  link:"https://bpsconline.bihar.gov.in",linkText:"Apply on the official BPSC online portal after OTR - Advt. 27/2026",
  physicalText:"Objective written examination and interview as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-08-01T00:00:00"));
    if(p.education<17){r.push("Education gap: prescribed Master degree plus PG Diploma/experience as stated is required.");hard=true;}
    if(a<21||a>42){r.push("Age is "+a.toFixed(1)+" years on 1 Aug 2026, outside 21-42; UR male closes at 37, check category limit in the advertisement.");}
    else r.push("Age is within 21-42 years on 1 Aug 2026; UR male closes at 37.");
    r.push("Check official notification: exact subject, diploma marks/experience, category and document conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"csirnmltech",gov:"central",state:"JH",stateName:"Jharkhand",name:"CSIR-NML Jamshedpur Technician-I 2026 (28 Posts, Jharkhand)",vacancy:"28 Technician (1) / Group II (1) vacancies in 12 ITI trades at CSIR-National Metallurgical Laboratory, Jamshedpur, Advertisement No. 01/2026 dated 27 Nov 2026",edu:10,eduText:"10th with Science (55%) plus ITI / National or State Trade Certificate in the prescribed trade, or prescribed apprenticeship/experience route; check official notification for your trade",
  ageText:"18-28 years as on 8 Jan 2027, relaxation as per advertisement",lastDate:"8 Jan 2027, 5:00 PM",expires:"2027-01-08T17:00:00+05:30",
  link:"https://www.nml.res.in/notification",linkText:"Apply through the official CSIR-NML notification page - Advt. 01/2026",
  physicalText:"Trade test and written examination as per advertisement; typing not required except trade requirement",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-08T00:00:00"));
    if(p.education<10){r.push("Education gap: 10th with Science plus ITI in the prescribed trade is required.");hard=true;}
    if(a<18||a>28){r.push("Age is "+a.toFixed(1)+" years on 8 Jan 2027, outside 18-28; check relaxation in the advertisement.");}
    else r.push("Age is within 18-28 years on 8 Jan 2027.");
    r.push("Check official notification: your ITI trade must match one of the 12 notified trades; marks, apprenticeship/experience and category conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ncltmember",gov:"central",name:"NCLT Judicial and Technical Member 2026 (18 Posts)",vacancy:"18 tentative vacancies (Judicial Member 8; Technical Member 10), Ministry of Corporate Affairs Advertisement No. A-12023/3/2024-Ad.IV dated 9 Dec 2026, Pay Level 15",edu:15,eduText:"Prescribed senior judicial/legal route for Judicial Member, or prescribed senior technical/professional route (including CA/CS routes) for Technical Member under Companies Act 2013; check official notification",
  ageText:"Minimum 50 years completed on 21 Jan 2027; maximum age 65 years for the office",lastDate:"21 Jan 2027, 5:30 PM online (signed printout must reach MCA by 31 Jan 2027)",expires:"2027-01-21T17:30:00+05:30",
  link:"https://apptrbmembermca.gov.in",linkText:"Apply on the official MCA tribunal member portal",
  physicalText:"Selection as per Ministry of Corporate Affairs notification; online application plus signed printout by post; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-21T00:00:00"));
    if(p.education<15){r.push("Education gap: prescribed senior judicial/legal or technical/professional qualification is required.");hard=true;}
    if(a<50){r.push("Age is "+a.toFixed(1)+" years on 21 Jan 2027; minimum 50 years completed is required.");hard=true;}
    else r.push("Age is at least 50 years on 21 Jan 2027.");
    r.push("Check official notification: senior experience route, employer certificate and document conditions are not collected in this form. Send signed printout to reach MCA by 31 Jan 2027.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"itpogroupc",gov:"central",name:"ITPO Group C Senior Assistant, Assistant (Accounts), Junior Stenographer and Junior Assistant 2026 (SSC 2024 / GATE Score)",vacancy:"46 vacancies (Senior Assistant Civil 7, Electrical 4, Architecture 1; Assistant Accounts 10; Junior Stenographer 5; Junior Assistant General Cadre 19), Advertisement F.No. 4-ITPO(3)/E-I/2026 dated 17 Oct 2026",edu:14,eduText:"Degree/Diploma in Civil or Electrical Engineering for Senior Assistant; Degree in Architecture; B.Com minimum 55% (50% SC/ST/PwBD) for Assistant (Accounts); Graduate for Junior Stenographer and Junior Assistant, with prescribed experience",
  ageText:"Maximum 28 years for Senior Assistant and Assistant (Accounts); maximum 27 years for Junior Stenographer and Junior Assistant, as on closing date (check official notification for revised cut-off after extension)",lastDate:"29 Dec 2026, 11:59 PM (extended; fee Rs 1,000, SC/ST/PwBD/Ex-Servicemen exempt)",expires:"2026-12-29T23:59:59+05:30",
  link:"https://jobapply.in/itpo2026",linkText:"Apply on the official ITPO application portal",
  physicalText:"Selection through SSC 2024 / GATE score as per post; shorthand/typing for Junior Stenographer 80/40 wpm English/Hindi; typing not required for other posts",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-29T00:00:00"));
    if(p.education<14){r.push("Education gap: prescribed Diploma or Degree for the post is required.");hard=true;}
    else r.push("Check official notification: exact degree/diploma branch, percentage and experience differ by post and are not collected in this form.");
    if(a>28){r.push("Age is "+a.toFixed(1)+" years; maximum is 28 years (27 for Junior Stenographer/Junior Assistant). Check official notification for age relaxation and revised cut-off date.");hard=true;}
    else if(a>27)r.push("Age is "+a.toFixed(1)+" years; only Senior Assistant and Assistant (Accounts) posts with 28-year limit may fit.");
    else r.push("Age is within the stated maximum for all posts.");
    r.push("Check official notification: only candidates who appeared in SSC JE 2024, SSC CGL 2024, SSC Stenographer Grade C 2024 or GATE 2024/2025/2026 Architecture and Planning, as applicable to the post, and were not finally recommended, can apply. This is not an open examination for fresh candidates.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"nlcapprentice",gov:"central",name:"NLC India Graduate and Technician Apprentice 2026-27 (Advt. L&DC/05/2026)",vacancy:"544 apprenticeship training slots (Graduate Apprentice 394; Technician Apprentice 150), one-year training at Neyveli, stipend Rs 16,678 Graduate and Rs 13,974 Technician per month; training, not a permanent job",edu:14,eduText:"Full-time regular Bachelor's Degree in relevant discipline for Graduate Apprentice; full-time regular Diploma in relevant discipline for Technician Apprentice; passed in 2022, 2023, 2024, 2025 or 2026",
  ageText:"No numerical age limit stated in the advertisement; check official notification",lastDate:"6 Jan 2027, 5:00 PM (applications open 23 Dec 2026, 10:00 AM)",expires:"2027-01-06T17:00:00+05:30",
  link:"https://www.nlcindia.in/website/en/careers/trainees_apprentices.html",linkText:"Apply on the official NLC India Trainees and Apprentices page",
  physicalText:"Selection by percentage of marks in degree/diploma as per advertisement; no written test stated; typing not required",
  check:function(p,age){var r=[],hard=false;var okStates=["TN","AP","TG","KA","KL"];
    if(p.education<14){r.push("Education gap: prescribed Diploma or Degree in a listed discipline is required.");hard=true;}
    else r.push("Check official notification: your degree/diploma discipline must be listed and passing year must be 2022 to 2026; discipline and passing year are not collected in this form.");
    if(okStates.indexOf(p.state)>=0)r.push("Your state is in the eligible region stated in the advertisement.");
    else if(p.state==="OTHER")r.push("Check official notification: only candidates belonging to Tamil Nadu, Andhra Pradesh, Telangana, Karnataka, Kerala and Puducherry UT can apply.");
    else{r.push("Region gap: only candidates belonging to Tamil Nadu, Andhra Pradesh, Telangana, Karnataka, Kerala and Puducherry UT can apply.");hard=true;}
    r.push("Check official notification: candidates with prior apprenticeship training or 1 year or more work experience after qualification are not eligible.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ukmssbtutor",gov:"state",state:"UK",stateName:"Uttarakhand",name:"UKMSSB Tutor (Nursing) Examination 2026",vacancy:"30 vacancies in Government Nursing Colleges of Uttarakhand, Pay Level 7 Rs 44,900-1,42,400, Advertisement dated 17 Dec 2026",edu:15,eduText:"M.Sc. (Nursing), or B.Sc. (Nursing) / Post Basic B.Sc. (Nursing) with 1 year experience, plus valid/renewed Nursing Council registration",
  ageText:"22-42 years as on 1 July 2026; 5 years relaxation for Uttarakhand SC/ST/OBC candidates",lastDate:"12 Jan 2027, 5:00 PM (applications open 23 Dec 2026; correction 14-18 Jan 2027)",expires:"2027-01-12T17:00:00+05:30",
  link:"https://ukmssb.org/",linkText:"Apply on the official UKMSSB website",
  physicalText:"Objective-type offline written examination as per advertisement; typing not required",
  check:function(p,age){var r=[],hard=false,near=true;var a=ageYears(p.dob,new Date("2026-07-01T00:00:00"));
    var relax=(p.state==="UK"&&(p.category==="SC"||p.category==="ST"||p.category==="OBC"))?5:0;
    if(p.education<15){r.push("Education gap: M.Sc. (Nursing) or B.Sc./Post Basic B.Sc. (Nursing) with 1 year experience is required.");hard=true;}
    else r.push("Check official notification: nursing degree, 1 year experience where applicable, and valid/renewed Nursing Council registration are compulsory and are not collected in this form.");
    if(a<22){r.push("Age gap: "+a.toFixed(1)+" years on 1 July 2026; at least 22 is required.");near=true;}
    else if(a>42+relax){r.push("Age is "+a.toFixed(1)+" years on 1 July 2026, above the limit for your category/state.");hard=true;}
    else r.push("Age is within the limit on 1 July 2026 for your category/state.");
    r.push("Check official notification: Uttarakhand domicile, employment exchange registration or schooling condition applies as per advertisement.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"keralapsc221",gov:"state",state:"KL",stateName:"Kerala",name:"Kerala PSC Category Nos. 221/2026 to 253/2026",vacancy:"Vacancies as per category notification, Extraordinary Gazette 16 Dec 2026; includes Police Constable (Trainee) Cat. 227 and Woman Police Constable Cat. 242; many categories are NCA community-restricted or Society Category",edu:10,eduText:"Post-wise qualification for your category number; check official notification",
  ageText:"Post-wise age limit for your category number; check official notification",lastDate:"20 Jan 2027, 12:00 midnight",expires:"2027-01-20T23:59:59+05:30",
  link:"https://www.keralapsc.gov.in/notifications",linkText:"Apply through One Time Registration on the official Kerala PSC website",physicalText:"Written/physical/skill test only where prescribed for the category; check official notification for fee",
  check:function(p,age){var r=[],hard=false;
    r.push("Check official notification: qualification, age, community (NCA categories), district and document conditions differ by category number and are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"goatet",gov:"state",state:"GA",stateName:"Goa",name:"Goa Teacher Eligibility Test (GTET) January 2027",vacancy:"Eligibility test, Paper I (Classes 1-5) and Paper II (Classes 6-8); not a vacancy. Exam rescheduled: Paper I 23 Jan 2027, Paper II 24 Jan 2027 (Circular No. 97 dated 21 Dec 2026)",edu:12,eduText:"Teacher-training qualification as prescribed for the chosen paper in the official information bulletin; final-year NCTE/RCI teacher-education candidates also eligible as per bulletin",
  ageText:"Check official information bulletin",lastDate:"31 Dec 2026 (extended by Circular No. 95 dated 17 Dec 2026; fee Rs 1,800 one paper / Rs 3,000 both papers General-OBC, Rs 900 / Rs 1,500 SC-ST, PwD exempt)",expires:"2026-12-31T23:59:59+05:30",
  link:"https://www.gbshse.in",linkText:"Apply through Services on the official Goa Board (GBSHSE) website",physicalText:"Written eligibility test only; biometric capture and training 4-6 Jan 2027 as per bulletin; no physical or typing test",
  check:function(p,age){var r=[],hard=false;
    if(p.education<12){r.push("Education gap: Senior Secondary with the prescribed teacher-training qualification is generally required for Paper I; graduation with B.Ed. type qualification for Paper II. Check official information bulletin.");hard=true;}
    else r.push("Check official information bulletin: exact qualification combination and percentage for Paper I or Paper II are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
,
 {id:"ipaalhwje",gov:"central",name:"IPA ALHW Junior Engineer Civil and Mechanical 2026 (28 Posts)",vacancy:"28 vacancies (Junior Engineer Civil 20; Junior Engineer Mechanical 8), Advertisement No. 2026/ALHW/01 dated 27 Nov 2026, Andaman Lakshadweep Harbour Works, Pay Level 6",edu:14,eduText:"Diploma in Civil Engineering for JE Civil or Diploma in Mechanical Engineering for JE Mechanical from a recognised institution; higher B.E./B.Tech./M.E./M.Tech. in the same discipline also eligible",
  ageText:"Maximum 30 years on the closing date, relaxation as per Government of India norms (SC/ST 5 years, OBC 3 years, PwBD 10 years)",lastDate:"7 Jan 2027 (tentative closing date in advertisement; fee Rs 400 UR, Rs 300 OBC/EWS, nil SC/ST/Women/PwBD/Ex-Servicemen)",expires:"2027-01-07T23:59:59+05:30",
  link:"https://jobapply.in/IPA2026ALHW/",linkText:"Apply on the official IPA ALHW application portal - Advt. 2026/ALHW/01",
  physicalText:"Computer Based Test (100 questions, 120 minutes, 1/4 negative marking; minimum 60% in Technical section to shortlist), document verification and medical examination; typing not required",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-07T00:00:00"));
    if(p.education<14){r.push("Education gap: Diploma in Civil or Mechanical Engineering (or higher same-discipline degree) is required.");hard=true;}
    if(a>30){r.push("Age is "+a.toFixed(1)+" years on 7 Jan 2027, above maximum 30; check relaxation in the advertisement.");}
    else r.push("Age is within maximum 30 years on 7 Jan 2027.");
    r.push("Check official notification: your diploma discipline must match Civil or Mechanical post; category and document conditions are not collected in this form. Closing date is marked tentative in the advertisement.");
    return{status:hard?"no":"near",reasons:r};}}
,
 {id:"ucilpmintern",gov:"central",state:"JH",stateName:"Jharkhand",name:"UCIL PM Internship 2026-27, Jaduguda and Turamdih Jharkhand (146 Interns)",vacancy:"146 interns for 6 months under Prime Minister Internship Scheme (PMIS): Jaduguda unit 102, Turamdih unit 44, East Singhbhum, Jharkhand. Monthly financial assistance and one-time Rs 6,000 incidental grant as per official notice dated 21 Dec 2026. Internship only, no obligation of permanent employment",edu:14,eduText:"Role-wise: Diploma in Chemical/Mining/Electrical/Mechanical/Civil/Instrumentation Engineering, or Graduation (HR/Purchase/Hospital Administration), B.Com (Accounts), B.Sc (CRD Lab), BCA (IT). B.E./B.Tech, MBA, MBBS/BDS, CA/CMA/CS, LLB, M.Tech, PhD and IIT/IIM/NLU/IIIT graduates are not eligible under PMIS notice",ageText:"18-25 years as on date of application",lastDate:"7 Jan 2027 (applications open 23 Dec 2026; no fee stated in official notice)",expires:"2027-01-07T23:59:59+05:30",
  link:"https://pminternship.mca.gov.in",linkText:"Apply on official PM Internship portal - UCIL Jaduguda/Turamdih",
  physicalText:"Selection as per PMIS guidelines on PM Internship portal; no written test stated in UCIL notice. Not eligible if in full-time education/employment, family member in government/PSU service or earning above Rs 8 lakh/year, or already done Central/State scheme internship/apprenticeship - check official notice",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date());
    if(p.education<14){r.push("Education gap: Diploma in prescribed engineering branch or Graduation/B.Com/B.Sc/BCA for your role is required.");hard=true;}
    if(p.eduKey==="16:btech"||p.education>=17){r.push("Check official notification: B.E./B.Tech, MBA, professional qualifications and post-graduation routes are listed not eligible for this PM Internship; do not apply without confirming PMIS rules.");}
    if(a<18||a>25){r.push("Age is "+a.toFixed(1)+" years, outside 18-25 years on application date.");hard=true;}
    else r.push("Age is within 18-25 years.");
    r.push("Check official notification: your exact diploma/degree subject must match the role, and PMIS family-income, full-time education/employment and previous-internship conditions are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"csircimfr",gov:"central",state:"JH",stateName:"Jharkhand",name:"CSIR-CIMFR Dhanbad Project Staff Walk-in 2026 (47 Posts, Jharkhand)",vacancy:"47 tentative temporary project posts, Advertisement No. PS/07/2026/BC/R&A dated 18 Dec 2026: Project Assistant-II 11, Project Associate-I 23, Project Associate-II 5, Senior Project Associate 8. One-year project engagement, not permanent",edu:14,eduText:"Post/subject-wise: B.Sc or Diploma for Project Assistant-II; Master degree or B.E./B.Tech for Project Associate-I; same plus 2 years R&D experience for Project Associate-II; same plus 3 years experience or PhD for Senior Project Associate. Subject must match advertisement table (Chemistry, Geology, Mining, Mechanical, Electrical, Civil, Environmental, Computer Science etc.)",ageText:"Up to 35 years (Senior Project Associate up to 40 years) on walk-in date; relaxation SC/ST/OBC/PwBD/women as per CSIR rules",lastDate:"13 Jan 2027 (walk-in by post: PA-II 5 Jan, PAT-I 6-8 Jan, PAT-II 11 Jan, Senior PAT 12-13 Jan 2027; report 9:00 AM, gate closes 11:00 AM; no fee stated)",expires:"2027-01-13T11:00:00+05:30",
  link:"https://cimfr.res.in/vacancies.html",linkText:"Official CSIR-CIMFR vacancies page - Advt. PS/07/2026/BC/R&A",
  physicalText:"Walk-in interview at CSIR-CIMFR Barwa Road / Digwadih Campus, Dhanbad, Jharkhand on your post date; carry filled form from advertisement, originals and self-attested copies. Emoluments Rs 20,000-42,000 plus HRA by post, higher for NET/GATE where stated",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-13T00:00:00"));
    if(p.education<14){r.push("Education gap: B.Sc/Diploma minimum for Project Assistant-II; higher posts need Master degree or B.E./B.Tech.");hard=true;}
    if(a>40){r.push("Age is "+a.toFixed(1)+" years on 13 Jan 2027, above maximum 40 for Senior Project Associate; check relaxation.");}
    else if(a>35)r.push("Age is "+a.toFixed(1)+" years: only Senior Project Associate (up to 40) may fit, other posts close at 35; check relaxation.");
    else r.push("Age is within 35 years on walk-in date.");
    r.push("Check official notification: exact subject, experience years and walk-in date for your post are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"ioclmathura",gov:"central",state:"UP",stateName:"Uttar Pradesh",name:"IOCL Mathura Refinery Trade and Technician Apprentice 2026-27 (59 Seats, Uttar Pradesh)",vacancy:"59 tentative apprentice seats, Advertisement No. MR/HR/APP2/2026-27 dated 9 Dec 2026: Attendant Operator Chemical 8, ITI Fitter 11, Boiler 13, Technician Instrumentation 14, Secretarial Assistant 13. Apprenticeship training only, no guarantee of permanent employment",edu:13,eduText:"Trade-wise: Matric with 2-year ITI Fitter (pass) for Fitter; 3-year Diploma in Instrumentation/Electronics for Technician; B.Sc Maths/Physics/Chemistry or Industrial Chemistry for Attendant Operator and Boiler; B.A./B.Sc./B.Com for Secretarial Assistant. Minimum 50% marks (45% SC/PwBD) except ITI pass. B.E./B.Tech, MBA, CA, LLB, MCA and higher professional qualifications are not eligible",ageText:"18-24 years as on 30 Nov 2026 for General/EWS; relaxation SC 5 years, OBC (NCL) 3 years, PwBD 10 years as per advertisement",lastDate:"23 Dec 2026, 5:00 PM (both NAPS/NATS portal application and Microsoft Form must be completed; no fee stated in advertisement)",expires:"2026-12-23T17:00:00+05:30",
  link:"https://iocl.com/apprenticeships",linkText:"Official IOCL Apprenticeships page - Mathura Refinery 2026-27-II",
  physicalText:"No written test stated; selection and document verification as per advertisement (DV list expected 29 Dec 2026). Apply on NAPS apprenticeshipindia.gov.in for codes 101, 102, 103, 108 or NATS nats.education.gov.in for code 107, then submit the Microsoft Form linked on iocl.com with the same email and mobile",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-11-30T00:00:00"));
    var maxAge=p.category==="SC"?29:(p.category==="OBC"?27:24);
    if(p.education<13){r.push("Education gap: minimum Matric with 2-year ITI Fitter, or Diploma/B.Sc./Graduation for other trades.");hard=true;}
    if(p.eduKey==="16:btech"||p.education>=17){r.push("Check official notification: B.E./B.Tech, MBA, CA, LLB, MCA and higher professional qualifications are listed not eligible for this apprenticeship.");}
    if(a<18||a>maxAge){r.push("Age is "+a.toFixed(1)+" years on 30 Nov 2026, outside 18-"+maxAge+" years for your category.");hard=true;}
    else r.push("Age is within 18-"+maxAge+" years on 30 Nov 2026.");
    r.push("Check official notification: your exact ITI trade, diploma branch or degree subjects and marks must match the trade code; apply for only one trade.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"bsfpilot",gov:"central",name:"BSF Deputy Commandant (Pilot) Rotary Wing ALH Dhruv 2026 (6 Posts)",vacancy:"6 Group A vacancies (UR 5, OBC 1), Advertisement No. A.8/Pers-Rectt/DC(Pilot)/Air Wing/BSF/2026, Pay Level 11 Rs 67,700-2,08,700. Male candidates only as per advertisement",edu:15,eduText:"Graduate with current Commercial Helicopter Pilot Licence, current Flight Radio Telephone Operator Licence, current Instrument Rating and 200 hours total flying experience on DGCA registered aircraft/helicopter",ageText:"Maximum 35 years on closing date 17 Jan 2027; relaxation for OBC and serving officers as per advertisement",lastDate:"17 Jan 2027, 11:59 PM (applications open 19 Dec 2026; examination fee Rs 400 online, plus Rs 59 CSC service charge if paid through CSC)",expires:"2027-01-17T23:59:59+05:30",
  link:"https://rectt.bsf.gov.in/",linkText:"Official BSF Recruitment Portal - Deputy Commandant (Pilot)",
  physicalText:"Document check and Physical Standards Test (height, chest, weight) at Delhi centre, personal interview/personality test and medical examination as per advertisement; check official notification for exact standards",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2027-01-17T00:00:00"));
    if(p.gender!=="M"){r.push("This advertisement is for male candidates only.");hard=true;}
    if(p.education<15){r.push("Education gap: Graduation is required, along with pilot licences and flying experience.");hard=true;}
    if(a>35){r.push("Age is "+a.toFixed(1)+" years on 17 Jan 2027, above maximum 35 years; check OBC/serving-officer relaxation in official notification.");}
    else r.push("Age is within 35 years on 17 Jan 2027.");
    r.push("Check official notification: current Commercial Helicopter Pilot Licence, FRTOL, Instrument Rating and 200 hours flying experience are compulsory and are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"grseapprentice",gov:"central",state:"WB",stateName:"West Bengal",name:"GRSE Apprentice and HR Trainee 2026 (211 Seats, West Bengal)",vacancy:"211 seats, Notification No. APP:01/26: Apprentices 205 approx. (Trade Ex-ITI 65, Trade Fresher 40, Graduate 40, Technician 60) plus HR Trainee 6. Apprenticeship/trainee engagement, not a permanent job",edu:10,eduText:"Post-wise: Trade Fresher Class 10/Madhyamik (ITI pass not eligible); Trade Ex-ITI AITT/NTC in feeder trade; Graduate Apprentice Engineering/Technology degree passed 2022-2026; Technician Apprentice Engineering diploma passed 2022-2026; HR Trainee Graduate plus 2-year full-time MBA/PG in HRM/HRD/Personnel/IR/Social Work/Labour Welfare with 60% marks (55% SC/ST/OBC/PH)",ageText:"As on 1 Dec 2026: Trade Ex-ITI 14-25 years, Trade Fresher 14-20 years, Graduate/Technician Apprentice 14-26 years, HR Trainee maximum 26 years; relaxation SC/ST 5 years, OBC (NCL) 3 years, PH 10 years",lastDate:"26 Dec 2026, 11:59 PM (online applications open 5 Dec 2026; no application fee mentioned in official advertisement)",expires:"2026-12-26T23:59:59+05:30",
  link:"https://jobapply.in/grse2026app",linkText:"Apply on the official GRSE application portal",
  physicalText:"Selection, document verification and medical fitness as per GRSE advertisement; check official notification for post-wise process",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-01T00:00:00"));var relax=p.category==="OBC"?3:(p.category==="SC"||p.category==="ST")?5:0;
    if(p.education<10){r.push("Education gap: at least Class 10 pass is required for Trade Fresher Apprentice.");hard=true;}
    if(a<14){r.push("Age gap: "+a.toFixed(1)+" years on 1 Dec 2026; at least 14 years is required.");hard=true;}
    else if(a>26+relax){r.push("Age is "+a.toFixed(1)+" years on 1 Dec 2026, above the 26-year maximum for your category.");hard=true;}
    else r.push("Age is within the overall 14-26 year range on 1 Dec 2026 for your category; exact limit differs by post (Fresher up to 20, Ex-ITI up to 25).");
    r.push("Check official notification: your exact ITI trade, diploma/degree branch and pass-out year 2022-2026 must match the post; HR Trainee needs HR post-graduation with prescribed marks.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"atmagiridih",gov:"state",state:"JH",stateName:"Jharkhand",name:"ATMA Giridih Block and Assistant Technology Manager 2026 (23 Posts, Jharkhand)",vacancy:"23 contract posts, notice dated 18 Dec 2026: Block Technology Manager (BTM) 10, Assistant Technology Manager (ATM) 12, Accountant-cum-Clerk 1. Jharkhand local residents only. Initially one-year contract, not permanent",edu:15,eduText:"Post-wise: BTM Post Graduate in Agriculture/Allied sector with computer skills, or Agri-Graduate with 5 years as ATM, plus 2 years experience; ATM Graduate/Post Graduate in Agriculture/Allied sector plus 1 year experience with computer skill; Accountant-cum-Clerk Graduate (preferably B.Com) plus 3 years accountancy experience. Degree from ICAR/UGC recognised university/institute",ageText:"BTM and ATM preferably below 45 years as on 15 Dec 2026 (upper limit not applicable if already served as BTM/ATM); Accountant-cum-Clerk age: check official notification",lastDate:"12 Jan 2027, 5:00 PM (offline application must reach by registered/speed post; fee Rs 500 per post by Demand Draft in favour of Project Director, ATMA, Giridih, payable at Giridih)",expires:"2027-01-12T17:00:00+05:30",
  link:"https://giridih.nic.in",linkText:"Official District Giridih website - ATMA Giridih notice",
  physicalText:"Offline only: form from atmagiridih.co.in / giridih.nic.in or printed in notice, with self-attested certificates, affidavit, photo and Rs 500 Demand Draft, sent to Project Director, ATMA Giridih, Behind Old Collectorate Building, Giridih - 815301. Selection by compiled list, objections, computer skill test and merit weightage as per notice. Pay Rs 25,000-30,000 per month consolidated by post",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-15T00:00:00"));
    if(p.education<15){r.push("Education gap: Graduation minimum, with Agriculture/Allied degree and experience for BTM/ATM posts.");hard=true;}
    if(p.state!=="JH"){r.push("Check official notification: only local residents of Jharkhand can apply for these Giridih posts.");}
    if(a>=45){r.push("Age is "+a.toFixed(1)+" years on 15 Dec 2026; BTM/ATM should preferably be below 45 years unless already served as BTM/ATM - check official notification.");}
    else r.push("Age is below 45 years on 15 Dec 2026.");
    r.push("Check official notification: your exact Agriculture/Allied subject, experience years, computer skill and Jharkhand local-resident certificate are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"iiitranchi",gov:"central",state:"JH",stateName:"Jharkhand",name:"IIIT Ranchi Senior Project Associate and Scientific Administrative Assistant 2026 (3 Posts, Jharkhand)",vacancy:"3 purely temporary project posts, Ref. IIITR/HEFA/CSR/Cure-Pathy/02 (Re-advertisement) dated 14 Dec 2026: Senior Project Associate (AI/ML) 1, Senior Project Associate (AI Application Development) 1, Scientific Administrative Assistant 1. Initially one year or till project phase ends, not permanent",edu:15,eduText:"Post-wise: Senior Project Associate relevant Engineering bachelor degree or relevant Master degree plus 4 years R&D experience, or relevant doctoral degree; Scientific Administrative Assistant Graduate in any discipline (health/AYUSH/pharmacy/nursing/allied/public-health background and computer applications preferred, MCA/master degree an advantage)",ageText:"Upper age 40 years for Senior Project Associate, 50 years for Scientific Administrative Assistant; relaxation as per Government of India/Institute/project norms where applicable",lastDate:"28 Dec 2026 (fill application form and email CV with self-attested documents to the address in official advertisement; no fee stated; online interview 29 Dec 2026 for shortlisted candidates)",expires:"2026-12-28T23:59:59+05:30",
  link:"https://iiitranchi.ac.in/docs/updates/R141226221244.pdf",linkText:"Official IIIT Ranchi advertisement PDF - Cure-Pathy project staff",
  physicalText:"Temporary project engagement at IIIT Ranchi / project field locations. Emoluments Rs 42,000 plus HRA for Senior Project Associate, Rs 18,000 plus HRA for Scientific Administrative Assistant. Only shortlisted candidates informed by email for interview/written test/presentation; no TA/DA",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: Graduation minimum for Scientific Administrative Assistant; Senior Project Associate needs relevant engineering/master/doctoral qualification.");hard=true;}
    if(age>50){r.push("Age gap: above 50 years, beyond the maximum for Scientific Administrative Assistant; check relaxation in official notification.");hard=true;}
    else if(age>40)r.push("Age is above 40 years: only Scientific Administrative Assistant (up to 50) may fit; check relaxation.");
    else r.push("Age is within 40 years for Senior Project Associate posts.");
    r.push("Check official notification: your exact subject, R&D experience years and project specialisation are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"hprcafireman",gov:"state",state:"HP",stateName:"Himachal Pradesh",name:"HPRCA Fireman and Sub Fire Officer 2026 (232 Posts, Himachal Pradesh)",vacancy:"232 Job Trainee posts, Advertisement No. 17/2026 dated 16 Dec 2026: Fireman (Post Code 26064) 220, Sub Fire Officer (Post Code 26063) 12, in HP Fire Services. Tentative posts, Job Trainee engagement",edu:12,eduText:"Post-wise: Fireman 10+2 or Army 1st Class Certificate AND Himachal Home Guards member or ex-serviceman, with Home Guards basic training and Elementary Fire Course (ex-serviceman condition as per advertisement); Sub Fire Officer Graduate degree in Science or B.E. in any trade",ageText:"18-45 years as on 1 Jan 2026; up to 5 years relaxation for HP-domicile SC/ST/OBC, disabled candidates, HP Government employees and HP ex-servicemen as per advertisement",lastDate:"15 Jan 2027, 11:59 PM (online applications open 21 Dec 2026, 10:00 AM; fee Rs 800 online for all categories)",expires:"2027-01-15T23:59:59+05:30",
  link:"https://hprca.hp.gov.in",linkText:"Official HPRCA website - Advertisement No. 17/2026",
  physicalText:"Physical standards as per advertisement include height 165 cm, chest 80 cm expanding to 85 cm, weight 52 kg, eyesight 6/6 without glasses; physical efficiency test differs by post. CBT screening test, then physical standards/efficiency, document verification. Matriculation and 10+2 from HP institution condition and reservation rules: check official notification",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));var maxAge=45+(((p.category==="SC"||p.category==="ST"||p.category==="OBC")&&p.state==="HP")?5:0);
    if(p.education<12){r.push("Education gap: at least 10+2 for Fireman; Sub Fire Officer needs Science graduation or B.E.");hard=true;}
    if(a<18||a>maxAge){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, outside 18-"+maxAge+" years for your category/state.");hard=true;}
    else r.push("Age is within 18-"+maxAge+" years on 1 Jan 2026.");
    if(p.height&&p.height<165)r.push("Height gap: "+p.height+" cm is below the 165 cm standard stated in the advertisement.");
    r.push("Check official notification: Fireman is only for Himachal Home Guards members or ex-servicemen with prescribed training; a 12th pass alone is not enough. Domicile, schooling and physical standards are not fully collected in this form.");
    return{status:hard?"no":"near",reasons:r};}},
 {id:"hprcaforestguard",gov:"state",state:"HP",stateName:"Himachal Pradesh",name:"HPRCA Assistant Forest Guard 2026 (468 Posts, Himachal Pradesh)",vacancy:"468 Assistant Forest Guard posts (Post Code 26084), Advertisement No. 20/2026 dated 19 Dec 2026, circle-wise engagement in HP Forest Department for tentative 5 years, fixed honorarium Rs 16,000 per month. Tentative posts",edu:12,eduText:"10+2 pass from recognised board/university by closing date. Bonafide Himachali and permanent resident of the concerned Forest Circle; physically fit and of sound mind as per advertisement",ageText:"18-35 years as on 1 Jan 2026; up to 5 years relaxation for HP-domicile SC/ST/OBC, PwBD, HP Government employees and HP ex-servicemen as per advertisement",lastDate:"27 Jan 2027, 11:59 PM (online applications open 26 Dec 2026, 10:00 AM; fee Rs 800 online - confirm on official website before paying)",expires:"2027-01-27T23:59:59+05:30",
  link:"https://hprca.hp.gov.in",linkText:"Official HPRCA website - Advertisement No. 20/2026",
  physicalText:"Physical standards as per advertisement: Men height 165 cm, chest 79 cm plus 5 cm expansion; Women height 150 cm, chest 74 cm plus 5 cm expansion; ST relaxation and Van Mitra exemption as stated in advertisement. Qualifying physical test, written test and document verification as per advertisement",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));var maxAge=35+(((p.category==="SC"||p.category==="ST"||p.category==="OBC")&&p.state==="HP")?5:0);
    if(p.education<12){r.push("Education gap: 10+2 pass is required.");hard=true;}
    if(a<18||a>maxAge){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, outside 18-"+maxAge+" years for your category/state.");hard=true;}
    else r.push("Age is within 18-"+maxAge+" years on 1 Jan 2026.");
    var minH=p.gender==="F"?150:165;
    if(p.height&&p.height<minH)r.push("Height gap: "+p.height+" cm is below the "+minH+" cm standard stated in the advertisement; check category relaxation.");
    r.push("Check official notification: only bonafide Himachali permanent residents of the concerned Forest Circle can apply; applications open 26 Dec 2026, 10:00 AM.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"rcfoptr",gov:"central",category:"PSU",name:"RCF Operator (Chemical) Trainee 2026 (50 Posts)",vacancy:"50 Operator (Chemical) Trainee posts including 21 backlog vacancies, Advertisement No. 10122026, Trombay (Mumbai) and Thal (Raigad) units, tentative vacancies",edu:14,eduText:"B.Sc. Chemistry with Physics plus NCVT Attendant Operator (Chemical Plant) after B.Sc., OR 3-year Diploma in Chemical Engineering/Technology plus 1-year BOAT training, OR 3.5/4-year sandwich Diploma in Chemical Engineering/Technology; minimum 55% marks (50% for SC/ST)",ageText:"Upper age limit as on 1 Dec 2026: UR/EWS 30 years, OBC 33 years, SC/ST 35 years; additional concession as per advertisement",lastDate:"6 Jan 2027, 5:00 PM (online applications open 23 Dec 2026, 8:00 AM; fee Rs 700 plus charges for General/EWS/OBC, exempt SC/ST/Female/PwBD/Ex-Servicemen)",expires:"2027-01-06T17:00:00+05:30",
  link:"https://rcfltd.com/hrrecruitment/recruitment-1",linkText:"Official RCF recruitment page - Advertisement No. 10122026",
  physicalText:"No physical/typing test stated; online test, skill test, document verification and pre-employment medical as per advertisement. Six-month training, then absorption in Grade II (A6) as per advertisement",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-01T00:00:00"));var maxAge=p.category==="OBC"?33:((p.category==="SC"||p.category==="ST")?35:30);
    if(p.education<14){r.push("Education gap: Chemical diploma or B.Sc. Chemistry route with prescribed training is required.");hard=true;}
    if(a>maxAge){r.push("Age is "+a.toFixed(1)+" years on 1 Dec 2026, above the "+maxAge+"-year limit for your category. Check official notification for additional concession.");hard=true;}
    else r.push("Age is within the "+maxAge+"-year limit on 1 Dec 2026 for your category.");
    r.push("Check official notification: your exact subject, NCVT/BOAT training route and percentage of marks are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"rcfunion7",gov:"central",category:"PSU",name:"RCF Various Unionised Category Posts 2026 (7 Posts)",vacancy:"7 posts, Advertisement No. 05122026: Equipment Attendant (Auto Workshop - Crane Operator) 3, Nurse Grade II 1, X-Ray Technician Grade II 1, Boiler Operator Grade III 2; tentative vacancies",edu:10,eduText:"Post-wise: SSC with Heavy Motor Vehicle and Mobile Crane licences for Crane Operator; HSC plus General Nursing and Midwifery or B.Sc. Nursing for Nurse; HSC plus X-Ray/Radiography diploma or B.Sc. for X-Ray Technician; SSC with Second Class Boiler Attendant competency for Boiler Operator; 2 years relevant experience for every post",ageText:"Upper age limit as on 1 Dec 2026: UR 30 years for Crane/Boiler posts and 31 years for Nurse/X-Ray posts; category relaxation as per advertisement",lastDate:"2 Jan 2027, 5:00 PM (online applications open 19 Dec 2026; fee Rs 700 plus charges for General/EWS/OBC, exempt SC/ST/Female/PwBD/Ex-Servicemen)",expires:"2027-01-02T17:00:00+05:30",
  link:"https://rcfltd.com/hrrecruitment/recruitment-1",linkText:"Official RCF recruitment page - Advertisement No. 05122026",
  physicalText:"Direct skill test, document verification and pre-employment medical as per advertisement; licences, nursing registration and experience are compulsory for the respective posts",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-01T00:00:00"));
    if(p.education<10){r.push("Education gap: at least SSC (10th pass) is required, with post-wise licence/diploma/degree.");hard=true;}
    if(a>36){r.push("Age is "+a.toFixed(1)+" years on 1 Dec 2026, above the stated limits even with usual category relaxation. Check official notification.");hard=true;}
    else r.push("Age check: UR limit is 30-31 years on 1 Dec 2026 depending on post, with category relaxation as per advertisement.");
    r.push("Check official notification: every post needs 2 years relevant experience plus the prescribed licence, registration or competency certificate, which are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"opscimo",gov:"state",state:"OD",stateName:"Odisha",category:"Health",name:"OPSC Insurance Medical Officer 2026 (58 Posts, Odisha)",vacancy:"58 Insurance Medical Officer posts in Group-A (Junior Branch), Odisha Employees State Insurance Medical Service Cadre, Advertisement No. 16 of 2026-27; 20 posts reserved for women",edu:16,eduText:"MBBS or equivalent recognised medical degree, permanent registration under the Odisha Medical Registration Act, and compulsory rotatory internship completed by the last date; provisional registration is not accepted",ageText:"21-42 years as on 1 Jan 2026; relaxation for SC/ST/SEBC, women, ex-servicemen and PwD as per advertisement",lastDate:"24 Dec 2026, 5:00 PM (fee Rs 700; SC/ST/PwD exempt)",expires:"2026-12-24T17:00:00+05:30",
  link:"https://www.opsc.gov.in",linkText:"Official OPSC website - Advertisement No. 16 of 2026-27",
  physicalText:"Written examination (tentatively 21 Feb 2027), document verification and medical fitness as per advertisement; no physical/typing test stated",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-01-01T00:00:00"));
    if(!(p.eduType==="mbbs"||p.education>=17)){r.push("Education gap: MBBS degree is required for this post.");hard=true;}
    if(a<21){r.push("Age gap: "+a.toFixed(1)+" years on 1 Jan 2026; at least 21 years is required.");hard=true;}
    else if(a>47){r.push("Age is "+a.toFixed(1)+" years on 1 Jan 2026, above the 42-year limit even with usual relaxation. Check official notification.");hard=true;}
    else if(a>42)r.push("Age is above 42 years on 1 Jan 2026; only candidates with prescribed category relaxation may fit. Check official notification.");
    else r.push("Age is within 21-42 years on 1 Jan 2026.");
    r.push("Check official notification: permanent Odisha medical registration and completed internship by 24 Dec 2026 are compulsory and are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"belsae",gov:"central",category:"PSU",name:"BEL Senior Assistant Engineer 2026 (33 Posts, Fixed Tenure)",vacancy:"33 Senior Assistant Engineer (E-I grade) fixed-tenure posts, Military Communication SBU Bengaluru, Advertisement No. 383/HR/MIL.COM.&NWCS dated 9 Dec 2026",edu:16,eduText:"B.E./B.Tech in Electronics, Telecommunication, Electronics and Communication, Electronics and Telecommunication or Communication; 55% marks for General/EWS/OBC, pass class for SC/ST/PwBD; minimum 1 year relevant post-qualification experience as on 1 Dec 2026",ageText:"Upper age limit 28 years for UR as on 1 Dec 2026; 3 years relaxation for OBC, 5 years for SC/ST, PwBD relaxation as per advertisement",lastDate:"29 Dec 2026 (fee Rs 472 for General/OBC/EWS through SBI Collect; SC/ST/PwBD/Ex-Servicemen exempt)",expires:"2026-12-29T23:59:59+05:30",
  link:"https://bel-india.in",linkText:"Official BEL website - Advertisement No. 383/HR/MIL.COM.&NWCS",
  physicalText:"Written test, interview, document verification and medical fitness as per advertisement; no physical/typing test stated",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-01T00:00:00"));var maxAge=28+(p.category==="OBC"?3:((p.category==="SC"||p.category==="ST")?5:0));
    if(!(p.eduType==="btech"||p.education>=17)){r.push("Education gap: B.E./B.Tech in a listed electronics/communication branch is required.");hard=true;}
    if(a>maxAge){r.push("Age is "+a.toFixed(1)+" years on 1 Dec 2026, above the "+maxAge+"-year limit for your category. Check official notification for PwBD/ex-serviceman relaxation.");hard=true;}
    else r.push("Age is within the "+maxAge+"-year limit on 1 Dec 2026 for your category.");
    r.push("Check official notification: branch, percentage of marks and 1 year relevant experience are not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"halkoraput",gov:"central",state:"OD",stateName:"Odisha",category:"PSU",name:"HAL Koraput ITI Trade Apprentice 2026-27 (Odisha)",vacancy:"Trade Apprentices (Ex-ITI) under NAPS for one year at HAL Koraput Division, Sunabeda, Odisha, Ref. No. HAL/KPT/KT/3-2/2026/81 dated 7 Dec 2026; seat count is not stated in the notice",edu:13,eduText:"ITI pass in Fitter, Turner, Machinist, Electrician, Welder (Gas and Electric), Foundryman or Forger and Heat Treater trade",ageText:"Upper age limit 23 years for General candidates as on 24 Dec 2026; relaxation for OBC/SC/ST/PwBD as per notice",lastDate:"24 Dec 2026, 3:00 PM (apply on NAPS portal for establishment E05202100056, or offline form must reach HAL Koraput by the same time; no fee stated in the notice)",expires:"2026-12-24T15:00:00+05:30",
  link:"https://www.apprenticeshipindia.gov.in",linkText:"Apply on the official NAPS portal - HAL Koraput establishment E05202100056",
  physicalText:"Selection on Class 10 and ITI marks as per notice, document verification and medical fitness; apprenticeship training only, no claim to a HAL job after training",
  check:function(p,age){var r=[],hard=false;var a=ageYears(p.dob,new Date("2026-12-24T00:00:00"));var maxAge=23+(p.category==="OBC"?3:((p.category==="SC"||p.category==="ST")?5:0));
    if(p.education<13){r.push("Education gap: ITI pass in a listed trade is required.");hard=true;}
    if(a>maxAge){r.push("Age is "+a.toFixed(1)+" years on 24 Dec 2026, above the "+maxAge+"-year limit for your category. Check official notification for PwBD relaxation.");hard=true;}
    else r.push("Age is within the "+maxAge+"-year limit on 24 Dec 2026 for your category.");
    r.push("Check official notification: your ITI trade must be one of the seven listed trades; trade is not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}
 ,{id:"jhalsa",gov:"state",state:"JH",stateName:"Jharkhand",category:"Court",name:"JHALSA Chairman, Permanent Lok Adalat 2026 (7 Posts, Jharkhand)",vacancy:"7 Chairman posts, one each at Permanent Lok Adalats in Chatra, Dhanbad, Gumla, Jamshedpur, Palamau, Sahibganj and Seraikella, Notice No. 7854 dated 15 Oct 2026",edu:15,eduText:"Only retired Principal District Judges / District Judges, or those retiring not later than 31 Dec 2026, with clean service record; this is not an entry-level opening",ageText:"Maximum age 65 years as per notice",lastDate:"4 Jan 2027, 5:00 PM (offline application in prescribed format must reach JHALSA, Ranchi by Speed Post or Courier; no online form)",expires:"2027-01-04T17:00:00+05:30",
  link:"https://jhalsa.org",linkText:"Official JHALSA website - Notice No. 7854",
  physicalText:"Interview as fixed by JHALSA; no written, physical or typing test stated",
  check:function(p,age){var r=[],hard=false;
    if(p.education<15){r.push("Education gap: this post is only for retired or retiring Principal District Judges / District Judges.");hard=true;}
    if(age>65){r.push("Age gap: above the 65-year maximum stated in the notice.");hard=true;}
    r.push("Check official notification: only retired or retiring (by 31 Dec 2026) Principal District Judges / District Judges with clean service record can apply; judicial service is not collected in this form.");
    return{status:hard?"no":"near",reasons:r};}}

];
OPENINGS.forEach(function(o){o.category=domainOfOpening(o);});


var APPLY_STAGES={
 rcfoptr:"Apply online only through the RCF recruitment page between 23 Dec 2026, 8:00 AM and 6 Jan 2027, 5:00 PM; online test, skill test, document verification and pre-employment medical as per Advertisement No. 10122026.",
 rcfunion7:"Apply online only through the RCF recruitment page by 2 Jan 2027, 5:00 PM; direct skill test, document verification and pre-employment medical as per Advertisement No. 05122026. Two years relevant experience and post-wise licence/registration are compulsory.",
 opscimo:"Register and apply online only at opsc.gov.in by 24 Dec 2026, 5:00 PM; written examination tentatively on 21 Feb 2027, then document verification as per Advertisement No. 16 of 2026-27.",
 belsae:"Pay the fee through SBI Collect where applicable, then apply online through the link on bel-india.in by 29 Dec 2026; written test, interview and document verification as per Advertisement No. 383/HR/MIL.COM.&NWCS. Fixed-tenure engagement.",
 halkoraput:"Register on the NAPS portal apprenticeshipindia.gov.in, complete your profile and apply to HAL Koraput Division establishment E05202100056 by 24 Dec 2026, 3:00 PM, or send the offline form to reach HAL Koraput by the same time. One-year apprenticeship training only.",
 jhalsa:"Send the prescribed-format application by Speed Post or Courier to the Member Secretary, JHALSA, Nyaya Sadan, Near AG Office, Doranda, Ranchi-834002, so it reaches by 4 Jan 2027, 5:00 PM; interview as fixed by JHALSA. Only retired or retiring district judges can apply.",
 atmagiridih:"Offline application by registered/speed post to Project Director, ATMA Giridih by 12 Jan 2027, 5:00 PM, with Rs 500 Demand Draft per post; compiled list, objections, computer skill test and merit list as per notice. Contract posts, Jharkhand local residents only.",
 iiitranchi:"Fill the application form and email CV with self-attested documents as stated in the official advertisement by 28 Dec 2026; shortlisted candidates face online interview on 29 Dec 2026. Purely temporary project posts.",
 hprcafireman:"Complete HPRCA One Time Registration, then apply online for Fireman (26064) or Sub Fire Officer (26063) by 15 Jan 2027, 11:59 PM; CBT screening, physical standards/efficiency test and document verification as per Advertisement No. 17/2026.",
 hprcaforestguard:"Complete HPRCA One Time Registration; online application for Assistant Forest Guard (26084) opens 26 Dec 2026, 10:00 AM and closes 27 Jan 2027, 11:59 PM; qualifying physical test, written test and document verification as per Advertisement No. 20/2026.",
 grseapprentice:"Apply online only at jobapply.in/grse2026app by 26 Dec 2026, 11:59 PM; selection, document verification and medical fitness as per GRSE Notification No. APP:01/26. Apprenticeship/trainee engagement only.",
 ioclmathura:"Apply on NAPS or NATS portal for your trade code, then submit the Microsoft Form on iocl.com, both by 23 Dec 2026, 5:00 PM; document verification and pre-engagement medical as per advertisement. Apprenticeship training only.",
 bsfpilot:"Document check and Physical Standards Test at Delhi, personal interview/personality test and medical examination as per BSF advertisement; apply online only at rectt.bsf.gov.in by 17 Jan 2027.",
 ucilpmintern:"Apply only on PM Internship portal pminternship.mca.gov.in between 23 Dec 2026 and 7 Jan 2027; selection and joining as per PMIS guidelines. Six-month internship only.",
 csircimfr:"Walk-in interview on your post date (5-13 Jan 2027) at CSIR-CIMFR Dhanbad, report 9:00 AM with advertisement form, originals and self-attested copies; separate form for each position.",
 keralapsc221:"Written test, physical/skill test and document verification only where prescribed for your Kerala PSC category number; submit examination confirmation if a test is held.",
 goatet:"Written eligibility test, Paper I on 23 Jan 2027 and Paper II on 24 Jan 2027; qualifying GTET makes you eligible to apply for teacher recruitment in Goa, it is not itself an appointment.",
 ipaalhwje:"Computer Based Test, document verification and medical examination as per IPA Advertisement No. 2026/ALHW/01. Minimum 60% in the Technical section is needed to shortlist.",
 itpogroupc:"Shortlisting through SSC 2024 / GATE score as per post, document verification and medical examination as per ITPO advertisement. Only SSC 2024 / GATE candidates who were not finally recommended can apply.",
 nlcapprentice:"Selection by percentage of marks in degree/diploma, document verification and joining as per advertisement. One-year apprenticeship training only, no claim to permanent employment.",
 ukmssbtutor:"Objective-type offline written examination, document verification and medical examination as per UKMSSB advertisement.",
 ramgarhpeon:"Screening test and interview as per Civil Court Ramgarh notification; admit card by post in the self-addressed envelope.",
 ranchiapprentice:"Merit/selection and document verification as per Ranchi University notice; one-year apprenticeship training only.",
 eastsinguacct:"Selection as per East Singhbhum official notice, including computer/typing skill and document verification if stated.",
 nda:"Written examination, SSB interview, medical examination and final merit as per notification.",
 cds:"Written examination, SSB interview, medical examination and final merit as per academy notification.",
 rbi:"Online examinations and interview as per notification, followed by document verification and medical examination if applicable.",
 bhel:"Computer-based examination, document verification and medical examination as per advertisement; interview only if stated for the post.",
 icg:"Preliminary selection, final selection, medical examination and final merit as per notification.",
 upsi:"Written examination, document verification, physical standard test, physical efficiency test and medical examination as per notification.",
 mdl:"Selection by qualification marks and interview as per notice, followed by document verification and medical fitness.",
 nsc:"Computer-based test, document verification and medical examination as per advertisement; interview only if stated for the post.",
 rrcsports:"Sports achievement assessment, field trial, document verification and medical examination as per notification.",
 upconstable:"Written examination, document verification, physical standard test, physical efficiency test and medical examination as per notification.",
 erapprentice:"Merit based on prescribed marks, document verification and medical fitness as per notice. This is apprenticeship training, not a permanent job.",
 sscgd:"Computer-based examination, physical efficiency/standard tests, detailed medical examination and document verification as per notification.",
 uppolice:"Written examination, document verification, physical standard test, physical efficiency test and medical examination as per notification.",
 chsl:"Computer-based examinations, typing/skill test where applicable, document verification and medical examination as per notification.",
 ntpc:"Computer-based tests, typing/aptitude test where applicable for the post, document verification and medical examination as per CEN.",
 cgl:"Computer-based examinations, DEST/typing or physical standards only where applicable for the post, document verification and medical examination as per notification.",
 mts:"Computer-based examination, physical test for Havaldar where applicable, document verification and medical examination as per notification.",
 steno:"Computer-based examination, stenography skill test, document verification and medical examination as per notification.",
 ibpspo:"Preliminary examination, main examination, interview, document verification and medical examination as per notification.",
 ibpsclerk:"Preliminary examination, main examination, local language proficiency where applicable, document verification and medical examination as per notification.",
 groupd:"Computer-based test, physical efficiency test, document verification and medical examination as per CEN.",
 alp:"Computer-based tests, aptitude test, document verification and medical examination as per CEN.",
 gds:"Merit list based on Class 10 marks as per notification, document verification and medical fitness where applicable.",
 upsi2:"Written examination, document verification, physical standard test, physical efficiency test and medical examination as per notification.",
 bpscaedo:"Written examination and document verification as per notification; interview only if stated in the notification.",
 bpscagri:"Written examination, document verification and medical examination as per notification; interview only if stated for the post.",
 ukconstable:"Written examination, physical measurement/efficiency test, document verification and medical examination as per advertisement.",
 ukgraduate:"Written examination, physical test for Patwari/Lekhpal where applicable, typing/computer test where applicable, document verification and medical examination as per advertisement.",
 wblda:"Written examination, interview/document verification and medical fitness as per notification.",
 wbvet:"Selection process, document verification and medical examination as per notification.",
 tncts:"Written examination, certificate verification and counselling as per notification.",
 upscalc:"Selection process, document verification and medical examination as per Advertisement No. 15/2026.",
 barcoces:"Screening by online examination or GATE score, selection interview, document verification and medical examination as per notification.",
 upasi:"Written examination, typing/shorthand test, document verification and medical examination as per notification.",
 uksi:"Physical measurement and efficiency test, written examination, document verification and medical examination as per advertisement.",
 wbaudit:"Preliminary and main written examination, document verification and medical examination as per notification.",
 wbpharm:"Written examination, document verification and medical examination as per notification.",
 bpscassoc:"Shortlisting/interview, document verification and medical examination as per Advertisement Nos. 23/2026 to 25/2026.",
 hpallied:"Preliminary examination, Main examination and document verification as per Advertisement No. 71/12-2026.",
 lssssbgrad:"Tablet-Based Test, document verification and medical examination as per Advertisement No. LSSSSB/2026/01.",
 navybtech:"Shortlisting on JEE (Main) 2026 All India Common Rank List (CRL) rank, SSB interview, medical examination and final merit as per notification.",
 howrahayush:"Merit on academic marks and experience, document verification as per Notice No. DHFWS/HOW/2659; contractual posts.",
 howrahnhm:"Merit on academic marks and experience, document verification as per Notice No. DHFWS/HOW/2660; contractual posts.",
 howrahnacp:"Merit/selection and document verification as per Notice No. DHFWS/HOW/2658; contractual posts.",
 tgpsctech:"Objective-type examination (OMR or computer-based), certificate verification and medical examination as per Notification No. 08/G/MS/2026.",
 rrcnrsports:"Sports trial (expected February 2027), document verification and medical examination as per Employment Notice No. RRC/NR-04/2026-27/Sports Quota.",
 rrcsecrsports:"Sports trial, document verification and medical examination as per Employment Notice No. RRC/SECR/02/2026.",
 nitjfaculty:"Shortlisting, presentation/interview and document verification as per Advertisement Nos. 54/2026 to 90/2026.",
 bpscageqd:"Selection on academic marks and interview, document verification and medical examination as per Advertisement No. 22/2026.",
 hprcacoach:"Computer-based/written screening test and document verification as per Advertisement No. 19/2026; Job Trainee engagement.",
 apscaao:"Selection procedure as notified by APSC, document verification and medical examination as per Advertisement No. 14/2026.",
 npcta:"Phase-I written examination (tentatively 24 Jan 2027), Phase-II descriptive paper and document verification as per Advertisement No. NPC/TA/1/2026.",
 uptet:"Written eligibility test on 26-27 Feb 2027; qualifying UPTET makes you eligible to apply for teacher recruitment, it is not itself an appointment.",
 bseidc:"Selection, document verification and contract engagement as per BSEIDC Advertisement No. 04/2026.",
 dunonteach:"Selection, document verification and medical examination as per Advertisement No. R&P/328/2026.",
 nhpctrainee:"Shortlisting on GATE/UGC NET/CLAT PG score, group discussion, interview, document verification and medical examination as per Advt. Nos. 07/2026, 08/2026 and 09/2026.",
 bobprof:"Shortlisting, interview, document verification and medical examination as per Advt. Nos. BOB/HRM/REC/ADVT/2026/21 and 2026/22.",
 asrbt3t4:"Preliminary CBT (tentatively February 2027), Mains CBT, document verification and medical examination as per ASRB Notification F. No. 2(2)/2025-Exam; no interview.",
 jkssbjemech:"Objective written examination, document verification and medical examination as per JKSSB Advertisement No. 10 of 2026.",
 jkssbjecivil:"Objective written examination, document verification and medical examination as per JKSSB Advertisement No. 11 of 2026.",
 ksfesfire:"Physical Standard Test, Physical Fitness Test, medical examination and document verification as per KSFES notification dated 19 Nov 2026.",
 keaaoaao:"Written examination, Kannada language test where applicable, document verification and medical examination as per KEA revised notifications dated 17 Dec 2026.",
 bomgeneralist:"Online examination, interview, document verification and medical examination as per Bank of Maharashtra Notification AX1/HRM/Generalist Officer/Phase II/2026-27 and its corrigendum.",
 nabardgradea:"Preliminary examination, main examination, interview, document verification and medical examination as per the detailed NABARD Grade A notification.",
 sjvnapprentice:"Merit-based shortlisting, document verification and medical fitness as per SJVN Advertisement No. 128/2026; one-year apprenticeship training only.",
 iimlyoga:"Shortlisting/interview and document verification as per IIM Lucknow Advt. No. IIML/PERS/2026/125; contractual part-time engagement.",
 iitkgpjrf104:"Shortlisting, interview and document verification as per IIT Kharagpur Advertisement No. IIT/SRIC/R/WAA/2026/104; temporary project appointment.",
 nitkkrjrf41:"Shortlisting, interview and document verification as per NIT Kurukshetra Advt. 41/2026; temporary project appointment.",
 nitkkrjrf42:"Shortlisting, interview and document verification as per NIT Kurukshetra Advt. 42/2026; temporary project appointment.",
 tnrdpanchayat:"Application scrutiny, shortlisting, interview and document verification as per the Tamil Nadu district advertisement.",
 kaaclpteacher:"Document scrutiny, viva-voce/interview and oral test as notified by the Central Selection Board, KAAC.",
 gsscadvt5:"Two-tier CBT, post-wise skill/physical tests where applicable, document verification and medical examination as per GSSC Advertisement No. 5 of 2026.",
 gsscadvt6:"Two-tier CBT, Computer Proficiency Test for Veterinary Assistant, document verification and medical examination as per GSSC Advertisement No. 6 of 2026.",
 ossscophthalmic:"Written examination, document verification and medical examination as per OSSSC Advertisement No. IIE-103/2026-3282/OSSSC.",
 gujarattet1:"Written Teacher Eligibility Test (tentatively 14 Feb 2027) as per State Examination Board, Gujarat notification; qualifying TET makes you eligible for later primary teacher recruitment, it is not itself an appointment.",
 dnhddteacher:"Document scrutiny/verification and short-term contract engagement as per the DNH and DD Samagra Shiksha advertisement.",
 hwbmedical:"Selection as per HWB Advertisement No. HWB/1/2026, document verification and medical examination. Vacancies are for Heavy Water Board only.",
 rampurmts:"Offline typed application by Speed/Registered Post, then selection as per Rampur Raza Library notification. Keep postal proof.",
 appsi:"Preliminary written test, physical measurement and efficiency tests, medical examination and document verification as per AP SLPRB notification.",
 appconstable:"Preliminary written test, physical measurement and efficiency tests, medical examination and document verification as per AP SLPRB notification.",
 appscendow:"Written examination, document verification and medical examination as per APPSC Notification No. 29/2026.",
 keralapsc193:"Written test, physical/skill test and document verification only where prescribed for your Kerala PSC category number; submit examination confirmation if a test is held.",
 sribs:"Shortlisting, interview and document verification as per KSCSTE-SRIBS notification.",
 mpscsteno:"Shorthand/stenography skill test at 80 wpm, written examination and document verification as per Meghalaya PSC Advertisement No. 02/2026-2027.",
 ukdraftsman:"Written examination, document verification and medical examination as per UKSSSC Advertisement No. 86/UKSSSC/2026.",
 jkssbadvt4:"Objective written/OMR examination, document verification and medical examination as per JKSSB Advertisement No. 04 of 2026. Live face capture is mandatory in the application; uploaded photograph is not allowed.",
 wapcos184:"Shortlisting/interview and document verification as per WAPCOS Advt. WAPCOS/HR/TPI & RDSS/TECH/2026; temporary consultant engagement only.",
 mizoramhst:"Direct recruitment examination, interview and document verification as per Mizoram PSC Advertisement No. 27 of 2026-2027.",
 mizoraminformatics:"Direct recruitment examination, interview and document verification as per Mizoram PSC Advertisement No. 28 of 2026-2027.",
 sikkimaeagri:"Written examination, document scrutiny, interview and medical examination as per Sikkim PSC Advertisement No. 24/SPSC/EXAM/2026; local candidates only.",
 sbisco37:"Shortlisting, interview and document verification as per SBI Advt. CRPD/SCO/2026-27/37; fixed-term engagement only.",
 sbirajbhasha:"Online written test (tentatively January 2027), interview and document verification as per SBI Advt. CRPD/SCO/2026-27/32.",
 sbisco3335:"Shortlisting, interview and document verification as per SBI Advt. CRPD/SCO/2026-27/33 and 35; fixed-term engagement only.",
 aiimspatnafaculty:"Shortlisting, interview, document verification and medical examination as per AIIMS Patna Advt. No. 2026/2.",
 iitkgpra101:"Shortlisting, interview and document verification as per IIT Kharagpur Advt. IIT/SRIC/R/POB/2026/101; temporary project assignment only.",
 iitkgpjrf102:"Shortlisting, interview and document verification as per IIT Kharagpur Advt. IIT/SRIC/R/TCC/2026/102; temporary DRDO project appointment only.",
 iimkassoc:"Screening of applications, interview of shortlisted candidates and document verification as per IIM Kozhikode Advt. No. C-95/2026-IIMK.HR; contract engagement.",
 rpcausms:"Scorecard of academic/professional record (80 marks), interview (20 marks) and document verification as per RPCAU Advt. No. RPCAU/04/2026. Email the signed application PDF by 18 Jan 2027 also.",
 jkssbadvt12:"Objective written examination, document verification and medical examination as per JKSSB Advertisement No. 12 of 2026. Applications open 19 Jan 2027.",
 bpscart26:"Preliminary examination, main examination, interview and document verification as per BPSC Advertisement No. 26/2026. Pay fee by 21 Jan 2027.",
 bpscexcav27:"Objective written examination, interview and document verification as per BPSC Advertisement No. 27/2026. Pay fee by 21 Jan 2027.",
 csirnmltech:"Trade test, written examination and document verification as per CSIR-NML Advertisement No. 01/2026.",
 ncltmember:"Selection as per Ministry of Corporate Affairs notification. Online form by 21 Jan 2027 and signed printout must reach MCA by 31 Jan 2027."
};
function escHtml(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function applyGuideData(id){
 var o=OPENINGS.filter(function(x){return x.id===id;})[0];
 if(o)return{id:o.id,name:o.name,gov:o.gov,stateName:o.stateName||"",post:o.name,vacancy:o.vacancy,eduText:o.eduText,ageText:o.ageText,physicalText:o.physicalText,lastDate:o.lastDate,link:o.link,linkText:o.linkText||"",customSteps:o.customSteps||null,org:o.org||"",salary:o.salary||"",feeText:o.feeText||"",feeDetails:o.feeDetails||"",documentsText:o.documents||"",selectionProcess:o.selectionProcess||"",description:o.description||"",importantNotes:o.importantNotes||"",notificationLink:o.notificationLink||"",officialWebsite:o.officialWebsite||"",syllabusLink:o.syllabusLink||"",admitLink:o.admitLink||"",resultLink:o.resultLink||"",current:true};
 var e=EXAMS.filter(function(x){return x.id===id;})[0];
 if(e)return{id:e.id,name:e.name,gov:e.gov,post:e.post,vacancy:e.vacancyText,eduText:e.eduText,ageText:e.ageText,physicalText:e.physicalText,lastDate:"As per latest official notification",link:e.link,current:false};
 return null;
}
function applyGuideHtml(id){
 var g=applyGuideData(id);if(!g)return "";
 var stages=g.selectionProcess||APPLY_STAGES[g.id]||"Examination, document verification and medical examination as per official notification.";
 var steps=g.customSteps||[
  ["Read the official notification first","Open the official link below and download the full notification/advertisement PDF. Read post name, vacancy, qualification, age cut-off date, category relaxation, physical/typing standard, fee, last date and correction dates. Check official notification for anything not shown on this page."],
  ["Confirm your eligibility before paying","Match your date of birth with the cut-off date, education, subject/branch, percentage, category, domicile, height, chest, running, typing layout and medical standard. If any rule is unclear, check official notification; do not depend on a video, agent or social-media post."],
  ["Keep documents ready","Keep the document checklist below ready before starting. Use your own active mobile number and email ID; admit card, OTP and result messages usually come there."],
  ["Register on the official website","Click Direct Apply, choose New Registration / Apply Online for this exact post, and enter name, date of birth, mobile number and email exactly as in your Class 10 certificate. Verify OTP if asked and save the registration number, user ID and password safely."],
  ["Log in and select the correct post","Log in with the registration details. Select the correct examination/post, category, domicile/state, examination centre choices and post preferences carefully. Check official notification before locking preferences."],
  ["Fill the application form","Fill personal details, parents' details if asked, address, education, percentage, category certificate details and experience/sports/ITI details only where applicable. Spell your name and date of birth exactly as in official documents."],
  ["Upload photo and signature","Upload a recent clear photograph and signature in the exact size, format and background stated in the notification. Photo size, signature size and file format: check official notification. Do not upload a blurred, old or edited photo."],
  ["Upload documents if asked","Upload education, category, domicile, ITI, sports or other certificates only in the fields provided. Document format and size: check official notification. Keep originals ready for verification."],
  ["Preview the full form","Use Preview before payment. Check name, date of birth, gender, category, education, marks, mobile, email, centre choices, post preference and uploaded photo/signature one by one. Correct mistakes before final submission."],
  ["Pay the fee only on the official gateway","Application fee, fee exemption and payment modes: check official notification. Pay only through the official website payment gateway. Never pay an agent or a personal UPI number. Save the payment receipt and transaction ID."],
  ["Final submit and lock the form","Submit finally only after preview and successful fee payment, if fee applies. If the portal asks to lock/submit again, complete it. An incomplete or unpaid form can be rejected."],
  ["Print and save proof","Download/print the final application form, fee receipt and registration details. Save PDF copies on your phone and email/cloud. Note the last date, correction window and admit-card dates."],
  ["Use the correction window if needed","Correction dates, editable fields and correction fee: check official notification. If correction opens, log in early, correct only genuine mistakes, pay correction fee if applicable and print the corrected form again."],
  ["Download the admit card","Admit-card date and exam date: check official notification / official website. Download only from the official website, check name, photo, centre, date and reporting time, and carry the required original photo ID."],
  ["Appear in every selection stage",stages+" Carry admit card, original ID and documents asked in the call letter. Reach early and follow centre instructions."],
  ["Document verification, medical and joining","After result, carry original documents with photocopies as instructed. Category, domicile, education and other certificates must be valid and in the prescribed format. Final selection is only by the official authority; no agent can guarantee a job."]
 ];
 var docs=(g.documentsText?String(g.documentsText).split(/\n+/).filter(Boolean):[]).concat(["Class 10 certificate/marksheet for name and date of birth","Class 12 / Graduation / Diploma / ITI marksheet and certificate as applicable","Recent passport-size photograph","Signature on white paper","Aadhaar card or other government photo ID asked in the notification","Category certificate (OBC/SC/ST/EWS) in prescribed format, if claiming relaxation","Domicile certificate, if required for the post/state","PwBD/ex-serviceman/sports certificate, only if applicable","Active mobile number and email ID","Bank/UPI/card for official online fee payment, if fee applies"]);
 var html='<div class="guideHero"><p class="eyebrow">How to Apply A-Z</p><h2 id="applyGuideTitle">'+escHtml(g.name)+'</h2><p>'+(g.gov==="central"?"Central Government":"State Government"+(g.stateName?" · "+escHtml(g.stateName):""))+' &middot; Last date: <b>'+escHtml(g.lastDate)+'</b></p><div class="applyRow"><a class="apply" href="'+escHtml(g.link)+'" rel="noopener" target="_blank">'+escHtml(g.linkText||"Direct Apply - Official Website")+'</a></div>'+(g.current?'':'<p class="small" style="color:#d7e8e3">If applications are not open yet, use the official website to check the latest notification and apply only when the official link is active.</p>')+'</div>';
 html+='<div class="card"><h3>Job Details</h3><div class="details"><div><b>Post:</b> '+escHtml(g.post)+'</div><div><b>Vacancy:</b> '+escHtml(g.vacancy)+'</div><div><b>Qualification:</b> '+escHtml(g.eduText)+'</div><div><b>Age:</b> '+escHtml(g.ageText)+'</div><div><b>Physical / Typing:</b> '+escHtml(g.physicalText)+'</div><div><b>Last date:</b> '+escHtml(g.lastDate)+'</div></div></div>';
 html+='<div class="card"><h3>Full A-Z Apply Process</h3><ol class="steps">'+steps.map(function(st){return '<li><b>'+escHtml(st[0])+'</b>'+escHtml(st[1])+'</li>';}).join("")+'</ol></div>';
 html+='<div class="card"><h3>Document Checklist</h3><ul class="checkGrid">'+docs.map(function(d){return '<li>'+escHtml(d)+'</li>';}).join("")+'</ul><p class="small">Exact document list, certificate format, photo/signature size, fee and dates: check official notification.</p></div>';
 html+='<div class="trust"><span><b>Warning:</b> apply only through the official website.</span><span>Never pay an agent.</span><span>No job is guaranteed.</span></div>';
 html+='<div class="applyRow"><a class="apply" href="'+escHtml(g.link)+'" rel="noopener" target="_blank">Direct Apply - Official Website</a></div>';
 return html;
}

function openingDetailHtml(id){
 var o=OPENINGS.filter(function(x){return x.id===id;})[0]; if(!o)return "";
 var stages=APPLY_STAGES[o.id]||"Selection stages as per official notification.";
 function row(k,v){return '<div><b>'+escHtml(k)+':</b> '+escHtml(v||"Check official notification")+'</div>';}
 var faq=[
  ["What is the last date to apply?","The last date shown here is "+o.lastDate+". Confirm any extension or corrigendum on the official website before applying."],
  ["What qualification is required?",o.eduText+". Subject, branch, percentage and experience conditions, if any, are final only in the official notification."],
  ["What is the age limit?",o.ageText+". Category and domicile relaxation must be checked in the official notification."],
  ["How do I apply?","Use the official link on this page, read the notification, register, fill the form, upload documents in the prescribed format, preview, pay only on the official gateway if fee applies, submit and save the printout."],
  ["Is this a government website?","No. This is an information and eligibility tool. Apply only through the official website. No job is guaranteed."]
 ];
 return '<div class="guideHero"><p class="eyebrow">Opening Details</p><h2>'+escHtml(o.name)+'</h2><p>'+(o.gov==="central"?"Central Government":"State Government"+(o.stateName?" · "+escHtml(o.stateName):""))+' &middot; Last date: <b>'+escHtml(o.lastDate)+'</b></p><div class="applyRow"><a class="apply" href="'+escHtml(o.link)+'" rel="noopener" target="_blank">'+escHtml(o.linkText||"Direct Apply - Official Website")+'</a><button type="button" class="howBtn" data-how="'+o.id+'">How to Apply A-Z</button></div></div>'
 +'<div class="card"><h3>Important Summary</h3><div class="details">'+row("Post / Opening",o.name)+row("Vacancy",o.vacancy)+row("Education",o.eduText)+row("Age",o.ageText)+row("Physical / Typing / Skill",o.physicalText)+row("Last date",o.lastDate)+row("Selection process",stages)+row("Last verified",SITE_META.lastVerified)+'</div><p class="small">'+escHtml(SITE_META.verifiedNote)+'</p></div>'
 +'<div class="card"><h3>Lifecycle Timeline</h3><ol class="timeline"><li><b>Notification published</b><span>Read the full official notification and corrigenda.</span></li><li class="current"><b>Application open</b><span>Apply only on the official website before the last date.</span></li><li><b>Last date</b><span>'+escHtml(o.lastDate)+'</span></li><li><b>Admit card</b><span>Date: check official website. Download only from the official website.</span></li><li><b>Exam / selection stages</b><span>'+escHtml(stages)+'</span></li><li><b>Result, document verification and medical</b><span>Dates: check official website. Carry original documents as instructed.</span></li><li><b>Final merit and joining</b><span>Only the official authority decides final selection. No job is guaranteed.</span></li></ol><p class="small">Only the last date above is taken from this opening record. Admit-card, exam and result dates are never guessed here.</p></div>'
 +'<div class="card"><h3>Important Links</h3><div class="linkGrid"><a href="'+escHtml(o.link)+'" rel="noopener" target="_blank">Official Apply / Notification</a><a href="eligibility.html">Check My Eligibility</a><a href="tools.html">Age & Document Tools</a><a href="subscribe.html">Get Job Alerts</a></div><p class="small">Fee, photo/signature size, correction dates and admit-card dates are not guessed here. Check official notification.</p></div>'
 +'<div class="card"><h3>Frequently Asked Questions</h3>'+faq.map(function(x){return '<details class="faqItem"><summary>'+escHtml(x[0])+'</summary><p>'+escHtml(x[1])+'</p></details>';}).join("")+'</div>';
}
function matchOpenings(p,today){
  today=today||new Date();var age=ageYears(p.dob,today);
  var order={ok:0,near:1,no:2};
  return OPENINGS.filter(function(o){return new Date(o.expires)>today;}).map(function(o){
    if(age===null)return {id:o.id,gov:o.gov,state:o.state||"",stateName:o.stateName||"",name:o.name,vacancy:o.vacancy,eduText:o.eduText,ageText:o.ageText,physicalText:o.physicalText,lastDate:o.lastDate,expires:o.expires,link:o.link,linkText:o.linkText,status:"no",verifyOnly:false,reasons:["Enter a valid date of birth first; age is calculated from it."]};
    var m;
    try{m=o.check(p,age);}catch(e){m={status:"near",reasons:["Check official notification: eligibility could not be fully calculated from the details entered."]};}
    if(!m||["ok","near","no"].indexOf(m.status)<0)m={status:"near",reasons:["Check official notification."]};
    if(!Array.isArray(m.reasons))m.reasons=[String(m.reasons||"Check official notification.")];
    if(p.education<10){m={status:"no",reasons:["Education gap: at least 10th pass or the post-wise qualification in the official notification is required. Below 10th does not fit this opening."]}; }
    else if(age<18&&["nda","navybtech","erapprentice","grseapprentice"].indexOf(o.id)<0){m={status:"no",reasons:["Age gap: you are below 18 years. This opening needs at least 18 years unless the official notification states a lower age."]}; }
    else if(age>65){m={status:"no",reasons:["Age gap: you are above 65 years, beyond the maximum age stated for current openings on this page. Check official notification for any exception."]}; }
    var verifyOnly=m.status==="near"&&!hasRealGap(m.reasons);
    var finalStatus=verifyOnly?"ok":m.status;
    var reasons=verifyOnly?m.reasons.concat(["Eligible on the details entered. Verify subject, marks, experience and documents in the official notification before applying."]):m.reasons;
    return {id:o.id,gov:o.gov,state:o.state||"",stateName:o.stateName||"",name:o.name,vacancy:o.vacancy,eduText:o.eduText,ageText:o.ageText,physicalText:o.physicalText,lastDate:o.lastDate,expires:o.expires,link:o.link,linkText:o.linkText,status:finalStatus,verifyOnly:verifyOnly,reasons:reasons};
  }).sort(function(a,b){var govOrder={central:0,state:1};return govOrder[a.gov]-govOrder[b.gov]||order[a.status]-order[b.status]||((a.state==="JH"?0:1)-(b.state==="JH"?0:1))||new Date(a.expires)-new Date(b.expires);});
}

/* Category updates: official admit card/result/answer key/syllabus/admission/documents, verified 23 Dec 2026 */
var CATEGORY_UPDATES=[{"cat": "admit-card", "gov": "central", "stateName": "", "title": "RRB NTPC Graduate CBT-1 E-Call Letter (CEN 06/2026)", "org": "Railway Recruitment Boards (RRB)", "date": "Exam 23, 24, 28-31 Dec 2026", "link": "https://rrb.indianrailways.gov.in/gorakhpur", "action": "Admit card opens about 4 days before your exam date. Login with registration number and password, download and print.", "status": "Live now", "downloadLink": "https://rrb.digialm.com/", "officialLink": "https://rrb.indianrailways.gov.in/gorakhpur"}, {"cat": "admit-card", "gov": "central", "stateName": "", "title": "IBPS Clerk / CSA Mains Call Letter (CRP-CSA-XVI)", "org": "IBPS", "date": "Call letter 19 Dec 2026", "link": "https://www.ibps.in/index.php/clerical-cadre-xvi/", "action": "Prelims-qualified candidates: login, download Mains call letter and information handout.", "status": "Live now", "downloadLink": "http://ibpsreg.ibps.in/csaxvijul26/omeclza_dec26/login.php?appid=d0769518d0dcfaa925ddbaf209092fea", "officialLink": "https://www.ibps.in/index.php/clerical-cadre-xvi/"}, {"cat": "admit-card", "gov": "central", "stateName": "", "title": "SSC CHSL Tier-I Admission Certificate 2026", "org": "Staff Selection Commission (SSC)", "date": "Exam 3-31 Dec 2026", "link": "https://ssc.gov.in", "action": "Admission certificate is released phase-wise before your exam date. Login and print it.", "status": "Live now", "downloadLink": "https://ssc.gov.in/candidate-portal/admission-certificate", "officialLink": "https://ssc.gov.in"}, {"cat": "admit-card", "gov": "central", "stateName": "", "title": "IBPS Specialist Officers Interview Call Letter (CRP-SPL-XVI)", "org": "IBPS", "date": "12 Dec 2026", "link": "https://www.ibps.in/index.php/specialist-officers-xvi/", "action": "Shortlisted candidates: download interview call letter and upload documents as instructed.", "status": "Live now", "downloadLink": "http://ibpsreg.ibps.in/crpspxvimy26/intgcla_nove26/login.php?appid=48a41c41efd3752f87b2b53ff54c3f50", "officialLink": "https://www.ibps.in/index.php/specialist-officers-xvi/"}, {"cat": "admit-card", "gov": "central", "stateName": "", "title": "IBPS RRB Officer Scale-I Mains Call Letter (CRP-RRBs-XV)", "org": "IBPS", "date": "Released 15 Dec 2026", "link": "https://www.ibps.in/", "action": "Mains exam was on 20 Dec 2026. Keep your printed call letter safe for the next stage.", "status": "Recent", "downloadLink": "https://www.ibps.in/crp-updates/", "officialLink": "https://www.ibps.in/"}, {"cat": "admit-card", "gov": "state", "stateName": "Uttar Pradesh", "title": "UPPSC PCS Prelims Admit Card 2026", "org": "Uttar Pradesh Public Service Commission (UPPSC)", "date": "Exam was 6 Dec 2026", "link": "https://uppsc.up.nic.in", "action": "Keep admit card safe and wait for the official answer key and result on UPPSC website.", "status": "Recent", "downloadLink": "https://uppsc.up.nic.in/Default.aspx/CandidatePages/FooterPages/FooterPages/OuterPages/CandidatePages/CandidatePages/Advertismentwise_DownloadDocument.aspx?inptprmtr=dc", "officialLink": "https://uppsc.up.nic.in"}, {"cat": "admit-card", "gov": "state", "stateName": "Jharkhand", "title": "JSSC / JPSC Admit Card - Official Notice Board", "org": "JSSC and JPSC, Jharkhand", "date": "Checked 23 Dec 2026", "link": "https://www.jpsc.gov.in", "action": "No new JSSC/JPSC admit card was verified on 23 Dec 2026. Check only the official JSSC and JPSC websites, do not trust forwarded links.", "status": "Check official", "downloadLink": "https://jssc.jharkhand.gov.in", "officialLink": "https://www.jpsc.gov.in"}, {"cat": "result", "gov": "central", "stateName": "", "title": "RRB NTPC Graduate Final Result (CEN 06/2025) - Zone-wise DV Shortlist", "org": "Railway Recruitment Boards (RRB)", "date": "Zone-wise from 18 Dec 2026; scorecard from 22 Dec 2026", "link": "https://rrb.indianrailways.gov.in/", "action": "Open your own regional RRB page from the official portal and search your roll number in the CEN 06/2025 Document Verification and Medical Examination shortlist PDF. CBAT/CBTST scorecard facility opened 22 Dec 2026 for 15 days; download and save your copy. This is CEN 06/2025, not the CEN 06/2026 CBT-1 now running.", "status": "New"}, {"cat": "result", "gov": "central", "stateName": "", "title": "RRB Junior Engineer CBT-1 Result (CEN 04/2026) - Zone-wise", "org": "Railway Recruitment Boards (RRB)", "date": "From 21 Dec 2026, zone by zone", "link": "https://rrb.indianrailways.gov.in/", "action": "Check your own regional RRB page on the official portal for the CEN 04/2026 CBT-1 result PDF and scorecard. One zone declaring its result does not mean every zone has declared.", "status": "New"}, {"cat": "result", "gov": "central", "stateName": "", "title": "SSC Delhi Police Constable (Executive) 2025 - Final Result", "org": "Staff Selection Commission (SSC)", "date": "21 Dec 2026", "link": "https://ssc.gov.in/home/notice-board?notice=osicuszlrfzbqpj54m68w", "action": "Search your roll number in the final result PDF on SSC Notice Board.", "status": "New"}, {"cat": "result", "gov": "central", "stateName": "", "title": "SSC MTS and Havaldar 2025 - Tentative Allocation (FRTA)", "org": "Staff Selection Commission (SSC)", "date": "18 Dec 2026", "link": "https://ssc.gov.in/home/notice-board?notice=osicuszlrfzbqpj54m68w", "action": "Check first round tentative allocation and follow the sliding process instructions in the notice.", "status": "New"}, {"cat": "result", "gov": "central", "stateName": "", "title": "IBPS Clerk Prelims Result Status (CRP-CSA-XVI)", "org": "IBPS", "date": "17 Dec 2026", "link": "https://www.ibps.in/crp-updates/", "action": "Login to check qualified or not-qualified status, then download the Mains call letter.", "status": "New"}, {"cat": "result", "gov": "central", "stateName": "", "title": "SSC Combined Hindi Translators 2026 - Paper-I Result", "org": "Staff Selection Commission (SSC)", "date": "17 Dec 2026", "link": "https://ssc.gov.in/api/attachment/uploads/masterData/Results/ROLL_17122026.pdf", "action": "Qualified candidates will appear in Paper-II descriptive examination.", "status": "New"}, {"cat": "result", "gov": "central", "stateName": "", "title": "UPSC Engineering Services (Main) 2026 - Final Result", "org": "Union Public Service Commission (UPSC)", "date": "17 Dec 2026", "link": "https://www.upsc.gov.in/results/examination-final-results/", "action": "Check the merit list PDF. Cut-off marks were uploaded on 22 Dec 2026.", "status": "New"}, {"cat": "result", "gov": "central", "stateName": "", "title": "IBPS Specialist Officers Mains Scores (CRP-SPL-XVI)", "org": "IBPS", "date": "15 Dec 2026", "link": "https://www.ibps.in/index.php/specialist-officers-xvi/", "action": "Check Mains score and interview document-upload instructions.", "status": "Recent"}, {"cat": "result", "gov": "central", "stateName": "", "title": "UPSC Assistant Provident Fund Commissioner (APFC) - Final Result", "org": "Union Public Service Commission (UPSC)", "date": "15 Dec 2026", "link": "https://upsc.gov.in/uploads/2026/06/RT-FR-74-APFC-EPFO-Engl-151226.pdf", "action": "74 candidates recommended. Check your roll number in the annexed list.", "status": "Recent"}, {"cat": "result", "gov": "central", "stateName": "", "title": "IBPS RRB Officer Scale-I Prelims Scores (CRP-RRBs-XV)", "org": "IBPS", "date": "Scores 18 Dec 2026", "link": "https://www.ibps.in/crp-updates/", "action": "Login to check prelims score and result status.", "status": "Recent"}, {"cat": "result", "gov": "central", "stateName": "", "title": "UPSC IES - ISS Examination 2026 - Final Result", "org": "Union Public Service Commission (UPSC)", "date": "8 Dec 2026", "link": "https://www.upsc.gov.in/latest-updates/exam-documents/28637/", "action": "Check Indian Economic Service and Indian Statistical Service merit list by roll number.", "status": "Recent"}, {"cat": "result", "gov": "state", "stateName": "Jharkhand", "title": "JSSC Social Science Teacher Revised Result (JPSTAACCE-2023)", "org": "Jharkhand Staff Selection Commission (JSSC)", "date": "9 Dec 2026, Notice No. 109", "link": "https://jssc.jharkhand.gov.in", "action": "Re-check your registration number in the revised district-wise list, even if your name was in the earlier list.", "status": "New"}, {"cat": "result", "gov": "state", "stateName": "Jharkhand", "title": "JSSC Intermediate Trained Teacher Revised Result (JPSTAACCE-2023)", "org": "Jharkhand Staff Selection Commission (JSSC)", "date": "1 Dec 2026, Notice No. 108", "link": "https://jssc.jharkhand.gov.in", "action": "Check the revised district-wise result PDF for Class 1 to 5 teacher posts.", "status": "Recent"}, {"cat": "result", "gov": "state", "stateName": "Bihar", "title": "BPSC 71st CCE Mains Result - Document Verification", "org": "Bihar Public Service Commission (BPSC)", "date": "DV 1-28 Dec 2026", "link": "https://bpsc.bihar.gov.in/", "action": "Qualified candidates check roll-wise DV date and shift. No separate DV admit card, carry Mains e-admit card.", "status": "Live now"}, {"cat": "answer-key", "gov": "central", "stateName": "", "title": "SSC Coast Guard CGEPT 01/27 and 02/27 - Tentative Answer Key", "org": "Staff Selection Commission (SSC)", "date": "17 Dec 2026", "link": "https://ssc.gov.in/home/notice-board?notice=osicuszlrfzbqpj54m68w", "action": "Check tentative answer key and your response sheet from SSC Notice Board.", "status": "New"}, {"cat": "answer-key", "gov": "central", "stateName": "", "title": "SSC Sub Inspector Delhi Police and CAPFs 2026 Paper-I - Tentative Answer Key", "org": "Staff Selection Commission (SSC)", "date": "15 Dec 2026", "link": "https://ssc.gov.in/home/answer-key", "action": "Login, check response sheet and submit challenge only within the window in the official notice.", "status": "New"}, {"cat": "answer-key", "gov": "central", "stateName": "", "title": "SSC Junior Engineer 2026 Paper-I - Tentative Answer Key", "org": "Staff Selection Commission (SSC)", "date": "Listed on SSC Answer Key page", "link": "https://ssc.gov.in/home/answer-key", "action": "Open the JE 2026 notice PDF first for challenge dates and fee before acting.", "status": "Recent"}, {"cat": "answer-key", "gov": "central", "stateName": "", "title": "SSC CGL 2026 Tier-I - Tentative Answer Key", "org": "Staff Selection Commission (SSC)", "date": "Listed on SSC Answer Key page", "link": "https://ssc.gov.in/home/answer-key", "action": "Check Tier-I response sheet on SSC only. Coaching answer keys are not official.", "status": "Recent"}, {"cat": "answer-key", "gov": "central", "stateName": "", "title": "SSC CHSL 2025 Tier-II - Final Answer Key and Marks", "org": "Staff Selection Commission (SSC)", "date": "Listed on SSC Answer Key page", "link": "https://ssc.gov.in/home/answer-key", "action": "Final key is for marks verification. No challenge is implied.", "status": "Recent"}, {"cat": "answer-key", "gov": "central", "stateName": "", "title": "UPSC Answer Keys - ESE, IES-ISS, NDA (I) 2026", "org": "Union Public Service Commission (UPSC)", "date": "Checked 23 Dec 2026", "link": "https://www.upsc.gov.in/exam-documents/answer-key/", "action": "Download answer key PDFs only from this official UPSC page.", "status": "Official page"}, {"cat": "answer-key", "gov": "central", "stateName": "", "title": "IBPS Answer Key - Official Policy", "org": "IBPS", "date": "Standing FAQ", "link": "https://www.ibps.in/index.php/faq/", "action": "IBPS does not provide answer sheet, question paper or right answer key. Any IBPS answer key PDF is unofficial.", "status": "Important"}, {"cat": "answer-key", "gov": "state", "stateName": "Jharkhand", "title": "JSSC / JPSC Answer Key - Official Websites", "org": "JSSC and JPSC, Jharkhand", "date": "Checked 23 Dec 2026", "link": "https://jssc.jharkhand.gov.in/", "action": "No December 2026 JSSC/JPSC answer key was verified. Wait for the official notice, do not use forwarded PDFs.", "status": "Check official"}, {"cat": "syllabus", "gov": "central", "stateName": "", "title": "SSC CGL 2026 Syllabus and Exam Pattern", "org": "Staff Selection Commission (SSC)", "date": "Notification 21 May 2026", "link": "https://ssc.gov.in/for-candidates/cgl-exam/xsd91hjkshdk92xk", "action": "Tier-I and Tier-II syllabus is in the official notification. Use Examination Syllabus resource on this page.", "status": "Official"}, {"cat": "syllabus", "gov": "central", "stateName": "", "title": "SSC GD Constable Syllabus", "org": "Staff Selection Commission (SSC)", "date": "2026 notification", "link": "https://ssc.gov.in/home/notice-board?notice=osicuszlrfzbqpj54m68w", "action": "Reasoning, GK/GA, Elementary Maths, English/Hindi. GD 2027 notice was not out on 23 Dec 2026, prepare from 2026 notice.", "status": "Official"}, {"cat": "syllabus", "gov": "central", "stateName": "", "title": "SSC CHSL 2026 Syllabus and Typing Pattern", "org": "Staff Selection Commission (SSC)", "date": "Notification 7 Sep 2026", "link": "https://ssc.gov.in/home/notice-board?notice=osicuszlrfzbqpj54m68w", "action": "Tier-I English, Intelligence, Quant, GA. Tier-II includes computer and typing/skill test as per post.", "status": "Official"}, {"cat": "syllabus", "gov": "central", "stateName": "", "title": "UPSC NDA and Naval Academy (I) 2027 Syllabus", "org": "Union Public Service Commission (UPSC)", "date": "2 Dec 2026", "link": "https://www.upsc.gov.in/exam-notification/", "action": "Syllabus is Appendix-I of the notification: Mathematics 300 marks and General Ability Test 600 marks.", "status": "New"}, {"cat": "syllabus", "gov": "central", "stateName": "", "title": "UPSC CDS (I) 2027 Syllabus", "org": "Union Public Service Commission (UPSC)", "date": "2 Dec 2026", "link": "https://www.upsc.gov.in/exam-notification/", "action": "Download CDS (I) 2027 notification from this page. Syllabus is inside the notification.", "status": "New"}, {"cat": "syllabus", "gov": "central", "stateName": "", "title": "RRB NTPC and Group D Level-1 Syllabus", "org": "Railway Recruitment Boards (RRB)", "date": "CEN 06/2026 and 07/2026", "link": "https://rrb.indianrailways.gov.in/bhubaneswar/image/1784273269968syllabus_final.pdf/knowledgecenter", "action": "NTPC: GA, Maths, Reasoning. Level-1: Maths, Reasoning, General Science, GA. Final authority is your CEN.", "status": "Official"}, {"cat": "syllabus", "gov": "central", "stateName": "", "title": "IBPS PO / MT Main Exam Information Handout", "org": "IBPS", "date": "CRP PO/MT-XVI", "link": "https://www.ibps.in/wp-content/uploads/IBPS-MAIN-PO-MT-XV-IH-Eng-2026.pdf", "action": "IBPS publishes test structure and sample questions, not an exhaustive topic syllabus.", "status": "Official"}, {"cat": "syllabus", "gov": "state", "stateName": "Jharkhand", "title": "JPSC Combined Civil Services Syllabus", "org": "Jharkhand Public Service Commission (JPSC)", "date": "Advt. 01/2026", "link": "https://www.jpsc.gov.in/Syllabus.php", "action": "Prelims GS-I and GS-II Jharkhand specific. Mains has 6 papers. Use JPSC syllabus page only.", "status": "Official"}, {"cat": "syllabus", "gov": "state", "stateName": "Jharkhand", "title": "JSSC JILCCE and JTGLCCE Syllabus", "org": "Jharkhand Staff Selection Commission (JSSC)", "date": "Advt. 2026", "link": "https://jssc.jharkhand.gov.in/", "action": "Syllabus is in the advertisement brochure: GS, Jharkhand knowledge, Maths, Science, Mental Ability, Hindi/English and regional language.", "status": "Official"}, {"cat": "admission", "gov": "central", "stateName": "", "title": "CMAT 2027 Application - Last Date Extended", "org": "National Testing Agency (NTA)", "date": "Apply by 23 Dec 2026", "link": "https://nta.ac.in/Download/Notice/Notice_20261220153030.pdf", "action": "Today is the regular last date. Late window with extra fee is 25-28 Dec 2026 as per NTA notice.", "status": "Closing today"}, {"cat": "admission", "gov": "central", "stateName": "", "title": "UPSC NDA and Naval Academy (I) 2027 Application", "org": "Union Public Service Commission (UPSC)", "date": "Last date 24 Dec 2026, 6 PM", "link": "https://www.upsc.gov.in/exam-notification/", "action": "Exam on 11 Apr 2027. Apply immediately, form closes tomorrow.", "status": "Closing soon"}, {"cat": "admission", "gov": "central", "stateName": "", "title": "UPSC CDS (I) 2027 Application", "org": "Union Public Service Commission (UPSC)", "date": "Last date 24 Dec 2026, 6 PM", "link": "https://www.upsc.gov.in/exam-notification/", "action": "Exam on 11 Apr 2027. Apply immediately, form closes tomorrow.", "status": "Closing soon"}, {"cat": "admission", "gov": "central", "stateName": "", "title": "CUET (PG) 2027 Admission Application", "org": "National Testing Agency (NTA)", "date": "Apply by 11 Jan 2027", "link": "https://nta.ac.in/Download/Notice/Notice_20261221224400.pdf", "action": "PG admission entrance. Late fee window 12-15 Jan 2027, exam from 2 Mar 2027.", "status": "Open"}, {"cat": "admission", "gov": "central", "stateName": "", "title": "UPSC CBI (DSP) LDCE 2027 Application", "org": "Union Public Service Commission (UPSC)", "date": "Last date 5 Jan 2027", "link": "https://www.upsc.gov.in/exam-notification/", "action": "Departmental examination only. Check eligibility in the official notice before applying.", "status": "Open"}, {"cat": "admission", "gov": "central", "stateName": "", "title": "JEE (Main) 2027 Session 2 Application", "org": "National Testing Agency (NTA)", "date": "5 Jan to 3 Feb 2027", "link": "https://nta.ac.in/", "action": "Session 1 registration is closed. Session 2 form opens 5 Jan 2027 as per NTA bulletin.", "status": "Upcoming"}, {"cat": "admission", "gov": "state", "stateName": "Jharkhand", "title": "Jharkhand ITI and Polytechnic Admission - Official Status", "org": "DET Jharkhand and JCECEB", "date": "Checked 23 Dec 2026", "link": "https://iti.jharkhand.gov.in", "action": "No Jharkhand ITI or Polytechnic admission was open on 23 Dec 2026. Do not pay any agent, wait for official notice.", "status": "Check official"}, {"cat": "admission", "gov": "state", "stateName": "Uttar Pradesh", "title": "UP Police Constable 2026 Application (2,954 Posts)", "org": "UP Police Recruitment and Promotion Board", "date": "Last date 10 Jan 2027", "link": "https://uppbpb.gov.in/Home/DirectRecruitment?drId=6", "action": "Complete One-Time Registration first, then apply only on the official board website.", "status": "Open"}, {"cat": "documents", "gov": "state", "stateName": "Jharkhand", "title": "Jharkhand Caste, Domicile, Income and EWS Certificate - JharSewa", "org": "Government of Jharkhand", "date": "Standing service", "link": "https://jharsewa.jharkhand.gov.in/", "action": "Apply online or at Pragya Kendra. For Central jobs, get SDO/DC central-format caste certificate, not only circle-level format.", "status": "Official service"}, {"cat": "documents", "gov": "central", "stateName": "", "title": "SSC Document Verification and Certificate Formats", "org": "Staff Selection Commission (SSC)", "date": "CGL 2026 notification", "link": "https://ssc.gov.in/for-candidates/cgl-exam/xsd91hjkshdk92xk", "action": "Matriculation certificate for date of birth, education certificates, caste/EWS/PwBD in annexed format, photo ID and photos.", "status": "Checklist"}, {"cat": "documents", "gov": "central", "stateName": "", "title": "UPSC Documents - Photo, Signature, ID and Category Certificate", "org": "Union Public Service Commission (UPSC)", "date": "CSE 2026 notification", "link": "https://www.upsc.gov.in/exam-notification/", "action": "Check OBC-NCL/EWS certificate issue-date window in your notice. Outside-window certificate can fail.", "status": "Checklist"}, {"cat": "documents", "gov": "central", "stateName": "", "title": "IBPS Clerk DV Documents at Joining (CRP-CSA-XVI)", "org": "IBPS", "date": "Notification 1 Aug 2026", "link": "https://www.ibps.in/", "action": "Application printout, DOB proof, photo ID, graduation marksheets, local language proof, caste/EWS/PwBD certificates and NOC if employed.", "status": "Checklist"}, {"cat": "documents", "gov": "central", "stateName": "", "title": "NTA Advisory - Update Aadhaar and Category Certificate Before CUET PG", "org": "National Testing Agency (NTA)", "date": "Dec 2026", "link": "https://nta.ac.in/Download/Notice/Notice_20261216132607.pdf", "action": "Fix name or category mismatch in Aadhaar/category certificate before filling the form.", "status": "Important"}, {"cat": "documents", "gov": "state", "stateName": "Bihar", "title": "BPSC 71st CCE DV Documents Checklist", "org": "Bihar Public Service Commission (BPSC)", "date": "DV till 28 Dec 2026", "link": "https://bpsc.bihar.gov.in/", "action": "Carry Mains e-admit card, filled Prapatra-I, application hard copy, originals, self-attested watermark copies, photo ID and 2 photos.", "status": "Live now"}];
/* End category updates */
if(typeof module!=="undefined"&&module.exports){module.exports={evaluate:evaluate,STATE_NAMES:STATE_NAMES,selectedStateName:selectedStateName,inEligibilityScope:inEligibilityScope,ageYears:ageYears,EXAMS:EXAMS,OPENINGS:OPENINGS,matchOpenings:matchOpenings,resultSummary:resultSummary,profileLabels:profileLabels,applyGuideData:applyGuideData,applyGuideHtml:applyGuideHtml,openingDetailHtml:openingDetailHtml,SITE_META:SITE_META,APPLY_STAGES:APPLY_STAGES,CATEGORY_UPDATES:CATEGORY_UPDATES,DOMAIN_CATEGORIES:DOMAIN_CATEGORIES,domainOfOpening:domainOfOpening,normalizeDomainCategory:normalizeDomainCategory};}

function resultSummary(p,res,matched){
  var counts={ok:0,near:0,no:0,verifyOnly:0,closeGap:0,matched:0};
  matched.forEach(function(o){
    counts[o.status]++;
    if(o.verifyOnly)counts.verifyOnly++;
    else if(o.status==="near")counts.closeGap++;
  });
  counts.matched=counts.ok;
  var rank=function(o){return o.status==="ok"?(o.verifyOnly?1:0):o.status==="near"?2:3;};
  var top=matched.filter(function(o){return o.status!=="no";}).slice()
    .sort(function(a,b){return rank(a)-rank(b)||new Date(a.expires)-new Date(b.expires);}).slice(0,3);
  var gaps=[];
  matched.filter(function(o){return o.status==="near";}).forEach(function(o){o.reasons.forEach(function(r){
    if(hasRealGap([r])&&gaps.length<5&&gaps.indexOf(o.name+": "+r)<0)gaps.push(o.name+": "+r);
  });});
  if(!gaps.length&&counts.matched)gaps.push("You are eligible for "+counts.matched+" opening"+(counts.matched===1?"":"s")+". Before applying, verify subject, marks, experience and documents in the official notification.");
  if(!gaps.length)res.forEach(function(r){if(r.status!=="ok"&&gaps.length<3)gaps.push(r.name+": "+r.next);});
  if(!gaps.length)gaps.push("Apply through the official website before the deadline and start preparing.");
  return {counts:counts,top:top,gaps:gaps};
}
function profileLabels(p){
  var edu={"9":"Below 10th","10":"10th Pass","12":"12th Pass","13:iti":"ITI","14:diploma":"Diploma","15":"Graduate","16:btech":"B.Tech / B.E.","16:mbbs":"MBBS / BDS","16:bed":"B.Ed","17:ca":"CA / CMA / CS","17":"Post Graduate / Master","18":"M.Phil","19":"PhD"};
  var states=STATE_NAMES;
  var layouts={none:"Typing: learning",mangal:"Hindi Mangal",krutidev:"Hindi KrutiDev",remington:"Hindi Remington",english:"English typing"};
  var ageNow=ageYears(p.dob,new Date());var out=[p.gender==="M"?"Male":"Female",ageNow===null?"Age not entered":"Age "+ageNow.toFixed(1)+" years",p.category,edu[p.eduKey||String(p.education)]||"Graduate",states[p.state]||"Other State"];
  if(p.height)out.push("Height "+p.height+" cm");
  if(p.gender==="M"&&p.chest)out.push("Chest "+p.chest+" cm");
  out.push((layouts[p.typingLayout]||"Typing: learning")+(p.typingWpm?" "+p.typingWpm+" wpm":""));
  return out;
}
