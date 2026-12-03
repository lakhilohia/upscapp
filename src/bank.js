/* Telecommunications Act, 2023 (Act 44 of 2023) — MCQ bank.
   Every fact below is taken from the bare-Act text (India Code, IN_IndiaCode_2023-44),
   copy kept in src/act-source.txt. Schedule amounts are NOT in that source, so no
   question asks for a Schedule penalty figure. */
var TA = (function () {
  'use strict';
  var HG = (typeof module !== 'undefined' && typeof require === 'function') ? require('./hinglish.js') : window.HG;
  // ---------- seeded RNG (stable question IDs) ----------
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(a, n, r, not) { return shuffle(a.filter(function (x) { return not.indexOf(x) < 0; }), r).slice(0, n); }

  // ---------- Section titles (verbatim headings) ----------
  var SEC = {1:'Short title, extent and commencement',2:'Definitions',3:'Authorisation',4:'Assignment of spectrum',5:'Re-farming and harmonisation',6:'Technologically neutral use of spectrum',7:'Optimal utilisation of spectrum',8:'Establishment of monitoring and enforcement mechanism',9:'No refund of fees',10:'Definition of terms used in the Right of Way Chapter',11:'Right of way for telecommunication network in public property',12:'Right of way for telecommunication network on property not covered under section 11',13:'Non-discriminatory and non-exclusive grant of right of way',14:'Telecommunication network distinct from property on which it is installed',15:'Power of Central Government to establish common ducts and cable corridors',16:'Removal, relocation or alteration of telecommunication network',17:'Notice to facility provider',18:'Dispute resolution relating to the Right of Way Chapter',19:'Power to notify standards',20:'Provisions for public emergency or public safety',21:'Measures for national security, etc.',22:'Protection of telecommunication network and telecommunication services',23:'Power to give directions',24:'Establishment of Digital Bharat Nidhi',25:'Crediting of sum to Consolidated Fund of India',26:'Administration of Digital Bharat Nidhi',27:'Regulatory sandbox',28:'Measures for users',29:'Duty of users',30:'Dispute resolution mechanism to redress user grievances',31:'Definitions of terms used in the Adjudication Chapter',32:'Breach of terms and conditions of authorisation or assignment',33:'Contraventions of Act',34:'Voluntary undertaking for contraventions',35:'Adjudicating Officer',36:'Designated Appeals Committee',37:'Process to be followed by Adjudicating Officer and Designated Appeals Committee',38:'Enforcement',39:'Appeals on matters relating to section 32',40:'Appeals on matters relating to section 33',41:'Jurisdiction of civil court barred',42:'General provisions relating to offences',43:'Power to search',44:'Supply of information to authorised officers',45:'Creation of security interests',46:'Certification of person for operation of radio equipment on a vessel or aircraft',47:'Certification for amateur station operator',48:'Prohibition of use of equipment which blocks telecommunication',49:'Penalties not to affect other liabilities',50:'Act to apply for offence or contravention committed outside India',51:'Protection of action taken in good faith',52:'Consistency with other laws',53:'Implementation of Act',54:'Employee of authorised entity not to be compelled to appear as witness',55:'Rights in Continental Shelf and Exclusive Economic Zone',56:'Power of Central Government to make rules',57:'Power of Central Government to amend Schedules',58:'Power to remove difficulties',59:'Amendment to the TRAI Act, 1997 (Act 24 of 1997)',60:'Repeal of certain Acts and savings',61:'Existing rules to continue',62:'Validation of certain acts and indemnity'};
  var GROUPS = [
    {id:'g1',name:'Preliminary & Definitions',from:1,to:2},
    {id:'g2',name:'Authorisation & Spectrum',from:3,to:9},
    {id:'g3',name:'Right of Way',from:10,to:18},
    {id:'g4',name:'Standards, Emergency & Security',from:19,to:23},
    {id:'g5',name:'Digital Bharat Nidhi, Sandbox & Users',from:24,to:30},
    {id:'g6',name:'Adjudication & Appeals',from:31,to:41},
    {id:'g7',name:'Offences & Miscellaneous',from:42,to:55},
    {id:'g8',name:'Rules, Repeal & Savings',from:56,to:62}
  ];
  function grp(s) { for (var i = 0; i < GROUPS.length; i++) if (s >= GROUPS[i].from && s <= GROUPS[i].to) return GROUPS[i].id; return 'g1'; }

  // ---------- Definitions, section 2 ----------
  var DEF = [
    ['a','appointed day','such date as the Central Government may, by notification, appoint under section 1(3)'],
    ['b','assignment (of a radio frequency)','the permission for a radio station to use a radio frequency or radio frequency channel under specified conditions'],
    ['c','assignee','a person holding an assignment of a radio frequency or radio frequency channel under section 4'],
    ['d','authorisation','a permission granted under the Act for providing telecommunication services, establishing/operating/maintaining/expanding networks, or possessing radio equipment'],
    ['e','authorised entity','a person holding an authorisation under section 3'],
    ['f','critical telecommunication infrastructure','telecommunication networks notified under section 22(3)'],
    ['g','message','any sign, signal, writing, text, image, sound, video, data stream, intelligence or information sent through telecommunication'],
    ['h','National Frequency Allocation Plan','guidelines issued from time to time by the Central Government for the use of the spectrum'],
    ['i','notification','a notification published in the Official Gazette'],
    ['j','person','includes an individual, any company or association or body of individuals, whether incorporated or not'],
    ['k','prescribed','prescribed by rules made under the Act'],
    ['l','radio equipment','telecommunication equipment used or capable of use for telecommunication by means of Hertzian or radio waves'],
    ['m','radio waves','electro-magnetic waves of frequencies propagated in space without any artificial guide'],
    ['o','spectrum','the range of frequencies of Hertzian or radio waves'],
    ['p','telecommunication','transmission, emission or reception of any messages, by wire, radio, optical or other electro-magnetic systems'],
    ['q','telecommunication equipment','any equipment, appliance, instrument, device, radio station, radio equipment, material, apparatus or user equipment used for telecommunication, including integral software'],
    ['r','telecommunication identifier','a series of digits, characters and symbols used to identify uniquely a user, service, network, network element, equipment or authorised entity'],
    ['s','telecommunication network','a system or series of systems of telecommunication equipment or infrastructure, including terrestrial, satellite or submarine networks, used for providing telecommunication services'],
    ['t','telecommunication service','any service for telecommunication'],
    ['u','user','a natural or legal person using or requesting a telecommunication service, not including the person providing such service or network']
  ];

  // ---------- Commencement (footnote to section 1) ----------
  var C1 = [1,2,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,42,43,44,46,47,50,51,52,53,54,55,56,57,58,61,62];
  var C2 = [6,7,8,48];

  // ---------- Rule-making heads, section 56(2) ----------
  var RULES = [
    ['a','terms and conditions, including fees, for obtaining authorisation','3(1)'],['b','manner of exemption from authorisation','3(3)'],['c','terms for the entity emerging from merger, demerger or acquisition','3(5)'],['d','terms and conditions for migration of old licences','3(6)'],['e','verifiable biometric based identification of customers','3(7)'],['f','allotment of telecommunication identifiers','3(8)'],['g','terms and conditions for assignment of spectrum incl. pricing methodology','4(3)'],['h','manner of exemptions for assignment of spectrum','4(7)'],['i','re-farming and harmonisation','5'],['j','flexible, liberalised and technologically neutral use of spectrum','6'],['k','optimal utilisation of spectrum (secondary assignment)','7(1)'],['l','period of unutilised spectrum','7(2)'],['m','sharing, trading, leasing and surrender of spectrum','8(2)'],['n','timeline and compensation cap for right of way in public property','11(3)'],['o','procedure for facility provider to enter and survey private property','12(5)'],['p','charges and compensation where Central Government determines right of way','12(6)'],['q','open access to common ducts and cable corridors','15(2)'],['r','procedure and manner for giving prior notice to facility provider','17(1)'],['s','timeline for facility provider to respond to the notice','17(2)'],['t','procedure and safeguards for interception/suspension in public emergency','20(2)'],['u','duration and manner of action in public emergency','20(4)'],['v','measures to protect cyber security of networks','22(1)'],['w','standards and security practices for Critical Telecommunication Infrastructure','22(4)'],['x','administration of Digital Bharat Nidhi','26'],['y','manner and duration of Regulatory Sandbox','27'],['z','measures for protection of users','28(2)'],['za','online registration and redressal of user grievances','28(3)'],['zb','participation in the online dispute resolution mechanism','30(2)'],['zc','form, manner and fees of complaint to Adjudicating Officer','33(1)'],['zd','manner of inquiry by the Adjudicating Officer','35(1)'],['ze','form, manner and fees of appeal to Designated Appeals Committee','36(2)'],['zf','techno-legal measures for functioning of AO and DAC','37(1)'],['zg','terms of security interest for lenders','45'],['zh','certificates to operate radio on vessels or aircraft','46'],['zi','certification and examination of amateur station operators','47']
  ];

  // ---------- Offences, section 42 ----------
  var OFF = [
    ['providing telecommunication services or establishing a network without authorisation','42(1)','3 years','₹2 crore'],
    ['causing damage to critical telecommunication infrastructure','42(1)','3 years','₹2 crore'],
    ['gaining unauthorised access to a telecommunication network or to data of an authorised entity','42(2)(a)','3 years','₹2 crore'],
    ['unlawfully intercepting a message','42(2)(b)','3 years','₹2 crore'],
    ['possessing or using, without authorisation, equipment that blocks telecommunication','42(3)(a)','3 years','₹50 lakh'],
    ['using telecommunication identifiers not allotted or permitted under section 3(8)/(9)','42(3)(b)','3 years','₹50 lakh'],
    ['tampering with telecommunication identifiers','42(3)(c)','3 years','₹50 lakh'],
    ['possessing, without authorisation or exemption, radio equipment that can accommodate more than the specified number of SIMs','42(3)(d)','3 years','₹50 lakh'],
    ['obtaining SIMs or other telecommunication identifiers through fraud, cheating or personation','42(3)(e)','3 years','₹50 lakh'],
    ['wilfully possessing radio equipment knowing it uses unauthorised or tampered identifiers','42(3)(f)','3 years','₹50 lakh'],
    ['wilfully contravening national-security measures notified under section 21','42(4)','3 years','₹2 crore']
  ];

  // ---------- Hand-written facts: [section, question, correct, [3 wrong], note] ----------
  var F = [
  [1,'The Telecommunications Act, 2023 extends to','The whole of India, and to offences/contraventions outside India as provided in the Act',['The whole of India except Jammu and Kashmir','Only Union territories','Only the territory of India, with no extra-territorial application'],'s.1(2)'],
  [1,'Who appoints the date on which the Telecommunications Act, 2023 comes into force?','The Central Government, by notification',['Parliament, by resolution','The Telecom Regulatory Authority of India','The President, by ordinance'],'s.1(3)'],
  [1,'Under section 1(3), may different dates be appointed for different provisions?','Yes, different dates may be appointed for different provisions',['No, the whole Act commences on one date','Only with consent of the States','Only for Chapter on offences'],'s.1(3)'],
  [1,'The Telecommunications Act, 2023 is which Act number of 2023?','Act No. 44 of 2023',['Act No. 22 of 2023','Act No. 13 of 2023','Act No. 24 of 2023'],'India Code record'],
  [1,'Sections 1, 2, 10 to 30, 42 to 44, 46, 47, 50 to 58, 61 and 62 were brought into force with effect from','26 June 2024',['1 January 2024','24 December 2023','5 July 2024'],'Notification S.O. 2408(E)'],
  [1,'Sections 6 to 8, 48 and 59(b) were brought into force with effect from','5 July 2024',['26 June 2024','1 April 2024','15 August 2024'],'Notification S.O. 2623(E)'],
  [1,'Which notification number brought sections 6 to 8, 48 and 59(b) into force?','S.O. 2623(E)',['S.O. 2408(E)','G.S.R. 44(E)','S.O. 1885(E)'],'Footnote to s.1'],
  [1,'Which notification number brought sections 1, 2 and 10 to 30 (among others) into force?','S.O. 2408(E)',['S.O. 2623(E)','S.O. 1997(E)','G.S.R. 2023(E)'],'Footnote to s.1'],
  [2,'Under section 2, "authorisation" means a permission granted under the Act for','All of: providing telecom services, establishing/maintaining networks, and possessing radio equipment',['Only providing telecommunication services','Only possessing radio equipment','Only use of spectrum by auction'],'s.2(d)'],
  [2,'Which of the following is NOT listed in the definition of "message" under section 2(g)?','Electricity supply',['Data stream','Intelligence','Video'],'s.2(g)'],
  [2,'"Radio waves" under section 2(m) are electro-magnetic waves propagated in space','Without any artificial guide',['Through optical fibre only','Through copper wire','Only by satellite'],'s.2(m)'],
  [2,'"Spectrum" under section 2(o) means','The range of frequencies of Hertzian or radio waves',['Only frequencies auctioned by Government','Any optical fibre bandwidth','Licensed bands of TRAI'],'s.2(o)'],
  [2,'"Telecommunication" under section 2(p) covers transmission by','Wire, radio, optical or other electro-magnetic systems',['Radio only','Wire only','Satellite only'],'s.2(p)'],
  [2,'"Telecommunication equipment" under section 2(q) includes','Software and intelligence integral to such equipment',['Only hardware','Only radio stations','Only user handsets'],'s.2(q)'],
  [2,'Under section 2(s), "telecommunication network" includes','Terrestrial, satellite or submarine networks or a combination',['Only terrestrial networks','Only satellite networks','Only networks owned by Government'],'s.2(s)'],
  [2,'"Telecommunication service" under section 2(t) means','Any service for telecommunication',['Only voice telephony','Only internet access','Only services listed in a Schedule'],'s.2(t)'],
  [2,'Who is excluded from the definition of "user" under section 2(u)?','A person providing such telecommunication service or network',['A company','A legal person','A foreigner'],'s.2(u)'],
  [2,'"Critical telecommunication infrastructure" is defined by reference to which provision?','Section 22(3)',['Section 21','Section 20(2)','Section 42(1)'],'s.2(f)'],
  [2,'The "National Frequency Allocation Plan" means guidelines issued by','The Central Government for use of spectrum',['TRAI','The Wireless Planning Commission of States','ITU directly'],'s.2(h)'],
  [2,'"Telecommunication identifier" may identify uniquely','A user, service, network, network element, equipment or authorised entity',['Only a mobile subscriber','Only a SIM card','Only an IP address'],'s.2(r)'],
  [3,'Who grants authorisation to provide telecommunication services?','The Central Government',['TRAI','The State Government','TDSAT'],'s.3(1)'],
  [3,'Authorisation under section 3(1) is required to','Provide services, establish/operate/maintain/expand networks, or possess radio equipment',['Only provide services','Only possess radio equipment','Only operate satellite networks'],'s.3(1)'],
  [3,'Exemption from the requirement of authorisation may be given under section 3(3) if','The Central Government determines it is necessary in the public interest',['TRAI recommends it','A State Government requests it','The applicant is a company'],'s.3(3)'],
  [3,'Exemptions granted under the Indian Telegraph Act, 1885 before the appointed day','Continue under the 2023 Act unless otherwise notified',['Lapse immediately','Lapse after one year','Must be re-applied within 90 days'],'s.3(4)'],
  [3,'An old licence with NO definite validity period may continue for how long from the appointed day?','Five years (or migrate to the new authorisation)',['Three years','Ten years','One year'],'s.3(6)(b)'],
  [3,'An old licence WITH a definite validity period','May continue for its specified duration or migrate to the new authorisation',['Ends on the appointed day','Must migrate within one year','Continues for five years only'],'s.3(6)(a)'],
  [3,'Section 3(7) requires notified service providers to identify customers through','Verifiable biometric based identification',['Paper forms only','Self-declaration','Email OTP'],'s.3(7)'],
  [3,'Who may allot telecommunication identifiers for use by authorised entities?','The Central Government',['TRAI','ICANN','State Governments'],'s.3(8)'],
  [3,'Use of identifiers allotted by international bodies is allowed under section 3(9) if those bodies are','Recognised by the Central Government',['Registered in India as companies','Approved by Parliament','Members of the UN only'],'s.3(9)'],
  [3,'An entity emerging from a merger or demerger must comply with','Terms and conditions, incl. fees, applicable to the original authorised entity and other prescribed terms',['No conditions at all','Only TRAI regulations','Only the Companies Act'],'s.3(5)'],
  [4,'Under section 4(1), the Central Government holds the spectrum as','Owner on behalf of the people',['Trustee for States','Licensee of TRAI','Custodian for ITU'],'s.4(1)'],
  [4,'The default method of assigning spectrum for telecommunication under section 4(4) is','Auction',['Administrative process','First-come-first-served','Lottery'],'s.4(4)'],
  [4,'Spectrum is assigned by administrative process for entries listed in','The First Schedule',['The Second Schedule','The Third Schedule','Section 56'],'s.4(4)'],
  [4,'"Administrative process" under section 4(4) means','Assignment of spectrum without holding an auction',['A bid process','Assignment by TRAI','Assignment through courts'],'s.4(4) Expl.'],
  [4,'"Auction" under section 4(4) means','A bid process for assignment of spectrum',['Assignment without bidding','Negotiated sale','Assignment by TDSAT'],'s.4(4) Expl.'],
  [4,'The First Schedule may be amended under section 4(5) in order to','Serve public interest, perform government function, or where auction is not preferred for technical/economic reasons',['Increase government revenue only','Favour incumbent operators','Comply with TRAI orders only'],'s.4(5)(a)'],
  [4,'A notification amending the First Schedule under section 4(5) must be','Laid before each House of Parliament',['Approved by the President','Approved by TRAI','Published only on DoT website'],'s.4(5)(b)'],
  [4,'Spectrum assigned administratively before the appointed day remains valid for','Five years from the appointed day or till its expiry, whichever is earlier',['Ten years','Its original term regardless','Two years'],'s.4(8)'],
  [4,'Spectrum assigned through auction before the appointed day','Continues valid on the terms on which it was assigned',['Lapses after five years','Must be re-auctioned','Is converted to administrative assignment'],'s.4(9)'],
  [4,'Any person intending to use spectrum requires','An assignment from the Central Government',['A TRAI licence','State permission','No permission'],'s.4(2)'],
  [5,'"Harmonisation" of spectrum under section 5 means','Rearrangement of a frequency range',['Repurposing for a different use','Sale of spectrum','Sharing of spectrum'],'s.5 Expl.(a)'],
  [5,'"Re-farming" under section 5 means','Repurposing a frequency range for a use other than that of the existing assignee',['Rearranging a frequency range','Refund of spectrum fees','Leasing spectrum'],'s.5 Expl.(b)'],
  [6,'Section 6 enables use of spectrum in a manner that is','Flexible, liberalised and technologically neutral',['Exclusive and technology-specific','Restricted to 5G only','Free of all charges'],'s.6'],
  [7,'Under section 7(1), an additional entity assigned part of already-assigned spectrum is called','Secondary assignee',['Sub-licensee','Co-authorised entity','Lessee'],'s.7(1)'],
  [7,'The original holder in a secondary assignment under section 7 is called','Primary assignee',['Lead licensee','Spectrum owner','Anchor operator'],'s.7(1)'],
  [7,'Secondary assignment under section 7(1) is allowed only if','It causes no harmful interference to the primary assignee',['TRAI approves','The primary assignee is paid','It is for defence use'],'s.7(1)'],
  [7,'Before terminating unutilised spectrum under section 7(2), the Government must','Give the assignee a reasonable opportunity of being heard',['Obtain TDSAT approval','Obtain Parliament approval','Auction it first'],'s.7(2)'],
  [8,'Section 8(2) permits which of the following for assigned spectrum?','Sharing, trading, leasing and surrender',['Only surrender','Only sharing','None of these'],'s.8(2)'],
  [8,'The monitoring and enforcement mechanism under section 8(1) is established by','Notification of the Central Government',['TRAI regulation','Order of TDSAT','Parliament resolution'],'s.8(1)'],
  [9,'Fees paid for an authorisation that is later revoked are','Not refundable',['Fully refundable','Refundable pro rata','Refundable on TRAI order'],'s.9'],
  [9,'Section 9 bars refund when an authorisation or assignment is','Suspended, curtailed, revoked or varied',['Only revoked','Only surrendered voluntarily','Only suspended for over a year'],'s.9'],
  [10,'"Facility provider" under section 10(a) means','The Central Government or any authorised entity, including contractors, agents, successors or assignees',['Only private telecom companies','Only tower companies registered with TRAI','Only State Governments'],'s.10(a)'],
  [10,'Which of these is a "public entity" under section 10(b)?','A local authority',['A private housing society','A sole proprietor','A foreign company'],'s.10(b)'],
  [10,'"Public property" under section 10(c) includes','Movable or immovable property, including machinery, of a public entity',['Only land','Only buildings','Only roads'],'s.10(c)'],
  [11,'Right of way over public property is sought by application to','The public entity owning/controlling the property',['TRAI','District Judge','The Supreme Court'],'s.11(1)'],
  [11,'Rejection of a right-of-way application by a public entity must be','Based on reasonable grounds recorded in writing',['Communicated orally','Approved by TRAI','Final and without reasons'],'s.11(4)'],
  [11,'If damage is caused to public property, the facility provider must, at the option of the public entity,','Restore the property or pay compensation as mutually agreed',['Pay fine to TRAI','Surrender its authorisation','Pay ₹50 lakh'],'s.11(6)'],
  [11,'Compensation and administrative expenses for right of way over public property','Shall not exceed the amount prescribed',['Are fixed by TRAI','Are unlimited','Are decided by District Judge only'],'s.11(3)'],
  [12,'Right of way over private property (not under section 11) is obtained through','An agreement with consideration as mutually agreed',['Compulsory acquisition','TRAI order','Police permission'],'s.12(2)'],
  [12,'If a private owner refuses right of way, under section 12(6) who may permit it in public interest?','The Central Government, itself or through a designated authority',['The local police','The facility provider itself','TRAI'],'s.12(6)'],
  [13,'Right of way under sections 11 or 12 must be granted','In a non-discriminatory manner and, as far as practicable, non-exclusively',['Exclusively to one operator','Only to government operators','By auction'],'s.13'],
  [14,'Under section 14, a telecom network installed on property is','Not considered part of that property, including for property tax',['Part of the property','Owned by the landowner','Subject to the property\'s mortgage'],'s.14(3)'],
  [14,'Telecom network installed on a property is not subject to','Claims, encumbrances or liquidation relating to that property',['Any regulation','Standards under section 19','Section 22 cyber security rules'],'s.14(2)'],
  [14,'A public entity may seal or forcibly shut down a telecom network only','With permission of an officer authorised by the Central Government, or in natural disaster/public emergency',['Whenever property tax is unpaid','On a complaint by any resident','With TRAI approval'],'s.14(4)'],
  [14,'A facility provider acquires which right in the property where its network is set up?','Only the right to use the property as provided under section 11 or 12',['Ownership','Leasehold of 99 years','Easement by prescription'],'s.14(1)'],
  [15,'Common ducts and cable corridors under section 15 are to be made available to facility providers on','Open access basis',['Exclusive basis','Auction basis','First-come basis only for PSUs'],'s.15(2)'],
  [16,'If a facility provider fails to comply with a requisition to relocate its network, the owner may apply to','The District Magistrate',['The District Judge','TDSAT','The High Court directly'],'s.16(4)'],
  [16,'The District Magistrate\'s order on relocation or alteration under section 16(5) is','Final',['Appealable to TDSAT','Appealable to TRAI','Subject to civil suit'],'s.16(5)'],
  [17,'Before dealing with property in a way likely to damage a telecom network, a person must','Give prior notice to the facility provider, Central Government or notified authority',['Obtain a court order','Pay a security deposit','Inform TRAI only'],'s.17(1)'],
  [17,'A notice given with bona fide intention of averting imminent danger of personal injury is','Deemed compliance with section 17(1)',['Invalid','An offence','Required to be approved by DM'],'s.17(3)'],
  [17,'Under section 17(4), a District Magistrate may restrain a person from dealing with property for','Not exceeding one month',['Six months','One year','Indefinitely'],'s.17(4)'],
  [18,'Disputes on compensation under sections 11(6), 12(2), 12(4) and 17(5) are determined by','The District Judge',['The District Magistrate','TDSAT','The Adjudicating Officer'],'s.18(2)'],
  [18,'Other disputes under the Right of Way Chapter are resolved exclusively by','The District Magistrate or other notified authority',['The District Judge','TDSAT','Civil Judge Junior Division'],'s.18(1)'],
  [18,'A determination by a District Magistrate or District Judge under section 18 is','Final',['Appealable to TDSAT','Appealable to the AO','Advisory only'],'s.18(3)'],
  [18,'Section 18(4) preserves the right to recover compensation paid by the facility provider','By suit, from the person who received it',['Through TRAI','Through the AO','Not at all'],'s.18(4)'],
  [19,'Standards for telecommunication services under section 19(b) must be in consonance with','Regulations notified by TRAI',['ITU directly','State laws','BIS only'],'s.19(b)'],
  [19,'Which subject is expressly covered by standards under section 19?','Encryption and data processing in telecommunication',['Electricity tariffs','Broadcasting content','Income tax'],'s.19(f)'],
  [20,'Temporary possession of a telecom service during public emergency may be taken by','Central Government, State Government or a specially authorised officer',['TRAI','Any police officer','District Judge'],'s.20(1)(a)'],
  [20,'"Public emergency" under section 20(1) expressly includes','Disaster management',['Election campaigns','Price rise','Sporting events'],'s.20(1)'],
  [20,'Section 20(1)(b) provides that during a public emergency messages of authorised response users are','Routed on priority',['Blocked','Charged double','Stored for a year'],'s.20(1)(b)'],
  [20,'Interception orders under section 20(2) require reasons to be','Recorded in writing',['Communicated orally','Approved by TRAI','Published in newspapers'],'s.20(2)'],
  [20,'Which is NOT a ground for interception under section 20(2)?','Commercial interest of an authorised entity',['Sovereignty and integrity of India','Public order','Friendly relations with foreign States'],'s.20(2)'],
  [20,'Press messages of accredited correspondents may be intercepted only if','Their transmission has been prohibited under section 20(2)(a)',['TRAI permits','The editor consents','Never, under any circumstances'],'s.20(3)'],
  [20,'Section 20(2)(b) allows','Suspension of telecommunication services',['Auction of spectrum','Refund of fees','Merger of operators'],'s.20(2)(b)'],
  [21,'Measures for national security under section 21 can be taken by','The Central Government',['State Governments','TRAI','Any District Magistrate'],'s.21'],
  [21,'Section 21(d) enables procurement of telecom equipment only from','Trusted sources',['Domestic manufacturers only','Lowest bidders','PSUs only'],'s.21(d)'],
  [21,'Section 21 may be invoked in the event of','War',['Monsoon','Elections','Budget session'],'s.21'],
  [22,'"Traffic data" under section 22(2) includes data relating to','Type, routing, duration or time of a telecommunication',['Content of messages only','Bank account details','Aadhaar number'],'s.22(2) Expl.'],
  [22,'A network may be declared Critical Telecommunication Infrastructure if its disruption has debilitating impact on','National security, economy, public health or safety',['Company profits','Stock markets only','TRAI functioning'],'s.22(3)'],
  [22,'Critical Telecommunication Infrastructure is declared by','Notification of the Central Government in the Official Gazette',['TRAI regulation','Court order','State notification'],'s.22(3)'],
  [23,'Under section 23 the Central Government may direct an authorised entity to','Transmit specific messages in the public interest',['Stop all services','Pay extra fees','Merge with another entity'],'s.23'],
  [24,'The Digital Bharat Nidhi replaces which fund?','Universal Service Obligation Fund',['National Disaster Response Fund','PM CARES Fund','Contingency Fund of India'],'s.24(1)'],
  [24,'The Universal Service Obligation Fund was created under','The Indian Telegraph Act, 1885',['The TRAI Act, 1997','The Information Technology Act, 2000','The Indian Wireless Telegraphy Act, 1933'],'s.24(1)'],
  [24,'The balance in the Digital Bharat Nidhi at the end of the financial year','Does not lapse',['Lapses to Consolidated Fund','Is refunded to operators','Is transferred to States'],'s.24(3)'],
  [24,'Amounts payable towards USO under pre-existing licences are','Deemed amounts payable towards Digital Bharat Nidhi',['Waived','Refunded','Paid to TRAI'],'s.24(4)'],
  [25,'Sums received towards Digital Bharat Nidhi are first credited to','The Consolidated Fund of India',['Public Account of India','Contingency Fund of India','RBI'],'s.25'],
  [25,'Which is an objective of Digital Bharat Nidhi under section 25?','Support research and development of telecom technologies',['Pay salaries of DoT staff','Fund election campaigns','Subsidise electricity'],'s.25(b)'],
  [25,'Universal service under section 25(a) targets','Underserved rural, remote and urban areas',['Only metro cities','Only rural areas','Only border areas'],'s.25(a)'],
  [26,'Digital Bharat Nidhi is administered','In the manner prescribed by rules',['By TRAI','By the Comptroller and Auditor General','By State Governments'],'s.26'],
  [27,'A "regulatory sandbox" under section 27 is','A live testing environment for new products/services on a limited set of users for a specified period',['A spectrum auction','A penalty proceeding','A court-annexed mediation'],'s.27 Expl.'],
  [27,'Regulatory sandboxes are created to encourage','Innovation and technological development in telecommunication',['Spectrum hoarding','Tax collection','Interception'],'s.27'],
  [28,'A "specified message" under section 28(1) is one that','Offers, advertises or promotes goods, services, property, business, employment or investment opportunity',['Is sent by Government','Contains personal greetings','Is an emergency alert'],'s.28(1)'],
  [28,'A message is a "specified message" even if the goods or opportunity offered are','Not real or unlawful to acquire',['Real only','Lawful only','Free only'],'s.28(1)'],
  [28,'The register to ensure users do not receive specified messages without consent is called','"Do Not Disturb" register',['National Spam Register','Consent Ledger','Telecom Privacy Register'],'s.28(2)(b)'],
  [28,'Under section 28(3), authorised entities providing services must establish','An online mechanism for registering and redressing user grievances',['A physical complaint box only','A call centre in every district','A court'],'s.28(3)'],
  [28,'User-protection measures under section 28(2) must be in consonance with','TRAI regulations',['RBI guidelines','SEBI rules','Consumer Commission orders'],'s.28(2)'],
  [29,'Which is a duty of users under section 29?','Not to furnish false particulars or impersonate while establishing identity',['To pay advance tariff','To install a specific app','To renew SIM annually'],'s.29(a)'],
  [30,'Online dispute resolution under section 30 is between','Users and authorised entities providing telecom services',['Two operators only','Government and TRAI','Tower companies and landowners'],'s.30(1)'],
  [30,'Section 30 shall not affect rights of consumers under','The Consumer Protection Act, 2019',['The Contract Act, 1872','The IT Act, 2000','The Competition Act, 2002'],'s.30(3)'],
  [30,'Participation in the online dispute resolution mechanism is','Mandatory for every authorised entity providing telecom services',['Optional','Only for public sector operators','Only on TRAI direction'],'s.30(2)'],
  [32,'Civil penalties for breach of authorisation/assignment terms are specified in','The Second Schedule',['The First Schedule','The Third Schedule','Section 42'],'s.32(1)(a)(ii)'],
  [32,'Who finally decides suspension, curtailment or revocation of an authorisation under section 32(2)?','The Central Government, after the AO\'s recommendation',['The Adjudicating Officer','TDSAT','TRAI'],'s.32(2)'],
  [32,'A suspension or revocation under section 32(2) may be reversed if','The substantial violation is remedied to the satisfaction of the Central Government',['TRAI so recommends','The entity pays double fees','A year passes'],'s.32(2)'],
  [32,'Which is a factor for determining civil penalty under section 32(3)?','Revenue loss caused to the Central Government',['Market share of the entity','Number of employees','Political affiliation'],'s.32(3)(f)'],
  [33,'Contraventions under section 33 and their maximum civil penalties are specified in','The Third Schedule',['The Second Schedule','The First Schedule','Section 56'],'s.33(1)'],
  [33,'The Adjudicating Officer may inquire into contraventions under section 33 on','A complaint or suo motu',['Only TRAI reference','Only police report','Only court direction'],'s.33(1)'],
  [33,'The Third Schedule applies to','Abetment, attempt or conspiracy to commit such contravention as well',['Only completed contraventions','Only companies','Only foreign entities'],'s.33(2)'],
  [34,'Acceptance of a voluntary undertaking submitted BEFORE any notice under section 34(1) operates as','A bar on proceedings under the Chapter',['A conviction','An admission requiring maximum penalty','A licence suspension'],'s.34(2)'],
  [34,'A voluntary undertaking submitted DURING hearing under section 34(4) is treated as','A mitigation measure for determining civil penalty',['A complete bar on proceedings','An admission of guilt for prosecution','Irrelevant'],'s.34(5)'],
  [34,'Voluntary undertaking under section 34 is available for contraventions under section 32 or','Serial No. 4 of the Third Schedule',['Section 42 offences','Serial No. 1 of the First Schedule','Section 29 only'],'s.34(1)'],
  [34,'If an entity fails to comply with its voluntary undertaking, the AO may','Proceed to impose civil penalties after a reasonable opportunity of hearing',['Immediately arrest officers','Cancel spectrum without hearing','Refer to Supreme Court'],'s.34(8)'],
  [34,'A voluntary undertaking may include an undertaking to','Publicise the voluntary undertaking',['Pay bribe','Withdraw appeals in other courts','Transfer shares to Government'],'s.34(6)'],
  [35,'The Adjudicating Officer must be an officer of the Central Government not below the rank of','Joint Secretary',['Additional Secretary','Secretary','Deputy Secretary'],'s.35(1)'],
  [36,'Members of the Designated Appeals Committee must be officers not below the rank of','Additional Secretary',['Joint Secretary','Under Secretary','Cabinet Secretary'],'s.36(1)'],
  [36,'Appeal to the Designated Appeals Committee must be filed within','30 days from receipt of the AO\'s order',['60 days','90 days','15 days'],'s.36(2)'],
  [37,'Functioning of the AO and Designated Appeals Committee shall, as far as possible, be','Digital by design',['Paper-based','Held in open court only','Confidential and offline'],'s.37(1)'],
  [37,'Proceedings before the AO and DAC are deemed judicial proceedings within sections','193 and 228 of the Indian Penal Code',['420 and 406 IPC','65A and 65B Evidence Act','138 NI Act'],'s.37(2)'],
  [37,'The AO and DAC have the same powers as','A civil court',['A criminal court','The High Court','TRAI'],'s.37(2)'],
  [38,'Orders of the AO or DAC are executable as if they were','A decree of a civil court',['An arbitral award','A TRAI direction','A criminal sentence'],'s.38'],
  [39,'Appeals relating to section 32 matters from the DAC lie to','The Telecom Disputes Settlement and Appellate Tribunal (TDSAT)',['Civil court','High Court','TRAI'],'s.39'],
  [39,'The time limit for appeal to TDSAT under section 39 is','30 days',['60 days','90 days','45 days'],'s.39'],
  [39,'TDSAT is constituted under section ____ of the TRAI Act, 1997','14',['11','38','2'],'s.39'],
  [40,'Appeals relating to section 33 matters from the DAC lie to','A civil court having jurisdiction',['TDSAT','Supreme Court only','TRAI'],'s.40'],
  [41,'Section 41 bars the jurisdiction of','Civil courts on matters the AO, DAC, Central Government or TDSAT are empowered to determine',['High Courts under Article 226','Criminal courts','Consumer commissions entirely'],'s.41'],
  [42,'All offences under section 42 are, notwithstanding the CrPC, 1973','Cognizable and non-bailable',['Non-cognizable and bailable','Cognizable and bailable','Compoundable'],'s.42(7)'],
  [42,'No court inferior to which can try an offence punishable under the Act?','Chief Metropolitan Magistrate or Chief Judicial Magistrate of first class',['Judicial Magistrate second class','Sessions Court only','High Court only'],'s.42(8)'],
  [42,'Causing damage to a telecom network OTHER than critical infrastructure attracts','Compensation for damage and fine up to ₹50 lakh',['Imprisonment up to 3 years','Fine up to ₹2 crore','Death penalty'],'s.42(5)'],
  [42,'"Personation" in section 42(2) has the meaning under section ____ of the IPC','416',['420','415','499'],'s.42(2) Expl.(i)'],
  [42,'"Data of an authorised entity" under section 42(2) includes','Call data records, IP data records, traffic data and subscriber data records',['Only billing data','Only Aadhaar data','Only content of calls'],'s.42(2) Expl.(ii)'],
  [42,'For wilful contravention of section 21 measures, in addition to punishment the Central Government may','Suspend or terminate the telecommunication service of such person',['Confiscate all property','Deport the person','Cancel his passport'],'s.42(4)'],
  [42,'An abettor of an offence under the Act, where the offence is committed in consequence, is punished with','The punishment provided for the offence',['Half the punishment','Fine only','No punishment'],'s.42(6)'],
  [43,'Search under section 43 can be made of','Any building, vehicle, vessel, aircraft or place',['Only buildings','Only vehicles','Only offices of operators'],'s.43'],
  [43,'Who may search premises under section 43?','An officer authorised by the Central Government',['Any constable','TRAI Chairperson','Any user'],'s.43'],
  [44,'Information under section 44 may be required from an authorised entity in relation to','Pending or apprehended civil or criminal proceedings',['Election campaigns','Marketing research','Tax refunds'],'s.44'],
  [44,'The officer directing supply of information under section 44 must be','Specially authorised in writing by the Central Government',['A police inspector','A TRAI official','A District Judge'],'s.44'],
  [45,'Section 45 allows authorised entities to provide security interest to','Lenders financing such entities',['Shareholders','Consumers','Foreign governments'],'s.45'],
  [46,'Certification to operate radio equipment on vessels covers vessels registered under','The Merchant Shipping Act, 1958',['The Inland Vessels Act, 2021','The Major Port Authorities Act, 2021','The Coast Guard Act, 1978'],'s.46'],
  [46,'Certification to operate radio equipment on aircraft covers aircraft registered under','The Aircraft Act, 1934',['The Airports Authority of India Act, 1994','The Carriage by Air Act, 1972','The Air Corporations Act, 1953'],'s.46 (text as enacted)'],
  [47,'"Amateur services" under section 47 are carried out','Solely with a personal aim and without any pecuniary interest',['For commercial broadcasting','For defence purposes','For profit'],'s.47 Expl.(a)'],
  [47,'Certification of amateur station operators may be granted through','Conduct of examinations',['Auction','Lottery','Payment alone'],'s.47'],
  [48,'Possession or use of equipment that blocks telecommunication is','Prohibited unless permitted by the Central Government or authorised authority',['Freely allowed','Allowed for private schools','Allowed for any business'],'s.48'],
  [49,'Penalties under Chapters VIII or IX are','In addition to, and not in derogation of, liability for compensation or fees',['In lieu of all other liabilities','A bar on civil suits','Subject to TRAI waiver'],'s.49(1)'],
  [50,'The Act applies to an offence committed outside India if it involves','A telecom service provided in India, or equipment or network located in India',['An Indian citizen only','Any foreign network','A UN body'],'s.50'],
  [51,'Protection for action taken in good faith under section 51 covers','Central Government, State Government, any authority under the Act and persons acting on their behalf',['Only TRAI','Only operators','Only users'],'s.51'],
  [52,'If a conflict arises between the Act and any other law, under section 52(2)','The provisions of the Telecommunications Act, 2023 prevail to the extent of conflict',['The other law prevails','State law prevails','The matter goes to Parliament'],'s.52(2)'],
  [53,'Implementation of the Act under section 53 shall be','Digital by design',['Manual','Decentralised to States','By TRAI only'],'s.53'],
  [54,'Section 54 protects employees of an authorised entity from being compelled to prove records submitted under','Section 65B(4) of the Indian Evidence Act, 1872',['Section 91 CrPC','Section 79 IT Act','Order XVI CPC'],'s.54'],
  [54,'An employee may still be compelled to appear under section 54 if','The Court or a Judge so orders for special cause',['The police request','TRAI requests','The user demands'],'s.54'],
  [55,'Authorisations in the Continental Shelf and EEZ are subject to','The Territorial Waters, Continental Shelf, EEZ and other Maritime Zones Act, 1976',['The Merchant Shipping Act, 1958','The Coast Guard Act, 1978','UNCLOS only'],'s.55'],
  [56,'Rules under section 56(1) are made by notification and subject to','The condition of previous publication',['Approval of TRAI','Approval of the President','Consent of States'],'s.56(1)'],
  [56,'Every rule and Schedule amendment must be laid before each House of Parliament for a total period of','Thirty days',['Fourteen days','Sixty days','Ninety days'],'s.56(3)'],
  [57,'Penalty or civil penalty specified by amendment of the Second or Third Schedule shall not exceed','₹10 crore',['₹2 crore','₹50 lakh','₹100 crore'],'s.57(1) proviso'],
  [57,'An amendment to a Schedule under section 57 takes effect','As if enacted in the Act, from the date of notification unless otherwise directed',['Only after Parliament approval','After one year','Retrospectively from 2023'],'s.57(2)'],
  [58,'No order to remove difficulties under section 58 can be made after','Three years from commencement of the Act',['Two years','Five years','One year'],'s.58(1) proviso'],
  [58,'An order under section 58 must be','Laid before each House of Parliament',['Approved by TRAI','Approved by Supreme Court','Published only online'],'s.58(2)'],
  [59,'Section 59 amends which enactment?','The Telecom Regulatory Authority of India Act, 1997',['The Information Technology Act, 2000','The Indian Telegraph Act, 1885','The Cable Television Networks (Regulation) Act, 1995'],'s.59'],
  [59,'After the 2023 amendment, a government servant can be TRAI Chairperson only if he has held the post of','Secretary to the Government of India or equivalent',['Joint Secretary','Additional Secretary','Director'],'s.59(b)'],
  [59,'After the 2023 amendment, a government servant can be a TRAI Member only if he has held the post of','Additional Secretary to the Government of India or equivalent',['Secretary','Joint Secretary','Under Secretary'],'s.59(b)'],
  [59,'A non-government person appointed TRAI Chairperson must have at least','30 years of professional experience',['25 years','20 years','15 years'],'s.59(b)'],
  [59,'A non-government person appointed TRAI Member must have at least','25 years of professional experience',['30 years','20 years','10 years'],'s.59(b)'],
  [59,'After amendment by section 59, TRAI must communicate further recommendations on a back-reference within','Thirty days',['Fifteen days','Sixty days','Seven days'],'s.59(c)'],
  [59,'Section 59 empowers TRAI to direct authorised entities to abstain from','Predatory pricing harmful to competition',['Spectrum auctions','Paying licence fee','Filing appeals'],'s.59(c)'],
  [59,'After amendment, TDSAT hears and disposes of appeals under which section of the 2023 Act?','Section 39',['Section 40','Section 36','Section 42'],'s.59(d)'],
  [60,'Section 60(1) repeals','The Indian Telegraph Act, 1885 and the Indian Wireless Telegraphy Act, 1933',['Only the Indian Telegraph Act, 1885','The TRAI Act, 1997','The IT Act, 2000'],'s.60(1)'],
  [60,'Part III of the Indian Telegraph Act, 1885 continues to apply to transmission lines under section 164 of','The Electricity Act, 2003',['The Railways Act, 1989','The Petroleum Act, 1934','The National Highways Act, 1956'],'s.60(3)'],
  [60,'Licences granted under the repealed Acts are, under section 60(2),','Deemed to have been granted under the 2023 Act',['Void','Required to be re-issued','Valid only for one year'],'s.60(2)'],
  [61,'Rules made under the Indian Telegraph Act, 1885 continue under section 61 if','They relate to matters provided in the Act and are not inconsistent, until superseded',['TRAI approves','Parliament re-enacts them','They were made after 2020'],'s.61'],
  [62,'Section 62 validates actions taken before the appointed day relating to','Assignment of spectrum, telecom services, networks or infrastructure',['Income tax assessments','Elections','Land acquisition generally'],'s.62']
  ];

  // ---------- True/False pairs: [section, TRUE statement, FALSE statement] ----------
  var TFP = [
  [1,'The Act can apply to an offence committed outside India by any person, as provided in the Act.','The Act has no application to any offence committed outside India.'],
  [3,'Authorisation is required to possess radio equipment.','Authorisation is not required to possess radio equipment.'],
  [3,'Old licences without a definite validity may continue for five years from the appointed day.','Old licences without a definite validity may continue for ten years from the appointed day.'],
  [3,'Authorised entities may undertake merger, demerger or acquisition subject to law.','Authorised entities are absolutely barred from any merger or demerger.'],
  [3,'Notified service providers must use verifiable biometric based identification of customers.','The Act prohibits biometric identification of telecom customers.'],
  [4,'Spectrum is assigned by auction except for entries listed in the First Schedule.','Spectrum is always assigned by administrative process except entries in the First Schedule.'],
  [4,'The Central Government is owner of spectrum on behalf of the people.','TRAI is owner of spectrum on behalf of the people.'],
  [4,'A notification amending the First Schedule must be laid before each House of Parliament.','A notification amending the First Schedule need not be laid before Parliament.'],
  [4,'Administratively assigned spectrum before the appointed day stays valid for five years or till expiry, whichever is earlier.','Administratively assigned spectrum before the appointed day stays valid for five years or till expiry, whichever is later.'],
  [5,'Re-farming means repurposing a frequency range for a different use.','Re-farming means rearrangement of a frequency range for the same use.'],
  [7,'Secondary assignment must not cause harmful interference to the primary assignee.','Secondary assignment may cause harmful interference to the primary assignee.'],
  [7,'Unutilised spectrum may be terminated after giving the assignee a reasonable opportunity of being heard.','Unutilised spectrum may be terminated without hearing the assignee.'],
  [8,'Sharing, trading, leasing and surrender of spectrum may be permitted.','Trading and leasing of spectrum are completely prohibited by the Act.'],
  [9,'No refund of fees is allowed if an authorisation is revoked.','Full refund of fees is allowed if an authorisation is revoked.'],
  [10,'A local authority is a public entity for the Right of Way Chapter.','A local authority is excluded from the definition of public entity.'],
  [11,'Rejection of a right-of-way application by a public entity must be based on reasonable grounds recorded in writing.','A public entity may reject a right-of-way application without recording any reasons.'],
  [12,'Right of way over private property is through an agreement with consideration mutually agreed.','Right of way over private property is granted free of any consideration.'],
  [13,'Right of way must be granted in a non-discriminatory manner.','Right of way may be granted exclusively to a single facility provider as a rule.'],
  [14,'A telecom network installed on property is not part of that property for property tax.','A telecom network installed on property is part of that property for property tax.'],
  [14,'A facility provider gets no right, title or interest in the property except right to use.','A facility provider becomes co-owner of the property where the tower stands.'],
  [15,'Common ducts and cable corridors are available on open access basis.','Common ducts and cable corridors are reserved exclusively for BSNL.'],
  [16,'If a facility provider omits to relocate on requisition, the owner may apply to the District Magistrate.','If a facility provider omits to relocate on requisition, the owner must approach TDSAT.'],
  [17,'A District Magistrate may restrain interference with a telecom network for a period not exceeding one month.','A District Magistrate may restrain interference with a telecom network for up to one year.'],
  [18,'Compensation disputes under the Right of Way Chapter are decided by the District Judge.','Compensation disputes under the Right of Way Chapter are decided by TDSAT.'],
  [19,'Standards may be notified for encryption and data processing in telecommunication.','The Act does not permit standards on cyber security.'],
  [20,'A State Government may take temporary possession of a telecom service during public emergency.','Only TRAI may take temporary possession of a telecom service during public emergency.'],
  [20,'Press messages of accredited correspondents are not intercepted unless prohibited under section 20(2)(a).','Press messages of accredited correspondents may be intercepted freely.'],
  [20,'Interception orders under section 20(2) need reasons recorded in writing.','Interception orders under section 20(2) need no reasons.'],
  [21,'The Central Government may mandate procurement only from trusted sources.','The Act prohibits restrictions on sources of telecom equipment.'],
  [22,'Critical Telecommunication Infrastructure is declared by notification in the Official Gazette.','Critical Telecommunication Infrastructure is declared by TRAI regulation.'],
  [24,'The Universal Service Obligation Fund became the Digital Bharat Nidhi.','The Digital Bharat Nidhi replaced the National Investment Fund.'],
  [24,'Balance in Digital Bharat Nidhi does not lapse at the end of the financial year.','Balance in Digital Bharat Nidhi lapses at the end of every financial year.'],
  [25,'Digital Bharat Nidhi receipts are first credited to the Consolidated Fund of India.','Digital Bharat Nidhi receipts are first credited to the Contingency Fund of India.'],
  [27,'A regulatory sandbox involves a limited set of users for a specified period.','A regulatory sandbox applies to all users permanently.'],
  [28,'A "Do Not Disturb" register may be maintained to protect users from specified messages.','The Act abolishes the "Do Not Disturb" register.'],
  [28,'A promotional message is a specified message even if the opportunity offered is not real.','A promotional message is a specified message only if the opportunity offered is real.'],
  [29,'A user must not impersonate another person while establishing identity.','A user may impersonate another person if no loss is caused.'],
  [30,'Section 30 does not affect rights under the Consumer Protection Act, 2019.','Section 30 excludes remedies under the Consumer Protection Act, 2019.'],
  [32,'The Adjudicating Officer can only recommend suspension or revocation; the Central Government decides.','The Adjudicating Officer himself finally revokes the authorisation.'],
  [33,'The Adjudicating Officer may act suo motu on contraventions in the Third Schedule.','The Adjudicating Officer can never act suo motu.'],
  [34,'A voluntary undertaking accepted before notice bars proceedings under the Chapter.','A voluntary undertaking accepted before notice doubles the penalty.'],
  [35,'The Adjudicating Officer is not below the rank of Joint Secretary.','The Adjudicating Officer is not below the rank of Additional Secretary.'],
  [36,'Members of the Designated Appeals Committee are not below the rank of Additional Secretary.','Members of the Designated Appeals Committee are not below the rank of Joint Secretary.'],
  [36,'Appeal to the Designated Appeals Committee lies within thirty days.','Appeal to the Designated Appeals Committee lies within ninety days.'],
  [37,'The AO and DAC have the same powers as a civil court.','The AO and DAC have the powers of a Sessions Court.'],
  [39,'Appeals on section 32 matters from the DAC go to TDSAT.','Appeals on section 32 matters from the DAC go to the civil court.'],
  [40,'Appeals on section 33 matters from the DAC go to a civil court.','Appeals on section 33 matters from the DAC go to TDSAT.'],
  [42,'All offences under section 42 are cognizable and non-bailable.','All offences under section 42 are non-cognizable and bailable.'],
  [42,'Unauthorised interception of a message is punishable with up to 3 years or fine up to ₹2 crore or both.','Unauthorised interception of a message is punishable with up to 7 years imprisonment.'],
  [42,'Tampering with telecommunication identifiers is punishable with fine up to ₹50 lakh.','Tampering with telecommunication identifiers is punishable with fine up to ₹10 crore.'],
  [42,'Damage to a non-critical telecom network attracts compensation and fine up to ₹50 lakh.','Damage to a non-critical telecom network attracts mandatory imprisonment of 3 years.'],
  [42,'No court inferior to a CMM or CJM of first class shall try offences under the Act.','A Judicial Magistrate of second class may try offences under the Act.'],
  [44,'Information may be sought for pending or apprehended civil or criminal proceedings.','Information may be sought only after a final conviction.'],
  [47,'Amateur services are without any pecuniary interest.','Amateur services are commercial radio services for profit.'],
  [48,'Use of signal-blocking equipment is prohibited unless permitted.','Any person may freely use signal-blocking equipment.'],
  [50,'The Act applies to acts outside India involving telecom networks located in India.','The Act never applies to acts done outside India.'],
  [52,'In case of conflict with another law, the Telecommunications Act, 2023 prevails.','In case of conflict with another law, the other law always prevails.'],
  [53,'Implementation of the Act shall be digital by design.','Implementation of the Act must be paper-based.'],
  [56,'Rules are made subject to the condition of previous publication.','Rules are made without any previous publication.'],
  [57,'Penalties set by amending the Schedules cannot exceed ₹10 crore.','Penalties set by amending the Schedules cannot exceed ₹1 crore.'],
  [58,'The power to remove difficulties expires three years after commencement.','The power to remove difficulties never expires.'],
  [59,'A non-government TRAI Chairperson needs at least thirty years of professional experience.','A non-government TRAI Chairperson needs at least ten years of professional experience.'],
  [60,'The Indian Wireless Telegraphy Act, 1933 is repealed by the 2023 Act.','The Indian Wireless Telegraphy Act, 1933 continues in force after the 2023 Act.'],
  [60,'Part III of the Telegraph Act, 1885 continues for section 164 of the Electricity Act, 2003.','Part III of the Telegraph Act, 1885 is repealed for all purposes including the Electricity Act.'],
  [61,'Rules under the repealed Acts continue until superseded, if not inconsistent.','All rules under the repealed Acts lapse immediately.']
  ];

  // ---------- Generator ----------
  var Q = [], seen = {};
  var OH = { 'True': 'Sahi', 'False': 'Galat', 'Only one': 'Sirf ek', 'Only two': 'Sirf do', 'All three': 'Teeno', 'None': 'Koi nahi',
    'Statement I is correct, Statement II is incorrect': 'Statement I sahi, Statement II galat', 'Statement I is incorrect, Statement II is correct': 'Statement I galat, Statement II sahi',
    'Both statements are correct': 'Dono sahi', 'Both statements are incorrect': 'Dono galat' };
  TFP.forEach(function (p, i) { OH[p[1]] = HG.TF[i][0]; OH[p[2]] = HG.TF[i][1]; });
  function th(p) { var i = TFP.indexOf(p); return HG.TF[i]; } // [trueH, falseH]
  function add(s, type, q, ans, wrong, note, seed, hq) {
    var key = q + '|' + ans;
    if (seen[key]) return; seen[key] = 1;
    var r = rng(seed || Q.length + 7);
    var opts = shuffle([ans].concat(wrong.slice(0, 3)), r);
    var item = { id: Q.length + 1, s: s, g: grp(s), t: type, q: q, o: opts, a: opts.indexOf(ans), n: note || ('Section ' + s) };
    if (hq) item.hq = hq;
    var ho = opts.map(function (o) { return OH[o] || (HG.O && HG.O[o]) || null; });
    if (ho.some(Boolean)) item.ho = ho;
    Q.push(item);
  }
  var secNums = Object.keys(SEC).map(Number);
  function secLabel(n) { return 'Section ' + n; }

  // 1. Hand facts
  F.forEach(function (f, i) { add(f[0], 'Fact', f[1], f[2], f[3], f[4] + ' — Telecommunications Act, 2023', 1000 + i, HG.F[i]); });

  // 2. Section ↔ title (4 phrasings each, different distractor sets)
  secNums.forEach(function (n) {
    var r = rng(n * 31);
    var titles = secNums.map(function (k) { return SEC[k]; });
    add(n, 'Section', 'Section ' + n + ' of the Telecommunications Act, 2023 deals with:', SEC[n], pick(titles, 3, r, [SEC[n]]), 'Heading of s.' + n, n * 11, 'Section ' + n + ' kis vishay se juda hai?');
    add(n, 'Section', 'Which section of the Telecommunications Act, 2023 is titled "' + SEC[n] + '"?', secLabel(n), pick(secNums.map(secLabel), 3, r, [secLabel(n)]), 'Heading of s.' + n, n * 13, 'Kis section ka title "' + SEC[n] + '" hai?');
    var near = secNums.filter(function (k) { return k !== n && Math.abs(k - n) <= 4; }).map(secLabel);
    add(n, 'Section', 'Identify the correct section: "' + SEC[n] + '"', secLabel(n), pick(near, 3, r, []), 'Heading of s.' + n, n * 17, 'Sahi section pehchano: "' + SEC[n] + '"');
    var nearT = secNums.filter(function (k) { return k !== n && Math.abs(k - n) <= 5; }).map(function (k) { return SEC[k]; });
    add(n, 'Section', 'In the Telecommunications Act, 2023, the heading of section ' + n + ' is:', SEC[n], pick(nearT, 3, r, []), 'Heading of s.' + n, n * 19, 'Section ' + n + ' ki heading kya hai?');
  });

  // 3. Definitions both ways (+ clause letter)
  DEF.forEach(function (d, i) {
    var r = rng(500 + i), others = DEF.filter(function (x) { return x !== d; });
    add(2, 'Definition', 'Under section 2(' + d[0] + '), "' + d[1] + '" means:', d[2], pick(others.map(function (x) { return x[2]; }), 3, r, []), 's.2(' + d[0] + ')', 600 + i, 'Section 2(' + d[0] + ') me "' + d[1] + '" ka matlab kya hai?');
    add(2, 'Definition', 'Which term is defined in section 2 as "' + d[2] + '"?', d[1], pick(others.map(function (x) { return x[1]; }), 3, r, []), 's.2(' + d[0] + ')', 700 + i, 'Section 2 me kaunsa term "' + d[2] + '" ke roop me define hai?');
    add(2, 'Definition', 'The term "' + d[1] + '" is defined in which clause of section 2?', 'Clause (' + d[0] + ')', pick(others.map(function (x) { return 'Clause (' + x[0] + ')'; }), 3, r, []), 's.2(' + d[0] + ')', 800 + i, '"' + d[1] + '" section 2 ke kis clause me define hai?');
  });

  // 4. Commencement checks
  C1.forEach(function (n, i) { add(n, 'Commencement', 'Section ' + n + ' (' + SEC[n] + ') was brought into force with effect from:', '26 June 2024', ['5 July 2024', '24 December 2023', '1 January 2025'], 'Footnote to s.1: S.O. 2408(E) dated 26-06-2024', 900 + i, 'Section ' + n + ' (' + SEC[n] + ') kis date se lagu hua?'); });
  C2.forEach(function (n, i) { add(n, 'Commencement', 'Section ' + n + ' (' + SEC[n] + ') was brought into force with effect from:', '5 July 2024', ['26 June 2024', '24 December 2023', '1 January 2025'], 'Footnote to s.1: S.O. 2623(E) dated 05-07-2024', 950 + i, 'Section ' + n + ' (' + SEC[n] + ') kis date se lagu hua?'); });

  // 5. Rule-making heads, section 56(2)
  RULES.forEach(function (rr, i) {
    var r = rng(1200 + i), others = RULES.filter(function (x) { return x !== rr; });
    add(56, 'Rules', 'Rules under section 56(2)(' + rr[0] + ') relate to:', rr[1], pick(others.map(function (x) { return x[1]; }), 3, r, []), 's.56(2)(' + rr[0] + ') read with s.' + rr[2], 1300 + i, 'Section 56(2)(' + rr[0] + ') ke rules kis vishay se jude hain?');
    add(56, 'Rules', 'Section 56(2)(' + rr[0] + ') empowers rules for the matter under which provision?', 'Section ' + rr[2], pick(others.map(function (x) { return 'Section ' + x[2]; }), 3, r, ['Section ' + rr[2]]), 's.56(2)(' + rr[0] + ')', 1400 + i, 'Section 56(2)(' + rr[0] + ') kis provision ke matter ke liye rules banane ki power deta hai?');
    add(56, 'Rules', 'Rules on "' + rr[1] + '" are made under which clause of section 56(2)?', 'Clause (' + rr[0] + ')', pick(others.map(function (x) { return 'Clause (' + x[0] + ')'; }), 3, r, []), 's.56(2)(' + rr[0] + ')', 1500 + i, '"' + rr[1] + '" par rules section 56(2) ke kis clause me bante hain?');
  });

  // 6. Offences matrix
  var FINES = ['₹2 crore', '₹50 lakh', '₹10 crore', '₹1 crore', '₹25 lakh', '₹5 crore'];
  var TERMS = ['3 years', '7 years', '1 year', '10 years', '6 months'];
  OFF.forEach(function (o, i) {
    var r = rng(1600 + i);
    add(42, 'Offence', 'Maximum fine for ' + o[0] + ' (section ' + o[1] + '):', o[3], pick(FINES, 3, r, [o[3]]), 's.' + o[1], 1700 + i, 'Is offence ka maximum fine kitna hai: ' + o[0] + ' (section ' + o[1] + ')?');
    add(42, 'Offence', 'Maximum imprisonment for ' + o[0] + ':', o[2], pick(TERMS, 3, r, [o[2]]), 's.' + o[1] + ' (term up to 3 years, or fine, or both)', 1800 + i, 'Is offence ki maximum jail kitni hai: ' + o[0] + '?');
    add(42, 'Offence', 'Which provision punishes ' + o[0] + '?', 'Section ' + o[1], pick(['Section 42(1)', 'Section 42(2)(a)', 'Section 42(2)(b)', 'Section 42(3)(a)', 'Section 42(3)(c)', 'Section 42(3)(d)', 'Section 42(4)', 'Section 42(5)', 'Section 48', 'Section 33'], 3, r, ['Section ' + o[1]]), 's.' + o[1], 1900 + i, 'Kaunsa provision is offence ki saza deta hai: ' + o[0] + '?');
    add(42, 'Scenario', 'Case: A person is found ' + o[0] + '. The offence is:', 'Cognizable and non-bailable, punishable up to ' + o[2] + ' or fine up to ' + o[3] + ' or both', pick(['Non-cognizable, fine only up to ₹1 lakh', 'Bailable, punishable up to 7 years', 'Only a civil contravention under the Third Schedule', 'Compoundable with fine up to ₹5,000', 'Cognizable and non-bailable, punishable up to ' + o[2] + ' or fine up to ' + (o[3] === '₹2 crore' ? '₹50 lakh' : '₹2 crore') + ' or both'], 3, r, []), 's.' + o[1] + ' r/w s.42(7)', 2000 + i, 'Case: Ek person ye karte paya gaya — ' + o[0] + '. Yeh offence kaisa hai?');
  });

  // 7. True / False
  TFP.forEach(function (p, i) {
    add(p[0], 'True/False', 'True or False? ' + p[1], 'True', ['False'], 's.' + p[0], 2100 + i, 'Sahi ya Galat? ' + HG.TF[i][0]);
    add(p[0], 'True/False', 'True or False? ' + p[2], 'False', ['True'], 's.' + p[0] + ' — correct position: ' + p[1], 2200 + i, 'Sahi ya Galat? ' + HG.TF[i][1]);
  });

  // 8. "Which statement is correct / incorrect?" — combinatorial from verified TF pairs
  var r8 = rng(424242);
  for (var k = 0; k < 520; k++) {
    var i = Math.floor(r8() * TFP.length), p = TFP[i];
    var falses = pick(TFP.filter(function (x) { return x !== p; }), 3, r8, []).map(function (x) { return x[2]; });
    add(p[0], 'Statement', 'Which one of the following statements about the Telecommunications Act, 2023 is CORRECT?', p[1], falses, 's.' + p[0], 3000 + k, 'Telecommunications Act, 2023 ke baare me inme se kaunsa statement SAHI hai?');
    var trues = pick(TFP.filter(function (x) { return x !== p; }), 3, r8, []).map(function (x) { return x[1]; });
    add(p[0], 'Statement', 'Which one of the following statements about the Telecommunications Act, 2023 is INCORRECT?', p[2], trues, 's.' + p[0] + ' — correct position: ' + p[1], 4000 + k, 'Telecommunications Act, 2023 ke baare me inme se kaunsa statement GALAT hai?');
  }

  // 9. Assertion–Reason style built only from true facts of the SAME section (A true, R true, R explains A? — we only ask "both true")
  var r9 = rng(99);
  TFP.forEach(function (p, i) {
    add(p[0], 'Statements I & II', 'Statement I: ' + p[1] + '\nStatement II: ' + TFP[(i + 7) % TFP.length][2] + '\nWhich is correct?', 'Statement I is correct, Statement II is incorrect', ['Both statements are correct', 'Statement I is incorrect, Statement II is correct', 'Both statements are incorrect'], 'I: s.' + p[0] + '; II false — correct: ' + TFP[(i + 7) % TFP.length][1], 5000 + i, 'Statement I: ' + th(p)[0] + '\nStatement II: ' + th(TFP[(i + 7) % TFP.length])[1] + '\nKaunsa sahi hai?');
    add(p[0], 'Statements I & II', 'Statement I: ' + p[2] + '\nStatement II: ' + TFP[(i + 11) % TFP.length][1] + '\nWhich is correct?', 'Statement I is incorrect, Statement II is correct', ['Both statements are correct', 'Statement I is correct, Statement II is incorrect', 'Both statements are incorrect'], 'I false — correct: ' + p[1], 5100 + i, 'Statement I: ' + th(p)[1] + '\nStatement II: ' + th(TFP[(i + 11) % TFP.length])[0] + '\nKaunsa sahi hai?');
    add(p[0], 'Statements I & II', 'Statement I: ' + p[1] + '\nStatement II: ' + TFP[(i + 13) % TFP.length][1] + '\nWhich is correct?', 'Both statements are correct', ['Statement I is correct, Statement II is incorrect', 'Statement I is incorrect, Statement II is correct', 'Both statements are incorrect'], 's.' + p[0] + ' and s.' + TFP[(i + 13) % TFP.length][0], 5200 + i, 'Statement I: ' + th(p)[0] + '\nStatement II: ' + th(TFP[(i + 13) % TFP.length])[0] + '\nKaunsa sahi hai?');
    add(p[0], 'Statements I & II', 'Statement I: ' + p[2] + '\nStatement II: ' + TFP[(i + 17) % TFP.length][2] + '\nWhich is correct?', 'Both statements are incorrect', ['Both statements are correct', 'Statement I is correct, Statement II is incorrect', 'Statement I is incorrect, Statement II is correct'], 'Correct: ' + p[1] + ' / ' + TFP[(i + 17) % TFP.length][1], 5300 + i, 'Statement I: ' + th(p)[1] + '\nStatement II: ' + th(TFP[(i + 17) % TFP.length])[1] + '\nKaunsa sahi hai?');
  });

  // 10. Section-of-fact: which section contains this verified provision?
  F.forEach(function (f, i) {
    if (/India Code|Notification|Footnote/.test(f[4])) return;
    var r = rng(6000 + i);
    var wrong = pick(secNums.filter(function (k) { return k !== f[0] && Math.abs(k - f[0]) <= 8; }).map(secLabel), 3, r, []);
    add(f[0], 'Locate', 'Locate the provision: "' + f[1].replace(/[?:]$/, '') + ' — ' + f[2] + '". It is found in:', secLabel(f[0]), wrong, f[4], 6000 + i, 'Provision dhoondo: "' + HG.F[i] + ' — ' + f[2] + '". Yeh kis section me hai?');
  });

  // 11. "Expressly listed / NOT expressly listed" — lists copied from the text
  var LISTS = [
    [2,'section 2(g) definition of "message"',['sign','signal','writing','text','image','sound','video','data stream','intelligence','information'],['electricity','currency notes','postal parcels','physical goods']],
    [19,'section 19 (subjects for standards)',['telecommunication equipment, identifiers and network','telecommunication services','manufacture, import, distribution and sale of telecommunication equipment','telecommunication security','cyber security for telecommunication services and networks','encryption and data processing in telecommunication'],['film content certification','electricity tariffs','income tax rates','land revenue']],
    [21,'section 21 (national security measures)',['use of telecommunication equipment, services, networks and identifiers','standards for manufacture, import and distribution of telecommunication equipment','standards to be adopted by authorised entities or assignees','procurement only from trusted sources','suspension, removal or prohibition of equipment/services from notified countries or persons','taking over control and management of telecommunication services or networks'],['fixing retail tariffs of operators','appointing TRAI members','deciding individual user grievances','refund of licence fees']],
    [25,'section 25 (objectives of Digital Bharat Nidhi)',['universal service in underserved rural, remote and urban areas','research and development of telecommunication services, technologies and products','pilot projects, consultancy assistance and advisory support','introduction of telecommunication services, technologies and products'],['payment of salaries of DoT staff','repayment of operators\' bank loans','funding election campaigns','paying dividends to shareholders']],
    [32,'section 32(3) (factors for civil penalty)',['nature, gravity and duration of the contravention','number of persons affected and level of harm','intentional or negligent character','repetitive nature of the contravention','action taken to mitigate, including voluntary undertaking','revenue loss caused to the Central Government','aggravating factors such as disproportionate gain','mitigating factors such as timely rectification'],['nationality of the promoters','market capitalisation of the entity','number of employees of the entity','political affiliation of directors']],
    [10,'section 10(b) (meaning of "public entity")',['the Central Government','the State Government','a local authority','a body established by the Central or State Government or under any statute','a notified non-government entity managing a public facility'],['a private individual landowner','a partnership firm owning a shop','a foreign embassy','an un-notified private residents\' society']],
    [20,'section 20(2) (grounds for interception/suspension)',['sovereignty and integrity of India','defence and security of the State','friendly relations with foreign States','public order','preventing incitement to the commission of any offence'],['decency or morality','contempt of court','commercial interest of an operator','defamation']],
    [22,'section 22(3) (impact test for Critical Telecommunication Infrastructure)',['national security','economy','public health','safety'],['share price of an operator','profits of tower companies','sports broadcasting','election results']],
    [47,'section 47 (purposes of "amateur services")',['self-training','intercommunication','technical investigations'],['commercial broadcasting','paid advertising','profit-making messaging services']],
    [3,'section 3(1) (activities needing authorisation)',['providing telecommunication services','establishing, operating, maintaining or expanding a telecommunication network','possessing radio equipment'],['buying shares in a telecom company','using a telecom service as a subscriber','reading a telecom journal']],
    [11,'section 11(2) (acts permitted on public property)',['survey for feasibility of the network','enter to establish, operate or maintain the network','enter to repair, replace or augment the network','enter to remove or relocate the network'],['sell the public property','mortgage the public property','demolish the public property','acquire ownership of the property']]
  ];
  LISTS.forEach(function (L, li) {
    var r = rng(7000 + li), items = L[2], nots = L[3];
    items.forEach(function (it, ii) {
      add(L[0], 'Listed', 'Which of the following is expressly mentioned in ' + L[1] + '?', it, pick(nots, 3, r, []), 's.' + L[0], 7100 + li * 50 + ii, 'Inme se kya ' + HG.LIST[L[0]] + ' me expressly likha hai?');
    });
    nots.forEach(function (nt, ni) {
      var made = {};
      for (var t = 0; t < 12 && Object.keys(made).length < 4; t++) {
        var three = pick(items, 3, r, []); var key = three.slice().sort().join('|');
        if (made[key] || three.length < 3) continue; made[key] = 1;
        add(L[0], 'Not listed', 'Which of the following is NOT expressly mentioned in ' + L[1] + '?', nt, three, 's.' + L[0] + ' lists: ' + items.join('; '), 7600 + li * 50 + ni * 5 + t, 'Inme se kya ' + HG.LIST[L[0]] + ' me expressly NAHI likha hai?');
      }
    });
  });

  // 12. UPSC-style: "How many of the statements are correct?" and coded answers
  var r12 = rng(1212);
  function stmtSet(n) {
    var ps = pick(TFP, n, r12, []);
    return ps.map(function (p) { var tr = r12() < 0.5; return { t: tr ? p[1] : p[2], h: tr ? th(p)[0] : th(p)[1], ok: tr, p: p }; });
  }
  var CNT = ['Only one', 'Only two', 'All three', 'None'];
  for (var c = 0; c < 450; c++) {
    var S = stmtSet(3), nOk = S.filter(function (x) { return x.ok; }).length;
    var ans = nOk === 0 ? 'None' : CNT[nOk - 1];
    add(S[0].p[0], 'How many', 'Consider the following statements regarding the Telecommunications Act, 2023:\n1. ' + S[0].t + '\n2. ' + S[1].t + '\n3. ' + S[2].t + '\nHow many of the above statements are correct?', ans, CNT.filter(function (x) { return x !== ans; }), S.map(function (x, i) { return (i + 1) + ': ' + (x.ok ? 'correct' : 'incorrect — ' + x.p[1]); }).join(' | '), 8000 + c, 'Telecommunications Act, 2023 ke baare me ye statements dekho:\n1. ' + S[0].h + '\n2. ' + S[1].h + '\n3. ' + S[2].h + '\nInme se kitne statements sahi hain?');
  }
  var CODES = ['1 only', '2 only', '3 only', '1 and 2 only', '2 and 3 only', '1 and 3 only', '1, 2 and 3'];
  for (var d = 0; d < 380; d++) {
    var S2 = stmtSet(3), idx = [];
    S2.forEach(function (x, i) { if (x.ok) idx.push(i + 1); });
    if (!idx.length) continue;
    var lab = idx.length === 3 ? '1, 2 and 3' : idx.length === 2 ? idx[0] + ' and ' + idx[1] + ' only' : idx[0] + ' only';
    add(S2[0].p[0], 'Codes', 'Consider the following statements:\n1. ' + S2[0].t + '\n2. ' + S2[1].t + '\n3. ' + S2[2].t + '\nWhich of the statements given above is/are correct?', lab, pick(CODES, 3, r12, [lab]), S2.map(function (x, i) { return (i + 1) + ': ' + (x.ok ? 'correct' : 'incorrect — ' + x.p[1]); }).join(' | '), 9000 + d, 'Ye statements dekho:\n1. ' + S2[0].h + '\n2. ' + S2[1].h + '\n3. ' + S2[2].h + '\nUpar diye statements me se kaunsa/kaunse sahi hain?');
  }

  return { Q: Q, SEC: SEC, GROUPS: GROUPS, count: Q.length };
})();
if (typeof module !== 'undefined') module.exports = TA;
