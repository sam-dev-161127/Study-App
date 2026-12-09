'use strict';
const $=s=>document.querySelector(s), main=$('main'), nav=$('nav');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons={Home:'M3 10l9-7 9 7v10h-6v-7H9v7H3z',Focus:'M9 2h6m-3 3a8 8 0 1 0 .01 0M12 8v5l3 2',Study:'M3 5q5-2 9 1 5-3 9-1v14q-5-2-9 1-4-3-9-1zM12 6v14',Statistics:'M4 20V9m7 11V4m7 16v-8',Settings:'M9 3l1-1h4l1 2 2 1 2-.2 2 3-1 2v3l1 2-2 3-2-.2-2 1-1 2h-4l-1-2-2-1-2 .2-2-3 1-2v-3l-1-2 2-3 2 .2z M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0z'};
const icon=k=>'<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>';
const pages=Object.keys(icons), modes=['Normal','Deep','Exam','Custom'], timers=['Circular','Digital','Gradient','Horizontal','Analog','Flip','AMOLED','Segmented'];
const groups=['Social','Games','Streaming','Shopping','Short videos','Discussion','News','Dating','Betting'];
let d={},s={},tab='Home',sub='',filter='',range='Week',toastTimer;
const defaults={lang:'en',user:'',goal:90,subject:'Mathematics',name:'Study session',minutes:25,breaks:[],auto:true,protection:'Normal',palette:6,appearance:'Light',timer:'Circular',font:'Roboto',size:16,radius:20,allow:'ncert.nic.in khanacademy.org docs.python.org',deny:'',groups:[],eduOnly:true,alwaysWeb:false,channels:'',tasks:[],presets:[],strictLessons:true,showTasks:true,wake:false,startDark:19,endDark:7,setup:false};
let transient=['permissionIntroDone','history','session','chosen','access','dns','blocks','webBlocks','minutesLegacy'];
function reloadState(){let native=JSON.parse(Device.data());d=Object.assign({},defaults,{minutes:native.minutesLegacy||25},native);if(d.appearance==="Follow system")d.appearance=Device.systemDark?.()?"Dark":"Light";d.breaks=repairBreaks(d.breaks);s=d.session||{};render();}
function persist(){let o={...d};for(const k of transient)delete o[k];Device.save(JSON.stringify(o));}
function notice(msg){$('#toast').textContent=msg;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',3500);}
function go(page){tab=page;sub='';filter='';render();window.scrollTo(0,0);}
function back(){if(tourIndex>=0&&!$('dialog').open){endTour();return;}if($('dialog').open){$('dialog').close();return;}if(sub){sub='';render();}else if(tab!=='Home')go('Home');else Device.action('close','');}
function fg(hex){let rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]>.18?'#101016':'#ffffff';}
function mix(a,b,t){
 const parts=[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0'));
 return '#'+parts.join('');
}
function theme(){let a=palettes[d.palette]||palettes[0], h=new Date().getHours(), dark=d.appearance==='Dark'||d.appearance==='AMOLED'||(d.appearance==='Follow system'&&(Device.systemDark?Device.systemDark():matchMedia('(prefers-color-scheme: dark)').matches))||(d.appearance==='Scheduled'&&(d.startDark>d.endDark?h>=d.startDark||h<d.endDark:h>=d.startDark&&h<d.endDark));
 let bg=dark?(d.appearance==='AMOLED'?'#000000':a[5]):a[1], primary=/^#[0-9a-f]{6}$/i.test(d.accent)?d.accent:a[4];
 if(dark&&!d.accent)primary=a[3];
 let tokens={bg,ink:dark?'#f8f6fb':'#211c2b',muted:dark?'#d1cbd8':'#585361',surface:dark?mix(bg,'#ffffff',0.066):'#ffffff',line:dark?mix(bg,'#ffffff',0.18):'#dedbe2',soft:dark?mix(bg,a[3],0.15):a[2],primary,on:fg(primary),accent:a[3],hero:a[5],radius:d.radius+'px'};
 for(let [k,v] of Object.entries(tokens))document.documentElement.style.setProperty('--'+k,v);
 if(Device.colors)Device.colors(JSON.stringify({...tokens,dark}));
 document.documentElement.style.colorScheme=dark?'dark':'light';document.documentElement.style.fontSize=d.size+'px';document.documentElement.style.fontFamily=d.font+', system-ui,sans-serif';}
const words={
 "Language": [
  "भाषा",
  "भाषा",
  "மொழி",
  "భాష"
 ],
 "Welcome to NGU": [
  "NGU में आपका स्वागत है",
  "NGU मध्ये स्वागत आहे",
  "NGU உங்களை வரவேற்கிறது",
  "NGU‌కు స్వాగతం"
 ],
 "Your study space": [
  "आपकी पढ़ाई की जगह",
  "तुमची अभ्यासाची जागा",
  "உங்கள் படிப்பு இடம்",
  "మీ చదువు స్థలం"
 ],
 "Your name": [
  "आपका नाम",
  "तुमचे नाव",
  "உங்கள் பெயர்",
  "మీ పేరు"
 ],
 "Daily study goal": [
  "रोज़ की पढ़ाई का लक्ष्य",
  "रोजच्या अभ्यासाचे ध्येय",
  "தினசரி படிப்பு இலக்கு",
  "రోజువారీ చదువు లక్ష్యం"
 ],
 "Choose a color theme": [
  "रंग थीम चुनें",
  "रंगसंगती निवडा",
  "நிறத் திட்டத்தைத் தேர்ந்தெடுக்கவும்",
  "రంగుల థీమ్ ఎంచుకోండి"
 ],
 "Appearance": [
  "दिखावट",
  "दिसण्याची पद्धत",
  "தோற்றம்",
  "రూపం"
 ],
 "Match device theme": [
  "फ़ोन की थीम अपनाएँ",
  "फोनची थीम वापरा",
  "சாதனத்தின் தோற்றத்தைப் பயன்படுத்தவும்",
  "ఫోన్ థీమ్‌ను అనుసరించు"
 ],
 "Light": [
  "हल्की",
  "फिकट",
  "வெளிர்",
  "లైట్"
 ],
 "Dark": [
  "गहरी",
  "गडद",
  "இருண்ட",
  "డార్క్"
 ],
 "Continue": [
  "आगे बढ़ें",
  "पुढे जा",
  "தொடரவும்",
  "కొనసాగించు"
 ],
 "Home": [
  "होम",
  "मुख्यपृष्ठ",
  "முகப்பு",
  "హోమ్"
 ],
 "Focus": [
  "एकाग्रता",
  "एकाग्रता",
  "கவனம்",
  "ఫోకస్"
 ],
 "Study": [
  "पढ़ाई",
  "अभ्यास",
  "படிப்பு",
  "చదువు"
 ],
 "Statistics": [
  "आँकड़े",
  "आकडेवारी",
  "புள்ளிவிவரங்கள்",
  "గణాంకాలు"
 ],
 "Settings": [
  "सेटिंग्स",
  "सेटिंग्ज",
  "அமைப்புகள்",
  "సెట్టింగ్‌లు"
 ],
 "Start Focus": [
  "पढ़ाई शुरू करें",
  "अभ्यास सुरू करा",
  "படிப்பைத் தொடங்கவும்",
  "చదువు ప్రారంభించు"
 ],
 "Study time": [
  "पढ़ाई का समय",
  "अभ्यासाची वेळ",
  "படிப்பு நேரம்",
  "చదువు సమయం"
 ],
 "Study channels": [
  "पढ़ाई के चैनल",
  "अभ्यासाचे चॅनेल",
  "படிப்புக்கான சேனல்கள்",
  "చదువు ఛానళ్లు"
 ],
 "Choose channels": [
  "चैनल चुनें",
  "चॅनेल निवडा",
  "சேனல்களைத் தேர்ந்தெடுக்கவும்",
  "ఛానళ్లు ఎంచుకోండి"
 ],
 "Student guide": [
  "छात्र मार्गदर्शिका",
  "विद्यार्थी मार्गदर्शिका",
  "மாணவர் வழிகாட்டி",
  "విద్యార్థి మార్గదర్శిని"
 ],
 "Guided tour": [
  "ऐप चलाना सीखें",
  "ॲप वापरायला शिका",
  "செயல்வழி அறிமுகம்",
  "పరిచయ పర్యటన"
 ],
 "Next": [
  "आगे",
  "पुढे",
  "அடுத்து",
  "తదుపరి"
 ],
 "Back": [
  "पीछे",
  "मागे",
  "பின்னால்",
  "వెనుకకు"
 ],
 "Skip tour": [
  "अभी छोड़ें",
  "सध्या वगळा",
  "இப்போது தவிர்",
  "దాటవేయి"
 ],
 "Done": [
  "पूरा हुआ",
  "पूर्ण झाले",
  "முடிந்தது",
  "పూర్తయింది"
 ],
 "Set your daily goal here. You can change it whenever you like.": [
  "यहाँ रोज़ की पढ़ाई का लक्ष्य तय करें। इसे कभी भी बदल सकते हैं।",
  "इथे रोजच्या अभ्यासाचे ध्येय ठरवा. ते कधीही बदलता येते.",
  "தினமும் எவ்வளவு நேரம் படிக்க வேண்டும் என்பதை இங்கே அமைக்கலாம். பிறகும் மாற்றலாம்.",
  "మీ రోజువారీ లక్ష్యాన్ని ఎప్పుడైనా మార్చవచ్చు."
 ],
 "Tap here to set study time. Scroll the hours and minutes, then confirm.": [
  "समय तय करने के लिए यहाँ टैप करें। घंटे और मिनट स्क्रॉल करें, फिर पुष्टि करें।",
  "अभ्यासाची वेळ ठरवण्यासाठी इथे टॅप करा. तास आणि मिनिटे स्क्रोल करून वेळ निवडा.",
  "படிப்பு நேரத்தை அமைக்க இங்கே தட்டவும். மணியையும் நிமிடத்தையும் உருட்டித் தேர்ந்தெடுக்கவும்.",
  "గంటలు, నిమిషాలు స్క్రోల్ చేసి సమయం ఎంచుకోండి."
 ],
 "Plan a break here before you start. Each break can last 1 to 10 minutes.": [
  "शुरू करने से पहले यहाँ विराम जोड़ें। हर विराम 1 से 10 मिनट का हो सकता है।",
  "सुरू करण्यापूर्वी इथे विश्रांती ठरवा. प्रत्येक विश्रांती १ ते १० मिनिटांची असू शकते.",
  "தொடங்கும் முன் இங்கே இடைவேளை சேர்க்கலாம். ஒவ்வொரு இடைவேளையும் 1 முதல் 10 நிமிடங்கள் வரை இருக்கலாம்.",
  "ముందుగానే 1 నుంచి 10 నిమిషాల విరామాన్ని ప్లాన్ చేయండి."
 ],
 "Choose the apps to pause during your session here.": [
  "पढ़ाई के दौरान किन ऐप्स को रोकना है, यहाँ चुनें।",
  "अभ्यास करताना कोणती ॲप्स थांबवायची ते इथे निवडा.",
  "படிக்கும்போது எந்தச் செயலிகளை இடைநிறுத்த வேண்டும் என்பதை இங்கே தேர்ந்தெடுக்கவும்.",
  "సెషన్‌లో ఆపాల్సిన యాప్‌లను ఎంచుకోండి."
 ],
 "Choose your teachers here to find their recent lessons in Study.": [
  "अपने शिक्षकों के नए पाठ देखने के लिए यहाँ उनके चैनल चुनें।",
  "शिक्षकांचे नवे धडे पाहण्यासाठी इथे त्यांचे चॅनेल निवडा.",
  "ஆசிரியர்களின் சமீபத்திய பாடங்களைப் பார்க்க அவர்களின் சேனல்களை இங்கே தேர்ந்தெடுக்கவும்.",
  "మీ ఉపాధ్యాయుల తాజా పాఠాల కోసం ఛానళ్లు ఎంచుకోండి."
 ],
 "When you are ready to study, tap here to start the timer.": [
  "पढ़ाई के लिए तैयार होने पर टाइमर शुरू करने के लिए यहाँ टैप करें।",
  "अभ्यासाची तयारी झाली की टाइमर सुरू करण्यासाठी इथे टॅप करा.",
  "படிக்கத் தயாரானதும் நேரக் கணக்கைத் தொடங்க இங்கே தட்டவும்.",
  "టైమర్ ప్రారంభించడానికి ఇక్కడ నొక్కండి."
 ],
 "Session": [
  "सत्र",
  "सत्र",
  "அமர்வு",
  "సెషన్"
 ],
 "Session name": [
  "सत्र का नाम",
  "सत्राचे नाव",
  "அமர்வின் பெயர்",
  "సెషన్ పేరు"
 ],
 "Subject": [
  "विषय",
  "विषय",
  "பாடம்",
  "విషయం"
 ],
 "Change": [
  "बदलें",
  "बदला",
  "மாற்று",
  "మార్చు"
 ],
 "Edit": [
  "बदलें",
  "संपादित करा",
  "திருத்து",
  "సవరించు"
 ],
 "Hours": [
  "घंटे",
  "तास",
  "மணிநேரம்",
  "గంటలు"
 ],
 "Minutes": [
  "मिनट",
  "मिनिटे",
  "நிமிடங்கள்",
  "నిమిషాలు"
 ],
 "Use this time": [
  "यह समय चुनें",
  "ही वेळ निवडा",
  "இந்த நேரத்தைத் தேர்ந்தெடு",
  "ఈ సమయాన్ని ఎంచుకో"
 ],
 "Break schedule": [
  "विराम का समय",
  "विश्रांतीचे नियोजन",
  "இடைவேளை அட்டவணை",
  "విరామాల షెడ్యూల్"
 ],
 "Add break": [
  "विराम जोड़ें",
  "विश्रांती जोडा",
  "இடைவேளை சேர்",
  "విరామం జోడించు"
 ],
 "Break length": [
  "विराम की अवधि",
  "विश्रांतीचा कालावधी",
  "இடைவேளை நீளம்",
  "విరామ వ్యవధి"
 ],
 "Start breaks automatically": [
  "विराम अपने आप शुरू करें",
  "विश्रांती आपोआप सुरू करा",
  "இடைவேளையைத் தானாகத் தொடங்கு",
  "విరామాలు స్వయంగా ప్రారంభించు"
 ],
 "Restrictions": [
  "पाबंदियाँ",
  "निर्बंध",
  "கட்டுப்பாடுகள்",
  "పరిమితులు"
 ],
 "Choose apps and website rules": [
  "ऐप और वेबसाइट के नियम चुनें",
  "ॲप आणि वेबसाइटचे नियम निवडा",
  "செயலி மற்றும் இணையதள விதிகளைத் தேர்ந்தெடுக்கவும்",
  "యాప్‌లు, వెబ్‌సైట్ నియమాలు ఎంచుకోండి"
 ],
 "Website protection": [
  "वेबसाइट सुरक्षा",
  "वेबसाइट संरक्षण",
  "இணையதளப் பாதுகாப்பு",
  "వెబ్‌సైట్ రక్షణ"
 ],
 "Search study videos": [
  "पढ़ाई के वीडियो खोजें",
  "अभ्यासाचे व्हिडिओ शोधा",
  "பாடக் காணொளிகளைத் தேடு",
  "పాఠాల వీడియోలు వెతకండి"
 ],
 "Study planner": [
  "पढ़ाई की योजना",
  "अभ्यासाचे नियोजन",
  "படிப்புத் திட்டம்",
  "చదువు ప్రణాళిక"
 ],
 "Add task": [
  "काम जोड़ें",
  "काम जोडा",
  "பணி சேர்",
  "పని జోడించు"
 ],
 "Theme Studio": [
  "थीम स्टूडियो",
  "थीम स्टुडिओ",
  "தோற்ற அமைப்புகள்",
  "థీమ్ స్టూడియో"
 ],
 "Profile": [
  "प्रोफ़ाइल",
  "प्रोफाइल",
  "சுயவிவரம்",
  "ప్రొఫైల్"
 ],
 "Preferences": [
  "पसंद",
  "पसंती",
  "விருப்பங்கள்",
  "ప్రాధాన్యతలు"
 ],
 "Today": [
  "आज",
  "आज",
  "இன்று",
  "ఈరోజు"
 ],
 "Week": [
  "सप्ताह",
  "आठवडा",
  "வாரம்",
  "వారం"
 ],
 "Month": [
  "महीना",
  "महिना",
  "மாதம்",
  "నెల"
 ],
 "All": [
  "सभी",
  "सर्व",
  "அனைத்தும்",
  "అన్నీ"
 ],
 "Seven-day activity": [
  "सात दिन की गतिविधि",
  "सात दिवसांचा अभ्यास",
  "ஏழு நாள் செயல்பாடு",
  "ఏడు రోజుల కార్యకలాపాలు"
 ],
 "Session history": [
  "पिछले सत्र",
  "मागील सत्रे",
  "அமர்வு வரலாறு",
  "సెషన్ చరిత్ర"
 ],
 "Breaks": [
  "विराम",
  "विश्रांती",
  "இடைவேளைகள்",
  "విరామాలు"
 ],
 "Streak": [
  "लगातार दिन",
  "सलग दिवस",
  "தொடர்ச்சியான நாட்கள்",
  "వరుస రోజులు"
 ],
 "Today’s study goal": [
  "आज की पढ़ाई का लक्ष्य",
  "आजच्या अभ्यासाचे ध्येय",
  "இன்றைய படிப்பு இலக்கு",
  "ఈరోజు చదువు లక్ష్యం"
 ],
 "Close": [
  "बंद करें",
  "बंद करा",
  "மூடு",
  "మూసివేయి"
 ],
 "Ready to study": [
  "पढ़ाई के लिए तैयार",
  "अभ्यासासाठी तयार",
  "படிக்கத் தயார்",
  "చదవడానికి సిద్ధం"
 ],
 "Your greeting uses the name in Settings → Profile.": [
  "सेटिंग्स में प्रोफ़ाइल का नाम यहाँ दिखता है।",
  "सेटिंग्जमधील प्रोफाइलचे नाव इथे दिसते.",
  "அமைப்புகளில் உள்ள உங்கள் பெயர் இங்கே தெரியும்.",
  "సెట్టింగ్‌లలోని మీ పేరు ఇక్కడ కనిపిస్తుంది."
 ],
 "Set the hours you want to study today.": [
  "आज की पढ़ाई का लक्ष्य घंटों में चुनें।",
  "आजच्या अभ्यासाचे ध्येय तासांत ठरवा.",
  "இன்றைய படிப்பு இலக்கை மணிநேரத்தில் அமைக்கவும்.",
  "ఈరోజు ఎన్ని గంటలు చదవాలో ఎంచుకోండి."
 ],
 "See planned breaks and your streak of consecutive study days.": [
  "तय विराम और लगातार पढ़ाई के दिन देखें।",
  "ठरलेली विश्रांती आणि सलग अभ्यासाचे दिवस पाहा.",
  "இடைவேளைகளையும் தொடர்ந்து படித்த நாட்களையும் காணலாம்.",
  "విరామాలు, వరుసగా చదివిన రోజులు ఇక్కడ చూడండి."
 ],
 "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": [
  "सहेजे नियमों से शुरू करें। सख्त पाठ नियम पहले एकाग्रता में बदलें।",
  "जतन केलेल्या नियमांनी सुरू करा. धड्यांचे निर्बंध आधी एकाग्रतेत बदला.",
  "சேமித்த விதிகளுடன் தொடங்கவும். பாடக் கட்டுப்பாடுகளை முதலில் கவனம் பகுதியில் மாற்றவும்.",
  "సేవ్ చేసిన నియమాలతో మొదలుపెట్టండి. పాఠాల పరిమితులను ముందుగా ఫోకస్‌లో మార్చండి."
 ],
 "Give this session a name, like Algebra revision.": [
  "सत्र का नाम दें, जैसे बीजगणित दोहराई।",
  "सत्राला नाव द्या, जसे बीजगणित उजळणी.",
  "இந்த அமர்வுக்கு இயற்கணிதப் பயிற்சி போன்ற பெயரிடவும்.",
  "ఈ సెషన్‌కు బీజగణిత అభ్యాసం వంటి పేరు పెట్టండి."
 ],
 "Enter the subject you are studying.": [
  "पढ़ने वाला विषय लिखें।",
  "अभ्यासाचा विषय लिहा.",
  "படிக்கும் பாடத்தை உள்ளிடவும்.",
  "చదివే విషయం నమోదు చేయండి."
 ],
 "Scroll the hour and minute wheels to set the duration.": [
  "घंटे और मिनट स्क्रॉल करके अवधि चुनें।",
  "तास आणि मिनिटे स्क्रोल करून वेळ ठरवा.",
  "மணி, நிமிடச் சக்கரங்களை உருட்டி நேரத்தை அமைக்கவும்.",
  "గంటలు, నిమిషాలను స్క్రోల్ చేసి సమయం ఎంచుకోండి."
 ],
 "Normal applies your chosen app and YouTube rules.": [
  "सामान्य मोड आपके ऐप और YouTube नियम लगाता है।",
  "सामान्य मोड तुमचे ॲप आणि YouTube नियम वापरतो.",
  "சாதாரண முறையில் தேர்ந்தெடுத்த செயலி மற்றும் YouTube விதிகள் செயல்படும்.",
  "సాధారణ మోడ్‌లో మీరు ఎంచుకున్న యాప్, YouTube నియమాలు అమలవుతాయి."
 ],
 "Deep labels a deep-work session. It uses the same blocking rules as Normal.": [
  "गहन सत्र में सामान्य मोड वाले ही नियम लगते हैं।",
  "सखोल अभ्यासासाठी हे नाव आहे. नियम सामान्य मोडसारखेच आहेत.",
  "ஆழ்ந்த படிப்புக்கான பெயர் இது. விதிகள் சாதாரண முறையைப் போலவே இருக்கும்.",
  "ఏకాగ్ర అధ్యయనానికి ఈ పేరు. నియమాలు సాధారణ మోడ్‌లో ఉన్నవే."
 ],
 "Exam also pauses detected web browsers during the session.": [
  "परीक्षा मोड पहचाने गए वेब ब्राउज़र भी रोकता है।",
  "परीक्षा मोड ओळखलेले वेब ब्राउझरही थांबवतो.",
  "தேர்வு முறை கண்டறிந்த இணைய உலாவிகளையும் இடைநிறுத்தும்.",
  "పరీక్ష మోడ్ గుర్తించిన వెబ్ బ్రౌజర్లను కూడా నిలిపివేస్తుంది."
 ],
 "Custom uses the rules you choose under Restrictions for this session.": [
  "कस्टम मोड में नीचे पाबंदियों से अपने नियम चुनें।",
  "सानुकूल मोडसाठी खाली निर्बंधांमध्ये नियम निवडा.",
  "தனிப்பயன் முறைக்குக் கீழே கட்டுப்பாடுகளில் விதிகளைத் தேர்ந்தெடுக்கவும்.",
  "కస్టమ్ మోడ్ కోసం కింద పరిమితుల్లో మీ నియమాలు ఎంచుకోండి."
 ],
 "Choose when to rest and for how long. Each break lasts 1–10 minutes.": [
  "विराम कब और कितनी देर लेना है चुनें। अवधि 1–10 मिनट है।",
  "विश्रांती कधी आणि किती वेळ घ्यायची ते ठरवा. मर्यादा १–१० मिनिटे.",
  "எப்போது ஓய்வு வேண்டும் எனத் தேர்ந்தெடுக்கவும். இடைவேளை 1–10 நிமிடங்கள்.",
  "ఎప్పుడు విశ్రాంతి తీసుకోవాలో ఎంచుకోండి. ఒక్కో విరామం 1–10 నిమిషాలు."
 ],
 "Review app and website rules before starting. Approved lessons mode uses the in-app player.": [
  "शुरू करने से पहले नियम देखें। चुने हुए पाठ ऐप में चलते हैं।",
  "सुरू करण्याआधी नियम पाहा. निवडलेले धडे ॲपमध्ये चालतात.",
  "தொடங்கும் முன் விதிகளைப் பார்க்கவும். அங்கீகரித்த பாடங்கள் செயலிக்குள் இயங்கும்.",
  "మొదలుపెట్టే ముందు నియమాలు చూడండి. ఆమోదించిన పాఠాలు యాప్‌లోనే తెరుచుకుంటాయి."
 ],
 "Open the app picker and select the apps to pause while studying.": [
  "ऐप सूची खोलें और पढ़ाई में रोकने वाले ऐप चुनें।",
  "यादी उघडून अभ्यासात थांबवायची ॲप्स निवडा.",
  "படிக்கும்போது இடைநிறுத்த வேண்டிய செயலிகளைப் பட்டியலில் தேர்ந்தெடுக்கவும்.",
  "చదువుతున్నప్పుడు ఆపాల్సిన యాప్‌లను జాబితాలో ఎంచుకోండి."
 ],
 "Open the channel list to choose your teachers.": [
  "अपने शिक्षक चुनने के लिए चैनल सूची खोलें।",
  "शिक्षक निवडायला चॅनेलची यादी उघडा.",
  "ஆசிரியர்களைத் தேர்ந்தெடுக்க சேனல் பட்டியலைத் திறக்கவும்.",
  "మీ ఉపాధ్యాయులను ఎంచుకోవడానికి ఛానల్ జాబితాను తెరవండి."
 ],
 "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": [
  "PW Foundation या Magnet Brains चुनें। और चैनल ऊपर खोजें।",
  "PW Foundation किंवा Magnet Brains निवडा. आणखी चॅनेल वर शोधा.",
  "PW Foundation அல்லது Magnet Brains போன்ற சேனல்களைத் தேர்ந்தெடுக்கவும். மேலே தேடலாம்.",
  "PW Foundation లేదా Magnet Brains వంటి ఛానళ్లను ఎంచుకోండి. పైన మరిన్ని వెతకండి."
 ],
 "Add a task, subject and due date to plan what to study next.": [
  "अगली पढ़ाई के लिए काम, विषय और अंतिम तारीख जोड़ें।",
  "पुढच्या अभ्यासासाठी काम, विषय आणि अंतिम तारीख जोडा.",
  "அடுத்த படிப்புக்குப் பணி, பாடம், முடிக்க வேண்டிய தேதி சேர்க்கவும்.",
  "తర్వాత చదవాల్సిన పని, విషయం, గడువు తేదీని జోడించండి."
 ],
 "Filter study totals by today, week, month or all time.": [
  "आज, सप्ताह, महीना या पूरे समय के आँकड़े देखें।",
  "आज, आठवडा, महिना किंवा एकूण अभ्यास पाहा.",
  "இன்று, வாரம், மாதம் அல்லது மொத்த படிப்பைக் காணலாம்.",
  "ఈరోజు, వారం, నెల లేదా మొత్తం చదువు వివరాలు చూడండి."
 ],
 "These counts show paused app openings and blocked study-site visits across all sessions.": [
  "यहाँ सभी सत्रों में रोके गए ऐप और साइट खोलने की संख्या है।",
  "सर्व सत्रांत थांबवलेली ॲप्स व साइट उघडण्याचे प्रयत्न इथे दिसतात.",
  "எல்லா அமர்வுகளிலும் தடுக்கப்பட்ட செயலி மற்றும் தள முயற்சிகளின் எண்ணிக்கை இங்கே தெரியும்.",
  "అన్ని సెషన్లలో ఆపిన యాప్, సైట్ ప్రయత్నాల సంఖ్య ఇక్కడ కనిపిస్తుంది."
 ],
 "Review past sessions with their dates, subjects and study time.": [
  "पिछले सत्रों की तारीख, विषय और समय देखें।",
  "मागील सत्रांची तारीख, विषय व वेळ पाहा.",
  "கடந்த அமர்வுகளின் தேதி, பாடம், நேரத்தைப் பார்க்கவும்.",
  "గత సెషన్ల తేదీలు, విషయాలు, సమయం చూడండి."
 ],
 "Switch the language of navigation and the tour here.": [
  "यहाँ भाषा और टूर की भाषा बदलें।",
  "इथे मार्गदर्शनाची आणि मेनूची भाषा बदला.",
  "வழிசெலுத்தல் மற்றும் அறிமுகத்தின் மொழியை இங்கே மாற்றலாம்.",
  "మెనూ, పరిచయ పర్యటన భాషను ఇక్కడ మార్చవచ్చు."
 ],
 "Edit the name shown on Home.": [
  "होम पर दिखने वाला नाम बदलें।",
  "मुख्यपृष्ठावर दिसणारे नाव बदला.",
  "முகப்பில் தெரியும் பெயரை மாற்றவும்.",
  "హోమ్‌లో కనిపించే పేరు మార్చండి."
 ],
 "Change your daily target in hours. Set a task date in Study → Add task.": [
  "दैनिक लक्ष्य घंटों में बदलें। काम की तारीख पढ़ाई में चुनें।",
  "दैनिक ध्येय तासांत बदला. कामाची तारीख अभ्यासात ठरवा.",
  "தினசரி இலக்கை மணிநேரத்தில் மாற்றவும். பணித் தேதியைப் படிப்பு பகுதியில் அமைக்கவும்.",
  "రోజువారీ లక్ష్యాన్ని గంటల్లో మార్చండి. పని తేదీని చదువు విభాగంలో పెట్టండి."
 ],
 "Choose a palette, light or dark appearance, and timer style.": [
  "रंग, हल्की या गहरी थीम और टाइमर शैली चुनें।",
  "रंग, फिकट किंवा गडद थीम आणि टाइमरची शैली निवडा.",
  "நிறம், வெளிர் அல்லது இருண்ட தோற்றம், நேரக்காட்டி வடிவம் தேர்ந்தெடுக்கவும்.",
  "రంగులు, లైట్ లేదా డార్క్ థీమ్, టైమర్ శైలి ఎంచుకోండి."
 ],
 "Review or change the apps you selected to pause.": [
  "रोकने के लिए चुने ऐप देखें या बदलें।",
  "थांबवण्यासाठी निवडलेली ॲप्स पाहा किंवा बदला.",
  "இடைநிறுத்தத் தேர்ந்தெடுத்த செயலிகளைப் பார்க்கலாம் அல்லது மாற்றலாம்.",
  "ఆపడానికి ఎంచుకున్న యాప్‌లను చూడండి లేదా మార్చండి."
 ],
 "Check the family DNS filter and open its setup instructions.": [
  "फ़ैमिली DNS फ़िल्टर की स्थिति और सेटअप देखें।",
  "फॅमिली DNS फिल्टरची स्थिती आणि सेटअप पाहा.",
  "குடும்ப DNS வடிகட்டியின் நிலையையும் அமைக்கும் வழியையும் பார்க்கவும்.",
  "ఫ్యామిలీ DNS ఫిల్టర్ స్థితి, సెటప్ సూచనలు చూడండి."
 ],
 "Update the channels in your study library.": [
  "पढ़ाई के चैनल बदलें।",
  "अभ्यासाचे चॅनेल बदला.",
  "படிப்பு நூலகத்தின் சேனல்களை மாற்றலாம்.",
  "మీ చదువు లైబ్రరీలోని ఛానళ్లను మార్చండి."
 ],
 "Open YouTube’s Android settings to manage picture-in-picture playback.": [
  "छोटी वीडियो विंडो बदलने के लिए YouTube की Android सेटिंग्स खोलें।",
  "तरंगत्या व्हिडिओसाठी YouTube ची Android सेटिंग्ज उघडा.",
  "மிதக்கும் காணொளிக்கு YouTube-ன் Android அமைப்புகளைத் திறக்கவும்.",
  "తేలియాడే వీడియో కోసం YouTube Android సెట్టింగ్‌లు తెరవండి."
 ],
 "Replay this walkthrough whenever you need it.": [
  "यह टूर कभी भी फिर चलाएँ।",
  "हे मार्गदर्शन पुन्हा कधीही पाहा.",
  "இந்த அறிமுகத்தை எப்போது வேண்டுமானாலும் மீண்டும் பார்க்கலாம்.",
  "ఈ పర్యటనను ఎప్పుడైనా మళ్లీ చూడండి."
 ],
 "Read the short guide at your own pace.": [
  "छोटी मार्गदर्शिका अपनी गति से पढ़ें।",
  "छोटी मार्गदर्शिका आपल्या गतीने वाचा.",
  "குறுகிய வழிகாட்டியை உங்கள் வேகத்தில் படிக்கலாம்.",
  "చిన్న మార్గదర్శిని మీకు అనుకూలంగా చదవండి."
 ],
 "Find the app version, developer details and privacy information here.": [
  "यहाँ संस्करण, डेवलपर और गोपनीयता की जानकारी है।",
  "आवृत्ती, विकसक आणि गोपनीयतेची माहिती इथे आहे.",
  "செயலி பதிப்பு, உருவாக்கியவர் மற்றும் தனியுரிமை விவரங்கள் இங்கே உள்ளன.",
  "యాప్ వెర్షన్, డెవలపర్, గోప్యత వివరాలు ఇక్కడ ఉన్నాయి."
 ],
 "Normal": [
  "सामान्य",
  "सामान्य",
  "சாதாரணம்",
  "సాధారణం"
 ],
 "Deep": [
  "गहन",
  "सखोल",
  "ஆழ்ந்த கவனம்",
  "ఏకాగ్రత"
 ],
 "Exam": [
  "परीक्षा",
  "परीक्षा",
  "தேர்வு",
  "పరీక్ష"
 ],
 "Custom": [
  "कस्टम",
  "सानुकूल",
  "தனிப்பயன்",
  "కస్టమ్"
 ],
 "App management": [
  "ऐप प्रबंधन",
  "ॲप व्यवस्थापन",
  "செயலி நிர்வாகம்",
  "యాప్ నిర్వహణ"
 ],
 "Distractions": [
  "ध्यान भटकाव",
  "विचलने",
  "கவனச்சிதறல்கள்",
  "అంతరాయాలు"
 ],
 "Floating video settings": [
  "फ़्लोटिंग वीडियो सेटिंग्स",
  "तरंगत्या व्हिडिओची सेटिंग्ज",
  "மிதக்கும் காணொளி அமைப்புகள்",
  "తేలియాడే వీడియో సెట్టింగ్‌లు"
 ],
 "About NGU": [
  "NGU के बारे में",
  "NGU विषयी",
  "NGU பற்றி",
  "NGU గురించి"
 ]
};
const localeText = {
 "or": {
  "Language": "ଭାଷା",
  "Home": "ମୁଖ୍ୟ ପୃଷ୍ଠା",
  "Focus": "ଏକାଗ୍ରତା",
  "Study": "ପାଠପଢ଼ା",
  "Statistics": "ପରିସଂଖ୍ୟାନ",
  "Settings": "ସେଟିଂସ୍",
  "Your name": "ଆପଣଙ୍କ ନାମ",
  "Daily study goal": "ଦୈନିକ ପଢ଼ା ଲକ୍ଷ୍ୟ",
  "Study time": "ପଢ଼ା ସମୟ",
  "Breaks": "ବିରତି",
  "Start Focus": "ପଢ଼ା ଆରମ୍ଭ କରନ୍ତୁ",
  "Session name": "ଅଧିବେଶନ ନାମ",
  "Subject": "ବିଷୟ",
  "Normal": "ସାଧାରଣ",
  "Deep": "ଗଭୀର",
  "Exam": "ପରୀକ୍ଷା",
  "Custom": "ନିଜ ପସନ୍ଦ",
  "Break schedule": "ବିରତି ଯୋଜନା",
  "Restrictions": "ପ୍ରତିବନ୍ଧକ",
  "App management": "ଆପ୍ ପରିଚାଳନା",
  "Study channels": "ପଢ଼ା ଚ୍ୟାନେଲ୍",
  "Choose channels": "ଚ୍ୟାନେଲ୍ ବାଛନ୍ତୁ",
  "Add task": "କାମ ଯୋଡ଼ନ୍ତୁ",
  "Today": "ଆଜି",
  "Distractions": "ଧ୍ୟାନ ଭଙ୍ଗ",
  "Session history": "ପୂର୍ବ ଅଧିବେଶନ",
  "Theme Studio": "ଥିମ୍ ଚୟନ",
  "Website protection": "ୱେବସାଇଟ୍ ସୁରକ୍ଷା",
  "Floating video settings": "ଭାସମାନ ଭିଡିଓ ସେଟିଂସ୍",
  "Guided tour": "ଆପ୍ ପରିଚୟ",
  "Student guide": "ଛାତ୍ର ମାର୍ଗଦର୍ଶିକା",
  "About NGU": "NGU ବିଷୟରେ",
  "Next": "ପରବର୍ତ୍ତୀ",
  "Back": "ପଛକୁ",
  "Skip tour": "ପରିଚୟ ଛାଡ଼ନ୍ତୁ",
  "Done": "ସମାପ୍ତ",
  "Continue": "ଆଗକୁ ଯାଆନ୍ତୁ",
  "Hours": "ଘଣ୍ଟା",
  "Minutes": "ମିନିଟ୍",
  "Welcome to NGU": "NGUକୁ ସ୍ୱାଗତ",
  "Choose a color theme": "ରଙ୍ଗ ବାଛନ୍ତୁ",
  "Your greeting uses the name in Settings → Profile.": "ସେଟିଂସ୍‌ରେ ନିଜ ନାମ ବଦଳାନ୍ତୁ।",
  "Set the hours you want to study today.": "ଆଜି କେତେ ଘଣ୍ଟା ପଢ଼ିବେ ବାଛନ୍ତୁ।",
  "See planned breaks and your streak of consecutive study days.": "ଯୋଜନା କରିଥିବା ବିରତି ଓ ଲଗାତାର ପଢ଼ିଥିବା ଦିନ ଦେଖନ୍ତୁ।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "ପୂର୍ବରୁ ବାଛିଥିବା ନିୟମ ସହ ପଢ଼ା ଆରମ୍ଭ କରନ୍ତୁ।",
  "Give this session a name, like Algebra revision.": "ଏହି ପଢ଼ା ଅଧିବେଶନକୁ ଏକ ନାମ ଦିଅନ୍ତୁ।",
  "Enter the subject you are studying.": "ଆପଣ ପଢ଼ୁଥିବା ବିଷୟ ଲେଖନ୍ତୁ।",
  "Scroll the hour and minute wheels to set the duration.": "ଘଣ୍ଟା ଓ ମିନିଟ୍ ଚକ ଘୁରାଇ ସମୟ ବାଛନ୍ତୁ।",
  "Normal applies your chosen app and YouTube rules.": "ଆପ୍ ଓ YouTube ପାଇଁ ଆପଣ ବାଛିଥିବା ନିୟମ ଲାଗୁ ହୁଏ।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "ଗଭୀର ପଢ଼ାରେ ସାଧାରଣ ମୋଡ୍‌ର ନିୟମ ଲାଗୁ ହୁଏ।",
  "Exam also pauses detected web browsers during the session.": "ପରୀକ୍ଷା ମୋଡ୍ ଚିହ୍ନଟ ହୋଇଥିବା ବ୍ରାଉଜରକୁ ମଧ୍ୟ ରୋକେ।",
  "Custom uses the rules you choose under Restrictions for this session.": "ପ୍ରତିବନ୍ଧକରେ ନିଜ ପସନ୍ଦର ନିୟମ ବାଛନ୍ତୁ।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "କେବେ ବିରତି ନେବେ ବାଛନ୍ତୁ। ପ୍ରତି ବିରତି ୧ରୁ ୧୦ ମିନିଟ୍।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "ଆରମ୍ଭ ପୂର୍ବରୁ ଆପ୍ ଓ ୱେବସାଇଟ୍ ନିୟମ ଦେଖନ୍ତୁ।",
  "Open the app picker and select the apps to pause while studying.": "ପଢ଼ା ସମୟରେ କେଉଁ ଆପ୍ ରୋକିବେ ବାଛନ୍ତୁ।",
  "Open the channel list to choose your teachers.": "ଶିକ୍ଷକ ବାଛିବାକୁ ଚ୍ୟାନେଲ୍ ତାଲିକା ଖୋଲନ୍ତୁ।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "ଚ୍ୟାନେଲ୍ ଖୋଜନ୍ତୁ ଓ ପସନ୍ଦର ଚ୍ୟାନେଲ୍‌ରେ ଟିକ୍ ଦିଅନ୍ତୁ।",
  "Add a task, subject and due date to plan what to study next.": "କାମ, ବିଷୟ ଓ ଶେଷ ତାରିଖ ଯୋଡ଼ନ୍ତୁ।",
  "Filter study totals by today, week, month or all time.": "ଆଜି, ସପ୍ତାହ, ମାସ କିମ୍ବା ସମସ୍ତ ଦିନର ହିସାବ ଦେଖନ୍ତୁ।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "କେତେ ଥର ଆପ୍ ଓ ସାଇଟ୍ ରୋକାଯାଇଛି ଦେଖନ୍ତୁ।",
  "Review past sessions with their dates, subjects and study time.": "ପୂର୍ବ ପଢ଼ାର ତାରିଖ, ବିଷୟ ଓ ସମୟ ଦେଖନ୍ତୁ।",
  "Switch the language of navigation and the tour here.": "ଏଠାରେ ନିଜ ଭାଷା ବାଛନ୍ତୁ।",
  "Edit the name shown on Home.": "ମୁଖ୍ୟ ପୃଷ୍ଠାରେ ଦେଖାଯାଉଥିବା ନାମ ବଦଳାନ୍ତୁ।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "ଦୈନିକ ପଢ଼ା ଲକ୍ଷ୍ୟ ଘଣ୍ଟାରେ ବାଛନ୍ତୁ।",
  "Choose a palette, light or dark appearance, and timer style.": "ରଙ୍ଗ, ଆଲୋକ କିମ୍ବା ଗାଢ଼ ଥିମ୍ ଓ ଘଣ୍ଟାର ଶୈଳୀ ବାଛନ୍ତୁ।",
  "Review or change the apps you selected to pause.": "ରୋକିବାକୁ ବାଛିଥିବା ଆପ୍ ବଦଳାନ୍ତୁ।",
  "Check the family DNS filter and open its setup instructions.": "ପରିବାର DNS ଫିଲ୍ଟରର ନିର୍ଦ୍ଦେଶ ଦେଖନ୍ତୁ।",
  "Update the channels in your study library.": "ନିଜ ପଢ଼ା ଚ୍ୟାନେଲ୍ ତାଲିକା ବଦଳାନ୍ତୁ।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "ଭାସମାନ ଭିଡିଓ ପାଇଁ YouTube ସେଟିଂସ୍ ଖୋଲନ୍ତୁ।",
  "Replay this walkthrough whenever you need it.": "ଯେତେବେଳେ ଚାହିଁବେ ପରିଚୟ ପୁଣି ଦେଖନ୍ତୁ।",
  "Read the short guide at your own pace.": "ନିଜ ସୁବିଧାରେ ଛାତ୍ର ମାର୍ଗଦର୍ଶିକା ପଢ଼ନ୍ତୁ।",
  "Find the app version, developer details and privacy information here.": "ସଂସ୍କରଣ, ନିର୍ମାତା ଓ ଗୋପନୀୟତା ସୂଚନା ଦେଖନ୍ତୁ।",
  "Today’s study goal": "ଦୈନିକ ପଢ଼ା ଲକ୍ଷ୍ୟ"
 },
 "as": {
  "Language": "ভাষা",
  "Home": "মুখ্য পৃষ্ঠা",
  "Focus": "মনোযোগ",
  "Study": "পঢ়া",
  "Statistics": "পৰিসংখ্যা",
  "Settings": "ছেটিংছ",
  "Your name": "আপোনাৰ নাম",
  "Daily study goal": "দৈনিক পঢ়াৰ লক্ষ্য",
  "Study time": "পঢ়াৰ সময়",
  "Breaks": "বিৰতি",
  "Start Focus": "পঢ়া আৰম্ভ কৰক",
  "Session name": "সত্ৰৰ নাম",
  "Subject": "বিষয়",
  "Normal": "সাধাৰণ",
  "Deep": "গভীৰ",
  "Exam": "পৰীক্ষা",
  "Custom": "নিজৰ পছন্দ",
  "Break schedule": "বিৰতিৰ সূচী",
  "Restrictions": "নিষেধাজ্ঞা",
  "App management": "এপ পৰিচালনা",
  "Study channels": "পঢ়াৰ চেনেল",
  "Choose channels": "চেনেল বাছক",
  "Add task": "কাম যোগ কৰক",
  "Today": "আজি",
  "Distractions": "মনোযোগ ভংগ",
  "Session history": "সত্ৰৰ ইতিহাস",
  "Theme Studio": "থীম বাছনি",
  "Website protection": "ৱেবছাইট সুৰক্ষা",
  "Floating video settings": "ভাসমান ভিডিঅ’ ছেটিংছ",
  "Guided tour": "পৰিচয়",
  "Student guide": "ছাত্ৰ নিৰ্দেশিকা",
  "About NGU": "NGUৰ বিষয়ে",
  "Next": "পৰৱৰ্তী",
  "Back": "পিছলৈ",
  "Skip tour": "পৰিচয় এৰক",
  "Done": "সম্পন্ন",
  "Continue": "আগবাঢ়ক",
  "Hours": "ঘণ্টা",
  "Minutes": "মিনিট",
  "Welcome to NGU": "NGUলৈ স্বাগতম",
  "Choose a color theme": "ৰং বাছক",
  "Your greeting uses the name in Settings → Profile.": "ছেটিংছত নাম সলনি কৰক।",
  "Set the hours you want to study today.": "আজি কিমান ঘণ্টা পঢ়িব বাছক।",
  "See planned breaks and your streak of consecutive study days.": "বিৰতি আৰু একেৰাহে পঢ়া দিন চাওক।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "বাছি থোৱা নিয়মেৰে পঢ়া আৰম্ভ কৰক।",
  "Give this session a name, like Algebra revision.": "সত্ৰটোৰ নাম দিয়ক।",
  "Enter the subject you are studying.": "বিষয় লিখক।",
  "Scroll the hour and minute wheels to set the duration.": "ঘণ্টা আৰু মিনিট ঘূৰাওক।",
  "Normal applies your chosen app and YouTube rules.": "এপ আৰু YouTubeৰ নিয়ম চলে।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "সাধাৰণ মোডৰ নিয়মেই চলে।",
  "Exam also pauses detected web browsers during the session.": "চিনাক্ত কৰা ব্ৰাউজাৰো ৰোধ কৰে।",
  "Custom uses the rules you choose under Restrictions for this session.": "নিজৰ নিয়ম বাছক।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "প্ৰতি বিৰতি ১–১০ মিনিট।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "আৰম্ভ কৰাৰ আগতে নিয়ম চাওক।",
  "Open the app picker and select the apps to pause while studying.": "ৰোধ কৰিবলগীয়া এপ বাছক।",
  "Open the channel list to choose your teachers.": "শিক্ষকৰ তালিকা খোলক।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "চেনেল বিচাৰি টিক দিয়ক।",
  "Add a task, subject and due date to plan what to study next.": "কাম, বিষয় আৰু তাৰিখ দিয়ক।",
  "Filter study totals by today, week, month or all time.": "দিন, সপ্তাহ বা মাহৰ হিচাপ চাওক।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "কিমানবাৰ ৰোধ কৰিলে চাওক।",
  "Review past sessions with their dates, subjects and study time.": "তাৰিখ, বিষয় আৰু সময় চাওক।",
  "Switch the language of navigation and the tour here.": "ইয়াত ভাষা সলনি কৰক।",
  "Edit the name shown on Home.": "মুখ্য পৃষ্ঠাৰ নাম সলনি কৰক।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "ঘণ্টাত দৈনিক লক্ষ্য বাছক।",
  "Choose a palette, light or dark appearance, and timer style.": "ৰং আৰু ঘড়ীৰ ৰূপ বাছক।",
  "Review or change the apps you selected to pause.": "এপৰ তালিকা সলনি কৰক।",
  "Check the family DNS filter and open its setup instructions.": "DNS ফিল্টাৰৰ নিৰ্দেশ পঢ়ক।",
  "Update the channels in your study library.": "পঢ়াৰ চেনেল সলনি কৰক।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTubeৰ ভাসমান ভিডিঅ’ নিয়ন্ত্ৰণ কৰক।",
  "Replay this walkthrough whenever you need it.": "পৰিচয় পুনৰ চাওক।",
  "Read the short guide at your own pace.": "নিৰ্দেশিকা পঢ়ক।",
  "Find the app version, developer details and privacy information here.": "সংস্কৰণ আৰু গোপনীয়তা চাওক।",
  "Today’s study goal": "দৈনিক পঢ়াৰ লক্ষ্য"
 },
 "bn": {
  "Language": "ভাষা",
  "Home": "হোম",
  "Focus": "মনোযোগ",
  "Study": "পড়াশোনা",
  "Statistics": "পরিসংখ্যান",
  "Settings": "সেটিংস",
  "Your name": "আপনার নাম",
  "Daily study goal": "দৈনিক পড়ার লক্ষ্য",
  "Study time": "পড়ার সময়",
  "Breaks": "বিরতি",
  "Start Focus": "পড়া শুরু করুন",
  "Session name": "সেশনের নাম",
  "Subject": "বিষয়",
  "Normal": "সাধারণ",
  "Deep": "গভীর",
  "Exam": "পরীক্ষা",
  "Custom": "নিজের পছন্দ",
  "Break schedule": "বিরতির সূচি",
  "Restrictions": "বিধিনিষেধ",
  "App management": "অ্যাপ পরিচালনা",
  "Study channels": "পড়ার চ্যানেল",
  "Choose channels": "চ্যানেল বাছুন",
  "Add task": "কাজ যোগ করুন",
  "Today": "আজ",
  "Distractions": "মনোযোগ বিচ্যুতি",
  "Session history": "সেশনের ইতিহাস",
  "Theme Studio": "থিম নির্বাচন",
  "Website protection": "ওয়েবসাইট সুরক্ষা",
  "Floating video settings": "ভাসমান ভিডিও সেটিংস",
  "Guided tour": "অ্যাপ পরিচিতি",
  "Student guide": "শিক্ষার্থী নির্দেশিকা",
  "About NGU": "NGU সম্পর্কে",
  "Next": "পরবর্তী",
  "Back": "পিছনে",
  "Skip tour": "পরিচিতি এড়ান",
  "Done": "সম্পন্ন",
  "Continue": "এগিয়ে যান",
  "Hours": "ঘণ্টা",
  "Minutes": "মিনিট",
  "Welcome to NGU": "NGU-এ স্বাগতম",
  "Choose a color theme": "রং বাছুন",
  "Your greeting uses the name in Settings → Profile.": "সেটিংসে নিজের নাম বদলান।",
  "Set the hours you want to study today.": "আজ কত ঘণ্টা পড়বেন ঠিক করুন।",
  "See planned breaks and your streak of consecutive study days.": "বিরতি ও টানা পড়ার দিন দেখুন।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "বেছে রাখা নিয়মে পড়া শুরু করুন।",
  "Give this session a name, like Algebra revision.": "সেশনের একটি নাম দিন।",
  "Enter the subject you are studying.": "বিষয়ের নাম লিখুন।",
  "Scroll the hour and minute wheels to set the duration.": "ঘণ্টা ও মিনিট স্ক্রল করুন।",
  "Normal applies your chosen app and YouTube rules.": "আপনার অ্যাপ ও YouTube নিয়ম চালু হয়।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "সাধারণ মোডের একই নিয়ম চলে।",
  "Exam also pauses detected web browsers during the session.": "চিহ্নিত ব্রাউজারও বন্ধ থাকে।",
  "Custom uses the rules you choose under Restrictions for this session.": "নিজের নিয়ম বাছুন।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "প্রতি বিরতি ১–১০ মিনিট।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "শুরুর আগে নিয়ম দেখুন।",
  "Open the app picker and select the apps to pause while studying.": "যে অ্যাপ থামাবেন তা বাছুন।",
  "Open the channel list to choose your teachers.": "শিক্ষকদের তালিকা খুলুন।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "চ্যানেল খুঁজে টিক দিন।",
  "Add a task, subject and due date to plan what to study next.": "কাজ, বিষয় ও তারিখ দিন।",
  "Filter study totals by today, week, month or all time.": "দিন, সপ্তাহ বা মাসের হিসাব দেখুন।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "কতবার বাধা দেওয়া হয়েছে দেখুন।",
  "Review past sessions with their dates, subjects and study time.": "তারিখ, বিষয় ও সময় দেখুন।",
  "Switch the language of navigation and the tour here.": "এখানে ভাষা বদলান।",
  "Edit the name shown on Home.": "হোমে দেখানো নাম বদলান।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "দৈনিক লক্ষ্য ঘণ্টায় বাছুন।",
  "Choose a palette, light or dark appearance, and timer style.": "রং, আলো ও ঘড়ির ধরন বাছুন।",
  "Review or change the apps you selected to pause.": "থামানো অ্যাপের তালিকা বদলান।",
  "Check the family DNS filter and open its setup instructions.": "DNS ফিল্টার চালুর নির্দেশ পড়ুন।",
  "Update the channels in your study library.": "পড়ার চ্যানেল বদলান।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube-এর ভাসমান ভিডিও নিয়ন্ত্রণ করুন।",
  "Replay this walkthrough whenever you need it.": "পরিচিতি আবার দেখুন।",
  "Read the short guide at your own pace.": "নিজের সময় নিয়ে নির্দেশিকা পড়ুন।",
  "Find the app version, developer details and privacy information here.": "সংস্করণ ও গোপনীয়তার তথ্য দেখুন।",
  "Today’s study goal": "দৈনিক পড়ার লক্ষ্য"
 },
 "gu": {
  "Language": "ભાષા",
  "Home": "મુખ્ય પાનું",
  "Focus": "એકાગ્રતા",
  "Study": "અભ્યાસ",
  "Statistics": "આંકડા",
  "Settings": "સેટિંગ્સ",
  "Your name": "તમારું નામ",
  "Daily study goal": "દૈનિક અભ્યાસનું લક્ષ્ય",
  "Study time": "અભ્યાસનો સમય",
  "Breaks": "વિરામ",
  "Start Focus": "અભ્યાસ શરૂ કરો",
  "Session name": "સત્રનું નામ",
  "Subject": "વિષય",
  "Normal": "સામાન્ય",
  "Deep": "ઊંડું ધ્યાન",
  "Exam": "પરીક્ષા",
  "Custom": "પોતાની પસંદ",
  "Break schedule": "વિરામનું આયોજન",
  "Restrictions": "પ્રતિબંધો",
  "App management": "ઍપ વ્યવસ્થાપન",
  "Study channels": "અભ્યાસની ચૅનલો",
  "Choose channels": "ચૅનલો પસંદ કરો",
  "Add task": "કાર્ય ઉમેરો",
  "Today": "આજે",
  "Distractions": "વિક્ષેપો",
  "Session history": "સત્રોનો ઇતિહાસ",
  "Theme Studio": "થીમ પસંદગી",
  "Website protection": "વેબસાઇટ સુરક્ષા",
  "Floating video settings": "તરતા વિડિયોની સેટિંગ્સ",
  "Guided tour": "માર્ગદર્શિત મુલાકાત",
  "Student guide": "વિદ્યાર્થી માર્ગદર્શિકા",
  "About NGU": "NGU વિશે",
  "Next": "આગળ",
  "Back": "પાછળ",
  "Skip tour": "મુલાકાત છોડો",
  "Done": "થઈ ગયું",
  "Continue": "ચાલુ રાખો",
  "Hours": "કલાક",
  "Minutes": "મિનિટ",
  "Welcome to NGU": "NGUમાં સ્વાગત છે",
  "Choose a color theme": "રંગ પસંદ કરો",
  "Your greeting uses the name in Settings → Profile.": "સેટિંગ્સમાં નામ બદલો.",
  "Set the hours you want to study today.": "આજે કેટલા કલાક ભણવું છે તે પસંદ કરો.",
  "See planned breaks and your streak of consecutive study days.": "વિરામ અને સતત અભ્યાસના દિવસો જુઓ.",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "સાચવેલા નિયમો સાથે શરૂઆત કરો.",
  "Give this session a name, like Algebra revision.": "સત્રને નામ આપો.",
  "Enter the subject you are studying.": "વિષય લખો.",
  "Scroll the hour and minute wheels to set the duration.": "કલાક અને મિનિટ ફેરવો.",
  "Normal applies your chosen app and YouTube rules.": "એપ અને YouTube માટે પસંદ કરેલા નિયમો લાગુ પડે છે.",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "સામાન્ય જેવા જ નિયમો લાગુ પડે છે.",
  "Exam also pauses detected web browsers during the session.": "ઓળખાયેલા બ્રાઉઝર પણ અટકે છે.",
  "Custom uses the rules you choose under Restrictions for this session.": "તમારા નિયમો પસંદ કરો.",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "દરેક વિરામ ૧–૧૦ મિનિટનો છે.",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "શરૂ કરતાં પહેલાં નિયમો જુઓ.",
  "Open the app picker and select the apps to pause while studying.": "અટકાવવાની ઍપ પસંદ કરો.",
  "Open the channel list to choose your teachers.": "શિક્ષકોની યાદી ખોલો.",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "ચૅનલ શોધીને પસંદ કરો.",
  "Add a task, subject and due date to plan what to study next.": "કાર્ય, વિષય અને તારીખ ઉમેરો.",
  "Filter study totals by today, week, month or all time.": "દિવસ, અઠવાડિયા કે મહિનાનો અભ્યાસ જુઓ.",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "કેટલી વાર ઍપ કે સાઇટ અટકી તે જુઓ.",
  "Review past sessions with their dates, subjects and study time.": "તારીખ, વિષય અને સમય જુઓ.",
  "Switch the language of navigation and the tour here.": "અહીં ભાષા બદલો.",
  "Edit the name shown on Home.": "મુખ્ય પાના પરનું નામ બદલો.",
  "Change your daily target in hours. Set a task date in Study → Add task.": "દૈનિક લક્ષ્ય કલાકમાં પસંદ કરો.",
  "Choose a palette, light or dark appearance, and timer style.": "રંગ અને ઘડિયાળનો દેખાવ પસંદ કરો.",
  "Review or change the apps you selected to pause.": "ઍપની યાદી બદલો.",
  "Check the family DNS filter and open its setup instructions.": "DNS ફિલ્ટરની સૂચનાઓ વાંચો.",
  "Update the channels in your study library.": "અભ્યાસની ચૅનલો બદલો.",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTubeના તરતા વિડિયોની સેટિંગ્સ ખોલો.",
  "Replay this walkthrough whenever you need it.": "ફરી મુલાકાત લો.",
  "Read the short guide at your own pace.": "માર્ગદર્શિકા વાંચો.",
  "Find the app version, developer details and privacy information here.": "આવૃત્તિ અને ગોપનીયતાની માહિતી જુઓ.",
  "Today’s study goal": "દૈનિક અભ્યાસનું લક્ષ્ય"
 },
 "kn": {
  "Language": "ಭಾಷೆ",
  "Home": "ಮುಖಪುಟ",
  "Focus": "ಏಕಾಗ್ರತೆ",
  "Study": "ಅಧ್ಯಯನ",
  "Statistics": "ಅಂಕಿಅಂಶ",
  "Settings": "ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
  "Your name": "ನಿಮ್ಮ ಹೆಸರು",
  "Daily study goal": "ದೈನಂದಿನ ಗುರಿ",
  "Study time": "ಅಧ್ಯಯನ ಸಮಯ",
  "Breaks": "ವಿರಾಮಗಳು",
  "Start Focus": "ಅಧ್ಯಯನ ಆರಂಭಿಸಿ",
  "Session name": "ಅವಧಿಯ ಹೆಸರು",
  "Subject": "ವಿಷಯ",
  "Normal": "ಸಾಮಾನ್ಯ",
  "Deep": "ಗಾಢ",
  "Exam": "ಪರೀಕ್ಷೆ",
  "Custom": "ಸ್ವಂತ ಆಯ್ಕೆ",
  "Break schedule": "ವಿರಾಮದ ವೇಳಾಪಟ್ಟಿ",
  "Restrictions": "ನಿರ್ಬಂಧಗಳು",
  "App management": "ಆ್ಯಪ್ ನಿರ್ವಹಣೆ",
  "Study channels": "ಅಧ್ಯಯನ ಚಾನೆಲ್‌ಗಳು",
  "Choose channels": "ಚಾನೆಲ್ ಆಯ್ಕೆಮಾಡಿ",
  "Add task": "ಕಾರ್ಯ ಸೇರಿಸಿ",
  "Today": "ಇಂದು",
  "Distractions": "ಗಮನಭಂಗ",
  "Session history": "ಅವಧಿಗಳ ಇತಿಹಾಸ",
  "Theme Studio": "ಥೀಮ್ ಆಯ್ಕೆ",
  "Website protection": "ವೆಬ್‌ಸೈಟ್ ರಕ್ಷಣೆ",
  "Floating video settings": "ತೇಲುವ ವೀಡಿಯೊ ಸೆಟ್ಟಿಂಗ್‌ಗಳು",
  "Guided tour": "ಮಾರ್ಗದರ್ಶಿ ಪರಿಚಯ",
  "Student guide": "ವಿದ್ಯಾರ್ಥಿ ಕೈಪಿಡಿ",
  "About NGU": "NGU ಕುರಿತು",
  "Next": "ಮುಂದೆ",
  "Back": "ಹಿಂದೆ",
  "Skip tour": "ಪರಿಚಯ ಬಿಡಿ",
  "Done": "ಮುಗಿದಿದೆ",
  "Continue": "ಮುಂದುವರಿಸಿ",
  "Hours": "ಗಂಟೆಗಳು",
  "Minutes": "ನಿಮಿಷಗಳು",
  "Welcome to NGU": "NGUಗೆ ಸ್ವಾಗತ",
  "Choose a color theme": "ಬಣ್ಣ ಆಯ್ಕೆಮಾಡಿ",
  "Your greeting uses the name in Settings → Profile.": "ಸೆಟ್ಟಿಂಗ್‌ಗಳಲ್ಲಿ ಹೆಸರು ಬದಲಿಸಿ.",
  "Set the hours you want to study today.": "ಇಂದು ಎಷ್ಟು ಗಂಟೆ ಓದುವಿರಿ ಎಂದು ಆಯ್ಕೆಮಾಡಿ.",
  "See planned breaks and your streak of consecutive study days.": "ವಿರಾಮ ಮತ್ತು ಸತತ ಅಧ್ಯಯನದ ದಿನಗಳನ್ನು ನೋಡಿ.",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "ಉಳಿಸಿದ ನಿಯಮಗಳೊಂದಿಗೆ ಆರಂಭಿಸಿ.",
  "Give this session a name, like Algebra revision.": "ಅವಧಿಗೆ ಹೆಸರು ನೀಡಿ.",
  "Enter the subject you are studying.": "ವಿಷಯ ಬರೆಯಿರಿ.",
  "Scroll the hour and minute wheels to set the duration.": "ಗಂಟೆ ಮತ್ತು ನಿಮಿಷಗಳ ಚಕ್ರ ತಿರುಗಿಸಿ.",
  "Normal applies your chosen app and YouTube rules.": "ಆಯ್ದ ಆ್ಯಪ್ ಮತ್ತು YouTube ನಿಯಮಗಳು ಅನ್ವಯಿಸುತ್ತವೆ.",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "ಸಾಮಾನ್ಯ ಕ್ರಮದ ನಿಯಮಗಳೇ ಅನ್ವಯಿಸುತ್ತವೆ.",
  "Exam also pauses detected web browsers during the session.": "ಗುರುತಿಸಿದ ಬ್ರೌಸರ್‌ಗಳನ್ನೂ ತಡೆಯುತ್ತದೆ.",
  "Custom uses the rules you choose under Restrictions for this session.": "ನಿಮ್ಮ ನಿಯಮಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "ಪ್ರತಿ ವಿರಾಮ ೧–೧೦ ನಿಮಿಷ.",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "ಆರಂಭಿಸುವ ಮೊದಲು ನಿಯಮ ಪರಿಶೀಲಿಸಿ.",
  "Open the app picker and select the apps to pause while studying.": "ತಡೆಯುವ ಆ್ಯಪ್‌ಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
  "Open the channel list to choose your teachers.": "ಶಿಕ್ಷಕರ ಪಟ್ಟಿ ತೆರೆಯಿರಿ.",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "ಚಾನೆಲ್ ಹುಡುಕಿ ಆಯ್ಕೆಮಾಡಿ.",
  "Add a task, subject and due date to plan what to study next.": "ಕಾರ್ಯ, ವಿಷಯ ಮತ್ತು ದಿನಾಂಕ ಸೇರಿಸಿ.",
  "Filter study totals by today, week, month or all time.": "ದಿನ, ವಾರ ಅಥವಾ ತಿಂಗಳ ಲೆಕ್ಕ ನೋಡಿ.",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "ತಡೆದ ಪ್ರಯತ್ನಗಳ ಸಂಖ್ಯೆ ನೋಡಿ.",
  "Review past sessions with their dates, subjects and study time.": "ದಿನಾಂಕ, ವಿಷಯ ಮತ್ತು ಸಮಯ ನೋಡಿ.",
  "Switch the language of navigation and the tour here.": "ಇಲ್ಲಿ ಭಾಷೆ ಬದಲಿಸಿ.",
  "Edit the name shown on Home.": "ಮುಖಪುಟದ ಹೆಸರು ಬದಲಿಸಿ.",
  "Change your daily target in hours. Set a task date in Study → Add task.": "ಗಂಟೆಗಳಲ್ಲಿ ಗುರಿ ನಿಗದಿಪಡಿಸಿ.",
  "Choose a palette, light or dark appearance, and timer style.": "ಬಣ್ಣ ಮತ್ತು ಗಡಿಯಾರದ ಶೈಲಿ ಆಯ್ಕೆಮಾಡಿ.",
  "Review or change the apps you selected to pause.": "ಆ್ಯಪ್ ಪಟ್ಟಿ ಬದಲಿಸಿ.",
  "Check the family DNS filter and open its setup instructions.": "DNS ಫಿಲ್ಟರ್ ಸೂಚನೆಗಳನ್ನು ಓದಿ.",
  "Update the channels in your study library.": "ಅಧ್ಯಯನ ಚಾನೆಲ್‌ಗಳನ್ನು ಬದಲಿಸಿ.",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube ತೇಲುವ ವೀಡಿಯೊ ಸೆಟ್ಟಿಂಗ್ ತೆರೆಯಿರಿ.",
  "Replay this walkthrough whenever you need it.": "ಪರಿಚಯವನ್ನು ಮತ್ತೆ ನೋಡಿ.",
  "Read the short guide at your own pace.": "ಕೈಪಿಡಿ ಓದಿ.",
  "Find the app version, developer details and privacy information here.": "ಆವೃತ್ತಿ ಮತ್ತು ಗೌಪ್ಯತೆ ಮಾಹಿತಿ ನೋಡಿ.",
  "Today’s study goal": "ದೈನಂದಿನ ಗುರಿ"
 },
 "ml": {
  "Language": "ഭാഷ",
  "Home": "മുഖപ്പേജ്",
  "Focus": "ഏകാഗ്രത",
  "Study": "പഠനം",
  "Statistics": "കണക്കുകൾ",
  "Settings": "ക്രമീകരണങ്ങൾ",
  "Your name": "നിങ്ങളുടെ പേര്",
  "Daily study goal": "ദിവസത്തെ പഠനലക്ഷ്യം",
  "Study time": "പഠനസമയം",
  "Breaks": "ഇടവേളകൾ",
  "Start Focus": "പഠനം തുടങ്ങുക",
  "Session name": "സെഷന്റെ പേര്",
  "Subject": "വിഷയം",
  "Normal": "സാധാരണ",
  "Deep": "ആഴത്തിലുള്ള ശ്രദ്ധ",
  "Exam": "പരീക്ഷ",
  "Custom": "സ്വന്തം തിരഞ്ഞെടുപ്പ്",
  "Break schedule": "ഇടവേളകളുടെ ക്രമം",
  "Restrictions": "നിയന്ത്രണങ്ങൾ",
  "App management": "ആപ്പ് നിയന്ത്രണം",
  "Study channels": "പഠന ചാനലുകൾ",
  "Choose channels": "ചാനലുകൾ തിരഞ്ഞെടുക്കുക",
  "Add task": "ചുമതല ചേർക്കുക",
  "Today": "ഇന്ന്",
  "Distractions": "ശ്രദ്ധ തിരിക്കുന്നവ",
  "Session history": "സെഷൻ ചരിത്രം",
  "Theme Studio": "തീം തിരഞ്ഞെടുപ്പ്",
  "Website protection": "വെബ്‌സൈറ്റ് സംരക്ഷണം",
  "Floating video settings": "ഫ്ലോട്ടിങ് വീഡിയോ ക്രമീകരണങ്ങൾ",
  "Guided tour": "ആപ്പ് പരിചയം",
  "Student guide": "വിദ്യാർഥി സഹായം",
  "About NGU": "NGU സംബന്ധിച്ച്",
  "Next": "അടുത്തത്",
  "Back": "പിന്നിലേക്ക്",
  "Skip tour": "പരിചയം ഒഴിവാക്കുക",
  "Done": "പൂർത്തിയായി",
  "Continue": "തുടരുക",
  "Hours": "മണിക്കൂർ",
  "Minutes": "മിനിറ്റ്",
  "Welcome to NGU": "NGUലേക്ക് സ്വാഗതം",
  "Choose a color theme": "നിറം തിരഞ്ഞെടുക്കുക",
  "Your greeting uses the name in Settings → Profile.": "ക്രമീകരണങ്ങളിൽ പേര് മാറ്റാം.",
  "Set the hours you want to study today.": "ഇന്ന് എത്ര മണിക്കൂർ പഠിക്കുമെന്ന് തിരഞ്ഞെടുക്കുക.",
  "See planned breaks and your streak of consecutive study days.": "ഇടവേളകളും തുടർച്ചയായി പഠിച്ച ദിവസങ്ങളും കാണുക.",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "തിരഞ്ഞെടുത്ത നിയമങ്ങളോടെ തുടങ്ങുക.",
  "Give this session a name, like Algebra revision.": "സെഷന് പേര് നൽകുക.",
  "Enter the subject you are studying.": "വിഷയം എഴുതുക.",
  "Scroll the hour and minute wheels to set the duration.": "മണിക്കൂറും മിനിറ്റും സ്ക്രോൾ ചെയ്യുക.",
  "Normal applies your chosen app and YouTube rules.": "തിരഞ്ഞെടുത്ത ആപ്പ്, YouTube നിയമങ്ങൾ ബാധകമാണ്.",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "സാധാരണ രീതിയിലെ അതേ നിയമങ്ങൾ ബാധകമാണ്.",
  "Exam also pauses detected web browsers during the session.": "തിരിച്ചറിഞ്ഞ ബ്രൗസറുകളും തടയും.",
  "Custom uses the rules you choose under Restrictions for this session.": "സ്വന്തം നിയമങ്ങൾ തിരഞ്ഞെടുക്കുക.",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "ഓരോ ഇടവേളയും 1–10 മിനിറ്റ്.",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "തുടങ്ങുംമുമ്പ് നിയമങ്ങൾ പരിശോധിക്കുക.",
  "Open the app picker and select the apps to pause while studying.": "തടയേണ്ട ആപ്പുകൾ തിരഞ്ഞെടുക്കുക.",
  "Open the channel list to choose your teachers.": "അധ്യാപകരുടെ പട്ടിക തുറക്കുക.",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "ചാനൽ തിരഞ്ഞ് അടയാളപ്പെടുത്തുക.",
  "Add a task, subject and due date to plan what to study next.": "ചുമതലയും വിഷയവും തീയതിയും ചേർക്കുക.",
  "Filter study totals by today, week, month or all time.": "ദിവസം, ആഴ്ച, മാസം എന്നിവയുടെ കണക്കുകൾ കാണുക.",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "തടഞ്ഞ ശ്രമങ്ങളുടെ എണ്ണം കാണുക.",
  "Review past sessions with their dates, subjects and study time.": "തീയതിയും വിഷയവും സമയവും കാണുക.",
  "Switch the language of navigation and the tour here.": "ഇവിടെ ഭാഷ മാറ്റാം.",
  "Edit the name shown on Home.": "മുഖപ്പേജിലെ പേര് മാറ്റുക.",
  "Change your daily target in hours. Set a task date in Study → Add task.": "ദിവസലക്ഷ്യം മണിക്കൂറിൽ നൽകുക.",
  "Choose a palette, light or dark appearance, and timer style.": "നിറവും ഘടികാര ശൈലിയും തിരഞ്ഞെടുക്കുക.",
  "Review or change the apps you selected to pause.": "ആപ്പുകളുടെ പട്ടിക മാറ്റുക.",
  "Check the family DNS filter and open its setup instructions.": "DNS ഫിൽട്ടർ നിർദേശങ്ങൾ വായിക്കുക.",
  "Update the channels in your study library.": "പഠന ചാനലുകൾ മാറ്റുക.",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube ഫ്ലോട്ടിങ് വീഡിയോ ക്രമീകരണം തുറക്കുക.",
  "Replay this walkthrough whenever you need it.": "പരിചയം വീണ്ടും കാണുക.",
  "Read the short guide at your own pace.": "വിദ്യാർഥി സഹായം വായിക്കുക.",
  "Find the app version, developer details and privacy information here.": "പതിപ്പും സ്വകാര്യതാ വിവരങ്ങളും കാണുക.",
  "Today’s study goal": "ദിവസത്തെ പഠനലക്ഷ്യം"
 },
 "ne": {
  "Language": "भाषा",
  "Home": "गृहपृष्ठ",
  "Focus": "एकाग्रता",
  "Study": "अध्ययन",
  "Statistics": "तथ्याङ्क",
  "Settings": "सेटिङहरू",
  "Your name": "तपाईंको नाम",
  "Daily study goal": "दैनिक अध्ययन लक्ष्य",
  "Study time": "अध्ययन समय",
  "Breaks": "विश्राम",
  "Start Focus": "अध्ययन सुरु गर्नुहोस्",
  "Session name": "सत्रको नाम",
  "Subject": "विषय",
  "Normal": "सामान्य",
  "Deep": "गहन",
  "Exam": "परीक्षा",
  "Custom": "आफ्नो रोजाइ",
  "Break schedule": "विश्राम तालिका",
  "Restrictions": "प्रतिबन्धहरू",
  "App management": "एप व्यवस्थापन",
  "Study channels": "अध्ययन च्यानल",
  "Choose channels": "च्यानल छान्नुहोस्",
  "Add task": "कार्य थप्नुहोस्",
  "Today": "आज",
  "Distractions": "ध्यान भङ्ग",
  "Session history": "सत्र इतिहास",
  "Theme Studio": "थिम छनोट",
  "Website protection": "वेबसाइट सुरक्षा",
  "Floating video settings": "फ्लोटिङ भिडियो सेटिङ",
  "Guided tour": "परिचय भ्रमण",
  "Student guide": "विद्यार्थी निर्देशिका",
  "About NGU": "NGU बारे",
  "Next": "अर्को",
  "Back": "पछाडि",
  "Skip tour": "परिचय छोड्नुहोस्",
  "Done": "समाप्त",
  "Continue": "जारी राख्नुहोस्",
  "Hours": "घण्टा",
  "Minutes": "मिनेट",
  "Welcome to NGU": "NGUमा स्वागत छ",
  "Choose a color theme": "रङ छान्नुहोस्",
  "Your greeting uses the name in Settings → Profile.": "सेटिङमा आफ्नो नाम बदल्नुहोस्।",
  "Set the hours you want to study today.": "आज कति घण्टा पढ्ने छान्नुहोस्।",
  "See planned breaks and your streak of consecutive study days.": "विश्राम र लगातार पढेका दिन हेर्नुहोस्।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "छानेका नियमसहित सुरु गर्नुहोस्।",
  "Give this session a name, like Algebra revision.": "सत्रको नाम दिनुहोस्।",
  "Enter the subject you are studying.": "विषय लेख्नुहोस्।",
  "Scroll the hour and minute wheels to set the duration.": "घण्टा र मिनेट घुमाउनुहोस्।",
  "Normal applies your chosen app and YouTube rules.": "एप र YouTube का नियम लागू हुन्छन्।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "सामान्यकै नियम लागू हुन्छन्।",
  "Exam also pauses detected web browsers during the session.": "पहिचान गरिएका ब्राउजर पनि रोकिन्छन्।",
  "Custom uses the rules you choose under Restrictions for this session.": "आफ्ना नियम छान्नुहोस्।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हरेक विश्राम १–१० मिनेट हुन्छ।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "सुरु गर्नुअघि नियम हेर्नुहोस्।",
  "Open the app picker and select the apps to pause while studying.": "रोक्ने एप छान्नुहोस्।",
  "Open the channel list to choose your teachers.": "शिक्षकको सूची खोल्नुहोस्।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "च्यानल खोजेर छान्नुहोस्।",
  "Add a task, subject and due date to plan what to study next.": "कार्य, विषय र मिति थप्नुहोस्।",
  "Filter study totals by today, week, month or all time.": "दिन, हप्ता वा महिनाको हिसाब हेर्नुहोस्।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रोकिएका प्रयास गन्नुहोस्।",
  "Review past sessions with their dates, subjects and study time.": "मिति, विषय र समय हेर्नुहोस्।",
  "Switch the language of navigation and the tour here.": "यहाँ भाषा बदल्नुहोस्।",
  "Edit the name shown on Home.": "गृहपृष्ठको नाम बदल्नुहोस्।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "लक्ष्य घण्टामा छान्नुहोस्।",
  "Choose a palette, light or dark appearance, and timer style.": "रङ र घडीको रूप छान्नुहोस्।",
  "Review or change the apps you selected to pause.": "एपको सूची बदल्नुहोस्।",
  "Check the family DNS filter and open its setup instructions.": "DNS फिल्टरका निर्देशन पढ्नुहोस्।",
  "Update the channels in your study library.": "अध्ययन च्यानल बदल्नुहोस्।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube को सानो भिडियोका सेटिङ खोल्नुहोस्।",
  "Replay this walkthrough whenever you need it.": "परिचय फेरि हेर्नुहोस्।",
  "Read the short guide at your own pace.": "निर्देशिका पढ्नुहोस्।",
  "Find the app version, developer details and privacy information here.": "संस्करण र गोपनीयता हेर्नुहोस्।",
  "Today’s study goal": "दैनिक अध्ययन लक्ष्य"
 },
 "pa": {
  "Language": "ਭਾਸ਼ਾ",
  "Home": "ਮੁੱਖ ਪੰਨਾ",
  "Focus": "ਇਕਾਗਰਤਾ",
  "Study": "ਪੜ੍ਹਾਈ",
  "Statistics": "ਅੰਕੜੇ",
  "Settings": "ਸੈਟਿੰਗਾਂ",
  "Your name": "ਤੁਹਾਡਾ ਨਾਮ",
  "Daily study goal": "ਰੋਜ਼ਾਨਾ ਪੜ੍ਹਾਈ ਦਾ ਟੀਚਾ",
  "Study time": "ਪੜ੍ਹਾਈ ਦਾ ਸਮਾਂ",
  "Breaks": "ਵਿਰਾਮ",
  "Start Focus": "ਪੜ੍ਹਾਈ ਸ਼ੁਰੂ ਕਰੋ",
  "Session name": "ਸੈਸ਼ਨ ਦਾ ਨਾਮ",
  "Subject": "ਵਿਸ਼ਾ",
  "Normal": "ਆਮ",
  "Deep": "ਡੂੰਘਾ ਧਿਆਨ",
  "Exam": "ਪ੍ਰੀਖਿਆ",
  "Custom": "ਆਪਣੀ ਚੋਣ",
  "Break schedule": "ਵਿਰਾਮ ਦਾ ਸਮਾਂ",
  "Restrictions": "ਪਾਬੰਦੀਆਂ",
  "App management": "ਐਪ ਪ੍ਰਬੰਧਨ",
  "Study channels": "ਪੜ੍ਹਾਈ ਚੈਨਲ",
  "Choose channels": "ਚੈਨਲ ਚੁਣੋ",
  "Add task": "ਕੰਮ ਜੋੜੋ",
  "Today": "ਅੱਜ",
  "Distractions": "ਧਿਆਨ ਭਟਕਣਾ",
  "Session history": "ਸੈਸ਼ਨਾਂ ਦਾ ਇਤਿਹਾਸ",
  "Theme Studio": "ਥੀਮ ਚੋਣ",
  "Website protection": "ਵੈੱਬਸਾਈਟ ਸੁਰੱਖਿਆ",
  "Floating video settings": "ਫਲੋਟਿੰਗ ਵੀਡੀਓ ਸੈਟਿੰਗਾਂ",
  "Guided tour": "ਐਪ ਜਾਣ-ਪਛਾਣ",
  "Student guide": "ਵਿਦਿਆਰਥੀ ਗਾਈਡ",
  "About NGU": "NGU ਬਾਰੇ",
  "Next": "ਅੱਗੇ",
  "Back": "ਪਿੱਛੇ",
  "Skip tour": "ਜਾਣ-ਪਛਾਣ ਛੱਡੋ",
  "Done": "ਮੁਕੰਮਲ",
  "Continue": "ਜਾਰੀ ਰੱਖੋ",
  "Hours": "ਘੰਟੇ",
  "Minutes": "ਮਿੰਟ",
  "Welcome to NGU": "NGU ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ",
  "Choose a color theme": "ਰੰਗ ਚੁਣੋ",
  "Your greeting uses the name in Settings → Profile.": "ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਨਾਮ ਬਦਲੋ।",
  "Set the hours you want to study today.": "ਅੱਜ ਕਿੰਨੇ ਘੰਟੇ ਪੜ੍ਹਨਾ ਹੈ ਚੁਣੋ।",
  "See planned breaks and your streak of consecutive study days.": "ਵਿਰਾਮ ਅਤੇ ਲਗਾਤਾਰ ਪੜ੍ਹੇ ਦਿਨ ਵੇਖੋ।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "ਚੁਣੇ ਨਿਯਮਾਂ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ।",
  "Give this session a name, like Algebra revision.": "ਸੈਸ਼ਨ ਨੂੰ ਨਾਮ ਦਿਓ।",
  "Enter the subject you are studying.": "ਵਿਸ਼ਾ ਲਿਖੋ।",
  "Scroll the hour and minute wheels to set the duration.": "ਘੰਟੇ ਤੇ ਮਿੰਟ ਘੁਮਾਓ।",
  "Normal applies your chosen app and YouTube rules.": "ਚੁਣੇ ਐਪ ਅਤੇ YouTube ਨਿਯਮ ਲਾਗੂ ਹੁੰਦੇ ਹਨ।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "ਆਮ ਮੋਡ ਵਾਲੇ ਨਿਯਮ ਲਾਗੂ ਹੁੰਦੇ ਹਨ।",
  "Exam also pauses detected web browsers during the session.": "ਪਛਾਣੇ ਗਏ ਬ੍ਰਾਊਜ਼ਰ ਵੀ ਰੁਕਦੇ ਹਨ।",
  "Custom uses the rules you choose under Restrictions for this session.": "ਆਪਣੇ ਨਿਯਮ ਚੁਣੋ।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "ਹਰ ਵਿਰਾਮ ੧–੧੦ ਮਿੰਟ ਦਾ ਹੈ।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਨਿਯਮ ਵੇਖੋ।",
  "Open the app picker and select the apps to pause while studying.": "ਰੋਕਣ ਵਾਲੇ ਐਪ ਚੁਣੋ।",
  "Open the channel list to choose your teachers.": "ਅਧਿਆਪਕਾਂ ਦੀ ਸੂਚੀ ਖੋਲ੍ਹੋ।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "ਚੈਨਲ ਲੱਭ ਕੇ ਚੁਣੋ।",
  "Add a task, subject and due date to plan what to study next.": "ਕੰਮ, ਵਿਸ਼ਾ ਅਤੇ ਮਿਤੀ ਜੋੜੋ।",
  "Filter study totals by today, week, month or all time.": "ਦਿਨ, ਹਫ਼ਤੇ ਜਾਂ ਮਹੀਨੇ ਦੇ ਅੰਕੜੇ ਵੇਖੋ।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "ਰੋਕੀਆਂ ਕੋਸ਼ਿਸ਼ਾਂ ਦੀ ਗਿਣਤੀ ਵੇਖੋ।",
  "Review past sessions with their dates, subjects and study time.": "ਮਿਤੀ, ਵਿਸ਼ਾ ਤੇ ਸਮਾਂ ਵੇਖੋ।",
  "Switch the language of navigation and the tour here.": "ਇੱਥੇ ਭਾਸ਼ਾ ਬਦਲੋ।",
  "Edit the name shown on Home.": "ਮੁੱਖ ਪੰਨੇ ਉੱਤੇ ਨਾਮ ਬਦਲੋ।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "ਰੋਜ਼ਾਨਾ ਟੀਚਾ ਘੰਟਿਆਂ ਵਿੱਚ ਚੁਣੋ।",
  "Choose a palette, light or dark appearance, and timer style.": "ਰੰਗ ਤੇ ਘੜੀ ਦੀ ਸ਼ੈਲੀ ਚੁਣੋ।",
  "Review or change the apps you selected to pause.": "ਐਪਾਂ ਦੀ ਸੂਚੀ ਬਦਲੋ।",
  "Check the family DNS filter and open its setup instructions.": "DNS ਫਿਲਟਰ ਦੀਆਂ ਹਦਾਇਤਾਂ ਪੜ੍ਹੋ।",
  "Update the channels in your study library.": "ਪੜ੍ਹਾਈ ਚੈਨਲ ਬਦਲੋ।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube ਦੀਆਂ ਫਲੋਟਿੰਗ ਵੀਡੀਓ ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹੋ।",
  "Replay this walkthrough whenever you need it.": "ਜਾਣ-ਪਛਾਣ ਮੁੜ ਵੇਖੋ।",
  "Read the short guide at your own pace.": "ਗਾਈਡ ਪੜ੍ਹੋ।",
  "Find the app version, developer details and privacy information here.": "ਵਰਜਨ ਤੇ ਨਿੱਜਤਾ ਬਾਰੇ ਪੜ੍ਹੋ।",
  "Today’s study goal": "ਰੋਜ਼ਾਨਾ ਪੜ੍ਹਾਈ ਦਾ ਟੀਚਾ"
 },
 "ur": {
  "Language": "زبان",
  "Home": "مرکزی صفحہ",
  "Focus": "توجہ",
  "Study": "پڑھائی",
  "Statistics": "اعداد و شمار",
  "Settings": "ترتیبات",
  "Your name": "آپ کا نام",
  "Daily study goal": "روزانہ پڑھائی کا ہدف",
  "Study time": "پڑھائی کا وقت",
  "Breaks": "وقفے",
  "Start Focus": "پڑھائی شروع کریں",
  "Session name": "نشست کا نام",
  "Subject": "مضمون",
  "Normal": "عام",
  "Deep": "گہری توجہ",
  "Exam": "امتحان",
  "Custom": "اپنی پسند",
  "Break schedule": "وقفوں کا شیڈول",
  "Restrictions": "پابندیاں",
  "App management": "ایپس کا انتظام",
  "Study channels": "تعلیمی چینلز",
  "Choose channels": "چینلز چنیں",
  "Add task": "کام شامل کریں",
  "Today": "آج",
  "Distractions": "توجہ میں خلل",
  "Session history": "نشستوں کی تاریخ",
  "Theme Studio": "تھیم کا انتخاب",
  "Website protection": "ویب سائٹ کا تحفظ",
  "Floating video settings": "تیرتی ویڈیو کی ترتیبات",
  "Guided tour": "رہنمائی",
  "Student guide": "طلبہ کی رہنما کتاب",
  "About NGU": "NGU کے بارے میں",
  "Next": "آگے",
  "Back": "پیچھے",
  "Skip tour": "رہنمائی چھوڑیں",
  "Done": "مکمل",
  "Continue": "جاری رکھیں",
  "Hours": "گھنٹے",
  "Minutes": "منٹ",
  "Welcome to NGU": "NGU میں خوش آمدید",
  "Choose a color theme": "رنگ چنیں",
  "Your greeting uses the name in Settings → Profile.": "ترتیبات میں اپنا نام بدلیں۔",
  "Set the hours you want to study today.": "آج کی پڑھائی کے گھنٹے چنیں۔",
  "See planned breaks and your streak of consecutive study days.": "وقفے اور مسلسل پڑھائی کے دن دیکھیں۔",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "منتخب قواعد کے ساتھ شروع کریں۔",
  "Give this session a name, like Algebra revision.": "نشست کو نام دیں۔",
  "Enter the subject you are studying.": "مضمون لکھیں۔",
  "Scroll the hour and minute wheels to set the duration.": "گھنٹے اور منٹ اسکرول کریں۔",
  "Normal applies your chosen app and YouTube rules.": "ایپس اور YouTube کے منتخب قواعد لاگو ہوتے ہیں۔",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "عام حالت والے قواعد ہی لاگو ہوتے ہیں۔",
  "Exam also pauses detected web browsers during the session.": "شناخت شدہ براؤزر بھی رک جاتے ہیں۔",
  "Custom uses the rules you choose under Restrictions for this session.": "اپنے قواعد چنیں۔",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "ہر وقفہ ۱ سے ۱۰ منٹ ہے۔",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "شروع کرنے سے پہلے قواعد دیکھیں۔",
  "Open the app picker and select the apps to pause while studying.": "روکنے والی ایپس چنیں۔",
  "Open the channel list to choose your teachers.": "اساتذہ کی فہرست کھولیں۔",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "چینل تلاش کر کے چنیں۔",
  "Add a task, subject and due date to plan what to study next.": "کام، مضمون اور تاریخ لکھیں۔",
  "Filter study totals by today, week, month or all time.": "دن، ہفتے یا مہینے کا حساب دیکھیں۔",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "روکی گئی کوششوں کی تعداد دیکھیں۔",
  "Review past sessions with their dates, subjects and study time.": "تاریخ، مضمون اور وقت دیکھیں۔",
  "Switch the language of navigation and the tour here.": "یہاں زبان بدلیں۔",
  "Edit the name shown on Home.": "مرکزی صفحے کا نام بدلیں۔",
  "Change your daily target in hours. Set a task date in Study → Add task.": "روزانہ ہدف گھنٹوں میں چنیں۔",
  "Choose a palette, light or dark appearance, and timer style.": "رنگ اور گھڑی کا انداز چنیں۔",
  "Review or change the apps you selected to pause.": "ایپس کی فہرست بدلیں۔",
  "Check the family DNS filter and open its setup instructions.": "DNS فلٹر کی ہدایات پڑھیں۔",
  "Update the channels in your study library.": "اپنے تعلیمی چینل بدلیں۔",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube کی چھوٹی ویڈیو کی ترتیبات کھولیں۔",
  "Replay this walkthrough whenever you need it.": "رہنمائی دوبارہ دیکھیں۔",
  "Read the short guide at your own pace.": "طلبہ کی رہنما کتاب پڑھیں۔",
  "Find the app version, developer details and privacy information here.": "ورژن اور رازداری کی معلومات دیکھیں۔",
  "Today’s study goal": "روزانہ پڑھائی کا ہدف"
 },
 "sd": {
  "Language": "ٻولي",
  "Home": "مکيه صفحو",
  "Focus": "ڌيان",
  "Study": "پڙهائي",
  "Statistics": "انگ اکر",
  "Settings": "سيٽنگون",
  "Your name": "توهان جو نالو",
  "Daily study goal": "روزاني پڙهائي جو هدف",
  "Study time": "پڙهائي جو وقت",
  "Breaks": "وقفا",
  "Start Focus": "پڙهائي شروع ڪريو",
  "Session name": "سيشن جو نالو",
  "Subject": "مضمون",
  "Normal": "عام",
  "Deep": "گهرو ڌيان",
  "Exam": "امتحان",
  "Custom": "پنهنجي پسند",
  "Break schedule": "وقفن جو وقت",
  "Restrictions": "پابنديون",
  "App management": "ايپس جو انتظام",
  "Study channels": "پڙهائي جا چينل",
  "Choose channels": "چينل چونڊيو",
  "Add task": "ڪم شامل ڪريو",
  "Today": "اڄ",
  "Distractions": "ڌيان ڀٽڪڻ",
  "Session history": "سيشن جي تاريخ",
  "Theme Studio": "ٿيم چونڊ",
  "Website protection": "ويب سائيٽ جي حفاظت",
  "Floating video settings": "ترندڙ وڊيو سيٽنگون",
  "Guided tour": "رهنمائي",
  "Student guide": "شاگردن جي رهنمائي",
  "About NGU": "NGU بابت",
  "Next": "اڳتي",
  "Back": "پوئتي",
  "Skip tour": "رهنمائي ڇڏيو",
  "Done": "مڪمل",
  "Continue": "جاري رکو",
  "Hours": "ڪلاڪ",
  "Minutes": "منٽ",
  "Welcome to NGU": "NGU ۾ ڀليڪار",
  "Choose a color theme": "رنگ چونڊيو",
  "Your greeting uses the name in Settings → Profile.": "سيٽنگن ۾ نالو بدلايو.",
  "Set the hours you want to study today.": "اڄ جي پڙهائي جا ڪلاڪ چونڊيو.",
  "See planned breaks and your streak of consecutive study days.": "وقفا ۽ لڳاتار پڙهڻ جا ڏينهن ڏسو.",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "چونڊيل قاعدن سان شروع ڪريو.",
  "Give this session a name, like Algebra revision.": "سيشن کي نالو ڏيو.",
  "Enter the subject you are studying.": "مضمون لکو.",
  "Scroll the hour and minute wheels to set the duration.": "ڪلاڪ ۽ منٽ ڦيرايو.",
  "Normal applies your chosen app and YouTube rules.": "ايپس ۽ YouTube جا چونڊيل قاعدا لاڳو ٿين ٿا.",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "عام موڊ وارا قاعدا لاڳو ٿين ٿا.",
  "Exam also pauses detected web browsers during the session.": "سڃاتل برائوزر به روڪيا وڃن ٿا.",
  "Custom uses the rules you choose under Restrictions for this session.": "پنهنجا قاعدا چونڊيو.",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "هر وقفو ۱ کان ۱۰ منٽ آهي.",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "شروع ڪرڻ کان اڳ قاعدا ڏسو.",
  "Open the app picker and select the apps to pause while studying.": "روڪڻ لاءِ ايپس چونڊيو.",
  "Open the channel list to choose your teachers.": "استادن جي فهرست کوليو.",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "چينل ڳولي چونڊيو.",
  "Add a task, subject and due date to plan what to study next.": "ڪم، مضمون ۽ تاريخ شامل ڪريو.",
  "Filter study totals by today, week, month or all time.": "ڏينهن، هفتي يا مهيني جا انگ ڏسو.",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "روڪيل ڪوششن جو انگ ڏسو.",
  "Review past sessions with their dates, subjects and study time.": "تاريخ، مضمون ۽ وقت ڏسو.",
  "Switch the language of navigation and the tour here.": "هتي ٻولي بدلايو.",
  "Edit the name shown on Home.": "مکيه صفحي جو نالو بدلايو.",
  "Change your daily target in hours. Set a task date in Study → Add task.": "روزانو هدف ڪلاڪن ۾ چونڊيو.",
  "Choose a palette, light or dark appearance, and timer style.": "رنگ ۽ گهڙيءَ جو انداز چونڊيو.",
  "Review or change the apps you selected to pause.": "ايپس جي فهرست بدلايو.",
  "Check the family DNS filter and open its setup instructions.": "DNS فلٽر جون هدايتون پڙهو.",
  "Update the channels in your study library.": "پڙهائي جا چينل بدلايو.",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube جي ترندڙ وڊيو سيٽنگ کوليو.",
  "Replay this walkthrough whenever you need it.": "رهنمائي ٻيهر ڏسو.",
  "Read the short guide at your own pace.": "شاگردن جي رهنمائي پڙهو.",
  "Find the app version, developer details and privacy information here.": "نسخو ۽ رازداري بابت پڙهو.",
  "Today’s study goal": "روزاني پڙهائي جو هدف"
 },
 "sa": {
  "Language": "भाषा",
  "Home": "मुखपृष्ठम्",
  "Focus": "एकाग्रता",
  "Study": "अध्ययनम्",
  "Statistics": "साङ्ख्यिकी",
  "Settings": "विन्यासाः",
  "Your name": "भवतः नाम",
  "Daily study goal": "दैनिकम् अध्ययनलक्ष्यम्",
  "Study time": "अध्ययनकालः",
  "Breaks": "विरामाः",
  "Start Focus": "अध्ययनम् आरभताम्",
  "Session name": "सत्रस्य नाम",
  "Subject": "विषयः",
  "Normal": "सामान्यम्",
  "Deep": "गहनम्",
  "Exam": "परीक्षा",
  "Custom": "स्वेच्छया",
  "Break schedule": "विरामयोजना",
  "Restrictions": "प्रतिबन्धाः",
  "App management": "अनुप्रयोगप्रबन्धनम्",
  "Study channels": "अध्ययनवाहिन्यः",
  "Choose channels": "वाहिनीः चिनुत",
  "Add task": "कार्यं योजयतु",
  "Today": "अद्य",
  "Distractions": "विक्षेपाः",
  "Session history": "सत्रवृत्तान्तः",
  "Theme Studio": "वर्णविन्यासः",
  "Website protection": "जालस्थलरक्षा",
  "Floating video settings": "चलचित्रविन्यासाः",
  "Guided tour": "परिचयः",
  "Student guide": "छात्रमार्गदर्शिका",
  "About NGU": "NGU विषये",
  "Next": "अग्रे",
  "Back": "पश्चात्",
  "Skip tour": "परिचयं त्यजतु",
  "Done": "समाप्तम्",
  "Continue": "अनुवर्तताम्",
  "Hours": "होरा",
  "Minutes": "निमेषाः",
  "Welcome to NGU": "NGU मध्ये स्वागतम्",
  "Choose a color theme": "वर्णं चिनुत",
  "Your greeting uses the name in Settings → Profile.": "विन्यासेषु नाम परिवर्तयतु।",
  "Set the hours you want to study today.": "अद्य कति होराः पठिष्यति इति चिनोतु।",
  "See planned breaks and your streak of consecutive study days.": "विरामान् अध्ययनदिनानि च पश्यतु।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चितैः नियमैः आरभताम्।",
  "Give this session a name, like Algebra revision.": "सत्रस्य नाम लिखतु।",
  "Enter the subject you are studying.": "विषयं लिखतु।",
  "Scroll the hour and minute wheels to set the duration.": "होराः निमेषान् च चिनोतु।",
  "Normal applies your chosen app and YouTube rules.": "चिताः अनुप्रयोगनियमाः YouTube नियमाश्च प्रवर्तन्ते।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "सामान्यविन्यासस्य नियमाः प्रवर्तन्ते।",
  "Exam also pauses detected web browsers during the session.": "अभिज्ञाताः जालवीक्षकाः अपि रुध्यन्ते।",
  "Custom uses the rules you choose under Restrictions for this session.": "स्वनियमान् चिनोतु।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "प्रतिविरामं १–१० निमेषाः।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "आरम्भात् पूर्वं नियमान् पश्यतु।",
  "Open the app picker and select the apps to pause while studying.": "रोद्धव्यान् अनुप्रयोगान् चिनोतु।",
  "Open the channel list to choose your teachers.": "अध्यापकसूचीम् उद्घाटयतु।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "वाहिनीम् अन्विष्य चिनोतु।",
  "Add a task, subject and due date to plan what to study next.": "कार्यं विषयं दिनाङ्कं च योजयतु।",
  "Filter study totals by today, week, month or all time.": "दिनस्य सप्ताहस्य मासस्य वा गणनां पश्यतु।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रुद्धप्रयत्नानां सङ्ख्यां पश्यतु।",
  "Review past sessions with their dates, subjects and study time.": "दिनाङ्कं विषयं कालं च पश्यतु।",
  "Switch the language of navigation and the tour here.": "अत्र भाषां परिवर्तयतु।",
  "Edit the name shown on Home.": "मुखपृष्ठे नाम परिवर्तयतु।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "दैनिकलक्ष्यं होरासु चिनोतु।",
  "Choose a palette, light or dark appearance, and timer style.": "वर्णं घटिकाशैलीं च चिनोतु।",
  "Review or change the apps you selected to pause.": "अनुप्रयोगसूचीं परिवर्तयतु।",
  "Check the family DNS filter and open its setup instructions.": "DNS निर्देशान् पठतु।",
  "Update the channels in your study library.": "अध्ययनवाहिनीः परिवर्तयतु।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube चलचित्रविन्यासान् उद्घाटयतु।",
  "Replay this walkthrough whenever you need it.": "पुनः परिचयं पश्यतु।",
  "Read the short guide at your own pace.": "छात्रमार्गदर्शिकां पठतु।",
  "Find the app version, developer details and privacy information here.": "संस्करणं गोपनीयताविवरणं च पश्यतु।",
  "Today’s study goal": "दैनिकम् अध्ययनलक्ष्यम्"
 },
 "kok": {
  "Language": "भास",
  "Home": "मुखेल पान",
  "Focus": "एकाग्रताय",
  "Study": "अभ्यास",
  "Statistics": "आंकडे",
  "Settings": "सेटिंगां",
  "Your name": "तुमचें नांव",
  "Daily study goal": "दिसाचें अभ्यासाचें ध्येय",
  "Study time": "अभ्यासाचो वेळ",
  "Breaks": "विसव",
  "Start Focus": "अभ्यास सुरू करात",
  "Session name": "सत्राचें नांव",
  "Subject": "विशय",
  "Normal": "सादारण",
  "Deep": "खोल ध्यान",
  "Exam": "परिक्षा",
  "Custom": "आपली निवड",
  "Break schedule": "विसवाचें वेळापत्रक",
  "Restrictions": "निर्बंध",
  "App management": "अॅप वेवस्थापन",
  "Study channels": "अभ्यास चॅनल",
  "Choose channels": "चॅनल निवडात",
  "Add task": "काम जोडात",
  "Today": "आयज",
  "Distractions": "लक्ष विचलन",
  "Session history": "सत्रांचो इतिहास",
  "Theme Studio": "थीम निवड",
  "Website protection": "वेबसायट सुरक्षा",
  "Floating video settings": "फ्लोटिंग व्हिडियो सेटिंगां",
  "Guided tour": "वळख",
  "Student guide": "विद्यार्थी मार्गदर्शक",
  "About NGU": "NGU विशीं",
  "Next": "फुडें",
  "Back": "फाटीं",
  "Skip tour": "वळख सोडात",
  "Done": "जालें",
  "Continue": "फुडें वचात",
  "Hours": "वरां",
  "Minutes": "मिनिटां",
  "Welcome to NGU": "NGU हातूंत येवकार",
  "Choose a color theme": "रंग निवडात",
  "Your greeting uses the name in Settings → Profile.": "सेटिंगांनी नांव बदलात.",
  "Set the hours you want to study today.": "आयज कितलीं वरां शिकप तें निवडात.",
  "See planned breaks and your streak of consecutive study days.": "विसव आनी सलग अभ्यासाचे दीस पळयात.",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "निवडिल्ल्या नेमांनी सुरू करात.",
  "Give this session a name, like Algebra revision.": "सत्राक नांव दियात.",
  "Enter the subject you are studying.": "विशय बरयात.",
  "Scroll the hour and minute wheels to set the duration.": "वरां आनी मिनिटां फिरयात.",
  "Normal applies your chosen app and YouTube rules.": "अॅप आनी YouTube चे नेम लागू जातात.",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "सादारण मोडाचेच नेम लागू जातात.",
  "Exam also pauses detected web browsers during the session.": "वळखिल्ले ब्राउझरूय थांबतात.",
  "Custom uses the rules you choose under Restrictions for this session.": "आपले नेम निवडात.",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "दरेक विसव १–१० मिनिटां.",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "सुरू करचे पयलीं नेम पळयात.",
  "Open the app picker and select the apps to pause while studying.": "थांबोवपाचीं अॅपां निवडात.",
  "Open the channel list to choose your teachers.": "शिक्षकांची वळेरी उगडात.",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चॅनल सोदून निवडात.",
  "Add a task, subject and due date to plan what to study next.": "काम, विशय आनी तारीख जोडात.",
  "Filter study totals by today, week, month or all time.": "दीस, सप्तक वा म्हयन्याचे आंकडे पळयात.",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "थांबयल्ले यत्न पळयात.",
  "Review past sessions with their dates, subjects and study time.": "तारीख, विशय आनी वेळ पळयात.",
  "Switch the language of navigation and the tour here.": "हांगा भास बदलात.",
  "Edit the name shown on Home.": "मुखेल पानाचेर नांव बदलात.",
  "Change your daily target in hours. Set a task date in Study → Add task.": "दिसाचें ध्येय वरांनी निवडात.",
  "Choose a palette, light or dark appearance, and timer style.": "रंग आनी घड्याळाचो प्रकार निवडात.",
  "Review or change the apps you selected to pause.": "अॅपांची वळेरी बदलात.",
  "Check the family DNS filter and open its setup instructions.": "DNS फिल्टराच्यो सुचोवण्यो वाचात.",
  "Update the channels in your study library.": "अभ्यासाचे चॅनल बदलात.",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube व्हिडियो सेटिंगां उगडात.",
  "Replay this walkthrough whenever you need it.": "वळख परत पळयात.",
  "Read the short guide at your own pace.": "मार्गदर्शक वाचात.",
  "Find the app version, developer details and privacy information here.": "आवृत्ती आनी गुप्ततायेची म्हायती पळयात.",
  "Today’s study goal": "दिसाचें अभ्यासाचें ध्येय"
 },
 "mai": {
  "Language": "भाषा",
  "Home": "मुखपृष्ठ",
  "Focus": "एकाग्रता",
  "Study": "पढ़ाइ",
  "Statistics": "आँकड़ा",
  "Settings": "सेटिंग",
  "Your name": "अहाँक नाम",
  "Daily study goal": "दैनिक पढ़ाइक लक्ष्य",
  "Study time": "पढ़ाइक समय",
  "Breaks": "विश्राम",
  "Start Focus": "पढ़ाइ शुरू करू",
  "Session name": "सत्रक नाम",
  "Subject": "विषय",
  "Normal": "सामान्य",
  "Deep": "गहन",
  "Exam": "परीक्षा",
  "Custom": "अपन पसन्द",
  "Break schedule": "विश्रामक समय",
  "Restrictions": "रोक",
  "App management": "ऐप प्रबन्धन",
  "Study channels": "पढ़ाइक चैनल",
  "Choose channels": "चैनल चुनू",
  "Add task": "काज जोड़ू",
  "Today": "आइ",
  "Distractions": "ध्यान भटकब",
  "Session history": "सत्रक इतिहास",
  "Theme Studio": "थीम चुनू",
  "Website protection": "वेबसाइट सुरक्षा",
  "Floating video settings": "फ्लोटिंग वीडियो सेटिंग",
  "Guided tour": "परिचय",
  "Student guide": "विद्यार्थी मार्गदर्शिका",
  "About NGU": "NGU केर विषयमे",
  "Next": "आगाँ",
  "Back": "पाछाँ",
  "Skip tour": "परिचय छोड़ू",
  "Done": "समाप्त",
  "Continue": "जारी राखू",
  "Hours": "घण्टा",
  "Minutes": "मिनट",
  "Welcome to NGU": "NGU मे स्वागत अछि",
  "Choose a color theme": "रंग चुनू",
  "Your greeting uses the name in Settings → Profile.": "सेटिंगमे अपन नाम बदलू।",
  "Set the hours you want to study today.": "आइ कतेक घण्टा पढ़ब से चुनू।",
  "See planned breaks and your streak of consecutive study days.": "विश्राम आ लगातार पढ़ल दिन देखू।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुनल नियमसँ शुरू करू।",
  "Give this session a name, like Algebra revision.": "सत्रक नाम दिअ।",
  "Enter the subject you are studying.": "विषय लिखू।",
  "Scroll the hour and minute wheels to set the duration.": "घण्टा आ मिनट घुमाउ।",
  "Normal applies your chosen app and YouTube rules.": "ऐप आ YouTube केर चुनल नियम लागू होइत अछि।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "सामान्य मोडेक नियम लागू होइत अछि।",
  "Exam also pauses detected web browsers during the session.": "चिन्हल ब्राउजर सेहो रुकैत अछि।",
  "Custom uses the rules you choose under Restrictions for this session.": "अपन नियम चुनू।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "सभ विश्राम १–१० मिनटक।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "शुरू करबासँ पहिने नियम देखू।",
  "Open the app picker and select the apps to pause while studying.": "रोकबाक ऐप चुनू।",
  "Open the channel list to choose your teachers.": "शिक्षकक सूची खोलू।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल खोजि कऽ चुनू।",
  "Add a task, subject and due date to plan what to study next.": "काज, विषय आ तिथि जोड़ू।",
  "Filter study totals by today, week, month or all time.": "दिन, सप्ताह वा मासक हिसाब देखू।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रोकल प्रयासक गिनती देखू।",
  "Review past sessions with their dates, subjects and study time.": "तिथि, विषय आ समय देखू।",
  "Switch the language of navigation and the tour here.": "एतय भाषा बदलू।",
  "Edit the name shown on Home.": "मुखपृष्ठक नाम बदलू।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "दैनिक लक्ष्य घण्टामे चुनू।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग आ घड़ीक शैली चुनू।",
  "Review or change the apps you selected to pause.": "ऐपक सूची बदलू।",
  "Check the family DNS filter and open its setup instructions.": "DNS फिल्टरक निर्देश पढ़ू।",
  "Update the channels in your study library.": "पढ़ाइक चैनल बदलू।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube केर छोट वीडियोक सेटिंग खोलू।",
  "Replay this walkthrough whenever you need it.": "परिचय फेर देखू।",
  "Read the short guide at your own pace.": "मार्गदर्शिका पढ़ू।",
  "Find the app version, developer details and privacy information here.": "संस्करण आ गोपनीयताक जानकारी देखू।",
  "Today’s study goal": "दैनिक पढ़ाइक लक्ष्य"
 },
 "doi": {
  "Language": "भाशा",
  "Home": "मुक्ख सफ़ा",
  "Focus": "ध्यान",
  "Study": "पढ़ाई",
  "Statistics": "अंकड़े",
  "Settings": "सैटिंगां",
  "Your name": "तुंदा नांऽ",
  "Daily study goal": "रोज़ दी पढ़ाई दा लक्ष्य",
  "Study time": "पढ़ाई दा समां",
  "Breaks": "ब्रेक",
  "Start Focus": "पढ़ाई शुरू करो",
  "Session name": "सैशन दा नांऽ",
  "Subject": "विशा",
  "Normal": "सधारण",
  "Deep": "डूंह्गा ध्यान",
  "Exam": "मतेहान",
  "Custom": "अपनी पसंद",
  "Break schedule": "ब्रेक दा समां",
  "Restrictions": "रोकां",
  "App management": "ऐप प्रबंधन",
  "Study channels": "पढ़ाई दे चैनल",
  "Choose channels": "चैनल चुनो",
  "Add task": "कम्म जोड़ो",
  "Today": "अज्ज",
  "Distractions": "ध्यान भटकना",
  "Session history": "सैशन दा इतिहास",
  "Theme Studio": "थीम चुनो",
  "Website protection": "वैबसाइट सुरक्षा",
  "Floating video settings": "फ्लोटिंग वीडियो सैटिंगां",
  "Guided tour": "जान-पन्छान",
  "Student guide": "विद्यार्थी गाइड",
  "About NGU": "NGU बारै",
  "Next": "अग्गें",
  "Back": "पिच्छें",
  "Skip tour": "जान-पन्छान छोड़ो",
  "Done": "मुकम्मल",
  "Continue": "जारी रक्खो",
  "Hours": "घैंटे",
  "Minutes": "मिंट",
  "Welcome to NGU": "NGU च सुआगत ऐ",
  "Choose a color theme": "रंग चुनो",
  "Your greeting uses the name in Settings → Profile.": "सैटिंगां च अपना नांऽ बदलो।",
  "Set the hours you want to study today.": "अज्ज किन्ने घैंटे पढ़ना ऐ चुनो।",
  "See planned breaks and your streak of consecutive study days.": "ब्रेक ते लगातार पढ़े दे दिन दिक्खो।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुने दे नियमां कन्नै शुरू करो।",
  "Give this session a name, like Algebra revision.": "सैशन गी नांऽ देओ।",
  "Enter the subject you are studying.": "विशा लिखो।",
  "Scroll the hour and minute wheels to set the duration.": "घैंटे ते मिंट घुमाओ।",
  "Normal applies your chosen app and YouTube rules.": "ऐप ते YouTube दे चुने नियम लागू होंदे न।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "सधारण मोड दे नियम लागू होंदे न।",
  "Exam also pauses detected web browsers during the session.": "पन्छाने दे ब्राउज़र बी रुकदे न।",
  "Custom uses the rules you choose under Restrictions for this session.": "अपने नियम चुनो।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर ब्रेक १–१० मिंट दी ऐ।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "शुरू करने शा पैह्ले नियम दिक्खो।",
  "Open the app picker and select the apps to pause while studying.": "रोकने आह्ले ऐप चुनो।",
  "Open the channel list to choose your teachers.": "अध्यापकें दी सूची खोल्लो।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल तुप्पियै चुनो।",
  "Add a task, subject and due date to plan what to study next.": "कम्म, विशा ते तरीक जोड़ो।",
  "Filter study totals by today, week, month or all time.": "दिन, हफ्ते जां महीने दा हिसाब दिक्खो।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रोकियां कोशिशां दी गिनतरी दिक्खो।",
  "Review past sessions with their dates, subjects and study time.": "तरीक, विशा ते समां दिक्खो।",
  "Switch the language of navigation and the tour here.": "इत्थै भाशा बदलो।",
  "Edit the name shown on Home.": "मुक्ख सफ़े पर नांऽ बदलो।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोज़ दा लक्ष्य घैंटें च चुनो।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग ते घड़ी दा रूप चुनो।",
  "Review or change the apps you selected to pause.": "ऐप दी सूची बदलो।",
  "Check the family DNS filter and open its setup instructions.": "DNS फिल्टर दे निर्देश पढ़ो।",
  "Update the channels in your study library.": "पढ़ाई दे चैनल बदलो।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube वीडियो सैटिंगां खोल्लो।",
  "Replay this walkthrough whenever you need it.": "जान-पन्छान परतियै दिक्खो।",
  "Read the short guide at your own pace.": "गाइड पढ़ो।",
  "Find the app version, developer details and privacy information here.": "वर्जन ते निजता दी जानकारी दिक्खो।",
  "Today’s study goal": "रोज़ दी पढ़ाई दा लक्ष्य"
 },
 "ks": {
  "Language": "زَبان",
  "Home": "گَر صفحہٕ",
  "Focus": "توجہ",
  "Study": "پَرُن",
  "Statistics": "شُمار",
  "Settings": "سیٹِنگ",
  "Your name": "تُہُند ناو",
  "Daily study goal": "دۄہُک ہدف",
  "Study time": "پَرنُک وَقت",
  "Breaks": "وَقفہٕ",
  "Start Focus": "پَرُن شُروع کٔرِو",
  "Session name": "سیشنُک ناو",
  "Subject": "مَضمون",
  "Normal": "عام",
  "Deep": "گہری توجہ",
  "Exam": "اِمتحان",
  "Custom": "پَنُن انتخاب",
  "Break schedule": "وَقفُک وَقت",
  "Restrictions": "پابندی",
  "App management": "ایپ اِنتِظام",
  "Study channels": "تعلیمی چینل",
  "Choose channels": "چینل ژارِو",
  "Add task": "کام جمع کٔرِو",
  "Today": "اَز",
  "Distractions": "توجہ بھٹکُن",
  "Session history": "سیشن ہِسٹری",
  "Theme Studio": "تھیم ژارِو",
  "Website protection": "ویب سایِٹ حفاظت",
  "Floating video settings": "فلوٹنگ ویڈیو سیٹِنگ",
  "Guided tour": "رہنمائی",
  "Student guide": "طالب علم گایِڈ",
  "About NGU": "NGU مُتعلِق",
  "Next": "برونٹھ",
  "Back": "پَتھ",
  "Skip tour": "رہنمائی تراوِو",
  "Done": "مُکمل",
  "Continue": "جاری تھٲوِو",
  "Hours": "گھنٹہٕ",
  "Minutes": "مِنٹ",
  "Welcome to NGU": "NGU منز خوش آمدید",
  "Choose a color theme": "رنگ ژارِو",
  "Your greeting uses the name in Settings → Profile.": "سیٹِنگ منز ناو بدلٲوِو۔",
  "Set the hours you want to study today.": "اَز پَرنہٕ خٲطرٕ گھنٹہٕ ژارِو۔",
  "See planned breaks and your streak of consecutive study days.": "وَقفہٕ تہٕ لگاتار پَرنہٕ ہٕند دۄہ وُچھِو۔",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "ژارنہٕ آمَتین قاعدن سٕتۍ شُروع کٔرِو۔",
  "Give this session a name, like Algebra revision.": "سیشنَس ناو دِیِو۔",
  "Enter the subject you are studying.": "مَضمون لِکھِو۔",
  "Scroll the hour and minute wheels to set the duration.": "گھنٹہٕ تہٕ مِنٹ ژارِو۔",
  "Normal applies your chosen app and YouTube rules.": "ایپ تہٕ YouTube ہٕند قاعدہٕ چھِ لاگو۔",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "عام موڈ ہٕند قاعدہٕ چھِ لاگو۔",
  "Exam also pauses detected web browsers during the session.": "پہچاننہٕ آمِت براؤزر تِ چھِ بند گژھان۔",
  "Custom uses the rules you choose under Restrictions for this session.": "پَنن قاعدہٕ ژارِو۔",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "اکھ وَقفہٕ ۱–۱۰ مِنٹ۔",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "شُروع کرنہٕ برونٹھ قاعدہٕ وُچھِو۔",
  "Open the app picker and select the apps to pause while studying.": "بند کرنہٕ خٲطرٕ ایپ ژارِو۔",
  "Open the channel list to choose your teachers.": "اُستادن ہٕنز فہرست کھولِو۔",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "چینل ژھارِو تہٕ ژارِو۔",
  "Add a task, subject and due date to plan what to study next.": "کام، مَضمون تہٕ تٲریخ دَرج کٔرِو۔",
  "Filter study totals by today, week, month or all time.": "دۄہ، ہفتہٕ یا ریتہٕ ہُند حِساب وُچھِو۔",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "بند کرنہٕ آمَتین کوششن ہُند تعداد وُچھِو۔",
  "Review past sessions with their dates, subjects and study time.": "تٲریخ، مَضمون تہٕ وَقت وُچھِو۔",
  "Switch the language of navigation and the tour here.": "یِتہِ زَبان بدلٲوِو۔",
  "Edit the name shown on Home.": "گَر صفحَس پٮ۪ٹھ ناو بدلٲوِو۔",
  "Change your daily target in hours. Set a task date in Study → Add task.": "دۄہُک ہدف گھنٹن منز ژارِو۔",
  "Choose a palette, light or dark appearance, and timer style.": "رنگ تہٕ گھڑی ہُند انداز ژارِو۔",
  "Review or change the apps you selected to pause.": "ایپ فہرست بدلٲوِو۔",
  "Check the family DNS filter and open its setup instructions.": "DNS فلٹر ہٕنز ہِدایات پٔرِو۔",
  "Update the channels in your study library.": "تعلیمی چینل بدلٲوِو۔",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube ویڈیو سیٹِنگ کھولِو۔",
  "Replay this walkthrough whenever you need it.": "رہنمائی بییہِ وُچھِو۔",
  "Read the short guide at your own pace.": "گایِڈ پٔرِو۔",
  "Find the app version, developer details and privacy information here.": "ورژن تہٕ رازداری ہٕنز جانکٲری وُچھِو۔",
  "Today’s study goal": "دۄہُک ہدف"
 },
 "brx": {
  "Language": "राव",
  "Home": "गाहाय बिलाइ",
  "Focus": "गोसो",
  "Study": "फरायनाय",
  "Statistics": "सानखान्थि",
  "Settings": "सेटिं",
  "Your name": "नोंथांनि मुं",
  "Daily study goal": "सानफ्रोमबो फरायनायनि थांखि",
  "Study time": "फरायनाय सम",
  "Breaks": "जिरायनाय",
  "Start Focus": "फरायनो जागाय",
  "Session name": "जथुमानि मुं",
  "Subject": "आयदा",
  "Normal": "सरासनस्रा",
  "Deep": "गोथौ",
  "Exam": "आनजाद",
  "Custom": "गावनि पसन्द",
  "Break schedule": "जिरायनायनि सम",
  "Restrictions": "हेंथा",
  "App management": "एप सामलायनाय",
  "Study channels": "फरायनाय चेनेल",
  "Choose channels": "चेनेल सायख",
  "Add task": "खामानि दाजाब",
  "Today": "दिनै",
  "Distractions": "गोसो सोलायनाय",
  "Session history": "जथुमानि जारिमिन",
  "Theme Studio": "थिम सायख",
  "Website protection": "वेबसाइट रैखाथि",
  "Floating video settings": "फ्लटिं भिडिअ सेटिं",
  "Guided tour": "दिथा",
  "Student guide": "फरायसानि दिथा",
  "About NGU": "NGU नि सोमोन्दै",
  "Next": "उननि",
  "Back": "उनफिन",
  "Skip tour": "दिथा नागार",
  "Done": "जोबबाय",
  "Continue": "आगान हो",
  "Hours": "घन्टा",
  "Minutes": "मिनिट",
  "Welcome to NGU": "NGU आव बरायबाय",
  "Choose a color theme": "गाब सायख",
  "Your greeting uses the name in Settings → Profile.": "सेटिंआव नोंथांनि मुं सोलाय।",
  "Set the hours you want to study today.": "दिनै बेसेबां घन्टा फरायनो सायख।",
  "See planned breaks and your streak of consecutive study days.": "जिरायनाय आरो फरायनायनि सानखौ नाय।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "सायखखानाय नेमजों जागाय।",
  "Give this session a name, like Algebra revision.": "जथुमानि मुं लिर।",
  "Enter the subject you are studying.": "आयदाखौ लिर।",
  "Scroll the hour and minute wheels to set the duration.": "घन्टा आरो मिनिट सायख।",
  "Normal applies your chosen app and YouTube rules.": "एप आरो YouTube नि सायखखानाय नेम बाहायो।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "सरासनस्रा मडनि नेमखौनो बाहायो।",
  "Exam also pauses detected web browsers during the session.": "सिनायनाय ब्राउजारखौबो होबथायो।",
  "Custom uses the rules you choose under Restrictions for this session.": "गावनि नेम सायख।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "मोनफ्रोम जिरायनाय १–१० मिनिट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "जागायनायनि सिगां नेम नाय।",
  "Open the app picker and select the apps to pause while studying.": "होबथानो एप सायख।",
  "Open the channel list to choose your teachers.": "फोरोंगिरिनि फारिलाइ खेव।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चेनेल नागिर आरो सायख।",
  "Add a task, subject and due date to plan what to study next.": "खामानि, आयदा आरो अक्ट दाजाब।",
  "Filter study totals by today, week, month or all time.": "सान, सप्ताह एबा दाननि हिसाब नाय।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "होबथानायनि अनजिमा नाय।",
  "Review past sessions with their dates, subjects and study time.": "अक्ट, आयदा आरो सम नाय।",
  "Switch the language of navigation and the tour here.": "बेयाव राव सोलाय।",
  "Edit the name shown on Home.": "गाहाय बिलाइनि मुं सोलाय।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "साननि थांखि घन्टायाव सायख।",
  "Choose a palette, light or dark appearance, and timer style.": "गाब आरो घरिनि महर सायख।",
  "Review or change the apps you selected to pause.": "एपनि फारिलाइ सोलाय।",
  "Check the family DNS filter and open its setup instructions.": "DNS फिल्टारनि दिथा फराय।",
  "Update the channels in your study library.": "फरायनाय चेनेल सोलाय।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube भिडिअ सेटिं खेव।",
  "Replay this walkthrough whenever you need it.": "दिथाखौ फिन नाय।",
  "Read the short guide at your own pace.": "फरायसानि दिथा फराय।",
  "Find the app version, developer details and privacy information here.": "बिसान आरो गुमुरथि सोमोन्दै नाय।",
  "Today’s study goal": "सानफ्रोमबो फरायनायनि थांखि"
 },
 "mni": {
  "Language": "লোল",
  "Home": "য়ুম",
  "Focus": "মিৎয়েং",
  "Study": "লাইরিক তম্বা",
  "Statistics": "মশিং",
  "Settings": "সেটিং",
  "Your name": "নহাক্কী মমিং",
  "Daily study goal": "নুমিৎ খুদিংগী পান্দম",
  "Study time": "তম্বগী মতম",
  "Breaks": "পোৎথাবা",
  "Start Focus": "তম্বা হৌরো",
  "Session name": "সেশনগী মমিং",
  "Subject": "হীরম",
  "Normal": "মহৌশাগী",
  "Deep": "কন্না তম্বা",
  "Exam": "চাংয়েং",
  "Custom": "নহাক্কী অপাম্বা",
  "Break schedule": "পোৎথবগী মতম",
  "Restrictions": "অথিংবা",
  "App management": "এপ শিন্নবা",
  "Study channels": "তম্বগী চেনেল",
  "Choose channels": "চেনেল খল্লু",
  "Add task": "থবক হাপচিল্লু",
  "Today": "ঙসি",
  "Distractions": "পুক্নিং চৎপা",
  "Session history": "সেশনগী পুৱারী",
  "Theme Studio": "থিম খনবা",
  "Website protection": "ৱেবসাইট ঙাকথোকপা",
  "Floating video settings": "ফ্লোটিং ভিডিও সেটিং",
  "Guided tour": "লমজিং",
  "Student guide": "মহৈরোইগী লমজিং",
  "About NGU": "NGU গী মতাংদা",
  "Next": "মথং",
  "Back": "হনবা",
  "Skip tour": "লমজিং থাদোক্লু",
  "Done": "লোইরে",
  "Continue": "মখা চৎলু",
  "Hours": "পুং",
  "Minutes": "মিনিট",
  "Welcome to NGU": "NGU তা তরাম্না ওকচরি",
  "Choose a color theme": "মচু খল্লু",
  "Your greeting uses the name in Settings → Profile.": "সেটিংদা মমিং হোংবিয়ু।",
  "Set the hours you want to study today.": "ঙসি পুং কয়াম তমগনি খল্লু।",
  "See planned breaks and your streak of consecutive study days.": "পোৎথবগী মতম অমসুং তমখিবা নুমিৎ য়েংবিয়ু।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "খল্লবা নিয়মগা লোয়ননা হৌরো।",
  "Give this session a name, like Algebra revision.": "সেশনগী মমিং ইবিয়ু।",
  "Enter the subject you are studying.": "হীরম ইবিয়ু।",
  "Scroll the hour and minute wheels to set the duration.": "পুং অমসুং মিনিট স্ক্রোল তৌবিয়ু।",
  "Normal applies your chosen app and YouTube rules.": "এপ অমসুং YouTube গী খল্লবা নিয়ম শিজিন্নৈ।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "মহৌশাগী মোডকী নিয়ম শিজিন্নৈ।",
  "Exam also pauses detected web browsers during the session.": "শকখঙলবা ব্রাউজরসু থিংই।",
  "Custom uses the rules you choose under Restrictions for this session.": "নহাক্কী নিয়ম খল্লু।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "পোৎথবা অমমম ১–১০ মিনিট।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "হৌদ্রিঙৈদা নিয়ম য়েংবিয়ু।",
  "Open the app picker and select the apps to pause while studying.": "থিংগদবা এপ খল্লু।",
  "Open the channel list to choose your teachers.": "ওজাশিংগী পরেং হাংদোক্লু।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "চেনেল থিরগা খল্লু।",
  "Add a task, subject and due date to plan what to study next.": "থবক, হীরম অমসুং তাং হাপচিল্লু।",
  "Filter study totals by today, week, month or all time.": "নুমিৎ, চয়োল নত্রগা থাগী মশিং য়েংবিয়ু।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "থিংখিবা হোৎনবগী মশিং য়েংবিয়ু।",
  "Review past sessions with their dates, subjects and study time.": "তাং, হীরম অমসুং মতম য়েংবিয়ু।",
  "Switch the language of navigation and the tour here.": "মফমসিদা লোল হোংবিয়ু।",
  "Edit the name shown on Home.": "য়ুমগী মমিং হোংবিয়ু।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "নুমিৎ খুদিংগী পান্দম পুংদা খল্লু।",
  "Choose a palette, light or dark appearance, and timer style.": "মচু অমসুং ঘড়ীগী মওং খল্লু।",
  "Review or change the apps you selected to pause.": "এপকী পরেং হোংবিয়ু।",
  "Check the family DNS filter and open its setup instructions.": "DNS ফিল্টরগী লমজিং পাবিয়ু।",
  "Update the channels in your study library.": "তম্বগী চেনেল হোংবিয়ু।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube ভিডিও সেটিং হাংদোক্লু।",
  "Replay this walkthrough whenever you need it.": "লমজিং অমুক য়েংবিয়ু।",
  "Read the short guide at your own pace.": "মহৈরোইগী লমজিং পাবিয়ু।",
  "Find the app version, developer details and privacy information here.": "ভর্সন অমসুং প্রাইভেসিগী পাউ য়েংবিয়ু।",
  "Today’s study goal": "নুমিৎ খুদিংগী পান্দম"
 },
 "sat": {
  "Language": "ᱯᱟᱹᱨᱥᱤ",
  "Home": "ᱚᱲᱟᱜ",
  "Focus": "ᱢᱚᱱ",
  "Study": "ᱯᱟᱲᱦᱟᱣ",
  "Statistics": "ᱞᱮᱠᱷᱟ",
  "Settings": "ᱥᱮᱴᱤᱝ",
  "Your name": "ᱟᱢᱟᱜ ᱧᱩᱛᱩᱢ",
  "Daily study goal": "ᱫᱤᱱ ᱨᱮᱭᱟᱜ ᱡᱚᱥ",
  "Study time": "ᱯᱟᱲᱦᱟᱣ ᱚᱠᱛᱚ",
  "Breaks": "ᱡᱤᱨᱟᱹᱣ",
  "Start Focus": "ᱯᱟᱲᱦᱟᱣ ᱮᱦᱚᱵ",
  "Session name": "ᱥᱮᱥᱚᱱ ᱧᱩᱛᱩᱢ",
  "Subject": "ᱵᱤᱥᱚᱭ",
  "Normal": "ᱥᱟᱫᱷᱟᱨᱚᱱ",
  "Deep": "ᱜᱟᱦᱤᱨ",
  "Exam": "ᱵᱤᱱᱤᱰ",
  "Custom": "ᱟᱢᱟᱜ ᱠᱩᱥᱤ",
  "Break schedule": "ᱡᱤᱨᱟᱹᱣ ᱚᱠᱛᱚ",
  "Restrictions": "ᱟᱠᱚᱴ",
  "App management": "ᱮᱯ ᱪᱟᱞᱟᱣ",
  "Study channels": "ᱯᱟᱲᱦᱟᱣ ᱪᱮᱱᱮᱞ",
  "Choose channels": "ᱪᱮᱱᱮᱞ ᱵᱟᱪᱷᱟᱣ",
  "Add task": "ᱠᱟᱹᱢᱤ ᱥᱮᱞᱮᱫ",
  "Today": "ᱛᱮᱦᱮᱧ",
  "Distractions": "ᱢᱚᱱ ᱥᱟᱦᱟ",
  "Session history": "ᱥᱮᱥᱚᱱ ᱱᱟᱜᱟᱢ",
  "Theme Studio": "ᱛᱷᱤᱢ ᱵᱟᱪᱷᱟᱣ",
  "Website protection": "ᱣᱮᱵᱥᱟᱭᱤᱴ ᱨᱟᱠᱷᱟ",
  "Floating video settings": "ᱵᱷᱤᱰᱤᱭᱚ ᱥᱮᱴᱤᱝ",
  "Guided tour": "ᱩᱫᱩᱜ",
  "Student guide": "ᱯᱟᱹᱴᱷᱩᱣᱟᱹ ᱜᱟᱭᱤᱰ",
  "About NGU": "NGU ᱵᱟᱵᱚᱛ",
  "Next": "ᱞᱟᱦᱟ",
  "Back": "ᱛᱟᱭᱚᱢ",
  "Skip tour": "ᱩᱫᱩᱜ ᱵᱟᱹᱜᱤ",
  "Done": "ᱪᱟᱵᱟ",
  "Continue": "ᱞᱟᱦᱟᱜ ᱢᱮ",
  "Hours": "ᱴᱟᱲᱟᱝ",
  "Minutes": "ᱴᱤᱯᱤᱡ",
  "Welcome to NGU": "NGU ᱨᱮ ᱫᱟᱨᱟᱢ",
  "Choose a color theme": "ᱨᱚᱝ ᱵᱟᱪᱷᱟᱣ",
  "Your greeting uses the name in Settings → Profile.": "ᱥᱮᱴᱤᱝ ᱨᱮ ᱧᱩᱛᱩᱢ ᱵᱚᱫᱚᱞ ᱢᱮ᱾",
  "Set the hours you want to study today.": "ᱛᱮᱦᱮᱧ ᱛᱤᱱ ᱴᱟᱲᱟᱝ ᱯᱟᱲᱦᱟᱣᱟᱢ ᱵᱟᱪᱷᱟᱣ ᱢᱮ᱾",
  "See planned breaks and your streak of consecutive study days.": "ᱡᱤᱨᱟᱹᱣ ᱟᱨ ᱯᱟᱲᱦᱟᱣ ᱢᱟᱦᱟᱸ ᱧᱮᱞ ᱢᱮ᱾",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "ᱵᱟᱪᱷᱟᱣ ᱱᱤᱭᱚᱢ ᱛᱮ ᱮᱦᱚᱵ ᱢᱮ᱾",
  "Give this session a name, like Algebra revision.": "ᱥᱮᱥᱚᱱ ᱨᱮᱭᱟᱜ ᱧᱩᱛᱩᱢ ᱚᱞ ᱢᱮ᱾",
  "Enter the subject you are studying.": "ᱵᱤᱥᱚᱭ ᱚᱞ ᱢᱮ᱾",
  "Scroll the hour and minute wheels to set the duration.": "ᱴᱟᱲᱟᱝ ᱟᱨ ᱴᱤᱯᱤᱡ ᱵᱟᱪᱷᱟᱣ ᱢᱮ᱾",
  "Normal applies your chosen app and YouTube rules.": "ᱮᱯ ᱟᱨ YouTube ᱨᱮᱭᱟᱜ ᱱᱤᱭᱚᱢ ᱠᱟᱹᱢᱤᱭᱟ᱾",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "ᱥᱟᱫᱷᱟᱨᱚᱱ ᱢᱳᱰ ᱨᱮᱭᱟᱜ ᱱᱤᱭᱚᱢ ᱠᱟᱹᱢᱤᱭᱟ᱾",
  "Exam also pauses detected web browsers during the session.": "ᱵᱟᱰᱟᱭ ᱵᱽᱨᱟᱣᱡᱚᱨ ᱦᱚᱸ ᱟᱠᱚᱴᱚᱜᱼᱟ᱾",
  "Custom uses the rules you choose under Restrictions for this session.": "ᱟᱢᱟᱜ ᱱᱤᱭᱚᱢ ᱵᱟᱪᱷᱟᱣ ᱢᱮ᱾",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "ᱢᱤᱫ ᱡᱤᱨᱟᱹᱣ ᱑–᱑᱐ ᱴᱤᱯᱤᱡ᱾",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "ᱮᱦᱚᱵ ᱞᱟᱦᱟ ᱱᱤᱭᱚᱢ ᱧᱮᱞ ᱢᱮ᱾",
  "Open the app picker and select the apps to pause while studying.": "ᱟᱠᱚᱴ ᱮᱯ ᱵᱟᱪᱷᱟᱣ ᱢᱮ᱾",
  "Open the channel list to choose your teachers.": "ᱢᱟᱪᱮᱛ ᱠᱚᱣᱟᱜ ᱛᱟᱞᱠᱟ ᱡᱷᱤᱡ ᱢᱮ᱾",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "ᱪᱮᱱᱮᱞ ᱥᱮᱸᱫᱽᱨᱟ ᱠᱟᱛᱮ ᱵᱟᱪᱷᱟᱣ ᱢᱮ᱾",
  "Add a task, subject and due date to plan what to study next.": "ᱠᱟᱹᱢᱤ, ᱵᱤᱥᱚᱭ ᱟᱨ ᱛᱟᱹᱨᱤᱠᱷ ᱥᱮᱞᱮᱫ ᱢᱮ᱾",
  "Filter study totals by today, week, month or all time.": "ᱢᱟᱦᱟᱸ, ᱦᱟᱯᱛᱟ ᱥᱮ ᱪᱟᱸᱫᱚ ᱨᱮᱭᱟᱜ ᱞᱮᱠᱷᱟ ᱧᱮᱞ ᱢᱮ᱾",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "ᱟᱠᱚᱴ ᱞᱮᱠᱷᱟ ᱧᱮᱞ ᱢᱮ᱾",
  "Review past sessions with their dates, subjects and study time.": "ᱛᱟᱹᱨᱤᱠᱷ, ᱵᱤᱥᱚᱭ ᱟᱨ ᱚᱠᱛᱚ ᱧᱮᱞ ᱢᱮ᱾",
  "Switch the language of navigation and the tour here.": "ᱱᱚᱰᱮ ᱯᱟᱹᱨᱥᱤ ᱵᱚᱫᱚᱞ ᱢᱮ᱾",
  "Edit the name shown on Home.": "ᱚᱲᱟᱜ ᱨᱮ ᱧᱩᱛᱩᱢ ᱵᱚᱫᱚᱞ ᱢᱮ᱾",
  "Change your daily target in hours. Set a task date in Study → Add task.": "ᱡᱚᱥ ᱴᱟᱲᱟᱝ ᱛᱮ ᱵᱟᱪᱷᱟᱣ ᱢᱮ᱾",
  "Choose a palette, light or dark appearance, and timer style.": "ᱨᱚᱝ ᱟᱨ ᱜᱷᱚᱲᱤ ᱵᱟᱪᱷᱟᱣ ᱢᱮ᱾",
  "Review or change the apps you selected to pause.": "ᱮᱯ ᱛᱟᱞᱠᱟ ᱵᱚᱫᱚᱞ ᱢᱮ᱾",
  "Check the family DNS filter and open its setup instructions.": "DNS ᱯᱷᱤᱞᱴᱚᱨ ᱨᱮᱭᱟᱜ ᱜᱟᱭᱤᱰ ᱯᱟᱲᱦᱟᱣ ᱢᱮ᱾",
  "Update the channels in your study library.": "ᱯᱟᱲᱦᱟᱣ ᱪᱮᱱᱮᱞ ᱵᱚᱫᱚᱞ ᱢᱮ᱾",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube ᱵᱷᱤᱰᱤᱭᱚ ᱥᱮᱴᱤᱝ ᱡᱷᱤᱡ ᱢᱮ᱾",
  "Replay this walkthrough whenever you need it.": "ᱫᱚᱦᱲᱟ ᱧᱮᱞ ᱢᱮ᱾",
  "Read the short guide at your own pace.": "ᱜᱟᱭᱤᱰ ᱯᱟᱲᱦᱟᱣ ᱢᱮ᱾",
  "Find the app version, developer details and privacy information here.": "ᱵᱷᱟᱨᱥᱚᱱ ᱟᱨ ᱩᱠᱩ ᱠᱷᱚᱵᱚᱨ ᱧᱮᱞ ᱢᱮ᱾",
  "Today’s study goal": "ᱫᱤᱱ ᱨᱮᱭᱟᱜ ᱡᱚᱥ"
 }
};
const languages = {
 "en": "English (English)",
 "as": "অসমীয়া (Assamese)",
 "bn": "বাংলা (Bengali)",
 "brx": "बर’ (Bodo)",
 "doi": "डोगरी (Dogri)",
 "gu": "ગુજરાતી (Gujarati)",
 "hi": "हिन्दी (Hindi)",
 "kn": "ಕನ್ನಡ (Kannada)",
 "ks": "کٲشُر (Kashmiri)",
 "kok": "कोंकणी (Konkani)",
 "mai": "मैथिली (Maithili)",
 "ml": "മലയാളം (Malayalam)",
 "mni": "মৈতৈলোন্ (Manipuri)",
 "mr": "मराठी (Marathi)",
 "ne": "नेपाली (Nepali)",
 "or": "ଓଡ଼ିଆ (Odia)",
 "pa": "ਪੰਜਾਬੀ (Punjabi)",
 "sa": "संस्कृतम् (Sanskrit)",
 "sat": "ᱥᱟᱱᱛᱟᱲᱤ (Santali)",
 "sd": "سنڌي (Sindhi)",
 "ta": "தமிழ் (Tamil)",
 "te": "తెలుగు (Telugu)",
 "ur": "اردو (Urdu)"
};
Object.assign(localeText,{
 "bho": {
  "Language": "भासा",
  "Home": "घर",
  "Focus": "धियान",
  "Study": "पढ़ाई",
  "Statistics": "हिसाब",
  "Settings": "सेटिंग",
  "Your name": "रउआ के नाँव",
  "Study time": "पढ़े के समय",
  "Breaks": "सुस्ताए के समय",
  "Daily study goal": "रोज के पढ़ाई के लक्ष्य",
  "Start Focus": "पढ़ाई शुरू करीं",
  "Session name": "सत्र के नाँव",
  "Subject": "बिसय",
  "Study channels": "पढ़ाई के चैनल",
  "Choose channels": "चैनल चुनीं",
  "Add task": "काम जोड़ीं",
  "Next": "आगे",
  "Back": "पीछे",
  "Skip tour": "परिचय छोड़ीं",
  "Done": "हो गइल",
  "Guided tour": "ऐप के परिचय",
  "Today": "आजु",
  "Week": "हप्ता",
  "Month": "महीना",
  "Year": "साल",
  "Continue": "आगे बढ़ीं",
  "Welcome to NGU": "NGU में रउआ के स्वागत बा",
  "Your greeting uses the name in Settings → Profile.": "सेटिंग में आपन नाँव बदलीं।",
  "Set the hours you want to study today.": "आज के पढ़ाई के घंटा चुनीं।",
  "See planned breaks and your streak of consecutive study days.": "बिराम आ लगातार पढ़ल दिन देखीं।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुनल नियम संगे पढ़ाई शुरू करीं।",
  "Give this session a name, like Algebra revision.": "सत्र के नाम लिखीं।",
  "Enter the subject you are studying.": "बिसय लिखीं।",
  "Scroll the hour and minute wheels to set the duration.": "घंटा आ मिनट घुमाईं।",
  "Normal applies your chosen app and YouTube rules.": "चुनल ऐप आ YouTube नियम लागू होई।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "साधारण मोड वाला नियम लागू होई।",
  "Exam also pauses detected web browsers during the session.": "पहिचानल ब्राउजर भी रुक जइहें।",
  "Custom uses the rules you choose under Restrictions for this session.": "आपन नियम चुनीं।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर बिराम १ से १० मिनट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "शुरू करे से पहिले नियम देखीं।",
  "Open the app picker and select the apps to pause while studying.": "रोके वाला ऐप चुनीं।",
  "Open the channel list to choose your teachers.": "गुरुजी लोग के सूची खोलीं।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल खोज के चुनीं।",
  "Add a task, subject and due date to plan what to study next.": "काम, बिसय आ तारीख जोड़ीं।",
  "Filter study totals by today, week, month or all time.": "दिन, हप्ता, महीना भा साल चुनीं।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रोकल कोशिश के गिनती देखीं।",
  "Review past sessions with their dates, subjects and study time.": "तारीख आ पढ़ाई के समय देखीं।",
  "Switch the language of navigation and the tour here.": "इहाँ भासा बदलीं।",
  "Edit the name shown on Home.": "घर पर देखाए वाला नाँव बदलीं।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोज के लक्ष्य घंटा में चुनीं।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग आ घड़ी के रूप चुनीं।",
  "Review or change the apps you selected to pause.": "ऐप के सूची बदलीं।",
  "Check the family DNS filter and open its setup instructions.": "DNS के निर्देश पढ़ीं।",
  "Update the channels in your study library.": "पढ़ाई के चैनल बदलीं।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube छोट वीडियो सेटिंग खोलीं।",
  "Replay this walkthrough whenever you need it.": "परिचय फेर देखीं।",
  "Read the short guide at your own pace.": "विद्यार्थी गाइड पढ़ीं।",
  "Find the app version, developer details and privacy information here.": "वर्जन आ गोपनीयता के जानकारी देखीं।",
  "Today’s study goal": "रोज के पढ़ाई के लक्ष्य"
 },
 "hne": {
  "Language": "भाखा",
  "Home": "घर",
  "Focus": "धियान",
  "Study": "पढ़ई",
  "Statistics": "आँकड़ा",
  "Settings": "सेटिंग",
  "Your name": "तुम्हर नाँव",
  "Study time": "पढ़ई के बेरा",
  "Breaks": "बिसराम",
  "Daily study goal": "रोज के पढ़ई के लक्ष्य",
  "Start Focus": "पढ़ई सुरू करव",
  "Session name": "सत्र के नाँव",
  "Subject": "विषय",
  "Study channels": "पढ़ई के चैनल",
  "Choose channels": "चैनल चुनव",
  "Add task": "काम जोड़व",
  "Next": "आघू",
  "Back": "पाछू",
  "Skip tour": "परिचय छोड़व",
  "Done": "हो गे",
  "Guided tour": "ऐप के चिन्हारी",
  "Today": "आज",
  "Week": "हफ्ता",
  "Month": "महिना",
  "Year": "बछर",
  "Continue": "आघू बढ़व",
  "Welcome to NGU": "NGU म तुम्‍हर स्वागत हे",
  "Your greeting uses the name in Settings → Profile.": "सेटिंग म अपन नाँव बदलव।",
  "Set the hours you want to study today.": "आज कतका घंटा पढ़ना हे चुनव।",
  "See planned breaks and your streak of consecutive study days.": "बिसराम अउ लगातार पढ़े दिन देखव।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुने नियम संग सुरू करव।",
  "Give this session a name, like Algebra revision.": "सत्र के नाँव लिखव।",
  "Enter the subject you are studying.": "विषय लिखव।",
  "Scroll the hour and minute wheels to set the duration.": "घंटा अउ मिनट घुमावव।",
  "Normal applies your chosen app and YouTube rules.": "चुने ऐप अउ YouTube नियम लागू होही।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "साधारण मोड जइसने नियम हे।",
  "Exam also pauses detected web browsers during the session.": "चिन्हे ब्राउजर घलो रुकही।",
  "Custom uses the rules you choose under Restrictions for this session.": "अपन नियम चुनव।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर बिसराम १ ले १० मिनट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "सुरू करे के पहिली नियम देखव।",
  "Open the app picker and select the apps to pause while studying.": "रोके बर ऐप चुनव।",
  "Open the channel list to choose your teachers.": "गुरुजी मन के सूची खोलव।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल खोज के चुनव।",
  "Add a task, subject and due date to plan what to study next.": "काम, विषय अउ तारीख जोड़व।",
  "Filter study totals by today, week, month or all time.": "दिन, हफ्ता, महिना या बछर चुनव।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रोके कोसिस के गिनती देखव।",
  "Review past sessions with their dates, subjects and study time.": "तारीख अउ पढ़ई के बेरा देखव।",
  "Switch the language of navigation and the tour here.": "इहाँ भाखा बदलव।",
  "Edit the name shown on Home.": "घर म दिखत नाँव बदलव।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोज के लक्ष्य घंटा म चुनव।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग अउ घड़ी के रूप चुनव।",
  "Review or change the apps you selected to pause.": "ऐप के सूची बदलव।",
  "Check the family DNS filter and open its setup instructions.": "DNS के निर्देश पढ़व।",
  "Update the channels in your study library.": "पढ़ई के चैनल बदलव।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube छोटे वीडियो सेटिंग खोलव।",
  "Replay this walkthrough whenever you need it.": "चिन्हारी फेर देखव।",
  "Read the short guide at your own pace.": "विद्यार्थी गाइड पढ़व।",
  "Find the app version, developer details and privacy information here.": "वर्जन अउ गोपनीयता के जानकारी देखव।",
  "Today’s study goal": "रोज के पढ़ई के लक्ष्य"
 },
 "raj": {
  "Language": "भासा",
  "Home": "घर",
  "Focus": "ध्यान",
  "Study": "पढ़ाई",
  "Statistics": "हिसाब",
  "Settings": "सेटिंग",
  "Your name": "थांरो नाम",
  "Study time": "पढ़बा रो बखत",
  "Breaks": "बिसराम",
  "Daily study goal": "रोज री पढ़ाई रो लक्ष्य",
  "Start Focus": "पढ़ाई शुरू करो",
  "Session name": "सत्र रो नाम",
  "Subject": "विषय",
  "Study channels": "पढ़ाई रा चैनल",
  "Choose channels": "चैनल चुणो",
  "Add task": "काम जोड़ो",
  "Next": "आगै",
  "Back": "पाछै",
  "Skip tour": "परिचय छोड़ो",
  "Done": "हो ग्यो",
  "Guided tour": "ऐप रो परिचय",
  "Today": "आज",
  "Week": "हफ्तो",
  "Month": "म्हीनो",
  "Year": "साल",
  "Continue": "आगै बढ़ो",
  "Welcome to NGU": "NGU में थांरो स्वागत है",
  "Your greeting uses the name in Settings → Profile.": "सेटिंग में थांरो नाम बदलो।",
  "Set the hours you want to study today.": "आज कित्ता घंटा पढ़णो है चुणो।",
  "See planned breaks and your streak of consecutive study days.": "बिसराम अर लगातार पढ़्या दिन देखो।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुण्या नियम सूं शुरू करो।",
  "Give this session a name, like Algebra revision.": "सत्र रो नाम लिखो।",
  "Enter the subject you are studying.": "विषय लिखो।",
  "Scroll the hour and minute wheels to set the duration.": "घंटा अर मिनट घुमाओ।",
  "Normal applies your chosen app and YouTube rules.": "चुण्या ऐप अर YouTube रा नियम लागू होसी।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "साधारण मोड रा नियम ही लागू होसी।",
  "Exam also pauses detected web browsers during the session.": "ओळखिया ब्राउजर भी रुकसी।",
  "Custom uses the rules you choose under Restrictions for this session.": "थारा नियम चुणो।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर बिसराम १ सूं १० मिनट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "शुरू करण सूं पैली नियम देखो।",
  "Open the app picker and select the apps to pause while studying.": "रोकण आळा ऐप चुणो।",
  "Open the channel list to choose your teachers.": "गुरुजी री सूची खोलो।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल ढूंढ नै चुणो।",
  "Add a task, subject and due date to plan what to study next.": "काम, विषय अर तारीख जोड़ो।",
  "Filter study totals by today, week, month or all time.": "दिन, हफ्तो, म्हीनो या साल चुणो।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रोक्या प्रयास री गिणती देखो।",
  "Review past sessions with their dates, subjects and study time.": "तारीख अर पढ़ाई रो बखत देखो।",
  "Switch the language of navigation and the tour here.": "अठै भासा बदलो।",
  "Edit the name shown on Home.": "घर माथै नाम बदलो।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोज रो लक्ष्य घंटा में चुणो।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग अर घड़ी रो रूप चुणो।",
  "Review or change the apps you selected to pause.": "ऐप री सूची बदलो।",
  "Check the family DNS filter and open its setup instructions.": "DNS रा निर्देश पढ़ो।",
  "Update the channels in your study library.": "पढ़ाई रा चैनल बदलो।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube छोटा वीडियो री सेटिंग खोलो।",
  "Replay this walkthrough whenever you need it.": "परिचय फेर देखो।",
  "Read the short guide at your own pace.": "विद्यार्थी गाइड पढ़ो।",
  "Find the app version, developer details and privacy information here.": "वर्जन अर गोपनीयता री जानकारी देखो।",
  "Today’s study goal": "रोज री पढ़ाई रो लक्ष्य"
 },
 "awa": {
  "Language": "भाखा",
  "Home": "घर",
  "Focus": "धियान",
  "Study": "पढ़ाई",
  "Statistics": "हिसाब",
  "Settings": "सेटिंग",
  "Your name": "तोहार नाँव",
  "Study time": "पढ़ै क समय",
  "Breaks": "बिसराम",
  "Daily study goal": "रोज क पढ़ाई क लक्ष्य",
  "Start Focus": "पढ़ाई सुरू करा",
  "Session name": "सत्र क नाँव",
  "Subject": "बिसय",
  "Study channels": "पढ़ाई क चैनल",
  "Choose channels": "चैनल चुना",
  "Add task": "काम जोड़ा",
  "Next": "आगे",
  "Back": "पाछे",
  "Skip tour": "परिचय छोड़ा",
  "Done": "होइ गवा",
  "Guided tour": "ऐप क परिचय",
  "Today": "आज",
  "Week": "हफ्ता",
  "Month": "महीना",
  "Year": "बरिस",
  "Continue": "आगे बढ़ा",
  "Welcome to NGU": "NGU मा तोहार स्वागत अहै",
  "Your greeting uses the name in Settings → Profile.": "सेटिंग मा आपन नाँव बदला।",
  "Set the hours you want to study today.": "आज के पढ़ाई क घंटा चुना।",
  "See planned breaks and your streak of consecutive study days.": "बिसराम अउ लगातार पढ़े दिन देखा।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुने नियम संग सुरू करा।",
  "Give this session a name, like Algebra revision.": "सत्र क नाँव लिखा।",
  "Enter the subject you are studying.": "बिसय लिखा।",
  "Scroll the hour and minute wheels to set the duration.": "घंटा अउ मिनट घुमावा।",
  "Normal applies your chosen app and YouTube rules.": "चुने ऐप अउ YouTube क नियम लागी।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "साधारण मोड क नियम लागी।",
  "Exam also pauses detected web browsers during the session.": "पहिचाने ब्राउजर भी रुकिहैं।",
  "Custom uses the rules you choose under Restrictions for this session.": "आपन नियम चुना।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर बिसराम १ से १० मिनट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "सुरू करै से पहिले नियम देखा।",
  "Open the app picker and select the apps to pause while studying.": "रोकै वाले ऐप चुना।",
  "Open the channel list to choose your teachers.": "गुरुजी क सूची खोला।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल खोजि कै चुना।",
  "Add a task, subject and due date to plan what to study next.": "काम, बिसय अउ तारीख जोड़ा।",
  "Filter study totals by today, week, month or all time.": "दिन, हफ्ता, महीना या बरिस चुना।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रुकी कोसिस क गिनती देखा।",
  "Review past sessions with their dates, subjects and study time.": "तारीख अउ पढ़ाई क समय देखा।",
  "Switch the language of navigation and the tour here.": "हियाँ भाखा बदला।",
  "Edit the name shown on Home.": "घर प देखाइ वाला नाँव बदला।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोज क लक्ष्य घंटा मा चुना।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग अउ घड़ी क रूप चुना।",
  "Review or change the apps you selected to pause.": "ऐप क सूची बदला।",
  "Check the family DNS filter and open its setup instructions.": "DNS क निर्देश पढ़ा।",
  "Update the channels in your study library.": "पढ़ाई क चैनल बदला।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube छोट वीडियो सेटिंग खोला।",
  "Replay this walkthrough whenever you need it.": "परिचय फेर देखा।",
  "Read the short guide at your own pace.": "विद्यार्थी गाइड पढ़ा।",
  "Find the app version, developer details and privacy information here.": "वर्जन अउ गोपनीयता क जानकारी देखा।",
  "Today’s study goal": "रोज क पढ़ाई क लक्ष्य"
 },
 "mag": {
  "Language": "भासा",
  "Home": "घर",
  "Focus": "धियान",
  "Study": "पढ़ाई",
  "Statistics": "हिसाब",
  "Settings": "सेटिंग",
  "Your name": "अपने के नाम",
  "Study time": "पढ़े के समय",
  "Breaks": "बिसराम",
  "Daily study goal": "रोज के पढ़ाई के लक्ष्य",
  "Start Focus": "पढ़ाई सुरू करऽ",
  "Session name": "सत्र के नाम",
  "Subject": "बिसय",
  "Study channels": "पढ़ाई के चैनल",
  "Choose channels": "चैनल चुनऽ",
  "Add task": "काम जोड़ऽ",
  "Next": "आगे",
  "Back": "पीछे",
  "Skip tour": "परिचय छोड़ऽ",
  "Done": "हो गेल",
  "Guided tour": "ऐप के परिचय",
  "Today": "आज",
  "Week": "हफ्ता",
  "Month": "महीना",
  "Year": "साल",
  "Continue": "आगे बढ़ऽ",
  "Welcome to NGU": "NGU में अपने के स्वागत हे",
  "Your greeting uses the name in Settings → Profile.": "सेटिंग में अपन नाम बदलऽ।",
  "Set the hours you want to study today.": "आज के पढ़ाई के घंटा चुनऽ।",
  "See planned breaks and your streak of consecutive study days.": "बिसराम आउ लगातार पढ़ल दिन देखऽ।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुनल नियम से सुरू करऽ।",
  "Give this session a name, like Algebra revision.": "सत्र के नाम लिखऽ।",
  "Enter the subject you are studying.": "बिसय लिखऽ।",
  "Scroll the hour and minute wheels to set the duration.": "घंटा आउ मिनट घुमावऽ।",
  "Normal applies your chosen app and YouTube rules.": "चुनल ऐप आउ YouTube नियम लागू होतइ।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "साधारण मोड वाला नियम लागू होतइ।",
  "Exam also pauses detected web browsers during the session.": "चिन्हल ब्राउजर भी रुकतइ।",
  "Custom uses the rules you choose under Restrictions for this session.": "अपन नियम चुनऽ।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर बिसराम १ से १० मिनट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "सुरू करे से पहिले नियम देखऽ।",
  "Open the app picker and select the apps to pause while studying.": "रोके वाला ऐप चुनऽ।",
  "Open the channel list to choose your teachers.": "गुरुजी के सूची खोलऽ।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल खोज के चुनऽ।",
  "Add a task, subject and due date to plan what to study next.": "काम, बिसय आउ तारीख जोड़ऽ।",
  "Filter study totals by today, week, month or all time.": "दिन, हफ्ता, महीना चाहे साल चुनऽ।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रोकल कोशिश गिनऽ।",
  "Review past sessions with their dates, subjects and study time.": "तारीख आउ पढ़ाई के समय देखऽ।",
  "Switch the language of navigation and the tour here.": "हियाँ भासा बदलऽ।",
  "Edit the name shown on Home.": "घर पर नाम बदलऽ।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोज के लक्ष्य घंटा में चुनऽ।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग आउ घड़ी के रूप चुनऽ।",
  "Review or change the apps you selected to pause.": "ऐप के सूची बदलऽ।",
  "Check the family DNS filter and open its setup instructions.": "DNS के निर्देश पढ़ऽ।",
  "Update the channels in your study library.": "पढ़ाई के चैनल बदलऽ।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube छोट वीडियो सेटिंग खोलऽ।",
  "Replay this walkthrough whenever you need it.": "परिचय फेर देखऽ।",
  "Read the short guide at your own pace.": "विद्यार्थी गाइड पढ़ऽ।",
  "Find the app version, developer details and privacy information here.": "वर्जन आउ गोपनीयता के जानकारी देखऽ।",
  "Today’s study goal": "रोज के पढ़ाई के लक्ष्य"
 },
 "gbm": {
  "Language": "भाषा",
  "Home": "घौर",
  "Focus": "ध्यान",
  "Study": "पढ़ाई",
  "Statistics": "हिसाब",
  "Settings": "सेटिंग",
  "Your name": "तुमारु नौं",
  "Study time": "पढ़ण कु बखत",
  "Breaks": "बिसराम",
  "Daily study goal": "रोज कु पढ़ाई कु लक्ष्य",
  "Start Focus": "पढ़ाई शुरू करा",
  "Session name": "सत्र कु नौं",
  "Subject": "विषय",
  "Study channels": "पढ़ाई का चैनल",
  "Choose channels": "चैनल छाँटा",
  "Add task": "काम जोड़ा",
  "Next": "अगनै",
  "Back": "पिछनै",
  "Skip tour": "परिचय छोड़ा",
  "Done": "ह्वे ग्ये",
  "Guided tour": "ऐप कु परिचय",
  "Today": "आज",
  "Week": "हफ्ता",
  "Month": "मैना",
  "Year": "साल",
  "Continue": "अगनै बढ़ा",
  "Welcome to NGU": "NGU मा तुमारु स्वागत छ",
  "Your greeting uses the name in Settings → Profile.": "सेटिंग मा अपणु नौं बदला।",
  "Set the hours you want to study today.": "आज पढ़ण का घंटा छाँटा।",
  "See planned breaks and your streak of consecutive study days.": "बिसराम अर लगातार पढ़्या दिन देखा।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "छाँट्या नियम दगड़ शुरू करा।",
  "Give this session a name, like Algebra revision.": "सत्र कु नौं लिखा।",
  "Enter the subject you are studying.": "विषय लिखा।",
  "Scroll the hour and minute wheels to set the duration.": "घंटा अर मिनट घुमावा।",
  "Normal applies your chosen app and YouTube rules.": "छाँट्या ऐप अर YouTube नियम लागू होला।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "साधारण मोड का नियम लागू होला।",
  "Exam also pauses detected web browsers during the session.": "पछ्याण्या ब्राउजर भी रुकला।",
  "Custom uses the rules you choose under Restrictions for this session.": "अपणा नियम छाँटा।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर बिसराम १ से १० मिनट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "शुरू करण पैलि नियम देखा।",
  "Open the app picker and select the apps to pause while studying.": "रोकण वाला ऐप छाँटा।",
  "Open the channel list to choose your teachers.": "गुरुजी की सूची खोला।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल खोजि कै छाँटा।",
  "Add a task, subject and due date to plan what to study next.": "काम, विषय अर तारीख जोड़ा।",
  "Filter study totals by today, week, month or all time.": "दिन, हफ्ता, मैना या साल छाँटा।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रुक्या प्रयासों की गिणती देखा।",
  "Review past sessions with their dates, subjects and study time.": "तारीख अर पढ़ाई कु बखत देखा।",
  "Switch the language of navigation and the tour here.": "यख भाषा बदला।",
  "Edit the name shown on Home.": "घौर मा नौं बदला।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोज कु लक्ष्य घंटा मा छाँटा।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग अर घड़ी कु रूप छाँटा।",
  "Review or change the apps you selected to pause.": "ऐप की सूची बदला।",
  "Check the family DNS filter and open its setup instructions.": "DNS का निर्देश पढ़ा।",
  "Update the channels in your study library.": "पढ़ाई का चैनल बदला।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube का छोटा वीडियो की सेटिंग खोला।",
  "Replay this walkthrough whenever you need it.": "परिचय फेर देखा।",
  "Read the short guide at your own pace.": "विद्यार्थी गाइड पढ़ा।",
  "Find the app version, developer details and privacy information here.": "वर्जन अर गोपनीयता की जानकारी देखा।",
  "Today’s study goal": "रोज कु पढ़ाई कु लक्ष्य"
 },
 "kfy": {
  "Language": "भाषा",
  "Home": "घर",
  "Focus": "ध्यान",
  "Study": "पढ़ाइ",
  "Statistics": "हिसाब",
  "Settings": "सेटिंग",
  "Your name": "तुमर नाम",
  "Study time": "पढ़ण को बखत",
  "Breaks": "बिसराम",
  "Daily study goal": "रोजै की पढ़ाइ को लक्ष्य",
  "Start Focus": "पढ़ाइ शुरू करौ",
  "Session name": "सत्र को नाम",
  "Subject": "विषय",
  "Study channels": "पढ़ाइ का चैनल",
  "Choose channels": "चैनल चुनौ",
  "Add task": "काम जोड़ौ",
  "Next": "अगिल",
  "Back": "पछिल",
  "Skip tour": "परिचय छोड़ौ",
  "Done": "है गो",
  "Guided tour": "ऐप को परिचय",
  "Today": "आज",
  "Week": "हफ्त",
  "Month": "म्हैण",
  "Year": "साल",
  "Continue": "अगिल बढ़ौ",
  "Welcome to NGU": "NGU में तुमर स्वागत छ",
  "Your greeting uses the name in Settings → Profile.": "सेटिंग में आपण नाम बदलौ।",
  "Set the hours you want to study today.": "आज पढ़ण का घंटा चुनौ।",
  "See planned breaks and your streak of consecutive study days.": "बिसराम और लगातार पढ़्या दिन देखौ।",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions.": "चुन्या नियम दगड़ शुरू करौ।",
  "Give this session a name, like Algebra revision.": "सत्र को नाम लिखौ।",
  "Enter the subject you are studying.": "विषय लिखौ।",
  "Scroll the hour and minute wheels to set the duration.": "घंटा और मिनट घुमाऔ।",
  "Normal applies your chosen app and YouTube rules.": "चुन्या ऐप और YouTube का नियम लागू हुनि।",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal.": "साधारण मोड का नियम लागू हुनि।",
  "Exam also pauses detected web browsers during the session.": "पछ्याण्या ब्राउजर लै रुकनि।",
  "Custom uses the rules you choose under Restrictions for this session.": "आपण नियम चुनौ।",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes.": "हर बिसराम १ बटि १० मिनट।",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player.": "शुरू करण पैलि नियम देखौ।",
  "Open the app picker and select the apps to pause while studying.": "रोकण वाला ऐप चुनौ।",
  "Open the channel list to choose your teachers.": "गुरुजी की सूची खोलौ।",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more.": "चैनल खोजि बेर चुनौ।",
  "Add a task, subject and due date to plan what to study next.": "काम, विषय और तारीख जोड़ौ।",
  "Filter study totals by today, week, month or all time.": "दिन, हफ्त, म्हैण या साल चुनौ।",
  "These counts show paused app openings and blocked study-site visits across all sessions.": "रुक्या प्रयास की गिनती देखौ।",
  "Review past sessions with their dates, subjects and study time.": "तारीख और पढ़ाइ को बखत देखौ।",
  "Switch the language of navigation and the tour here.": "याँ भाषा बदलौ।",
  "Edit the name shown on Home.": "घर में देखिण वाला नाम बदलौ।",
  "Change your daily target in hours. Set a task date in Study → Add task.": "रोजै को लक्ष्य घंटा में चुनौ।",
  "Choose a palette, light or dark appearance, and timer style.": "रंग और घड़ी को रूप चुनौ।",
  "Review or change the apps you selected to pause.": "ऐप की सूची बदलौ।",
  "Check the family DNS filter and open its setup instructions.": "DNS का निर्देश पढ़ौ।",
  "Update the channels in your study library.": "पढ़ाइ का चैनल बदलौ।",
  "Open YouTube’s Android settings to manage picture-in-picture playback.": "YouTube छोट वीडियो की सेटिंग खोलौ।",
  "Replay this walkthrough whenever you need it.": "परिचय फिर देखौ।",
  "Read the short guide at your own pace.": "विद्यार्थी गाइड पढ़ौ।",
  "Find the app version, developer details and privacy information here.": "वर्जन और गोपनीयता की जानकारी देखौ।",
  "Today’s study goal": "रोजै की पढ़ाइ को लक्ष्य"
 }
});
Object.assign(languages,{"bho": "भोजपुरी (Bhojpuri)", "hne": "छत्तीसगढ़ी (Chhattisgarhi)", "raj": "राजस्थानी (Rajasthani)", "awa": "अवधी (Awadhi)", "mag": "मगही (Magahi)", "gbm": "गढ़वळि (Garhwali)", "kfy": "कुमाऊँनी (Kumaoni)"});
function tr(key){
 const index=['hi','mr','ta','te'].indexOf(d.lang);
 if(d.lang==='hi'){
  const statsWords={'Text size':'अक्षर आकार','Timer face':'घड़ी का डिज़ाइन','Typeface':'फ़ॉन्ट','Year':'वर्ष','Completed':'पूरे हुए सत्र','Incomplete':'अधूरे सत्र','Break time':'विराम का समय'};
  if(statsWords[key])return statsWords[key];
 }
 if(key==='Year' && d.lang!=='en' && !localeText[d.lang]?.Year){try{return new Intl.DisplayNames([d.lang],{type:'dateTimeField'}).of('year')}catch(e){return key}}

 return localeText[d.lang]?.[key] ?? (index>=0 ? words[key]?.[index] : undefined) ?? (['bho','hne','raj','awa','mag','gbm','kfy'].includes(d.lang)?words[key]?.[0]:undefined) ?? key;
}
function languageRow(code){
 const name=languages[code], split=name.lastIndexOf(' (');
 return '<span class="langPair" dir="ltr"><bdi>'+esc(name.slice(0,split))+'</bdi> <bdi dir="ltr">'+esc(name.slice(split+1))+'</bdi></span>';
}
function languageChoice(){
 return '<label>'+esc(tr('Language'))+'<button type="button" class="wide languageButton" data-k="lang" data-a="languageMenu" aria-haspopup="dialog">'+languageRow(d.lang in languages?d.lang:'en')+'</button></label>';
}
function languageMenu(){
 modal('Language','<div class="languageList">'+Object.keys(languages).map(code=>'<button type="button" dir="ltr" data-a="languageSet" data-v="'+code+'" aria-pressed="'+(d.lang===code)+'">'+languageRow(code)+'<span aria-hidden="true">'+(d.lang===code?'✓':'')+'</span></button>').join('')+'</div>');
}
function colorChoice(){
 return '<label>'+esc(tr('Choose a color theme'))+'<select data-k="palette">'+palettes.map(([name],i)=>'<option value="'+i+'" '+(d.palette===i?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select></label><div class="sw" aria-hidden="true">'+palettes[d.palette].slice(1).map(c=>'<i style="background:'+c+'"></i>').join('')+'</div>';
}
let tourIndex=-1, returnPage='Home';
const tour=[
 [
  "Home",
  "[data-v=Settings]",
  "Your name",
  "Your greeting uses the name in Settings → Profile."
 ],
 [
  "Home",
  "[data-a=editGoal]",
  "Daily study goal",
  "Set the hours you want to study today."
 ],
 [
  "Home",
  ".tiles",
  "Breaks",
  "See planned breaks and your streak of consecutive study days."
 ],
 [
  "Home",
  ".homeStart",
  "Start Focus",
  "Start with your saved rules. To change strict lesson access first, open Focus → Restrictions."
 ],
 [
  "Focus",
  "[data-k=name]",
  "Session name",
  "Give this session a name, like Algebra revision."
 ],
 [
  "Focus",
  "[data-k=subject]",
  "Subject",
  "Enter the subject you are studying."
 ],
 [
  "Focus",
  "[data-a=clockOpen]",
  "Study time",
  "Scroll the hour and minute wheels to set the duration."
 ],
 [
  "Focus",
  "[data-v=Normal]",
  "Normal",
  "Normal applies your chosen app and YouTube rules."
 ],
 [
  "Focus",
  "[data-v=Deep]",
  "Deep",
  "Deep labels a deep-work session. It uses the same blocking rules as Normal."
 ],
 [
  "Focus",
  "[data-v=Exam]",
  "Exam",
  "Exam also pauses detected web browsers during the session."
 ],
 [
  "Focus",
  "[data-v=Custom]",
  "Custom",
  "Custom uses the rules you choose under Restrictions for this session."
 ],
 [
  "Focus",
  "[data-a=addBreak]",
  "Break schedule",
  "Choose when to rest and for how long. Each break lasts 1–10 minutes."
 ],
 [
  "Focus",
  "[data-section=Restrictions]",
  "Restrictions",
  "Review app and website rules before starting. Approved lessons mode uses the in-app player."
 ],
 [
  "Focus",
  "[data-a=rules]",
  "App management",
  "Open the app picker and select the apps to pause while studying."
 ],
 [
  "Study",
  "[data-a=channelSetup]",
  "Study channels",
  "Open the channel list to choose your teachers."
 ],
 [
  "Study/channelSetup",
  "[data-channel]",
  "Choose channels",
  "Tick channels such as PW Foundation or Magnet Brains. Search above to find more."
 ],
 [
  "Study",
  "[data-a=taskEdit]",
  "Add task",
  "Add a task, subject and due date to plan what to study next."
 ],
 [
  "Statistics",
  "[data-v=Today]",
  "Today",
  "Filter study totals by today, week, month or all time."
 ],
 [
  "Statistics",
  "[data-section=Distractions]",
  "Distractions",
  "These counts show paused app openings and blocked study-site visits across all sessions."
 ],
 [
  "Statistics",
  "[data-section=\"Session history\"]",
  "Session history",
  "Review past sessions with their dates, subjects and study time."
 ],
 [
  "Settings",
  "[data-k=lang]",
  "Language",
  "Switch the language of navigation and the tour here."
 ],
 [
  "Settings",
  "[data-k=user]",
  "Your name",
  "Edit the name shown on Home."
 ],
 [
  "Settings",
  "[data-a=editGoal]",
  "Daily study goal",
  "Change your daily target in hours. Set a task date in Study → Add task."
 ],
 [
  "Settings",
  "[data-a=appearance]",
  "Theme Studio",
  "Choose a palette, light or dark appearance, and timer style."
 ],
 [
  "Settings",
  "[data-a=rules]",
  "App management",
  "Review or change the apps you selected to pause."
 ],
 [
  "Settings",
  "[data-a=websettings]",
  "Website protection",
  "Check the family DNS filter and open its setup instructions."
 ],
 [
  "Settings",
  "[data-a=channelSetup]",
  "Study channels",
  "Update the channels in your study library."
 ],
 [
  "Settings",
  "[data-a=pip]",
  "Floating video settings",
  "Open YouTube’s Android settings to manage picture-in-picture playback."
 ],
 [
  "Settings",
  "[data-a=tourStart]",
  "Guided tour",
  "Replay this walkthrough whenever you need it."
 ],
 [
  "Settings",
  "[data-a=manual]",
  "Student guide",
  "Read the short guide at your own pace."
 ],
 [
  "Settings",
  "[data-a=about]",
  "About NGU",
  "Find the app version, developer details and privacy information here."
 ]
];
tour.splice(14,0,['Focus','[data-a=appTimers]','Daily app timers','Give each app its own daily allowance. For example, set WhatsApp to 55 minutes. Tap a saved timer to change it.']);
function endTour(){
 tourIndex=-1;go(returnPage);
}
function showTour(step,delta=1){
 if(step<0||step>=tour.length){endTour();return;}
 tourIndex=step;
 const [route,selector,title,body]=tour[step];
 const [page,section='']=route.split('/');
 tab=page;sub=section;filter='';render();
 const control=main.querySelector(selector);
 const target=control?.closest('label') || control;
 if(!target){showTour(step+delta,delta);return;}
 target.classList.add('tourTarget');
 const chapter=tour.filter(item=>item[0].split('/')[0]===page);
 // Place the tip outside the enclosing flex/grid row so it cannot widen the page.
 let anchor=target;
 for(let parent=target.parentElement;parent && parent!==main;parent=parent.parentElement){
  if(/flex|grid/.test(getComputedStyle(parent).display)) anchor=parent;
 }
 anchor.insertAdjacentHTML('afterend','<aside class="tourTip" role="region" aria-live="polite" tabindex="-1"><small>'+esc(tr(page))+' · '+(chapter.indexOf(tour[step])+1)+' / '+chapter.length+'</small><h2>'+esc(tr(title))+'</h2><p>'+esc(tr(body))+'</p><div class="chips">'+button('Skip tour','tourEnd')+(step?button('Back','tourBack'):'')+button(step===tour.length-1?'Done':'Next','tourNext','','primary')+'</div></aside>');
 const tip=$('.tourTip');tip.focus({preventScroll:true});tip.scrollIntoView({block:'center',inline:'nearest'});
}
const button=(text,act,val='',cls='')=>'<button type="button" class="'+cls+'" data-a="'+act+'" data-v="'+esc(val)+'">'+esc(tr(text))+'</button>';
const field=(name,k,type='text',extra='')=>'<label>'+esc(tr(name))+'<input data-k="'+k+'" type="'+type+'" value="'+esc(d[k])+'" '+extra+'></label>';
const select=(name,k,values)=>'<label>'+esc(tr(name))+'<select data-k="'+k+'">'+values.map(v=>'<option '+(String(d[k])===String(v)?'selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>';
const check=(name,k)=>'<label class="choice"><input type="checkbox" data-k="'+k+'" '+(d[k]?'checked':'')+'>'+esc(tr(name))+'</label>';
const sectionPaths={
 time:'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',check:'m4 12 5 5L20 6',
 cup:'M3 8h13v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6zM16 9h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2',
 book:'M12 6Q8 3 3 4v14q5-1 9 2 4-3 9-2V4q-5-1-9 2zm0 0v14',
 guard:'M12 2 4 5v6c0 5 4 9 8 11 4-2 8-6 8-11V5z',
 leaf:'M4 19C2 9 9 3 21 3c0 12-6 18-15 15m-2 3L16 9',
 list:'M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1',
 chart:'M4 3v17h17M8 16v-4m5 4V8m5 8V5',sliders:'M3 7h7m4 0h7M3 17h11m4 0h3M10 4v6m4 4v6',
 pause:'M8 5v14m8-14v14',user:'M8 7a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0',
 play:'m7 4 13 8-13 8z'};
const sectionNames={'Study time':'time','Session':'time','Session controls':'time','Completed':'check','Incomplete':'pause','Break time':'cup','Break schedule':'cup','Study planner':'list','Session history':'list','Distractions':'guard','Restrictions':'guard','Privacy':'guard','YouTube':'play','Instagram':'play','Daily app timers':'time','Focus settings':'sliders','Your timers':'time','Preferences':'sliders','Appearance':'sliders','Profile':'user','Sameer Patra':'user','Today':'chart','Week':'chart','Month':'chart','Year':'chart','NGU':'leaf','When studying feels hard':'leaf'};
function sectionMark(title){const path=sectionPaths[sectionNames[title]||'book'];return '<svg class="sectionMark" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>'}
const studyNotes=[["I got a disappointing mark", "It hurts to hand in work you cared about and get it back covered in corrections. Give yourself a moment before you read the number again. Somewhere on that page is a step you almost understood. Find it.", "Pick one missed question. Cover the answer and try just the first step again."], ["I missed a study day", "Yesterday may have needed something else from you. The paragraph you understood on Tuesday is still yours on Thursday. You can open the book at the bookmark you left.", "Read the last two lines you remember. Write the question you want the next page to answer."], ["Everyone seems ahead", "You see the moment someone raises a hand. You rarely see the evenings they spent stuck on the same idea. Your question deserves space in that classroom too.", "Write down the exact point where you lose the thread. Take that sentence to a teacher or friend."], ["I keep reaching for my phone", "Sometimes the hand goes to the phone just as the question gets uncomfortable. Catching that moment is a skill you can practise. Even noticing it once gives you a choice.", "Put your phone face down. On paper, finish the sentence “The part I am stuck on is…”"], ["I feel exhausted", "Rest belongs in a study plan. You can care deeply about your future and still close the book for tonight. Leave a small kindness for the person who will open it tomorrow.", "Leave a bookmark and write one easy starting point for your next session."]];
function encouragement(){return card('When studying feels hard',studyNotes.map(([title,body,step])=>'<details class="studyNote"><summary>'+esc(title)+'</summary><p>'+esc(body)+'</p><p><b>Try this</b> '+esc(step)+'</p></details>').join(''));}
const card=(title,body)=>'<section class="card" data-section="'+esc(title)+'">'+(title?'<h2>'+sectionMark(title)+esc(tr(title))+'</h2>':'')+body+'</section>';
const header=title=>'<header><div><h1>'+esc(tr(title))+'</h1></div></header>';
const val=(id)=>$('#'+id).value.trim(), stamp=x=>new Date(x).toLocaleDateString(), mins=x=>Math.round(x/60000);
const hm=n=>d.lang==='hi'?(n<60?n+' मिनट':Math.floor(n/60)+' घंटे '+n%60+' मिनट'):(n<60?n+' min':Math.floor(n/60)+' h '+n%60+' min');
const when=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});
function total(records){return mins(records.reduce((n,r)=>n+r.study,0));}
function days(n){let t=new Date();t.setHours(0,0,0,0);t.setDate(t.getDate()-n+1);return (d.history||[]).filter(r=>r.date>=+t);}
function sliceRecord(r,lo,hi){
 const finish=r.date+r.study+r.rest;
 if(finish<=lo || r.date>=hi)return null;
 const overlap=(a,b)=>Math.max(0,Math.min(b,hi)-Math.max(a,lo));
 const elapsed=overlap(r.date,finish);
 const rest=Array.isArray(r.restWindows)?r.restWindows.reduce((sum,[offset,length])=>sum+overlap(r.date+offset,r.date+offset+length),0):
    elapsed*(r.rest||0)/Math.max(1,r.study+r.rest);
 return {...r,study:Math.max(0,elapsed-rest),rest};
}
function statsPeriod(range,now,history){
 const start=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 if(range==='Week')start.setDate(start.getDate()-(start.getDay()+6)%7);
 if(range==='Month')start.setDate(1);
 if(range==='Year')start.setMonth(0,1);
 const end=new Date(start);
 if(range==='Year')end.setFullYear(end.getFullYear()+1);
 else if(range==='Month')end.setMonth(end.getMonth()+1);
 else end.setDate(end.getDate()+(range==='Week'?7:1));
 const source=history.filter(r=>r.date+r.study+(r.rest||0)>+start && r.date<+end);
 const records=source.map(r=>sliceRecord(r,+start,+end)).filter(Boolean);
 const loc=d.lang||'en';
 const fmt=new Intl.DateTimeFormat(loc,range==='Year'?{month:'short'}:range==='Today'?{hour:'numeric'}:range==='Week'?{weekday:'short'}:{day:'numeric'});
 const buckets=[];
 for(let t=new Date(start);t<end;){
   const next=new Date(t);
   if(range==='Year')next.setMonth(next.getMonth()+1);
   else if(range==='Today')next.setTime(+t+3600000);
   else next.setDate(next.getDate()+1);
   buckets.push({label:fmt.format(t),minutes:total(source.map(r=>sliceRecord(r,+t,+next)).filter(Boolean))});t=next;
 }
 return {records,buckets,start:+start};
}
function periodGraph(buckets){
 if(buckets.every(b=>b.minutes===0))return '<p class="muted">No study time recorded for this period yet.</p>';
 const max=Math.max(1,...buckets.map(b=>b.minutes));
 return '<div class="periodPlot" tabindex="0"><div class="plotBars">'+buckets.map(b=>'<div><small>'+b.minutes+'</small><i style="height:'+Math.max(2,68*b.minutes/max)+'px"></i><small>'+esc(b.label)+'</small></div>').join('')+'</div></div>';
}
function streak(){
 const dates=new Set((d.history||[]).filter(r=>r.done&&r.study>0).map(r=>stamp(r.date)));
 const cursor=new Date();cursor.setHours(12,0,0,0);
 if(!dates.has(stamp(cursor)))cursor.setDate(cursor.getDate()-1);
 let count=0;while(dates.has(stamp(cursor))){count++;cursor.setDate(cursor.getDate()-1);}
 return count;
}
function homeClock(){
 const remaining=s.active?(s.rest||Math.max(0,s.duration-s.studied)):d.minutes*60000;
 const fraction=s.active?Math.max(0,Math.min(1,1-s.studied/s.duration)):1;
 return faceMarkup(d.timer,clock(remaining),fraction,'<small>'+esc(tr(s.rest?'Breaks':'Focus'))+'</small>','<span>'+esc(tr(s.rest?'On a break':s.active?'Studying':'Ready to study'))+'</span>');
}
function faceMarkup(style,time,fraction,caption='',status=''){
 let display=esc(time),art='';
 if(['Circular','Gradient','Segmented','Analog'].includes(style)){
   const dash=style==='Segmented'?'3 1':(fraction*100)+' 100';
   art='<svg viewBox="0 0 100 100" aria-hidden="true"><circle class="track" cx="50" cy="50" r="46"/><circle class="sweep" cx="50" cy="50" r="46" pathLength="100" stroke-dasharray="'+dash+'"/></svg>';
   if(style==='Analog')art+='<svg class="hands" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 50V17 M50 50l15 10" transform="rotate('+Math.round(360*(1-fraction))+' 50 50)"/></svg>';
 }
 if(style==='Flip')display=time.split('').map(ch=>'<em>'+esc(ch)+'</em>').join('');
 return '<span class="face face'+style+'">'+art+'<span class="reading">'+caption+'<strong>'+display+'</strong>'+status+(style==='Horizontal'?'<i style="--fill:'+fraction*100+'%"></i>':'')+'</span></span>';
}
function hours(minutes){return String(Math.round(minutes*100/60)/100);}
function goalInput(){
 return '<label class="hoursField" for="newGoal">Hours per day</label><input id="newGoal" type="number" inputmode="decimal" step="any" max="24" value="'+hours(d.goal)+'">';
}
function readGoal(){
 const n=Number(val('newGoal')), minutes=Math.round(n*60);
 if(!Number.isFinite(n)||minutes<1||n>24){notice('Enter a daily goal between 0.02 and 24 hours.');return false;}
 d.goal=minutes;return true;
}
const tileIcon=path=>'<svg class="tileIcon" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+path+'"/></svg>';
function home(){
 const today=total(days(1)),pct=Math.min(100,Math.round(100*today/d.goal)),hour=new Date().getHours(),run=streak();
 return '<div class="dashboard"><header><div><p class="muted">Good '+(hour<12?'morning':hour<18?'afternoon':'evening')+'</p><h1>'+esc(d.user||'NGU')+'</h1></div><button class="icon" aria-label="Settings" data-a="go" data-v="Settings">'+icon('Settings')+'</button></header>'+
 card('','<div class="split"><h2>'+esc(tr('Today’s study goal'))+'</h2>'+button('Edit','editGoal','','goaledit')+'</div><div class="split"><b>'+hours(today)+'h / '+hours(d.goal)+'h'+'</b><small>'+pct+'%</small></div><div class="meter"><i style="width:'+pct+'%"></i></div>')+
 '<button class="homeclock" aria-label="'+(s.active?'View session':'Change study time')+'" data-a="'+(s.active?'go':'clockOpen')+'" data-v="Focus">'+homeClock()+'</button>'+
 '<div class="tiles">'+card('',''+tileIcon('M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M17 10h2a3 3 0 0 1 0 6h-2 M7 3v3m4-4v4m4-3v3')+'<strong id="homeBreaks">'+(s.active?s.count:d.breaks.length)+'</strong><span>'+esc(tr('Breaks'))+'</span>')+card('',''+tileIcon('M13 2c1 5 6 6 6 12a7 7 0 1 1-14 0c0-2 1-4 3-6 0 3 1 4 3 5 2-3 1-6 2-11z')+'<strong>'+run+(run===1?' day':' days')+'</strong><span>'+esc(tr('Streak'))+'</span>')+'</div>'+
 button(s.active?'View session':'Start Focus',s.active?'go':'start',s.active?'Focus':'','primary wide homeStart')+
 (d.showTasks&&d.tasks.some(t=>!t.done)?card('Upcoming tasks',tasks(true)):'')+'</div>';
}
function clock(ms){let t=Math.ceil(Math.max(0,ms)/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');}
function timerView(){let pct=Math.min(100,Math.round(100*s.studied/s.duration)),time=clock(s.rest||s.left),style=d.timer;
 let digital='<b>'+time+'</b>',dial='<div class="dial '+(style==='Gradient'?'gradient':'')+'" style="--arc:'+pct+'%">'+(style==='Segmented'?'<div class="dial segments"></div>':'')+digital+'</div>';
 if(style==='Analog'){let deg=Math.round((s.left/1000%60)*6);dial='<svg viewBox="0 0 100 100" width="120" height="120" style="margin:auto"><circle cx="50" cy="50" r="44" stroke="white" stroke-width="2" fill="none"/><path d="M50 50V13" transform="rotate('+deg+' 50 50)" stroke="white" stroke-width="3"/></svg>'+digital;}
 if(['Horizontal','AMOLED','Digital','Flip'].includes(style))dial=style==='Flip'?time.split('').map(c=>'<b>'+c+'</b>').join(''):digital;
 if(style==='Horizontal')dial+='<div class="meter"><i style="width:'+pct+'%"></i></div>';
 return '<div class="timer '+(style==='Flip'?'flip':style==='AMOLED'?'black':'')+'">'+dial+'</div><p>'+pct+'% studied · '+s.count+' breaks remaining</p>';}
function timeLabel(total){
 const h=Math.floor(total/60), m=total%60;
 return [h?h+' h':'',m?m+' min':''].filter(Boolean).join(' ') || '0 min';
}
function wheel(unit, max){
 const options=Array.from({length:max+1},(_,n)=>'<div aria-hidden="true" data-number="'+n+'">'+(unit==='Minutes'?String(n).padStart(2,'0'):n)+'</div>').join('');
 return '<div><strong>'+esc(tr(unit))+'</strong><div class="timeWheel" tabindex="0" role="spinbutton" aria-label="'+unit+'" aria-valuemin="0" aria-valuemax="'+max+'">'+options+'</div></div>';
}
function openTimeWheels(){
 modal('Study time','<p>Scroll to choose how long to study.</p><div class="wheelPair">'+wheel('Hours',24)+'<b aria-hidden="true">:</b>'+wheel('Minutes',59)+'</div><p id="timeHint" role="status"></p>'+button('Use this time','clockSave','','primary wide'));
 const [hours,minutes]=document.querySelectorAll('.timeWheel');
 for(const [column,initial] of [[hours,Math.floor(d.minutes/60)],[minutes,d.minutes%60]]){
   const rowHeight=()=>column.firstElementChild.getBoundingClientRect().height;
   const max=column.children.length-1;
   const choose=n=>{column.scrollTop=Math.max(0,Math.min(max,n))*rowHeight();};
   const sync=()=>{
     const selected=wheelValue(column);
     for(const row of column.children)row.classList.toggle('current',Number(row.dataset.number)===selected);
     column.setAttribute('aria-valuenow',selected);
     const total=wheelValue(hours)*60+wheelValue(minutes);
     $('#timeHint').textContent=total===0?'Choose at least 1 minute.':total>1440?'For 24 hours, set minutes to 00.':'';
     $('[data-a="clockSave"]').disabled=total<1||total>1440;
   };
   column.addEventListener('scroll',sync,{passive:true});
   column.addEventListener('click',e=>{if(e.target.dataset.number!==undefined){choose(Number(e.target.dataset.number));sync();}});
   column.addEventListener('keydown',e=>{
     const n=wheelValue(column), keys={ArrowUp:n-1,ArrowDown:n+1,Home:0,End:max};
     if(Object.prototype.hasOwnProperty.call(keys,e.key)){e.preventDefault();choose(keys[e.key]);sync();}
   });
   choose(initial);sync();
 }
}
function wheelValue(column){
 return Math.max(0,Math.min(column.children.length-1,Math.round(column.scrollTop/column.firstElementChild.getBoundingClientRect().height)));
}
let timerRows=[];
function timerTime(minutes){
 const h=Math.floor(minutes/60),m=minutes%60;
 return [h?h+' h':'',m||!h?m+' min':''].filter(Boolean).join(' ');
}
function dailyTimers(){
 timerRows=JSON.parse(Device.timerApps()).sort((a,b)=>a.name.localeCompare(b.name));
 const active=timerRows.filter(row=>row.limit>0);
 return header('Daily app timers')+(!d.access?card('Enable app timers','<p>Allow NGU in Android Accessibility to count time while an app is on screen.</p>'+button('Open Accessibility','timerAccess')):'')+
 card('Your timers','<p>Choose how long each app can stay open per day. Time resets at midnight.</p>'+
 active.map(row=>{
  const left=Math.max(0,Math.ceil((row.limit*60000-row.used)/60000));
  return '<button class="timerRow" data-a="editTimer" data-v="'+esc(row.pkg)+'"><strong>'+esc(row.name)+'</strong><span>'+timerTime(left)+' left of '+timerTime(row.limit)+'</span><progress aria-label="Daily time used" max="'+row.limit*60000+'" value="'+Math.min(row.used,row.limit*60000)+'"></progress></button>';
 }).join('')+button(active.length?'Add another app':'Choose your first app','addTimer','','primary wide'))+
 '<details><summary>How do timers work?</summary><p>Time counts while you use the app with your phone unlocked. Switching apps pauses its clock. At the limit, NGU closes the app and shows when you can use it again.</p><p>Tap a timer to edit or remove it. Your time used today stays the same. A Focus session can pause an app even when it has time left.</p></details>';
}
function chooseTimerApp(){
 const rows=timerRows.filter(row=>!row.limit);
 modal('Choose an app','<label>Search installed apps<input type="search" id="timerSearch"></label><div class="timerChoices">'+rows.map(row=>button(row.name,'editTimer',row.pkg,'prefrow')).join('')+'</div><p id="timerEmpty" '+(rows.length?'hidden':'')+'>No matching apps.</p>'+button('Close','back'));
}
function editTimer(pkg){
 const row=timerRows.find(r=>r.pkg===pkg);if(!row)return;
 if($('dialog').open)$('dialog').close();
 modal(row.name,'<label for="dailyMinutes">Daily allowance in minutes</label><input id="dailyMinutes" type="number" inputmode="numeric" min="1" max="1440" step="1" value="'+(row.limit||55)+'" aria-describedby="dailyHint"><p id="dailyHint">Choose 1 to 1,440 minutes. For one hour, enter 60.</p>'+button('Save timer','saveTimer',pkg,'wide primary')+(row.limit?button('Remove timer','removeTimer',pkg,'wide'):'')+button('Cancel','back','','wide'));
}
document.addEventListener('input',event=>{
 if(event.target.id!=='timerSearch')return;
 const query=event.target.value.trim().toLocaleLowerCase();
 const choices=[...document.querySelectorAll('.timerChoices button')];
 choices.forEach(el=>el.hidden=!el.textContent.toLocaleLowerCase().includes(query));
 $('#timerEmpty').hidden=choices.some(el=>!el.hidden);
});
function manual(){
 return header('Student guide')+
 card('Set a daily app timer','<p>Open Focus → Manage daily allowances. Enable Accessibility, choose an app, enter its daily minutes, and tap Save timer. Repeat for each app. You can review time left in Settings → Daily app timers.</p>')+
 card('Home screen widgets','<p>Long-press an empty space on your Android home screen, choose Widgets, and find NGU. Add Focus timer for your countdown or Daily goal for your recorded study minutes. Tap a widget to open its screen.</p>')+
 card('Plan your first session','<p>Open Focus and tap Change under Study time. Scroll Hours and Minutes separately. For a 45-minute session, line up 0 and 45, then tap Use this time.</p>')+
 card('Plan a break','<p>Tap Add break. For a five-minute rest after 20 minutes of studying, set Break after to 20 and Break length to 5 min. Choose Start breaks automatically if you want the timer to switch for you.</p>')+
 card('Choose what to pause','<p>In Focus, open Choose distraction apps. Pick the apps to pause. The YouTube and Instagram cards let you set separate video rules. Return to Focus and tap Start focus.</p>')+
 card('Find a lesson','<p>In Study, tap Choose channels to pick your teachers. Open Search study videos and enter a title or channel name to find recent lessons.</p>')+
 card('Check your progress','<p>Home shows your daily goal and streak. Open Statistics to see your weekly activity and past sessions.</p>');
}
function repairBreaks(list){
 return (Array.isArray(list)?list:[]).map(b=>({...b,min:Math.min(10,Math.max(1,Math.round(Number(b.min))||1))}));
}

function focus(){if(s.active)return header(s.rest?'Study break':'Focus')+'<section class="card hero"><small>'+esc(s.subject)+'</small><h2>'+esc(s.name)+'</h2><div id="timer">'+timerView()+'</div></section>'+card('Session controls','<div id="controls">'+controls()+'</div>')+button('Emergency exit','exit','','wide');
 let breaks=d.breaks.map((b,i)=>'<div class="gridrow"><label>Break after (min)<input type="number" min="'+(i?d.breaks[i-1].at+1:1)+'" max="'+(i+1<d.breaks.length?d.breaks[i+1].at-1:d.minutes-1)+'" data-index="'+i+'" data-break="at" value="'+b.at+'"></label><label>'+esc(tr('Break length'))+'<select data-index="'+i+'" data-break="min">'+Array.from({length:10},(_,j)=>'<option value="'+(j+1)+'" '+(j+1===b.min?'selected':'')+'>'+(j+1)+' min</option>').join('')+'</select></label>'+button('×','removeBreak',i)+'</div>').join('');
 return header('Focus')+card('Session',field('Session name','name')+field('Subject','subject')+'<label>'+esc(tr('Study time'))+'</label>'+button(timeLabel(d.minutes)+' · '+tr('Change'),'clockOpen','','wide')+'<fieldset><legend>Protection</legend><div class="chips">'+modes.map(m=>'<button type="button" data-a="mode" data-v="'+m+'" aria-pressed="'+(m===d.protection)+'">'+m+'</button>').join('')+'</div></fieldset>')+
 card('Break schedule',breaks+button('Add break','addBreak')+check('Start breaks automatically','auto')+'<p id="schedule">'+schedule()+'</p>')+
 card('Daily app timers',button('Manage daily allowances','appTimers','','wide'))+
 card('Restrictions',button('Choose distraction apps ('+(d.chosen||0)+')','rules','','wide'))+
 card('YouTube','<label>Access<select data-k="ytMode">'+['Leave available','Pause YouTube','Approved lessons in NGU','Open chosen channels in YouTube'].map((label,index)=>'<option value="'+index+'" '+(d.ytMode===index?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+check('Block YouTube Shorts','shorts')+(d.ytMode===3?check('Use approved lessons only during focus','strictLessons'):'')+button('Choose channels','channelSetup'))+
 card('Instagram',check('Block Instagram Reels','reels')+'<p class="muted">During focus, NGU backs out of detected Reels. Your messages and regular feed remain available unless you pause Instagram.</p>')+
 card('Focus settings',check('Add an uninstall step during focus','guardChoice')+'<p class="muted">Android asks for device administrator access when you start. You can turn it off in Android Settings.</p>'+check('Keep screen on','wake')+button('Website protection','websettings'))+
 card('Presets','<div class="chips">'+d.presets.map((p,i)=>button(p.name,'preset',i)).join('')+button('Save this preset','savePreset')+'</div>')+button('Start Focus','start','','primary wide');}
function schedule(){let last=0,parts=[],rest=0;for(const b of d.breaks){parts.push((b.at-last)+' min study',b.min+' min break');last=b.at;rest+=b.min;}parts.push((d.minutes-last)+' min study');return parts.join(' → ')+' · Finish about '+when(Date.now()+(d.minutes+rest)*60000);}
function controls(){return '<p>'+esc(s.rest?'Stretch, hydrate or rest your eyes.':s.next>=0?'Next planned break in '+clock(s.next):'Study until '+when(Date.now()+s.left))+'</p><div class="chips">'+(s.rest?button('Finish break early','resume'):s.due>=0?button('Start planned break','break'):'')+button('Study channels','go','Study')+'</div>';}
function tick(current){let changed=s.active!==current.active||!!s.rest!==!!current.rest;s=current;if(tab==='Home'&&$('.homeclock')){if(changed)render();else{$('.homeclock').innerHTML=homeClock();$('#homeBreaks').textContent=s.count;}}if(tab==='Focus'&&!sub&&s.active){if(changed||!$('#timer'))render();else{$('#timer').innerHTML=timerView();$('#controls').innerHTML=controls();}}}
function tasks(short=false){let list=d.tasks.filter(t=>!short||!t.done).sort((a,b)=>(a.due||'z').localeCompare(b.due||'z'));if(short)list=list.slice(0,3);return list.map(t=>'<div class="listrow"><div><b>'+esc(t.title)+'</b><br><small>'+esc([t.subject,t.due,t.priority].filter(Boolean).join(' · '))+'</small></div><div class="chips">'+(short?button('Focus','taskFocus',t.id):button(t.done?'Reopen':'Done','taskDone',t.id)+button('Edit','taskEdit',t.id)+button('×','taskDelete',t.id))+'</div></div>').join('')||'<p class="muted">Your planner is clear.</p>';}
function channelLogo(name,id){
 if(!/^UC[\w-]{22}$/.test(id))return '';
 return '<span class="channelLogo" aria-hidden="true"><b>'+esc(name.split(/\s+/).slice(0,2).map(w=>w[0]).join(''))+'</b><img loading="lazy" alt="" src="https://studygate.invalid/avatar/'+id+'" onerror="this.hidden=true"></span>';
}
function channelShelf(){
 const ids=d.channels.trim().split(/\s+/).filter(Boolean);
 const links=ids.map(id=>{
   const entry=channels.find(c=>c[1]===id);
   const name=entry?entry[0]:id;return '<button class="prefrow logoRow" data-a="youtubeChannel" data-v="'+esc(id)+'">'+channelLogo(name,id)+esc(name)+'</button>';
 }).join('');
 const mode=d.ytMode;
 let options=links || '<p class="muted">Choose a channel to open its videos in YouTube.</p>';
 if(s.active && mode===1)options='<p>YouTube is paused during this session.</p>';
 if(mode===2)options='';
 if(!(s.active && mode===1))options=button('Search study videos','reader','','primary wide')+options;
 return '<section class="card shelf"><div class="channelart"><h2>'+esc(tr('Study channels'))+'</h2></div>'+options+button('Choose channels','channelSetup')+'</section>';
}
function study(){return header('Study')+channelShelf()+
 card('Study planner',tasks()+button('Add task','taskEdit',''))+encouragement();}
function channelSetup(){let ids=new Set(d.channels.split(/\s+/));return header('Study channels')+'<input id="find" placeholder="Search channels" aria-label="Search channels" value="'+esc(filter)+'">'+card('',channels.filter(c=>c[0].toLowerCase().includes(filter.toLowerCase())).map(([name,id])=>'<label class="choice"><input type="checkbox" data-channel="'+id+'" '+(ids.has(id)?'checked':'')+'>'+channelLogo(name,id)+esc(tr(name))+'</label>').join(''))+card('Custom channel','<input id="cid" placeholder="UC channel ID or /channel/ link">'+button('Add channel','customChannel')+[...ids].filter(i=>i&&!channels.some(c=>c[1]===i)).map(i=>button(i+' ×','removeChannel',i)).join(''));}
function screenTimeCard(start){
 if(typeof Device.screenTime!=='function')return '';
 const report=JSON.parse(Device.screenTime(start));
 const hi=d.lang==='hi';
 const title=hi?'स्क्रीन टाइम':'Screen time';
 if(report.status==='permission')return card(title,'<p>'+esc(hi?'सबसे ज़्यादा इस्तेमाल किए गए ऐप देखने के लिए NGU को उपयोग की अनुमति दें।':'Allow usage access for NGU to see which apps you use most. Your activity stays on this phone.')+'</p>'+button(hi?'अनुमति दें':'Open usage access','usageAccess'));
 if(report.status!=='ok')return card(title,'<p>Usage data is unavailable. Unlock your phone and reopen Statistics.</p>');
 if(!report.apps.length)return card(title,'<p>'+esc(hi?'इस अवधि का डेटा उपलब्ध नहीं है।':'No app usage is available for this period.')+'</p>');
 const duration=ms=>ms<60000?(hi?'एक मिनट से कम':'<1 min'):hm(Math.floor(ms/60000));
 const rows=report.apps.map((app,i)=>'<div class="listrow"><span style="min-width:0;overflow-wrap:anywhere">'+(i+1)+'. '+esc(app.name)+'</span><b style="flex-shrink:0">'+esc(duration(app.ms))+'</b></div>');
 const total=report.apps.reduce((sum,app)=>sum+app.ms,0);
 return card(title,'<strong>'+esc(duration(total))+'</strong><p>'+esc(hi?'उपलब्ध डेटा वाले दिन: '+report.days:'Foreground app time · '+report.days+' recorded '+(report.days===1?'day':'days'))+'</p>'+rows.slice(0,5).join('')+(rows.length>5?'<details><summary>'+esc(hi?'सभी ऐप देखें':'Show all '+rows.length+' apps')+'</summary>'+rows.slice(5).join('')+'</details>':''));
}
function stats(){const period=statsPeriod(range,new Date(),d.history||[]),records=period.records;const done=records.filter(r=>r.done).length;
return header('Statistics')+'<div class="chips statFilters">'+['Today','Week','Month','Year'].map(x=>button(x,'range',x,x===range?'primary':'')).join('')+'</div><div class="tiles">'+[['Study time',hm(total(records))],['Completed',done],['Break time',hm(mins(records.reduce((a,r)=>a+r.rest,0)))],['Incomplete',records.length-done]].map(([l,v])=>card('', '<small class="metricLabel">'+sectionMark(l)+esc(tr(l))+'</small><strong>'+v+'</strong>')).join('')+'</div>'+card(range,periodGraph(period.buckets))+screenTimeCard(period.start)+card('Distractions', '<p>'+records.reduce((n,r)=>n+(r.appBlocks||0),0)+(d.lang==='hi'?' बार ऐप रोके गए · ':' paused app openings · ')+records.reduce((n,r)=>n+(r.siteBlocks||0),0)+(d.lang==='hi'?' बार साइट रोकी गई':' blocked site visits')+'</p>'+(records.some(r=>r.appBlocks==null)?'<small>Earlier sessions have no distraction breakdown.</small>':''))+card('Session history',records.slice(-80).reverse().map(r=>'<div class="listrow"><div>'+esc(r.name)+'<br><small>'+esc(stamp(r.date)+' · '+r.subject)+'</small></div><b>'+hm(mins(r.study))+'</b></div>').join('')||'<p class="muted">Your first session will appear here.</p>');}
function themePicker(schedule){
 const choices=['Light','Dark','AMOLED'];
 if(schedule)choices.push('Scheduled');
 return '<fieldset class="themeChoices"><legend>'+esc(tr('Appearance'))+'</legend>'+choices.map(mode=>'<label><input type="radio" name="appearance" data-k="appearance" value="'+mode+'" '+(d.appearance===mode?'checked':'')+'>'+ esc(tr(mode))+'</label>').join('')+'</fieldset>';
}
function appearance(){return header('Theme Studio')+card('Appearance',themePicker(true)+(d.appearance==='Scheduled'?field('Dark starts at hour','startDark','number','min="0" max="23"')+field('Light starts at hour','endDark','number','min="0" max="23"'):'')+select('Timer face','timer',timers)+select('Typeface','font',fontChoices)+'<label>'+esc(tr('Text size'))+' · '+d.size+' px<input data-k="size" type="range" min="14" max="24" value="'+d.size+'"></label>'+field('Corner radius','radius','number','min="0" max="32"')+field('Custom accent HEX','accent'))+
 '<div class="studio">'+palettes.map(([name,light,secondary,accent,primary,dark],i)=>'<button type="button" data-a="palette" data-v="'+i+'" aria-pressed="'+(i===d.palette)+'"><b>'+esc(name)+'</b><div class="sw">'+[light,secondary,accent,primary,dark].map(c=>'<i style="background:'+c+'"></i>').join('')+'</div><div class="samples">'+[[light,'#191722',primary,'Light'],[dark,'#ffffff',accent,'Dark']].map(([bg,ink,tone,label])=>'<span style="background:'+bg+';color:'+ink+'"><b>'+label+' mode</b><span class="miniFace" style="--primary:'+tone+';--muted:'+ink+'">'+faceMarkup(d.timer,clock(d.minutes*60000),1)+'</span><em style="background:'+tone+';color:'+fg(tone)+'">Start Focus</em></span>').join('')+'</div></button>').join('')+'</div>'+button('Reset appearance','resetTheme');}
function websettings(){return header('Website protection')+card('Android Private DNS','<p>'+esc(d.dns?'Family DNS connected':'Family DNS offline')+'. Configure the adult-content and malware filter in Android network settings. Built-in category lists cover selected domains, and apps with their own DNS may bypass system DNS.</p>'+check('Require family DNS during focus','adult')+button('Open Android DNS settings','dnsSettings'));}
const gh='<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.16c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.67-.3-5.47-1.34-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.6-2.81 5.62-5.49 5.92.43.38.82 1.11.82 2.24v3.21c0 .32.22.7.83.58A12 12 0 0 0 12 .3z"/></svg>';
const ig='<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>';
function about(){return header('About')+card('NGU','<p><strong>NEVER GIVE UP</strong></p><p>NGU was built by a student for students. A quiet hour to learn should be within reach even when a paid subscription is outside your family’s budget. Every focus tool here is free.</p><p>Version 2.18 · Build 25</p>')+
 card('Sameer Patra','<p>Student Developer | AI &amp; Robotics Enthusiast</p><div class="chips"><button class="icon" aria-label="Open developer GitHub profile" data-a="external" data-v="https://github.com/sam-dev-161127">'+gh+'</button><button class="icon" aria-label="Open developer Instagram profile" data-a="external" data-v="https://www.instagram.com/sam.dev.161127/">'+ig+'</button></div>')+
 card('Privacy','<p>Your profile, choices, tasks and statistics stay on your phone. Opening videos contacts YouTube. Website visits contact the sites you open. Accessibility checks foreground app names. With Block YouTube Shorts enabled, it also checks YouTube player controls during focus.</p>')+button('Open GitHub releases','external','https://github.com/sam-dev-161127/Study-App/releases');}
function settings(){return '<header class="brandhead"><img alt="" src="data:image/png;base64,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"><h1>'+esc(tr('Settings'))+'</h1></header>'+card('Profile',languageChoice()+field('Your name','user')+('<label>'+esc(tr('Daily study goal'))+'</label>'+button(hours(d.goal)+'h · '+tr('Edit'),'editGoal'))+check('Show upcoming tasks on Home','showTasks'))+card('Preferences','<div class="preflist">'+[['Home screen widgets','widgets'],['Feature permissions','permissions'],['Theme Studio','appearance'],['App management','rules'],['Daily app timers','appTimers'],['Website protection','websettings'],['Study channels','channelSetup'],['Floating video settings','pip'],['Guided tour','tourStart'],['Student guide','manual'],['About NGU','about']].map(([name,route])=>button(name,route,'','prefrow')).join('')+'</div>');}

function onboarding(){return header('Welcome to NGU')+languageChoice()+card('Your study space',field('Your name','user')+('<label>'+esc(tr('Daily study goal'))+'</label>'+button(hours(d.goal)+'h · '+tr('Edit'),'editGoal'))+colorChoice()+themePicker(false)+button('Continue','onboard','','primary wide'));}
let lastScreen='',pageAnimation;
function needsSetup(){return !d.permissionIntroDone&&!s.active}
function permissionSetup(){
 const access=card('App blocking and daily timers','<p>NGU uses Accessibility to recognise the app on screen and count its time. During focus, Shorts and Reels blocking also checks visible player controls. These checks happen on your phone.</p><p><strong>'+ (d.access?'Accessibility is on':'Accessibility is off')+'</strong></p>'+button(d.access?'Review Accessibility':'Enable Accessibility','timerAccess','','wide'));
 const sites=card('Website protection','<p>Family DNS filters adult websites on this device, including outside focus sessions. Android lets you choose the provider in network settings.</p><p><strong>'+(d.dns?'Family DNS connected':'Family DNS connection unconfirmed')+'</strong></p>'+(s.active?'':button('Review DNS settings','dnsSettings','','wide')));
 const guard=card('Focus removal guard','<p>To add an uninstall step, select it in Focus before a session. Android asks for device administrator access when that session starts.</p>');
 return header('Set up study features')+'<p>Choose the features you want. You can return here from Settings.</p>'+access+sites+guard+card('Floating videos','<p>To keep YouTube videos from floating over your study screen, review its picture-in-picture setting.</p>'+button('Review floating videos','pip','','wide'))+button('Continue','finishPermissions','','primary wide');
}
function animateRoute(screen){
 if(screen===lastScreen)return;
 const previous=lastScreen;lastScreen=screen;
 if(pageAnimation)pageAnimation.cancel();
 if(previous && main.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  pageAnimation=main.animate([{opacity:.78,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:165,easing:'ease-out'});
}
function render(){document.documentElement.lang=d.lang||'en';document.documentElement.dir=['ur','ks','sd'].includes(d.lang)?'rtl':'ltr';theme();nav.innerHTML=pages.map(k=>'<button data-a="go" data-v="'+k+'" '+(k===tab?'aria-current="page"':'')+'>'+icon(k)+esc(tr(k))+'</button>').join('');
 const first=needsSetup();nav.hidden=!d.setup||first;main.innerHTML=first||sub==='permissions'?permissionSetup():!d.setup?onboarding():sub==='appTimers'?dailyTimers():sub==='manual'?manual():sub==='appearance'?appearance():sub==='websettings'?websettings():sub==='about'?about():sub==='channelSetup'?channelSetup():({Home:home,Focus:focus,Study:study,Statistics:stats,Settings:settings}[tab]||home)();
 animateRoute(first?'initial-permissions':!d.setup?'welcome':tab+'/'+sub);if(sub&&!first)main.insertAdjacentHTML('afterbegin',button('‹ Back','back'));Device.action('wake',String(!!(d.wake&&s.active)));}
function modal(title,body){$('#sheet').innerHTML='<h2>'+esc(tr(title))+'</h2>'+body;$('dialog').showModal();}
function editTask(id){let t=d.tasks.find(t=>t.id===id)||{};modal(t.id?'Edit task':'New task',
 '<label>Task<input id="tt" value="'+esc(t.title)+'"></label><label>Subject<input id="ts" value="'+esc(t.subject||d.subject)+'"></label><label>Notes<textarea id="tn">'+esc(t.notes)+'</textarea></label><label>Due date<input type="date" id="td" value="'+esc(t.due)+'"></label><label>'+esc(tr('Minutes'))+'<input type="number" id="tm" value="'+esc(t.minutes||25)+'"></label><label>Priority<select id="tp">'+['Normal','High','Low'].map(k=>'<option '+(k===t.priority?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+button('Save task','taskSave',id,'primary'));}
function valid(){return Number.isInteger(d.minutes)&&d.minutes>=1&&d.minutes<=1440&&d.breaks.every((b,i)=>Number.isInteger(b.at)&&Number.isInteger(b.min)&&b.at>(i?d.breaks[i-1].at:0)&&b.at<d.minutes&&b.min>=1&&b.min<=10);}
function locked(){if(s.active){notice('Finish this session before changing restrictions.');return true;}return false;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;let a=b.dataset.a,v=b.dataset.v||'';if(tourIndex>=0&&!a.startsWith('tour')){tourIndex=-1;$('.tourTip')?.remove();$('.tourTarget')?.classList.remove('tourTarget');}
 if(['rules','customChannel','removeChannel','preset','duration'].includes(a)&&locked())return;
 switch(a){
 case 'go':go(v);return;case 'back':back();return;
 case 'widgets':modal('Home screen widgets',card('Focus timer','<p>See your countdown or scheduled break. Tap the widget to open Focus.</p>'+button('Add focus timer','pinWidget','focus','wide'))+card('Daily goal','<p>See recorded study minutes against today’s target. Tap the widget to open Home.</p>'+button('Add daily goal','pinWidget','goal','wide')));return;
 case 'permissions':sub=a;render();window.scrollTo(0,0);return;
 case 'finishPermissions':Device.action('permissionsReviewed','');d.permissionIntroDone=true;sub='';render();window.scrollTo(0,0);return;
 case 'timerAccess':Device.action('accessSettings','');return;
 case 'addTimer':chooseTimerApp();return;
 case 'editTimer':editTimer(v);return;
 case 'saveTimer':case 'removeTimer':{const input=$('#dailyMinutes');if(a==='saveTimer'&&(!input.value||!input.reportValidity()))return;const ok=Device.setTimer(v,a==='removeTimer'?0:Number(input.value));if(!ok){notice('This app is no longer available.');return;}$('dialog').close();render();return;}
 case 'appTimers':case 'manual':case 'appearance':case 'about':case 'channelSetup':case 'websettings':sub=a;filter='';break;
 case 'editGoal':modal('Daily study goal',goalInput()+button('Save goal','saveGoal','','primary wide'));return;
 case 'saveGoal':if(!readGoal())return;$('dialog').close();break;
 case 'languageMenu':languageMenu();return;
 case 'languageSet':if(!Object.hasOwn(languages,v))return;d.lang=v;$('dialog').close();break;
 case 'onboard':d.setup=true;persist();returnPage='Home';showTour(0);return;
 case 'tourStart':returnPage=tab;showTour(0);return;
 case 'tourEnd':endTour();return;
 case 'tourBack':showTour(tourIndex-1,-1);return;
 case 'tourNext':showTour(tourIndex+1);return;case 'palette':d.palette=Number(v);break;
 case 'resetTheme':for(let k of ['palette','appearance','size','font','radius','timer'])d[k]=defaults[k];delete d.accent;break;
 case 'start':if(!valid()){notice('Breaks must be in order, within study time and 1–10 minutes each.');return;}persist();Device.start(JSON.stringify(d));return;
 case 'mode':if(!modes.includes(v)||locked())return;d.protection=v;break;
 case 'clockOpen':if(!s.active)openTimeWheels();return;
 case 'clockSave':{const [hours,minutes]=document.querySelectorAll('.timeWheel');const total=wheelValue(hours)*60+wheelValue(minutes);
 if(total<1||total>1440){notice('Choose between 1 minute and 24 hours.');return;}
 if(d.breaks.some(b=>b.at>=total)){notice('Move or remove later breaks before shortening your study time.');return;}
 d.minutes=total;$('dialog').close();break;}
 case 'addBreak':{const last=d.breaks.at(-1)?.at||0;if(last+1>=d.minutes){notice('Increase the session length first.');return;}d.breaks.push({at:Math.floor((last+d.minutes)/2),min:5});break;}
 case 'removeBreak':d.breaks.splice(+v,1);break;
 case 'savePreset':if(!valid()){notice('Check the break schedule before saving.');return;}d.presets.push(Object.fromEntries(['name','minutes','subject','auto','protection','breaks'].map(k=>[k,JSON.parse(JSON.stringify(d[k]))])));notice('Preset saved');break;
 case 'preset':Object.assign(d,JSON.parse(JSON.stringify(d.presets[+v])));d.breaks=repairBreaks(d.breaks);break;
 case 'usageAccess':Device.openUsageAccess();return;
 case 'range':range=v;break;
 case 'taskEdit':editTask(v);return;
 case 'taskSave':{const title=val('tt'),m=Number(val('tm'));if(!title||!Number.isInteger(m)||m<1||m>1440){notice('Enter a title and valid duration.');return;}let t=d.tasks.find(t=>t.id===v);if(!t){t={id:Date.now().toString(),done:false};d.tasks.push(t);}Object.assign(t,{title,minutes:m,notes:val('tn'),subject:val('ts'),due:val('td'),priority:val('tp')});$('dialog').close();break;}
 case 'taskDone':{let t=d.tasks.find(t=>t.id===v);t.done=!t.done;break;}
 case 'taskDelete':modal('Delete this task?',button('Delete','confirmDelete',v));return;
 case 'confirmDelete':d.tasks=d.tasks.filter(t=>t.id!==v);$('dialog').close();break;
 case 'taskFocus':{if(locked())return;let t=d.tasks.find(t=>t.id===v);Object.assign(d,{minutes:t.minutes,name:t.title,subject:t.subject,breaks:[]});persist();go('Focus');return;}
 case 'customChannel':{const m=val('cid').match(/^(?:https:\/\/(?:www\.)?youtube\.com\/channel\/)?(UC[\w-]{22})\/?$/);if(!m){notice('Enter a valid channel ID or channel URL.');return;}d.channels=[...new Set((d.channels+' '+m[1]).trim().split(/\s+/))].join('\n');break;}
 case 'removeChannel':d.channels=d.channels.split(/\s+/).filter(x=>x!==v).join('\n');break;
 default:Device.action(a,v);return;
 }persist();render();});
document.addEventListener('input',e=>{if(e.target.dataset.k==='size')document.documentElement.style.fontSize=e.target.value+'px';if(e.target.id==='find'){filter=e.target.value;main.querySelectorAll('[data-channel]').forEach(c=>c.parentElement.hidden=!c.parentElement.textContent.toLowerCase().includes(filter.toLowerCase()));}});
document.addEventListener('change',e=>{let el=e.target,k=el.dataset.k;
 if(el.dataset.channel){if(locked()){render();return;}let ids=new Set(d.channels.split(/\s+/).filter(Boolean));el.checked?ids.add(el.dataset.channel):ids.delete(el.dataset.channel);d.channels=[...ids].join('\n');}
 else if(el.dataset.group){if(locked()){render();return;}let g=new Set(d.groups);el.checked?g.add(el.dataset.group):g.delete(el.dataset.group);d.groups=[...g];}
 else if(el.dataset.break){if(!el.value||!el.checkValidity()){notice("Choose a break time within this session, in order.");render();return;}d.breaks[+el.dataset.index][el.dataset.break]=Number(el.value);}
 else if(k){
 if(['allow','deny','eduOnly','alwaysWeb','ytMode','guardChoice','shorts','reels','adult','strictLessons'].includes(k)&&locked()){render();return;}
 if(el.type==='number'&&(!el.checkValidity()||!el.value)){notice('Enter a value within the displayed range.');render();return;}
 if(k==='accent'&&el.value&&!/^#[0-9a-f]{6}$/i.test(el.value)){notice('Use a six-digit HEX color.');render();return;}
 d[k]=['size','palette','ytMode'].includes(k)?Number(el.value):el.type==='checkbox'?el.checked:el.type==='number'?Number(el.value):el.value;
 }else return;persist();if(el.dataset.break||['minutes','auto'].includes(k)){if($('#schedule'))$('#schedule').textContent=schedule();}else if(['ytMode','lang','palette','appearance','timer','font','size','radius','accent'].includes(k))render();});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>theme());

