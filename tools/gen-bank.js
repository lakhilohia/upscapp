/* RailLaw Arena – question bank GENERATOR (build tool, not loaded by the site).
   Run: node tools/build-bank.js  → writes the static file js/bank.js
   Builds ~10,000 MCQs in the browser from verified fact tables (bare-act section maps,
   Constitution Article/Part/Schedule maps, Act years, railway GK) and computed
   Maths & Reasoning templates (answers calculated, never typed by hand).
   Output: window.CLA_GEN = [[subject, question, [A,B,C,D], correctIndex, explanation], …] */
(function(){
"use strict";
const TARGET=10000-(window.CLA_SEED||[]).filter(q=>q[0]!=="ca").length; /* 10,000 static non-current-affairs MCQs in total */
let S=20261203;const R=()=>(S=(Math.imul(S,1103515245)+12345)>>>0)/4294967296;
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)), pick=a=>a[Math.floor(R()*a.length)];
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const OUT=[],SEEN=new Set();let PRI=0;
const INR=n=>"₹"+Number(n).toLocaleString("en-IN",{maximumFractionDigits:2});
const fx=n=>Number.isInteger(n)?String(n):String(+n.toFixed(2));
function add(s,q,ok,wr,e){const w=[...new Set(wr.map(String))].filter(x=>x!==String(ok));if(w.length<3)return false;
  if(SEEN.has(q))return false;const o=shuf([String(ok),...shuf(w).slice(0,3)]);
  OUT.push([s,q,o,o.indexOf(String(ok)),e,PRI]);SEEN.add(q);return true;}
/* exam-style matching (RRB/UPSC "consider the following pairs") – every stem lists its own pairs, so no two questions read the same */
const COMBOS=[["1 only",[1]],["2 only",[2]],["3 only",[3]],["1 and 2 only",[1,2]],["2 and 3 only",[2,3]],["1 and 3 only",[1,3]],["1, 2 and 3",[1,2,3]],["None of the above",[]]];
const HOWMANY=["None","Only one","Only two","All three"];
function match(s,ctx,rows,n){if(rows.length<4)return;PRI=1;
  for(let r=0;r<n*rows.length;r++){const idx=shuf(rows.map((_,j)=>j)).slice(0,3);
    const pairs=idx.map(j=>{if(R()<.5)return [rows[j][0],rows[j][1],true,rows[j][1]];const alt=rows.filter(x=>x[1]!==rows[j][1]);if(!alt.length)return [rows[j][0],rows[j][1],true,rows[j][1]];
      return [rows[j][0],pick(alt)[1],false,rows[j][1]];});
    const okIdx=pairs.map((p,i)=>p[2]?i+1:0).filter(Boolean);const list=pairs.map((p,i)=>`${i+1}. ${p[0]} – ${p[1]}`).join("\n");
    const ex=pairs.map((p,i)=>`${i+1}. ${p[0]} – ${p[1]} ${p[2]?"✓ correct":"✗ wrong (correct: "+p[3]+")"}`).join("\n");
    if(R()<.6){const right=COMBOS.find(c=>c[1].join()===okIdx.join())[0];
      add(s,`Consider the following pairs (${ctx}):\n${list}\nWhich of the pairs given above is/are correctly matched?`,right,COMBOS.map(c=>c[0]),ex);}
    else add(s,`Consider the following pairs (${ctx}):\n${list}\nHow many of the above pairs are correctly matched?`,HOWMANY[okIdx.length],HOWMANY,ex);}
  PRI=0;}
const others=(arr,i,k)=>shuf(arr.filter((x,j)=>j!==i&&x!==arr[i])).slice(0,k);

/* ---------- 1. Bare-act section maps ---------- */
const ACTS=[
["rly","Railways Act, 1989",[
["Section 93","General responsibility of railway administration as carrier of goods"],["Section 100","Responsibility as carrier of luggage"],
["Section 106","Notice of claim for compensation and refund of overcharge"],["Section 123","Definitions for Chapter XIII (accident, untoward incident, dependant)"],
["Section 124","Extent of liability in case of train accidents"],["Section 124A","Compensation on account of untoward incidents"],
["Section 125","Application for compensation"],["Section 137","Fraudulently travelling or attempting to travel without proper pass or ticket"],
["Section 138","Levy of excess charge and fare for travelling without proper pass or ticket"],["Section 141","Needlessly interfering with means of communication in a train"],
["Section 145","Drunkenness or nuisance"],["Section 147","Trespass and refusal to desist from trespass"],
["Section 153","Endangering safety of persons travelling by railway by wilful act or omission"],["Section 156","Travelling on roof, step or engine of a train"],
["Section 162","Entering carriage or other place reserved for females"],["Section 164","Unlawfully bringing dangerous goods on a railway"],
["Section 174","Obstructing running of train"],["Section 179","Arrest for offences under certain sections"]]],
["contract","Indian Contract Act, 1872",[
["Section 2(a)","Definition of proposal"],["Section 2(b)","Definition of acceptance (promise)"],["Section 2(d)","Definition of consideration"],
["Section 2(e)","Definition of agreement"],["Section 2(g)","Agreement not enforceable by law is void"],["Section 2(h)","Definition of contract"],
["Section 2(i)","Definition of voidable contract"],["Section 10","What agreements are contracts"],["Section 11","Who are competent to contract"],
["Section 13","Definition of consent"],["Section 14","Definition of free consent"],["Section 15","Definition of coercion"],["Section 16","Definition of undue influence"],
["Section 17","Definition of fraud"],["Section 18","Definition of misrepresentation"],["Section 20","Agreement void where both parties are under mistake as to matter of fact"],
["Section 23","What considerations and objects are lawful"],["Section 25","Agreement without consideration void, unless in writing and registered, etc."],
["Section 26","Agreement in restraint of marriage void"],["Section 27","Agreement in restraint of trade void"],["Section 28","Agreement in restraint of legal proceedings void"],
["Section 29","Agreements void for uncertainty"],["Section 30","Agreements by way of wager void"],["Section 31","Definition of contingent contract"],
["Section 56","Agreement to do impossible act (doctrine of frustration)"],["Section 62","Effect of novation, rescission and alteration of contract"],
["Section 63","Promisee may dispense with or remit performance"],["Section 68","Claim for necessaries supplied to person incapable of contracting"],
["Section 70","Obligation of person enjoying benefit of non-gratuitous act"],["Section 72","Liability of person to whom money is paid or thing delivered by mistake or coercion"],
["Section 73","Compensation for loss or damage caused by breach of contract"],["Section 74","Compensation for breach where penalty is stipulated"],
["Section 124","Definition of contract of indemnity"],["Section 126","Definition of contract of guarantee"],["Section 148","Definition of bailment"],
["Section 151","Care to be taken by bailee"],["Section 172","Definition of pledge"],["Section 182","Definition of agent and principal"]]],
["cpc","Code of Civil Procedure, 1908",[
["Section 9","Courts to try all civil suits unless barred"],["Section 10","Stay of suit (res sub judice)"],["Section 11","Res judicata"],
["Section 15","Court in which suits to be instituted (lowest grade)"],["Section 16","Suits to be instituted where subject-matter (immovable property) is situate"],
["Section 20","Other suits – where defendant resides or cause of action arises"],["Section 26","Institution of suits by plaint"],["Section 27","Summons to defendants"],
["Section 35","Costs"],["Section 35A","Compensatory costs in respect of false or vexatious claims"],["Section 51","Powers of court to enforce execution"],
["Section 60","Property liable to attachment and sale in execution"],["Section 80","Notice before suit against Government or public officer"],
["Section 89","Settlement of disputes outside the court (ADR)"],["Section 96","Appeal from original decree"],["Section 100","Second appeal"],
["Section 104","Orders from which appeal lies"],["Section 113","Reference to High Court"],["Section 114","Review"],["Section 115","Revision"],
["Section 148","Enlargement of time"],["Section 151","Saving of inherent powers of court"],["Section 152","Amendment of judgments, decrees or orders (clerical errors)"],
["Order I","Parties to suits"],["Order II","Frame of suit"],["Order V","Issue and service of summons"],["Order VI","Pleadings generally"],["Order VII","Plaint"],
["Order VIII","Written statement, set-off and counter-claim"],["Order IX","Appearance of parties and consequence of non-appearance"],
["Order XIV","Settlement of issues"],["Order XVIII","Hearing of the suit and examination of witnesses"],["Order XX","Judgment and decree"],
["Order XXI","Execution of decrees and orders"],["Order XXII","Death, marriage and insolvency of parties"],["Order XXIII","Withdrawal and adjustment of suits"],
["Order XXVI","Commissions"],["Order XXXII","Suits by or against minors and persons of unsound mind"],["Order XXXIII","Suits by indigent persons"],
["Order XXXVII","Summary procedure"],["Order XXXVIII","Arrest and attachment before judgment"],["Order XXXIX","Temporary injunctions and interlocutory orders"],
["Order XL","Appointment of receivers"],["Order XLI","Appeals from original decrees"],["Order XLVII","Review"]]],
["cpc","Limitation Act, 1963",[
["Section 3","Bar of limitation (suit after prescribed period to be dismissed)"],["Section 4","Expiry of prescribed period when court is closed"],
["Section 5","Extension of prescribed period in certain cases (sufficient cause)"],["Section 6","Legal disability"],
["Section 12","Exclusion of time in legal proceedings"],["Section 14","Exclusion of time of proceeding bona fide in court without jurisdiction"],
["Section 18","Effect of acknowledgment in writing"],["Section 19","Effect of payment on account of debt"],
["Section 25","Acquisition of easement by prescription"],["Section 27","Extinguishment of right to property"]]],
["cpc","Specific Relief Act, 1963",[
["Section 6","Suit by person dispossessed of immovable property"],["Section 10","Specific performance in respect of contracts"],
["Section 31","When cancellation of instrument may be ordered"],["Section 34","Discretion of court as to declaration of status or right"],
["Section 36","Preventive relief how granted"],["Section 37","Temporary and perpetual injunctions"],["Section 38","Perpetual injunction when granted"],
["Section 39","Mandatory injunctions"],["Section 41","Injunction when refused"]]],
["contract","Transfer of Property Act, 1882",[
["Section 5","Definition of 'transfer of property'"],["Section 6","What may be transferred"],["Section 10","Condition restraining alienation"],
["Section 41","Transfer by ostensible owner"],["Section 43","Transfer by unauthorised person who subsequently acquires interest (feeding the grant by estoppel)"],
["Section 52","Transfer of property pending suit (lis pendens)"],["Section 53","Fraudulent transfer"],["Section 53A","Part performance"],
["Section 54","Sale defined"],["Section 58","Mortgage defined (kinds of mortgages)"],["Section 105","Lease defined"],["Section 106","Duration of certain leases in absence of written contract"],
["Section 118","Exchange defined"],["Section 122","Gift defined"],["Section 130","Transfer of actionable claim"]]],
["contract","Arbitration and Conciliation Act, 1996",[
["Section 7","Arbitration agreement"],["Section 8","Power to refer parties to arbitration where there is an arbitration agreement"],
["Section 9","Interim measures by court"],["Section 11","Appointment of arbitrators"],["Section 12","Grounds for challenge of arbitrator"],
["Section 16","Competence of arbitral tribunal to rule on its jurisdiction"],["Section 17","Interim measures ordered by arbitral tribunal"],
["Section 29A","Time limit for arbitral award"],["Section 31","Form and contents of arbitral award"],["Section 34","Application for setting aside arbitral award"],
["Section 36","Enforcement of award"],["Section 37","Appealable orders"]]],
["labour","Industrial Disputes Act, 1947",[
["Section 2(j)","Definition of industry"],["Section 2(k)","Definition of industrial dispute"],["Section 2(s)","Definition of workman"],
["Section 2(oo)","Definition of retrenchment"],["Section 2A","Dismissal etc. of individual workman deemed industrial dispute"],
["Section 9A","Notice of change in conditions of service"],["Section 10","Reference of disputes to Boards, Courts or Tribunals"],
["Section 11A","Powers of Labour Court/Tribunal to give relief in case of discharge or dismissal"],
["Section 17B","Payment of full wages to workman pending proceedings in higher courts"],["Section 22","Prohibition of strikes and lock-outs in public utility services"],
["Section 25F","Conditions precedent to retrenchment of workmen"],["Section 25G","Procedure for retrenchment (last come, first go)"],
["Section 25N","Conditions precedent to retrenchment in establishments of 100 or more workmen"],["Section 25O","Procedure for closing down an undertaking"],
["Section 33","Conditions of service to remain unchanged during pendency of proceedings"],["Section 33C","Recovery of money due from an employer"]]],
["admin","Right to Information Act, 2005",[
["Section 2(f)","Definition of information"],["Section 2(h)","Definition of public authority"],["Section 4","Obligations of public authorities (proactive disclosure)"],
["Section 6","Request for obtaining information"],["Section 7","Disposal of request (within 30 days)"],["Section 8","Exemption from disclosure of information"],
["Section 11","Third party information"],["Section 12","Constitution of Central Information Commission"],["Section 19","Appeal"],
["Section 20","Penalties"],["Section 24","Act not to apply to certain organisations"]]],
["admin","Consumer Protection Act, 2019",[
["Section 2(7)","Definition of consumer"],["Section 2(47)","Definition of unfair trade practice"],["Section 10","Establishment of Central Consumer Protection Authority"],
["Section 34","Jurisdiction of District Commission"],["Section 41","Appeal against order of District Commission"],["Section 47","Jurisdiction of State Commission"],
["Section 58","Jurisdiction of National Commission"],["Section 69","Limitation period (two years)"],["Section 74","Establishment of consumer mediation cell"]]],
["crim","Bharatiya Nyaya Sanhita, 2023",[
["Section 4","Punishments (including community service)"],["Section 63","Rape"],["Section 64","Punishment for rape"],
["Section 69","Sexual intercourse by employing deceitful means"],["Section 74","Assault or criminal force to woman with intent to outrage her modesty"],
["Section 79","Word, gesture or act intended to insult modesty of a woman"],["Section 80","Dowry death"],["Section 85","Cruelty by husband or relative of husband"],
["Section 100","Culpable homicide"],["Section 101","Murder"],["Section 103","Punishment for murder"],["Section 105","Punishment for culpable homicide not amounting to murder"],
["Section 106","Causing death by negligence"],["Section 108","Abetment of suicide"],["Section 109","Attempt to murder"],["Section 111","Organised crime"],
["Section 113","Terrorist act"],["Section 115","Voluntarily causing hurt"],["Section 117","Voluntarily causing grievous hurt"],["Section 137","Kidnapping"],
["Section 147","Waging war against the Government of India"],["Section 152","Act endangering sovereignty, unity and integrity of India"],
["Section 303","Theft"],["Section 308","Extortion"],["Section 309","Robbery"],["Section 310","Dacoity"],["Section 314","Dishonest misappropriation of property"],
["Section 316","Criminal breach of trust"],["Section 318","Cheating"],["Section 324","Mischief"],["Section 329","Criminal trespass and house-trespass"],
["Section 351","Criminal intimidation"],["Section 356","Defamation"]]],
["crim","Bharatiya Nagarik Suraksha Sanhita, 2023",[
["Section 35","When police may arrest without warrant"],["Section 107","Attachment, forfeiture or restoration of property (proceeds of crime)"],
["Section 144","Order for maintenance of wives, children and parents"],["Section 173","Information in cognizable cases (FIR, zero FIR, e-FIR)"],
["Section 183","Recording of confessions and statements by Magistrate"],["Section 187","Procedure when investigation cannot be completed in 24 hours"],
["Section 193","Report of police officer on completion of investigation"],["Section 356","Inquiry, trial or judgment in absentia of proclaimed offender"],
["Section 398","Witness protection scheme"],["Section 478","Bail in bailable offences"],["Section 479","Maximum period for which undertrial prisoner can be detained"],
["Section 480","Bail in non-bailable offences"],["Section 482","Direction for grant of bail to person apprehending arrest (anticipatory bail)"],
["Section 528","Saving of inherent powers of High Court"]]],
["crim","Bharatiya Sakshya Adhiniyam, 2023",[
["Section 22","Confession caused by inducement, threat, coercion or promise"],["Section 23","Confession to police officer"],
["Section 26","Statements by persons who are dead or cannot be found (incl. dying declaration)"],["Section 57","Primary evidence"],["Section 58","Secondary evidence"],
["Section 63","Admissibility of electronic records"],["Section 104","Burden of proof"],["Section 124","Who may testify (competency of witnesses)"]]]
];
const OLD={"Bharatiya Nyaya Sanhita, 2023":"replaced the IPC, 1860","Bharatiya Nagarik Suraksha Sanhita, 2023":"replaced the CrPC, 1973","Bharatiya Sakshya Adhiniyam, 2023":"replaced the Indian Evidence Act, 1872"};
function actQs(){for(const [s,act,rows] of ACTS){const secs=rows.map(r=>r[0]),tops=rows.map(r=>r[1]);rows.forEach(([sec,top],i)=>{
  const note=OLD[act]?` (The ${act.split(",")[0]} ${OLD[act]}; in force from 1 July 2024.)`:"";
  add(s,`Under the ${act}, ${sec} deals with:`,top,others(tops,i,6),`${sec} of the ${act}: ${top}.${note}`);
  add(s,`Which provision of the ${act} deals with “${top}”?`,sec,others(secs,i,6),`${top} → ${sec}, ${act}.${note}`);});}}

/* ---------- 2. Constitution ---------- */
const ART=[["12","Definition of 'the State' for Part III"],["13","Laws inconsistent with or in derogation of Fundamental Rights"],["14","Equality before law and equal protection of laws"],
["15","Prohibition of discrimination on grounds of religion, race, caste, sex or place of birth"],["16","Equality of opportunity in matters of public employment"],["17","Abolition of untouchability"],
["18","Abolition of titles"],["19","Protection of certain rights regarding freedom of speech, assembly, association, movement, residence and profession"],["20","Protection in respect of conviction for offences"],
["21","Protection of life and personal liberty"],["21A","Right to education (children of 6–14 years)"],["22","Protection against arrest and detention in certain cases"],
["23","Prohibition of traffic in human beings and forced labour"],["24","Prohibition of employment of children in factories etc."],["25","Freedom of conscience and free profession, practice and propagation of religion"],
["26","Freedom to manage religious affairs"],["27","Freedom as to payment of taxes for promotion of any particular religion"],["28","Freedom as to attendance at religious instruction in certain educational institutions"],
["29","Protection of interests of minorities (language, script, culture)"],["30","Right of minorities to establish and administer educational institutions"],["32","Remedies for enforcement of Fundamental Rights (Supreme Court writs)"],
["39A","Equal justice and free legal aid"],["40","Organisation of village panchayats"],["41","Right to work, to education and to public assistance in certain cases"],["43","Living wage etc. for workers"],
["44","Uniform civil code for the citizens"],["45","Early childhood care and education for children below six years"],["47","Duty to raise the level of nutrition and standard of living and improve public health"],
["48","Organisation of agriculture and animal husbandry"],["48A","Protection and improvement of environment and safeguarding of forests and wild life"],["49","Protection of monuments and places and objects of national importance"],
["50","Separation of judiciary from executive"],["51","Promotion of international peace and security"],["51A","Fundamental duties"],["52","The President of India"],["53","Executive power of the Union"],
["54","Election of President"],["56","Term of office of President"],["61","Procedure for impeachment of the President"],["63","The Vice-President of India"],["72","Power of President to grant pardons etc."],
["74","Council of Ministers to aid and advise President"],["76","Attorney-General for India"],["79","Constitution of Parliament"],["80","Composition of the Council of States (Rajya Sabha)"],
["81","Composition of the House of the People (Lok Sabha)"],["85","Sessions of Parliament, prorogation and dissolution"],["93","Speaker and Deputy Speaker of the House of the People"],
["105","Powers, privileges etc. of the Houses of Parliament and of members"],["108","Joint sitting of both Houses in certain cases"],["110","Definition of 'Money Bills'"],
["112","Annual financial statement (Budget)"],["123","Power of President to promulgate Ordinances during recess of Parliament"],["124","Establishment and constitution of Supreme Court"],
["129","Supreme Court to be a court of record"],["131","Original jurisdiction of the Supreme Court"],["136","Special leave to appeal by the Supreme Court"],["137","Review of judgments or orders by the Supreme Court"],
["141","Law declared by Supreme Court to be binding on all courts"],["142","Enforcement of decrees and orders of Supreme Court (complete justice)"],["143","Power of President to consult Supreme Court (advisory jurisdiction)"],
["148","Comptroller and Auditor-General of India"],["153","Governors of States"],["155","Appointment of Governor"],["161","Power of Governor to grant pardons etc."],["165","Advocate-General for the State"],
["213","Power of Governor to promulgate Ordinances"],["214","High Courts for States"],["217","Appointment and conditions of the office of a Judge of a High Court"],["226","Power of High Courts to issue certain writs"],
["227","Power of superintendence over all courts by the High Court"],["233","Appointment of district judges"],["249","Power of Parliament to legislate on a State List matter in the national interest"],
["262","Adjudication of disputes relating to waters of inter-State rivers"],["263","Inter-State Council"],["265","Taxes not to be imposed save by authority of law"],["266","Consolidated Funds and public accounts of India and of the States"],
["267","Contingency Fund"],["280","Finance Commission"],["300","Suits and proceedings by or against the Government"],["300A","Persons not to be deprived of property save by authority of law"],
["301","Freedom of trade, commerce and intercourse"],["309","Recruitment and conditions of service of persons serving the Union or a State"],["310","Tenure of office of persons serving the Union or a State (doctrine of pleasure)"],
["311","Dismissal, removal or reduction in rank of persons employed in civil capacities"],["312","All-India Services"],["315","Public Service Commissions for the Union and for the States"],["323A","Administrative tribunals"],
["323B","Tribunals for other matters"],["324","Superintendence, direction and control of elections vested in Election Commission"],["326","Elections on the basis of adult suffrage"],
["330","Reservation of seats for SCs and STs in the House of the People"],["338","National Commission for Scheduled Castes"],["338A","National Commission for Scheduled Tribes"],
["338B","National Commission for Backward Classes"],["343","Official language of the Union"],["350A","Facilities for instruction in mother-tongue at primary stage"],["351","Directive for development of the Hindi language"],
["352","Proclamation of Emergency"],["356","Provisions in case of failure of constitutional machinery in States"],["360","Provisions as to financial emergency"],["361","Protection of President and Governors and Rajpramukhs"],
["368","Power of Parliament to amend the Constitution and procedure therefor"]];
const PARTS=[["I","The Union and its Territory",1,4],["II","Citizenship",5,11],["III","Fundamental Rights",12,35],["IV","Directive Principles of State Policy",36,51],
["V","The Union",52,151],["VI","The States",152,237],["VIII","The Union Territories",239,242],["IX","The Panchayats",243,243],["X","The Scheduled and Tribal Areas",244,244],
["XI","Relations between the Union and the States",245,263],["XII","Finance, Property, Contracts and Suits",264,300],["XIII","Trade, Commerce and Intercourse within the territory of India",301,307],
["XIV","Services under the Union and the States",308,323],["XV","Elections",324,329],["XVI","Special provisions relating to certain classes",330,342],["XVII","Official Language",343,351],
["XVIII","Emergency Provisions",352,360],["XIX","Miscellaneous",361,367],["XX","Amendment of the Constitution",368,368],["XXI","Temporary, Transitional and Special Provisions",369,392],
["XXII","Short title, commencement, authoritative text in Hindi and repeals",393,395]];
const REPEALED=new Set([31,238,242,278,291,306,314,362,370]);for(let i=379;i<=391;i++)REPEALED.add(i);
const SCH=[["First Schedule","Names of States and Union territories and their territories"],["Second Schedule","Emoluments, allowances and privileges of President, Governors, Judges, CAG etc."],
["Third Schedule","Forms of oaths or affirmations"],["Fourth Schedule","Allocation of seats in the Council of States (Rajya Sabha)"],["Fifth Schedule","Administration and control of Scheduled Areas and Scheduled Tribes"],
["Sixth Schedule","Administration of tribal areas in Assam, Meghalaya, Tripura and Mizoram"],["Seventh Schedule","Union List, State List and Concurrent List"],["Eighth Schedule","Languages (22 recognised languages)"],
["Ninth Schedule","Validation of certain Acts and Regulations (land reforms)"],["Tenth Schedule","Disqualification on ground of defection (anti-defection)"],
["Eleventh Schedule","Powers of Panchayats (29 subjects)"],["Twelfth Schedule","Powers of Municipalities (18 subjects)"]];
const AMD=[["1st Amendment (1951)","Added the Ninth Schedule"],["7th Amendment (1956)","Reorganisation of States on linguistic basis"],["24th Amendment (1971)","Affirmed Parliament's power to amend any part including Fundamental Rights"],
["26th Amendment (1971)","Abolished privy purses of former rulers"],["36th Amendment (1975)","Made Sikkim a full-fledged State"],["42nd Amendment (1976)","Added 'Socialist', 'Secular', 'Integrity' to Preamble and Fundamental Duties"],
["44th Amendment (1978)","Removed right to property from Fundamental Rights"],["52nd Amendment (1985)","Added the Tenth Schedule (anti-defection)"],["61st Amendment (1989)","Reduced voting age from 21 to 18 years"],
["69th Amendment (1991)","Special provisions for Delhi as National Capital Territory (Art 239AA)"],["71st Amendment (1992)","Added Konkani, Manipuri and Nepali to Eighth Schedule"],
["73rd Amendment (1992)","Constitutional status to Panchayati Raj institutions"],["74th Amendment (1992)","Constitutional status to urban local bodies (Municipalities)"],
["86th Amendment (2002)","Made elementary education a Fundamental Right (Art 21A)"],["91st Amendment (2003)","Limited size of Council of Ministers to 15% of the House"],
["92nd Amendment (2003)","Added Bodo, Dogri, Maithili and Santhali to Eighth Schedule"],["97th Amendment (2011)","Constitutional status to co-operative societies (Part IXB)"],
["99th Amendment (2014)","National Judicial Appointments Commission (NJAC)"],["100th Amendment (2015)","India–Bangladesh Land Boundary Agreement"],
["101st Amendment (2016)","Introduced Goods and Services Tax (GST)"],["102nd Amendment (2018)","Constitutional status to National Commission for Backward Classes"],
["103rd Amendment (2019)","10% reservation for Economically Weaker Sections (EWS)"],["105th Amendment (2021)","Restored power of States to identify SEBCs"],
["106th Amendment (2023)","One-third reservation for women in Lok Sabha and State Assemblies"]];
function constQs(){const ids=ART.map(a=>"Article "+a[0]),tp=ART.map(a=>a[1]);
  ART.forEach(([n,t],i)=>{add("const",`Article ${n} of the Constitution of India deals with:`,t,others(tp,i,6),`Article ${n}: ${t}.`);
    add("const",`Which Article of the Constitution of India provides for “${t}”?`,"Article "+n,others(ids,i,6),`${t} → Article ${n}.`);});
  const pl=PARTS.map(p=>`Part ${p[0]} – ${p[1]}`);
  for(let n=1;n<=395;n++){if(REPEALED.has(n))continue;const i=PARTS.findIndex(p=>n>=p[2]&&n<=p[3]);if(i<0)continue;
    const near=[i-2,i-1,i+1,i+2,i+3].filter(j=>j>=0&&j<PARTS.length).map(j=>pl[j]);
    add("const",`Article ${n} of the Constitution of India falls in which Part?`,pl[i],near,`Part ${PARTS[i][0]} (${PARTS[i][1]}) covers Articles ${PARTS[i][2]}${PARTS[i][3]>PARTS[i][2]?"–"+PARTS[i][3]:""}${PARTS[i][0]==="IV"?" (51A forms Part IVA)":""}. So Article ${n} lies in Part ${PARTS[i][0]}.`);}
  const sn=SCH.map(s=>s[0]),st=SCH.map(s=>s[1]);
  SCH.forEach(([n,t],i)=>{add("const",`The ${n} of the Constitution of India relates to:`,t,others(st,i,6),`${n}: ${t}.`);add("const",`Which Schedule of the Constitution deals with “${t}”?`,n,others(sn,i,6),`${t} → ${n}.`);});
  const an=AMD.map(a=>a[0]),at=AMD.map(a=>a[1]);
  AMD.forEach(([n,t],i)=>{add("const",`The Constitution ${n}:`,t,others(at,i,6),`${n}: ${t}.`);add("const",`Which Constitutional Amendment: “${t}”?`,n,others(an,i,6),`${t} → ${n}.`);});}

/* ---------- 3. Year of enactment ---------- */
const YEARS=[["rly","Railways Act",1989],["rly","Railway Claims Tribunal Act",1987],["rly","Railway Protection Force Act",1957],["rly","Railway Property (Unlawful Possession) Act",1966],
["rly","Metro Railways (Operation and Maintenance) Act",2002],["contract","Indian Contract Act",1872],["cpc","Code of Civil Procedure",1908],["cpc","Limitation Act",1963],["cpc","Specific Relief Act",1963],
["contract","Transfer of Property Act",1882],["contract","Arbitration and Conciliation Act",1996],["admin","Right to Information Act",2005],["admin","Consumer Protection Act (current)",2019],
["labour","Industrial Disputes Act",1947],["labour","Factories Act",1948],["labour","Minimum Wages Act",1948],["labour","Payment of Wages Act",1936],["labour","Workmen's (Employee's) Compensation Act",1923],
["labour","Trade Unions Act",1926],["labour","Payment of Gratuity Act",1972],["labour","Employees' State Insurance Act",1948],["labour","Employees' Provident Funds and Miscellaneous Provisions Act",1952],
["labour","Maternity Benefit Act",1961],["labour","Contract Labour (Regulation and Abolition) Act",1970],["labour","Payment of Bonus Act",1965],["labour","Industrial Employment (Standing Orders) Act",1946],
["labour","Equal Remuneration Act",1976],["labour","Bonded Labour System (Abolition) Act",1976],["labour","Child and Adolescent Labour (Prohibition and Regulation) Act",1986],["labour","Apprentices Act",1961],
["labour","Code on Wages",2019],["labour","Industrial Relations Code",2020],["labour","Code on Social Security",2020],["labour","Occupational Safety, Health and Working Conditions Code",2020],
["labour","Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act",2013],["crim","Bharatiya Nyaya Sanhita",2023],["crim","Bharatiya Nagarik Suraksha Sanhita",2023],
["crim","Bharatiya Sakshya Adhiniyam",2023],["crim","Indian Penal Code",1860],["crim","Indian Evidence Act",1872],["crim","Code of Criminal Procedure (old)",1973],["crim","Prevention of Corruption Act",1988],
["crim","Protection of Children from Sexual Offences (POCSO) Act",2012],["crim","Juvenile Justice (Care and Protection of Children) Act",2015],["crim","Protection of Women from Domestic Violence Act",2005],
["crim","Dowry Prohibition Act",1961],["crim","Scheduled Castes and Scheduled Tribes (Prevention of Atrocities) Act",1989],["crim","Arms Act",1959],["crim","Narcotic Drugs and Psychotropic Substances Act",1985],
["crim","Prevention of Money-Laundering Act",2002],["crim","Unlawful Activities (Prevention) Act",1967],["crim","Information Technology Act",2000],["contract","Sale of Goods Act",1930],
["contract","Indian Partnership Act",1932],["contract","Negotiable Instruments Act",1881],["contract","Companies Act (current)",2013],["contract","Limited Liability Partnership Act",2008],
["contract","Insolvency and Bankruptcy Code",2016],["contract","Indian Easements Act",1882],["contract","Indian Trusts Act",1882],["contract","Competition Act",2002],["contract","Micro, Small and Medium Enterprises Development Act",2006],
["contract","Commercial Courts Act",2015],["contract","Mediation Act",2023],["contract","Real Estate (Regulation and Development) Act",2016],["contract","SARFAESI Act",2002],
["cpc","Registration Act",1908],["cpc","Indian Stamp Act",1899],["cpc","Court Fees Act",1870],["cpc","Suits Valuation Act",1887],["cpc","Family Courts Act",1984],["cpc","Gram Nyayalayas Act",2008],
["cpc","Indian Succession Act",1925],["cpc","Hindu Marriage Act",1955],["cpc","Hindu Succession Act",1956],["cpc","Special Marriage Act",1954],["cpc","Guardians and Wards Act",1890],
["admin","General Clauses Act",1897],["admin","Legal Services Authorities Act",1987],["admin","Administrative Tribunals Act",1985],["admin","Official Languages Act",1963],["admin","Advocates Act",1961],
["admin","Contempt of Courts Act",1971],["admin","Representation of the People Act",1951],["admin","Lokpal and Lokayuktas Act",2013],["admin","Central Vigilance Commission Act",2003],
["admin","Digital Personal Data Protection Act",2023],["admin","Protection of Human Rights Act",1993],["admin","Commissions of Inquiry Act",1952],["admin","Disaster Management Act",2005],
["admin","Environment (Protection) Act",1986],["admin","Water (Prevention and Control of Pollution) Act",1974],["admin","Air (Prevention and Control of Pollution) Act",1981],["admin","National Green Tribunal Act",2010],
["admin","Wild Life (Protection) Act",1972],["admin","Forest (Conservation) Act",1980],["admin","Indian Forest Act",1927],["admin","Rights of Persons with Disabilities Act",2016],
["admin","Right of Children to Free and Compulsory Education Act",2009],["admin","Public Premises (Eviction of Unauthorised Occupants) Act",1971],["admin","Citizenship Act",1955],
["admin","Motor Vehicles Act",1988],["admin","Electricity Act",2003],["admin","Telecommunications Act",2023],["admin","National Highways Act",1956],
["admin","Right to Fair Compensation and Transparency in Land Acquisition, Rehabilitation and Resettlement Act",2013],["admin","Income-tax Act (old)",1961],["admin","Income-tax Act (new)",2025],
["admin","Central Goods and Services Tax Act",2017],["admin","Mahatma Gandhi National Rural Employment Guarantee Act",2005],["admin","National Food Security Act",2013],["admin","Aadhaar Act",2016],
["admin","Essential Commodities Act",1955],["admin","Food Safety and Standards Act",2006],["admin","Legal Metrology Act",2009],["admin","Copyright Act",1957],["admin","Patents Act",1970],["admin","Trade Marks Act",1999]];
function yearQs(){YEARS.forEach(([s,a,y],i)=>{const w=[y-1,y+1,y-2,y+2,y-3,y+3,y-5,y+5].filter(v=>v<=2026);
  add(s,`The ${a} was enacted in the year:`,y,w,`The ${a} is of ${y}.`);
  const pool=YEARS.filter(x=>x[2]!==y).map(x=>`${x[1]}, ${x[2]}`);const opts=shuf(pool).slice(0,6);
  add(s,`Which of these laws was enacted in ${y}? (choose the correct pair)`,`${a}, ${y}`,opts.map(o=>o.replace(/, \d{4}$/,`, ${y}`)),`${a} – ${y}. The other Acts named belong to different years.`);});}

/* ---------- 4. Railway GK ---------- */
const ZONES=[["Central Railway","Mumbai (CSMT)"],["Eastern Railway","Kolkata (Fairlie Place)"],["East Central Railway","Hajipur"],["East Coast Railway","Bhubaneswar"],
["Northern Railway","New Delhi (Baroda House)"],["North Central Railway","Prayagraj"],["North Eastern Railway","Gorakhpur"],["Northeast Frontier Railway","Maligaon (Guwahati)"],
["North Western Railway","Jaipur"],["Southern Railway","Chennai"],["South Central Railway","Secunderabad"],["South Eastern Railway","Kolkata (Garden Reach)"],
["South East Central Railway","Bilaspur"],["South Western Railway","Hubballi"],["Western Railway","Mumbai (Churchgate)"],["West Central Railway","Jabalpur"]];
const PU=[["Chittaranjan Locomotive Works (CLW)","Chittaranjan, West Bengal"],["Banaras Locomotive Works (BLW)","Varanasi, Uttar Pradesh"],["Integral Coach Factory (ICF)","Chennai, Tamil Nadu"],
["Rail Coach Factory (RCF)","Kapurthala, Punjab"],["Modern Coach Factory (MCF)","Raebareli, Uttar Pradesh"],["Patiala Locomotive Works (PLW)","Patiala, Punjab"],
["Rail Wheel Factory (RWF)","Yelahanka, Bengaluru"],["Rail Wheel Plant (RWP)","Bela, Bihar"],["Research Designs and Standards Organisation (RDSO)","Lucknow, Uttar Pradesh"]];
const RFACT=[["When did the first passenger train in India run (Bori Bunder–Thane)?","16 April 1853",["16 April 1854","15 August 1853","3 February 1925"]],
["The first electric train in India ran on 3 February 1925 between:","Bombay VT and Kurla",["Howrah and Bandel","Madras Beach and Tambaram","Delhi and Agra"]],
["In which year was the separate Railway Budget merged with the Union Budget?","2017",["2014","2016","2019"]],
["The Railway Board was first constituted in:","1905",["1853","1925","1951"]],
["Rail Bhawan, the seat of the Railway Board, is located in:","New Delhi",["Kolkata","Mumbai","Lucknow"]]];
function rlyGk(){const zn=ZONES.map(z=>z[0]),zh=ZONES.map(z=>z[1]);
  ZONES.forEach(([z,h],i)=>{add("ol",`The headquarters of ${z} is at:`,h,others(zh,i,6),`${z} – HQ ${h}.`);add("ol",`${h} is the headquarters of which railway zone?`,z,others(zn,i,6),`${h} → ${z}.`);});
  const pn=PU.map(p=>p[0]),pl=PU.map(p=>p[1]);
  PU.forEach(([p,l],i)=>{add("ol",`${p} is located at:`,l,others(pl,i,6),`${p} – ${l}.`);add("ol",`Which railway unit is located at ${l}?`,p,others(pn,i,6),`${l} → ${p}.`);});
  RFACT.forEach(([q,a,w])=>add("ol",q,a,w,`Answer: ${a}.`));}

/* ---------- 5. Maths (computed) ---------- */
const near=(c,ds)=>ds.map(d=>c+d).filter(v=>v>0&&v!==c);
const numOpts=(c,step)=>{step=step||Math.max(1,Math.round(c*0.1));return near(c,[step,-step,2*step,-2*step,3*step]).map(fx);};
const M=[
()=>{const x=pick([5,10,12,15,20,25,30,35,40,45,50,60,75,80]),N=ri(4,100)*20;const a=N*x/100;if(!Number.isInteger(a))return;
  add("maths",`What is ${x}% of ${N}?`,fx(a),numOpts(a),`Step 1: ${x}% = ${x}/100.\nStep 2: ${N} × ${x}/100 = ${fx(a)}.`);},
()=>{const P=ri(2,40)*500,r=ri(4,15),t=ri(2,6),si=P*r*t/100;if(!Number.isInteger(si))return;
  add("maths",`Find the simple interest on ${INR(P)} at ${r}% per annum for ${t} years.`,INR(si),numOpts(si).map(INR),`Step 1: SI = P × R × T / 100.\nStep 2: ${P} × ${r} × ${t} / 100 = ${INR(si)}.`);},
()=>{const r=pick([5,10,20]),P=(r===5?400:100)*ri(3,60);const A=P*(100+r)*(100+r)/10000,ci=A-P;if(!Number.isInteger(ci))return;
  add("maths",`Find the compound interest on ${INR(P)} for 2 years at ${r}% per annum, compounded annually.`,INR(ci),[P*r*2/100,ci+P*r/100,ci-P*r/200,ci+50].filter(v=>v>0).map(INR),
  `Step 1: Amount = P(1 + R/100)² = ${P} × (${(100+r)/100})² = ${INR(A)}.\nStep 2: CI = Amount − P = ${INR(ci)}.\n(SI would be ${INR(P*r*2/100)}; CI is higher by interest on interest.)`);},
()=>{const cp=ri(5,100)*20,p=pick([5,10,15,20,25,30,40,50]),loss=R()<.35;const sp=cp*(loss?100-p:100+p)/100;if(!Number.isInteger(sp))return;
  add("maths",`An article bought for ${INR(cp)} is sold for ${INR(sp)}. Find the ${loss?"loss":"profit"} per cent.`,p+"%",[p+5,p-5,p+10,Math.round(Math.abs(sp-cp)/sp*100)].filter(v=>v>0&&v!==p).map(v=>v+"%"),
  `Step 1: ${loss?"Loss":"Profit"} = ${INR(Math.abs(sp-cp))}.\nStep 2: % = ${Math.abs(sp-cp)}/${cp} × 100 = ${p}% (always on cost price).`);},
()=>{const n=ri(4,7);const a=Array.from({length:n},()=>ri(10,99));const s=a.reduce((x,y)=>x+y,0);a[n-1]+= (n-s%n)%n;const avg=a.reduce((x,y)=>x+y,0)/n;
  add("maths",`Find the average of ${a.join(", ")}.`,fx(avg),numOpts(avg,ri(1,3)),`Step 1: Sum = ${a.reduce((x,y)=>x+y,0)}.\nStep 2: Average = ${a.reduce((x,y)=>x+y,0)} ÷ ${n} = ${fx(avg)}.`);},
()=>{const v=ri(20,90),t=ri(2,9),d=v*t;add("maths",`A car covers ${d} km in ${t} hours. Find its speed.`,v+" km/h",numOpts(v,5).map(x=>x+" km/h"),`Speed = Distance ÷ Time = ${d} ÷ ${t} = ${v} km/h.`);},
()=>{const v=pick([36,54,72,90,108,126,144]),ms=v*5/18,t=ri(6,30),L=ms*t;
  add("maths",`A train ${L} m long runs at ${v} km/h. In how many seconds will it cross a pole?`,t+" s",numOpts(t,2).map(x=>x+" s"),`Step 1: ${v} km/h = ${v} × 5/18 = ${ms} m/s.\nStep 2: Time = length ÷ speed = ${L} ÷ ${ms} = ${t} s.`);},
()=>{const v=pick([36,54,72,90,108]),ms=v*5/18,t=ri(12,60),tot=ms*t,L=Math.round(tot*ri(35,65)/100/10)*10,P=tot-L;if(P<=0||L<=0)return;
  add("maths",`A train ${L} m long running at ${v} km/h crosses a platform in ${t} seconds. Find the length of the platform.`,P+" m",numOpts(P,ms*2).map(x=>x+" m"),
  `Step 1: Speed = ${v} × 5/18 = ${ms} m/s.\nStep 2: Distance covered = ${ms} × ${t} = ${tot} m (train + platform).\nStep 3: Platform = ${tot} − ${L} = ${P} m.`);},
()=>{const a=ri(4,40),b=ri(a+1,80),t=a*b/(a+b);if(!Number.isInteger(t))return;const pipe=R()<.4;
  add("maths",pipe?`Pipe A can fill a tank in ${a} hours and pipe B in ${b} hours. Both together will fill it in:`:`A can finish a work in ${a} days and B in ${b} days. Working together they will finish it in:`,
  t+(pipe?" hours":" days"),numOpts(t,1).map(x=>x+(pipe?" hours":" days")),`Step 1: One ${pipe?"hour":"day"}'s work = 1/${a} + 1/${b} = ${a+b}/${a*b}.\nStep 2: Time = ${a*b}/${a+b} = ${t} ${pipe?"hours":"days"}.`);},
()=>{const a=ri(2,30),b=ri(a+1,60),t=a*b/(b-a);if(!Number.isInteger(t))return;
  add("maths",`A pipe fills a tank in ${a} hours; a leak empties the full tank in ${b} hours. With the leak, the tank fills in:`,t+" hours",numOpts(t,Math.max(1,Math.round(t/8))).map(x=>x+" hours"),`Net rate = 1/${a} − 1/${b} = ${b-a}/${a*b}.\nTime = ${a*b}/${b-a} = ${t} hours.`);},
()=>{const a=ri(1,9),b=ri(1,9);if(a===b)return;const k=ri(10,400),T=(a+b)*k;
  add("maths",`Divide ${INR(T)} between A and B in the ratio ${a}:${b}. A's share is:`,INR(a*k),[b*k,a*k+k,a*k-k,T-a*k+k].filter(v=>v>0).map(INR),`Step 1: Total parts = ${a+b}; one part = ${T}/${a+b} = ${k}.\nStep 2: A = ${a} × ${k} = ${INR(a*k)}.`);},
()=>{const h=ri(2,25);let m=ri(2,15),n=ri(2,15);const g=(x,y)=>y?g(y,x%y):x;if(m===n||g(m,n)!==1)return;const x=h*m,y=h*n,l=h*m*n;
  if(R()<.5)add("maths",`Find the HCF of ${x} and ${y}.`,h,[h*2,h+1,Math.max(1,h-1),m,n].filter(v=>v!==h),`${x} = ${h} × ${m}, ${y} = ${h} × ${n}; ${m} and ${n} are co-prime, so HCF = ${h}.`);
  else add("maths",`Find the LCM of ${x} and ${y}.`,l,[x*y,l*2,l+h,l-h].filter(v=>v>0&&v!==l),`HCF = ${h}. LCM = (${x} × ${y}) ÷ HCF = ${x*y} ÷ ${h} = ${l}.`);},
()=>{const mp=ri(5,150)*20,d=pick([5,10,12,15,20,25,30,40]),sp=mp*(100-d)/100;if(!Number.isInteger(sp))return;
  add("maths",`The marked price of an item is ${INR(mp)}. After a discount of ${d}%, the selling price is:`,INR(sp),[mp*d/100,sp+mp*5/100,sp-mp*5/100,mp].filter(v=>v>0&&v!==sp).map(INR),`SP = MP × (100 − ${d})/100 = ${mp} × ${(100-d)/100} = ${INR(sp)}.`);},
()=>{const d1=pick([10,15,20,25,30]),d2=pick([5,10,15,20,25]);const n=d1+d2-d1*d2/100;
  add("maths",`Two successive discounts of ${d1}% and ${d2}% are equivalent to a single discount of:`,fx(n)+"%",[d1+d2,n+2.5,n-2.5,n+5].filter(v=>v>0&&v!==n).map(v=>fx(v)+"%"),`Single discount = a + b − ab/100 = ${d1} + ${d2} − ${d1*d2}/100 = ${fx(n)}%.`);},
()=>{const n=ri(11,99);add("maths",`Find the square root of ${n*n}.`,n,[n+1,n-1,n+2,n-2,n+10],`${n} × ${n} = ${n*n}, so √${n*n} = ${n}.`);},
()=>{const n=ri(3,30);add("maths",`Find the cube root of ${n**3}.`,n,[n+1,n-1,n+2,n-2].filter(v=>v>0),`${n} × ${n} × ${n} = ${n**3}, so ∛${n**3} = ${n}.`);},
()=>{const a=ri(12,99),b=ri(3,25),c=ri(10,500),d=ri(5,200),v=a*b+c-d;
  add("maths",`Simplify: ${a} × ${b} + ${c} − ${d}`,v,[v+10,v-10,a*(b+c)-d,v+d*2].filter(v2=>v2!==v),`BODMAS: multiplication first.\nStep 1: ${a} × ${b} = ${a*b}.\nStep 2: ${a*b} + ${c} − ${d} = ${v}.`);},
()=>{const b=ri(2,99),e=ri(11,99);let u=1;for(let i=0;i<e;i++)u=(u*b)%10;const ul=b%10;
  add("maths",`What is the unit digit of ${b}^${e}?`,u,[0,1,2,3,4,5,6,7,8,9].filter(x=>x!==u),`Unit digit depends only on ${ul}. Powers of ${ul} repeat their last digit in a cycle of ${[0,1,5,6].includes(ul)?1:[4,9].includes(ul)?2:4}.\nWorking it through, ${ul}^${e} ends in ${u}.`);},
()=>{const a=ri(5,100)*10,p=pick([5,10,15,20,25,30,40,50,60,75]),b=a*(100+p)/100;if(!Number.isInteger(b))return;
  add("maths",`The price of an item rises from ${INR(a)} to ${INR(b)}. The percentage increase is:`,p+"%",[p+5,p-5,Math.round((b-a)/b*100),p+10].filter(v=>v>0&&v!==p).map(v=>v+"%"),`Increase = ${b-a}. % increase = ${b-a}/${a} × 100 = ${p}% (on the original price).`);},
()=>{const h=ri(1,12),m=pick([0,10,15,20,25,30,35,40,45,50]);let ang=Math.abs(30*(h%12)-5.5*m);if(ang>180)ang=360-ang;
  add("reason",`What is the angle between the hour and minute hands of a clock at ${h}:${String(m).padStart(2,"0")}?`,fx(ang)+"°",[ang+5,Math.abs(ang-5),ang+30,Math.abs(360-ang)].filter(v=>v!==ang&&v<=360).map(v=>fx(v)+"°"),
  `Angle = |30H − 5.5M| = |30×${h%12} − 5.5×${m}| = ${fx(Math.abs(30*(h%12)-5.5*m))}°${Math.abs(30*(h%12)-5.5*m)>180?"; take 360 − that":""} = ${fx(ang)}°.`);},
()=>{const s=ri(1,60),d=ri(2,15),t=Array.from({length:5},(_,i)=>s+i*d),nx=s+5*d;add("reason",`Find the next number in the series: ${t.join(", ")}, ?`,nx,[nx+d,nx-1,nx+1,nx+2*d],`Each term increases by ${d}. ${t[4]} + ${d} = ${nx}.`);},
()=>{const s=ri(1,9),r=pick([2,3]),t=Array.from({length:5},(_,i)=>s*r**i),nx=s*r**5;add("reason",`Find the next number in the series: ${t.join(", ")}, ?`,nx,[nx+s,nx-s*r,t[4]+t[3],nx*2].filter(v=>v!==nx),`Each term is multiplied by ${r}. ${t[4]} × ${r} = ${nx}.`);},
()=>{const k=ri(1,10),st=ri(1,12),t=Array.from({length:5},(_,i)=>(st+i)**2+k),nx=(st+5)**2+k;add("reason",`Find the next number in the series: ${t.join(", ")}, ?`,nx,[nx+1,nx-1,nx+2*(st+5),(st+5)**2],`Pattern: n² + ${k} for n = ${st}, ${st+1}, … ${st+4}. Next: ${st+5}² + ${k} = ${nx}.`);},
()=>{const W=["CAT","DOG","SUN","LAW","RAIL","BOOK","DESK","COURT","JUDGE","TRAIN","TRACK","CODE","CASE","FACT","BAIL","WRIT","DEED","LEASE","PLEA","ORDER","SEAL","FILE","NOTE","PAGE","RULE","FORM","GOLD","CLAIM","TRUST","ROUTE","SIGNAL","COACH","ENGINE","TICKET","STATION","PLATFORM","APPEAL","SUIT","DECREE","WARRANT","SUMMON","CHARGE","TRIAL","PROOF","OATH","VOTE","BENCH","JURY","CLERK","AGENT"];
  const w1=pick(W),w2=pick(W);if(w1===w2)return;const k=pick([1,2,3,-1,-2]);const sh=(w,k)=>w.replace(/[A-Z]/g,c=>String.fromCharCode((c.charCodeAt(0)-65+k+26)%26+65));
  add("reason",`In a certain code, ${w1} is written as ${sh(w1,k)}. How is ${w2} written in that code?`,sh(w2,k),[sh(w2,k+1),sh(w2,k-1),sh(w2,-k),w2.split("").reverse().join("")].filter(x=>x!==sh(w2,k)),
  `Each letter is moved ${Math.abs(k)} place${Math.abs(k)>1?"s":""} ${k>0?"forward":"backward"} (${w1[0]}→${sh(w1,k)[0]}). Applying the same to ${w2}: ${sh(w2,k)}.`);},
()=>{const n=ri(1,26),L=String.fromCharCode(64+n),fromR=R()<.5;const pos=fromR?27-n:n;
  add("reason",`Which letter is ${pos}${["th","st","nd","rd"][(pos%10<4&&Math.floor(pos/10)!==1)?pos%10:0]} from the ${fromR?"right":"left"} end of the English alphabet?`,L,[1,-1,2,-2,13].map(d=>String.fromCharCode(64+((n-1+d+26)%26)+1)),
  fromR?`Position from left = 27 − ${pos} = ${n} → ${L}.`:`Letter number ${n} from A is ${L}.`);},
()=>{const k=pick([2,3]);const S2=ri(5,20),F2=k*S2,ago=ri(2,Math.min(S2-1,10));const Fn=F2+ago,Sn=S2+ago;
  add("maths",`${ago} years ago, a father was ${k} times as old as his son. If the son is ${Sn} years old now, how old is the father now?`,Fn,[F2,Fn+ago,k*Sn,Fn-1].filter(v=>v!==Fn&&v>0),`Son ${ago} years ago = ${Sn} − ${ago} = ${S2}.\nFather then = ${k} × ${S2} = ${F2}.\nFather now = ${F2} + ${ago} = ${Fn}.`);}
];

/* ---------- 6. Generic fact tables (GA, Computer, General Science) ---------- */
/* tbl: forward "label → value" and reverse "value → label" (reverse skipped when value is shared) */
function tbl(s,rows,fwd,rev,ctx,rounds){const L=rows.map(r=>r[0]),V=rows.map(r=>r[1]);
  rows.forEach(([l,v,W],i)=>{add(s,fwd(l),v,W||shuf([...new Set(V.filter(x=>x!==v))]).slice(0,6),`${l} – ${v}.`);
    if(rev&&V.filter(x=>x===v).length===1)add(s,rev(v),l,L.filter((x,j)=>V[j]!==v).sort(()=>R()-.5).slice(0,6),`${v} – ${l}.`);});
  if(ctx)match(s,ctx,rows,rounds||4);}
const GK={
capitals:[["Arunachal Pradesh","Itanagar"],["Assam","Dispur"],["Bihar","Patna"],["Chhattisgarh","Raipur"],["Goa","Panaji"],["Gujarat","Gandhinagar"],["Himachal Pradesh","Shimla"],["Jharkhand","Ranchi"],["Karnataka","Bengaluru"],["Kerala","Thiruvananthapuram"],["Madhya Pradesh","Bhopal"],["Maharashtra","Mumbai"],["Manipur","Imphal"],["Meghalaya","Shillong"],["Mizoram","Aizawl"],["Nagaland","Kohima"],["Odisha","Bhubaneswar"],["Rajasthan","Jaipur"],["Sikkim","Gangtok"],["Tamil Nadu","Chennai"],["Telangana","Hyderabad"],["Tripura","Agartala"],["Uttar Pradesh","Lucknow"],["West Bengal","Kolkata"]],
dances:[["Bharatanatyam","Tamil Nadu"],["Kathakali","Kerala"],["Mohiniyattam","Kerala"],["Kuchipudi","Andhra Pradesh"],["Odissi","Odisha"],["Manipuri","Manipur"],["Sattriya","Assam"],["Kathak","Uttar Pradesh"]],
countries:[["Japan","Tokyo"],["China","Beijing"],["United States","Washington, D.C."],["United Kingdom","London"],["France","Paris"],["Germany","Berlin"],["Russia","Moscow"],["Nepal","Kathmandu"],["Bhutan","Thimphu"],["Bangladesh","Dhaka"],["Pakistan","Islamabad"],["Myanmar","Naypyidaw"],["Afghanistan","Kabul"],["Australia","Canberra"],["Canada","Ottawa"],["Brazil","Brasília"],["Argentina","Buenos Aires"],["Egypt","Cairo"],["Saudi Arabia","Riyadh"],["United Arab Emirates","Abu Dhabi"],["Iran","Tehran"],["Iraq","Baghdad"],["Turkey","Ankara"],["Italy","Rome"],["Spain","Madrid"],["Thailand","Bangkok"],["Malaysia","Kuala Lumpur"],["South Korea","Seoul"],["Maldives","Malé"],["Kenya","Nairobi"],["Mexico","Mexico City"],["Switzerland","Bern"],["Sweden","Stockholm"],["Norway","Oslo"],["Vietnam","Hanoi"],["Philippines","Manila"],["Poland","Warsaw"],["Ukraine","Kyiv"],["Nigeria","Abuja"],["Peru","Lima"],["Portugal","Lisbon"]],
currency:[["Japan","Yen"],["China","Renminbi (Yuan)"],["United Kingdom","Pound sterling"],["Russia","Rouble"],["Bhutan","Ngultrum"],["Bangladesh","Taka"],["Myanmar","Kyat"],["Afghanistan","Afghani"],["Brazil","Real"],["Saudi Arabia","Riyal"],["United Arab Emirates","Dirham"],["Turkey","Lira"],["Thailand","Baht"],["Malaysia","Ringgit"],["South Korea","Won"],["Maldives","Rufiyaa"],["Switzerland","Swiss franc"],["Vietnam","Dong"],["Poland","Złoty"],["Ukraine","Hryvnia"],["Nigeria","Naira"],["South Africa","Rand"],["Indonesia","Rupiah"],["European Union (Eurozone)","Euro"]],
orgs:[["United Nations","New York"],["UNESCO","Paris"],["World Health Organization (WHO)","Geneva"],["International Labour Organization (ILO)","Geneva"],["World Trade Organization (WTO)","Geneva"],["International Monetary Fund (IMF)","Washington, D.C."],["World Bank","Washington, D.C."],["UNICEF","New York"],["Food and Agriculture Organization (FAO)","Rome"],["International Atomic Energy Agency (IAEA)","Vienna"],["International Court of Justice","The Hague"],["Interpol","Lyon"],["ASEAN Secretariat","Jakarta"],["SAARC Secretariat","Kathmandu"],["OPEC","Vienna"],["NATO","Brussels"],["Amnesty International","London"],["International Committee of the Red Cross","Geneva"],["Asian Infrastructure Investment Bank","Beijing"],["New Development Bank (BRICS)","Shanghai"],["Asian Development Bank","Manila"],["BIMSTEC Secretariat","Dhaka"],["African Union","Addis Ababa"]],
history:[["First War of Independence (Revolt of 1857)","1857"],["Foundation of the Indian National Congress","1885"],["Partition of Bengal","1905"],["Foundation of the All-India Muslim League","1906"],["Morley-Minto Reforms (Indian Councils Act)","1909"],["Shifting of capital from Calcutta to Delhi announced","1911"],["Lucknow Pact","1916"],["Champaran Satyagraha","1917"],["Jallianwala Bagh massacre","1919"],["Non-Cooperation Movement launched","1920"],["Chauri Chaura incident","1922"],["Simon Commission arrived in India","1928"],["Purna Swaraj resolution at Lahore session","1929"],["Dandi March (Salt Satyagraha)","1930"],["Gandhi–Irwin Pact","1931"],["Poona Pact","1932"],["Government of India Act","1935"],["Quit India Movement","1942"],["Cabinet Mission to India","1946"],["Indian Independence","1947"],["Constitution came into force","1950"],["Battle of Plassey","1757"],["Battle of Buxar","1764"],["First Battle of Panipat","1526"],["Second Battle of Panipat","1556"],["Third Battle of Panipat","1761"],["Regulating Act","1773"],["Pitt's India Act","1784"]],
founders:[["Arya Samaj","Swami Dayanand Saraswati"],["Brahmo Samaj","Raja Ram Mohan Roy"],["Ramakrishna Mission","Swami Vivekananda"],["Satyashodhak Samaj","Jyotiba Phule"],["Servants of India Society","Gopal Krishna Gokhale"],["Ghadar Party","Lala Har Dayal"],["Forward Bloc","Subhas Chandra Bose"],["Aligarh Movement","Sir Syed Ahmad Khan"],["Prarthana Samaj","Atmaram Pandurang"],["Swaraj Party","C.R. Das and Motilal Nehru"]],
books:[["Gitanjali","Rabindranath Tagore"],["The Discovery of India","Jawaharlal Nehru"],["The Story of My Experiments with Truth","M.K. Gandhi"],["Wings of Fire","A.P.J. Abdul Kalam"],["Arthashastra","Kautilya"],["Abhijnanashakuntalam","Kalidasa"],["Godaan","Premchand"],["Anandamath","Bankim Chandra Chattopadhyay"],["Train to Pakistan","Khushwant Singh"],["The God of Small Things","Arundhati Roy"],["Midnight's Children","Salman Rushdie"],["India Wins Freedom","Maulana Abul Kalam Azad"],["The White Tiger","Aravind Adiga"],["Malgudi Days","R.K. Narayan"],["Indica","Megasthenes"],["Akbarnama","Abul Fazl"],["Ramcharitmanas","Tulsidas"],["Poverty and Un-British Rule in India","Dadabhai Naoroji"],["Unhappy India","Lala Lajpat Rai"]],
parks:[["Jim Corbett National Park","Uttarakhand"],["Kaziranga National Park","Assam"],["Gir National Park","Gujarat"],["Ranthambore National Park","Rajasthan"],["Kanha National Park","Madhya Pradesh"],["Sundarbans National Park","West Bengal"],["Periyar National Park","Kerala"],["Bandipur National Park","Karnataka"],["Hemis National Park","Ladakh"],["Dudhwa National Park","Uttar Pradesh"],["Great Himalayan National Park","Himachal Pradesh"],["Simlipal National Park","Odisha"],["Valley of Flowers National Park","Uttarakhand"],["Manas National Park","Assam"],["Keoladeo National Park","Rajasthan"],["Silent Valley National Park","Kerala"]],
dams:[["Bhakra Nangal Dam","Sutlej"],["Hirakud Dam","Mahanadi"],["Sardar Sarovar Dam","Narmada"],["Tehri Dam","Bhagirathi"],["Nagarjuna Sagar Dam","Krishna"],["Mettur Dam","Kaveri"],["Farakka Barrage","Ganga"],["Idukki Dam","Periyar"]],
firsts:[["First President of India","Dr. Rajendra Prasad"],["First Prime Minister of India","Jawaharlal Nehru"],["First woman Prime Minister of India","Indira Gandhi"],["First woman President of India","Pratibha Patil"],["First Indian Nobel laureate","Rabindranath Tagore"],["First Governor-General of independent India","Lord Mountbatten"],["First (and only) Indian Governor-General","C. Rajagopalachari"],["First Chief Justice of India","H.J. Kania"],["First woman judge of the Supreme Court","M. Fathima Beevi"],["First Chief Election Commissioner","Sukumar Sen"],["First Indian in space","Rakesh Sharma"],["First woman IPS officer","Kiran Bedi"],["First Speaker of the Lok Sabha","G.V. Mavalankar"],["First Vice-President of India","Dr. S. Radhakrishnan"],["First woman Governor of an Indian State","Sarojini Naidu"],["First Education Minister of India","Maulana Abul Kalam Azad"]],
symbols:[["National animal","Tiger"],["National bird","Peacock"],["National flower","Lotus"],["National tree","Banyan"],["National fruit","Mango"],["National aquatic animal","Ganges river dolphin"],["National heritage animal","Elephant"],["National song","Vande Mataram"],["National anthem","Jana Gana Mana"],["National river","Ganga"],["National calendar","Saka calendar"]]};
const COMP={
abbr:[["CPU","Central Processing Unit"],["RAM","Random Access Memory"],["ROM","Read Only Memory"],["URL","Uniform Resource Locator"],["HTTP","HyperText Transfer Protocol"],["HTML","HyperText Markup Language"],["LAN","Local Area Network"],["WAN","Wide Area Network"],["USB","Universal Serial Bus"],["PDF","Portable Document Format"],["GUI","Graphical User Interface"],["ALU","Arithmetic Logic Unit"],["BIOS","Basic Input/Output System"],["DNS","Domain Name System"],["ISP","Internet Service Provider"],["SMTP","Simple Mail Transfer Protocol"],["FTP","File Transfer Protocol"],["SSD","Solid State Drive"],["HDD","Hard Disk Drive"],["DVD","Digital Versatile Disc"],["JPEG","Joint Photographic Experts Group"],["GIF","Graphics Interchange Format"],["ASCII","American Standard Code for Information Interchange"],["UPS","Uninterruptible Power Supply"],["MODEM","Modulator–Demodulator"],["OCR","Optical Character Recognition"],["MICR","Magnetic Ink Character Recognition"],["IoT","Internet of Things"],["WWW","World Wide Web"],["VPN","Virtual Private Network"],["GPU","Graphics Processing Unit"],["BCC","Blind Carbon Copy"],["OTP","One-Time Password"],["UPI","Unified Payments Interface"],["NEFT","National Electronic Funds Transfer"],["RTGS","Real Time Gross Settlement"],["IMPS","Immediate Payment Service"]],
keys:[["Ctrl + C","Copy"],["Ctrl + V","Paste"],["Ctrl + X","Cut"],["Ctrl + Z","Undo"],["Ctrl + Y","Redo"],["Ctrl + S","Save"],["Ctrl + P","Print"],["Ctrl + A","Select all"],["Ctrl + F","Find"],["Ctrl + B","Bold"],["Ctrl + I","Italic"],["Ctrl + U","Underline"],["Ctrl + N","New document/window"],["Ctrl + O","Open a file"],["Alt + F4","Close the active window"],["F5","Refresh / reload"],["Ctrl + H","Find and replace (MS Word)"],["F7","Spelling and grammar check (MS Word)"],["Windows + D","Show desktop"],["Windows + L","Lock the computer"],["Ctrl + Shift + Esc","Open Task Manager"],["F2","Rename selected item"],["Ctrl + E","Centre-align text (MS Word)"],["Ctrl + J","Justify text (MS Word)"],["Ctrl + K","Insert hyperlink"]],
facts:[["Number of bits in a byte","8",["4","16","2"]],["Number of bits in a nibble","4",["8","2","16"]],["Bytes in 1 kilobyte (binary)","1024",["1000","512","2048"]],["Father of the computer","Charles Babbage",["Alan Turing","Tim Berners-Lee","John von Neumann"]],["First computer programmer","Ada Lovelace",["Charles Babbage","Grace Hopper","Alan Turing"]],["Inventor of the World Wide Web","Tim Berners-Lee",["Vint Cerf","Bill Gates","Charles Babbage"]],["Creator of the Linux kernel","Linus Torvalds",["Dennis Ritchie","Bill Gates","Steve Jobs"]],["Brain of the computer","CPU",["RAM","Monitor","Hard disk"]],["Volatile primary memory","RAM",["ROM","Hard disk","DVD"]],["Base of the binary number system","2",["8","10","16"]],["Base of the hexadecimal number system","16",["2","8","10"]],["Base of the octal number system","8",["2","10","16"]],["Default file extension of MS Excel (2007+)",".xlsx",[".docx",".pptx",".txt"]],["Default file extension of MS Word (2007+)",".docx",[".xlsx",".pptx",".pdf"]],["Default file extension of MS PowerPoint (2007+)",".pptx",[".docx",".xlsx",".mp4"]],["Smallest unit of data in a computer","Bit",["Byte","Nibble","Kilobyte"]],["Fastest memory in a computer","Cache / registers",["Hard disk","DVD","Pen drive"]],["Device that converts digital signal to analog and back","Modem",["Router","Switch","Hub"]],["Program that translates a whole high-level program at once","Compiler",["Interpreter","Assembler","Loader"]],["Program that translates and executes line by line","Interpreter",["Compiler","Assembler","Linker"]],["Translates assembly language into machine code","Assembler",["Compiler","Interpreter","Loader"]]],
devices:[["Keyboard","Input device"],["Mouse","Input device"],["Scanner","Input device"],["Microphone","Input device"],["Joystick","Input device"],["Light pen","Input device"],["Monitor","Output device"],["Printer","Output device"],["Speaker","Output device"],["Plotter","Output device"],["Projector","Output device"],["Hard disk","Storage device"],["Pen drive","Storage device"],["Touch screen","Both input and output device"]]};
const SCI={
symbols:[["Hydrogen","H"],["Helium","He"],["Lithium","Li"],["Carbon","C"],["Nitrogen","N"],["Oxygen","O"],["Fluorine","F"],["Neon","Ne"],["Sodium","Na"],["Magnesium","Mg"],["Aluminium","Al"],["Silicon","Si"],["Phosphorus","P"],["Sulphur","S"],["Chlorine","Cl"],["Argon","Ar"],["Potassium","K"],["Calcium","Ca"],["Iron","Fe"],["Copper","Cu"],["Zinc","Zn"],["Silver","Ag"],["Gold","Au"],["Mercury","Hg"],["Lead","Pb"],["Tin","Sn"],["Iodine","I"],["Uranium","U"],["Tungsten","W"],["Nickel","Ni"],["Cobalt","Co"],["Manganese","Mn"],["Chromium","Cr"],["Platinum","Pt"],["Bromine","Br"],["Barium","Ba"],["Antimony","Sb"]],
atomic:[["Hydrogen","1"],["Helium","2"],["Lithium","3"],["Beryllium","4"],["Boron","5"],["Carbon","6"],["Nitrogen","7"],["Oxygen","8"],["Fluorine","9"],["Neon","10"],["Sodium","11"],["Magnesium","12"],["Aluminium","13"],["Silicon","14"],["Phosphorus","15"],["Sulphur","16"],["Chlorine","17"],["Argon","18"],["Potassium","19"],["Calcium","20"]],
formula:[["Common salt","NaCl"],["Baking soda","NaHCO₃"],["Washing soda","Na₂CO₃·10H₂O"],["Bleaching powder","CaOCl₂"],["Quicklime","CaO"],["Slaked lime","Ca(OH)₂"],["Limestone / marble","CaCO₃"],["Plaster of Paris","CaSO₄·½H₂O"],["Gypsum","CaSO₄·2H₂O"],["Blue vitriol","CuSO₄·5H₂O"],["Laughing gas","N₂O"],["Dry ice","Solid CO₂"],["Caustic soda","NaOH"],["Marsh gas","CH₄"],["Heavy water","D₂O"],["Green vitriol","FeSO₄·7H₂O"],["Sand (silica)","SiO₂"],["Ammonia","NH₃"]],
vitdef:[["Vitamin A","Night blindness"],["Vitamin B1","Beriberi"],["Vitamin B3","Pellagra"],["Vitamin B12","Pernicious anaemia"],["Vitamin C","Scurvy"],["Vitamin D","Rickets"],["Vitamin K","Delayed blood clotting"]],
vitname:[["Vitamin A","Retinol"],["Vitamin B1","Thiamine"],["Vitamin B2","Riboflavin"],["Vitamin B3","Niacin"],["Vitamin B12","Cobalamin"],["Vitamin C","Ascorbic acid"],["Vitamin D","Calciferol"],["Vitamin E","Tocopherol"],["Vitamin K","Phylloquinone"]],
disease:[["Malaria","Protozoan (Plasmodium)"],["Tuberculosis","Bacterium (Mycobacterium tuberculosis)"],["Cholera","Bacterium (Vibrio cholerae)"],["Typhoid","Bacterium (Salmonella typhi)"],["Polio","Virus (poliovirus)"],["Dengue","Virus (dengue virus)"],["AIDS","Virus (HIV)"],["Leprosy","Bacterium (Mycobacterium leprae)"],["Tetanus","Bacterium (Clostridium tetani)"],["Measles","Virus (measles virus)"],["Rabies","Virus (rabies virus)"],["Chickenpox","Virus (varicella-zoster)"],["Diphtheria","Bacterium (Corynebacterium diphtheriae)"]],
vector:[["Malaria","Female Anopheles mosquito"],["Dengue","Aedes aegypti mosquito"],["Filariasis","Culex mosquito"],["Plague","Rat flea"],["Kala-azar","Sandfly"],["Sleeping sickness","Tsetse fly"]],
units:[["Force","Newton"],["Energy / work","Joule"],["Power","Watt"],["Pressure","Pascal"],["Electric current","Ampere"],["Temperature","Kelvin"],["Luminous intensity","Candela"],["Amount of substance","Mole"],["Frequency","Hertz"],["Electric charge","Coulomb"],["Electric potential","Volt"],["Electrical resistance","Ohm"],["Capacitance","Farad"],["Inductance","Henry"],["Magnetic flux","Weber"],["Mass","Kilogram"],["Length","Metre"],["Time","Second"]],
instr:[["Barometer","Atmospheric pressure"],["Hygrometer","Relative humidity"],["Thermometer","Temperature"],["Ammeter","Electric current"],["Voltmeter","Potential difference"],["Seismograph","Earthquake waves"],["Odometer","Distance travelled by a vehicle"],["Lactometer","Purity of milk"],["Hydrometer","Specific gravity of liquids"],["Anemometer","Wind speed"],["Sphygmomanometer","Blood pressure"],["Galvanometer","Small electric currents"],["Altimeter","Altitude"],["Manometer","Pressure of gases"],["Pyrometer","Very high temperatures"],["Tachometer","Rotational speed (rpm)"]],
discover:[["Laws of motion and universal gravitation","Isaac Newton"],["Theory of relativity","Albert Einstein"],["Penicillin","Alexander Fleming"],["Smallpox vaccine","Edward Jenner"],["Pasteurisation and rabies vaccine","Louis Pasteur"],["Tuberculosis bacterium","Robert Koch"],["Raman effect","C.V. Raman"],["Radium and polonium","Marie Curie"],["Electron","J.J. Thomson"],["Atomic nucleus","Ernest Rutherford"],["Neutron","James Chadwick"],["Periodic table","Dmitri Mendeleev"],["Theory of natural selection","Charles Darwin"],["Laws of inheritance","Gregor Mendel"],["Circulation of blood","William Harvey"],["Telephone","Alexander Graham Bell"],["Radio (wireless telegraphy)","Guglielmo Marconi"],["Aeroplane (first powered flight)","Wright brothers"],["Blood groups (ABO)","Karl Landsteiner"],["Double-helix structure of DNA","Watson and Crick"],["Principle of buoyancy","Archimedes"],["Electromagnetic induction","Michael Faraday"],["Relation between current and voltage (V = IR)","Georg Ohm"],["Atomic theory of matter","John Dalton"],["Law of conservation of mass","Antoine Lavoisier"],["Insulin (isolation)","Banting and Best"]],
body:[["Largest organ of the human body","Skin",["Liver","Brain","Lungs"]],["Largest gland of the human body","Liver",["Pancreas","Thyroid","Pituitary"]],["Smallest bone of the human body","Stapes (in the ear)",["Femur","Incus","Patella"]],["Longest bone of the human body","Femur (thigh bone)",["Tibia","Humerus","Radius"]],["Number of bones in an adult human","206",["196","212","218"]],["Normal human body temperature","37 °C (98.6 °F)",["35 °C","39 °C","40 °C"]],["Average lifespan of red blood cells","About 120 days",["About 20 days","About 60 days","About 365 days"]],["Normal adult blood pressure","120/80 mm Hg",["140/100 mm Hg","100/60 mm Hg","160/90 mm Hg"]],["Universal blood donor","O negative",["AB positive","A positive","B negative"]],["Universal blood recipient","AB positive",["O negative","A negative","B positive"]],["Hormone that lowers blood sugar","Insulin",["Glucagon","Adrenaline","Thyroxine"]],["Number of chambers in the human heart","4",["2","3","5"]],["Structural and functional unit of the kidney","Nephron",["Neuron","Alveolus","Villus"]],["Structural and functional unit of the nervous system","Neuron",["Nephron","Alveolus","Sarcomere"]],["Powerhouse of the cell","Mitochondria",["Ribosome","Golgi body","Nucleus"]],["Site of photosynthesis in a plant cell","Chloroplast",["Mitochondria","Ribosome","Vacuole"]],["Pigment that gives blood its red colour","Haemoglobin",["Chlorophyll","Melanin","Bilirubin"]]],
physics:[["Acceleration due to gravity on Earth","About 9.8 m/s²",["About 6.7 m/s²","About 9.8 km/s²","About 1.6 m/s²"]],["Absolute zero","−273.15 °C (0 K)",["0 °C","−100 °C","−373.15 °C"]],["Boiling point of water at sea level","100 °C",["90 °C","110 °C","120 °C"]],["Freezing point of water","0 °C",["4 °C","−4 °C","32 °C"]],["Speed of light in vacuum","About 3 × 10⁸ m/s",["About 3 × 10⁶ m/s","About 3 × 10⁵ m/s","About 3 × 10¹⁰ m/s"]],["1 horsepower","About 746 watt",["1000 watt","500 watt","100 watt"]],["1 kilowatt-hour","3.6 × 10⁶ joule",["3.6 × 10³ joule","1000 joule","3.6 × 10⁹ joule"]],["Light-year is a unit of","Distance",["Time","Speed","Luminosity"]],["pH of pure water at 25 °C","7",["0","14","5"]],["Lens used to correct myopia","Concave lens",["Convex lens","Cylindrical lens","Bifocal lens"]],["Lens used to correct hypermetropia","Convex lens",["Concave lens","Cylindrical lens","Plane glass"]],["Most abundant gas in Earth's atmosphere","Nitrogen (about 78%)",["Oxygen (about 21%)","Argon","Carbon dioxide"]],["Main constituent of CNG and biogas","Methane",["Ethane","Propane","Butane"]],["Main constituents of LPG","Butane and propane",["Methane and ethane","Hydrogen and methane","Ethane and ethylene"]],["Gases mainly responsible for ozone depletion","Chlorofluorocarbons (CFCs)",["Methane","Nitrogen","Carbon monoxide"]]],
acids:[["Lemon / citrus fruits","Citric acid"],["Vinegar","Acetic acid"],["Tamarind","Tartaric acid"],["Curd / sour milk","Lactic acid"],["Ant sting","Formic acid"],["Tomato","Oxalic acid"],["Apple","Malic acid"],["Human stomach (gastric juice)","Hydrochloric acid"]]};
function gaSci(){const g="gk",c="gk",z="sci";
  tbl(g,GK.capitals,l=>`What is the capital of ${l}?`,v=>`${v} is the capital of which State?`,"States and capitals",4);
  tbl(g,GK.dances,l=>`${l} is a classical dance form of:`,null,"Classical dances and States",4);
  tbl(g,GK.countries,l=>`What is the capital of ${l}?`,v=>`${v} is the capital of:`,"Countries and capitals",3);
  tbl(g,GK.currency,l=>`What is the currency of ${l}?`,v=>`${v} is the currency of:`,"Countries and currencies",4);
  tbl(g,GK.orgs,l=>`Where is the headquarters of the ${l}?`,v=>`Which organisation is headquartered in ${v}?`,"Organisations and headquarters",4);
  tbl(g,GK.history,l=>`In which year did the following happen: ${l}?`,v=>`Which of these events took place in ${v}?`,"Events and years",4);
  tbl(g,GK.founders,l=>`Who founded the ${l}?`,v=>`${v} founded:`,"Organisations and founders",4);
  tbl(g,GK.books,l=>`Who wrote “${l}”?`,v=>`Which of these works was written by ${v}?`,"Books and authors",4);
  tbl(g,GK.parks,l=>`${l} is located in:`,null,"National parks and States",4);
  tbl(g,GK.dams,l=>`The ${l} is built on which river?`,v=>`Which dam/barrage is built on the river ${v}?`,"Dams and rivers",4);
  tbl(g,GK.firsts,l=>`${l} was:`,v=>`${v} was the:`,"Indian firsts",4);
  tbl(g,GK.symbols,l=>`What is India's ${l.toLowerCase()}?`,v=>`${v} is India's:`,"National symbols",4);
  tbl(c,COMP.abbr,l=>`In computing, what is the full form of ${l}?`,v=>`“${v}” is abbreviated as:`,"Computer abbreviations",4);
  tbl(c,COMP.keys,l=>`In Windows/MS Office, the shortcut ${l} is used to:`,v=>`Which keyboard shortcut is used to “${v}”?`,"Keyboard shortcuts",4);
  tbl(c,COMP.facts,l=>`Computer basics – ${l}:`,null,"Computer basics",4);
  tbl(c,COMP.devices,l=>`A ${l.toLowerCase()} is a/an:`,null,null);
  tbl(z,SCI.symbols,l=>`What is the chemical symbol of ${l}?`,v=>`Which element has the symbol ${v}?`,"Elements and symbols",4);
  tbl(z,SCI.atomic,l=>`What is the atomic number of ${l}?`,v=>`Which element has atomic number ${v}?`,"Elements and atomic numbers",4);
  tbl(z,SCI.formula,l=>`What is the chemical formula of ${l.toLowerCase()}?`,v=>`${v} is the chemical formula of:`,"Compounds and formulae",4);
  tbl(z,SCI.vitdef,l=>`Deficiency of ${l} causes:`,v=>`${v} is caused by deficiency of:`,"Vitamins and deficiency diseases",4);
  tbl(z,SCI.vitname,l=>`The chemical name of ${l} is:`,v=>`${v} is the chemical name of:`,"Vitamins and chemical names",4);
  tbl(z,SCI.disease,l=>`${l} is caused by a:`,null,"Diseases and causative agents",4);
  tbl(z,SCI.vector,l=>`${l} is spread by:`,v=>`The ${v} transmits:`,"Diseases and vectors",4);
  tbl(z,SCI.units,l=>`What is the SI unit of ${l.toLowerCase()}?`,v=>`The ${v.toLowerCase()} is the SI unit of:`,"Physical quantities and SI units",4);
  tbl(z,SCI.instr,l=>`A ${l.toLowerCase()} is used to measure:`,v=>`Which instrument measures ${v.toLowerCase()}?`,"Instruments and uses",4);
  tbl(z,SCI.discover,l=>`${l} – discovered/invented by:`,v=>`${v} is known for:`,"Discoveries and scientists",4);
  tbl(z,SCI.body,l=>`${l}:`,null,"Human body facts",4);
  tbl(z,SCI.physics,l=>`${l}:`,null,"Science facts",4);
  tbl(z,SCI.acids,l=>`Which acid is found in ${l.toLowerCase()}?`,v=>`${v} is naturally found in:`,"Acids and sources",4);}

/* ---------- 7. More Reasoning (computed) ---------- */
const ord=n=>n+((n%100>=11&&n%100<=13)?"th":["th","st","nd","rd"][n%10]||"th");
const DAYS=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"],NAMES=["Ravi","Sita","Aman","Priya","Karan","Neha","Rohit","Pooja","Arjun","Meena","Vikas","Anita"];
const REASON=[
()=>{const d=ri(0,6),n=ri(8,500),a=DAYS[(d+n)%7];add("reason",`If today is ${DAYS[d]}, what day of the week will it be after ${n} days?`,a,DAYS.filter(x=>x!==a),`${n} ÷ 7 leaves remainder ${n%7}. ${DAYS[d]} + ${n%7} day${n%7===1?"":"s"} = ${a}.`);},
()=>{const nm=pick(NAMES),a=ri(2,40),b=ri(2,40),t=a+b-1;add("reason",`In a row of students, ${nm} is ${ord(a)} from the left end and ${ord(b)} from the right end. How many students are there in the row?`,t,[t+1,t-1,t+2,a+b],`Total = (position from left) + (position from right) − 1 = ${a} + ${b} − 1 = ${t}.`);},
()=>{const [x,y,h]=pick([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[9,12,15],[12,16,20],[7,24,25],[20,21,29],[15,20,25]]);const d1=pick(["North","South","East","West"]),turn=pick(["right","left"]);
  add("reason",`A man walks ${x} km towards ${d1}, then turns ${turn} and walks ${y} km. How far is he from his starting point?`,h+" km",[x+y,Math.abs(y-x)||1,h+1,h-1].map(v=>v+" km"),`The two walks are at right angles. Distance = √(${x}² + ${y}²) = √${x*x+y*y} = ${h} km.`);},
()=>{let a=ri(1,24),b=ri(a+2,26);const A=String.fromCharCode(64+a),B=String.fromCharCode(64+b),n=b-a-1;add("reason",`How many letters are there between ${A} and ${B} in the English alphabet?`,n,[n+1,n-1,n+2,b-a],`${A} is ${a}, ${B} is ${b}. Letters between = ${b} − ${a} − 1 = ${n}.`);},
()=>{const dg=ri(1,9),N=pick([50,60,70,80,90,99,100,150,200]);let c=0;for(let i=1;i<=N;i++)c+=String(i).split("").filter(x=>x===String(dg)).length;
  add("reason",`How many times does the digit ${dg} appear when writing all numbers from 1 to ${N}?`,c,[c+1,c-1,c+10,c-2].filter(v=>v>0),`Count units place and tens place (and hundreds if any) separately. Total occurrences of ${dg} from 1 to ${N} = ${c}.`);},
()=>{const ops=["+","−","×","÷"],js={"+":"+","−":"-","×":"*","÷":"/"};const p=shuf([0,1,2,3]);const map={};ops.forEach((o,i)=>map[o]=ops[p[i]]);if(ops.every(o=>map[o]===o))return;
  const a=ri(2,30),b=ri(2,12),c=ri(2,12),o1=pick(ops),o2=pick(ops);const expr=`${a} ${map[o1]} ${b} ${map[o2]} ${c}`;let v;try{v=Function(`return ${a}${js[map[o1]]}${b}${js[map[o2]]}${c}`)();}catch(e){return;}
  if(!Number.isInteger(v)||v<0)return;const rule=ops.filter(o=>map[o]!==o).map(o=>`‘${o}’ means ‘${map[o]}’`).join(", ");
  add("reason",`If ${rule}, then what is the value of ${a} ${o1} ${b} ${o2} ${c}?`,v,[v+1,v-1,v+b,v+c,v*2].filter(x=>x!==v&&x>=0),`Replace the signs: ${a} ${o1} ${b} ${o2} ${c} becomes ${expr}.\nApply BODMAS: ${expr} = ${v}.`);}];

/* ---------- build with syllabus quotas ---------- */
/* RRB Ministerial & Isolated (Chief Law Assistant) CBT: 100 Qs = Professional Ability 50, General Awareness 15,
   General Intelligence & Reasoning 15, Mathematics 10, General Science 10. Same ratio applied to 10,000. */
const QUOTA={law:5000,ga:1500,reason:1500,maths:1000,sci:1000};
const BUCKET=s=>({rly:"law",const:"law",labour:"law",cpc:"law",contract:"law",admin:"law",crim:"law",ol:"ga",gk:"ga",reason:"reason",maths:"maths",sci:"sci"}[s]);
actQs();constQs();yearQs();rlyGk();gaSci();
for(const [s,act,rows] of ACTS)match(s,act,rows,20);
match("const","Constitution of India – Articles",ART.map(a=>["Article "+a[0],a[1]]),20);
match("const","Constitution of India – Schedules",SCH,15);match("const","Constitutional Amendments",AMD,15);
match("ol","Railway zones and headquarters",ZONES,15);match("ol","Railway production units",PU,15);
const yb={};YEARS.forEach(y=>(yb[y[0]]=yb[y[0]]||[]).push([y[1],String(y[2])]));for(const k in yb)match(k,"Act and year of enactment",yb[k],15);
const seedN={};(window.CLA_SEED||[]).forEach(q=>{const b=BUCKET(q[0]);if(b)seedN[b]=(seedN[b]||0)+1;});
const need=b=>QUOTA[b]-(seedN[b]||0);
const cnt=b=>OUT.filter(q=>BUCKET(q[0])===b).length;
let g=0;while(cnt("maths")<need("maths")+200&&g++<60000)pick(M)();
g=0;while(cnt("reason")<need("reason")+200&&g++<60000){(R()<.5?pick(REASON):pick(M))();}
const FINAL=[];
for(const b of Object.keys(QUOTA)){const all=OUT.filter(q=>BUCKET(q[0])===b),n=need(b);
  const p0=all.filter(q=>q[5]===0),p1=all.filter(q=>q[5]===1);let take=p0.slice(0,n);
  const by={};for(const q of p1)(by[q[0]]=by[q[0]]||[]).push(q);const ks=Object.keys(by);
  while(take.length<n&&ks.some(k=>by[k].length))for(const k of ks){if(by[k].length&&take.length<n)take.push(by[k].shift());}
  if(take.length<n)console.warn("Bucket "+b+" short by "+(n-take.length));FINAL.push(...take);}
window.CLA_GEN=FINAL.map(q=>q.slice(0,5));
window.CLA_QUOTA=QUOTA;
})();
