function icon(name){
 const p={
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h7"/>',
  building:'<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M8 10h.01M12 10h.01M16 10h.01"/>',
  database:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  file:'<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>',
  spark:'<path d="m12 3 1.5 6L20 11l-6.5 2L12 20l-1.5-7L4 11l6.5-2zM19 3v4M17 5h4M5 16v5M2.5 18.5h5"/>',
  check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
  shield:'<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z"/><path d="m9 12 2 2 4-4"/>',
  chat:'<path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-3.5-.7L4 20l1.3-3.5A7.2 7.2 0 0 1 4 12c0-4.1 3.6-7.5 8-7.5s8 3.1 8 7z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
  users:'<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM20 8v6M23 11h-6"/>',
  upload:'<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  eye:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  sliders:'<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M2 14h4M10 8h4M18 16h4"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
  menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
  graduation:'<path d="m2 9 10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5M22 9v6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  clipboard:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2h6v2M8 10h8M8 14h8M8 18h5"/>',
  logout:'<path d="M10 17l5-5-5-5M15 12H3M21 3v18"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.6a8 8 0 0 1-1.6.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.6-.9l-1.7.6-1.4-2.4 1.4-1.1A7 7 0 0 1 7 13l-1.8-.3V10l1.8-.3a7 7 0 0 1 .5-1.6L6.1 7l1.4-2.4 1.7.6a8 8 0 0 1 1.6-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.6.9l1.7-.6L21 7l-1.4 1.1a7 7 0 0 1 .5 1.6l1.8.3v2.7l-1.8.3a7 7 0 0 1-.7 2z"/>',
  filecheck:'<path d="M6 3h8l5 5v13H6zM14 3v5h5M9 14l2 2 4-4"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18"/>'
 };
 return `<span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${p[name]||p.file}</svg></span>`;
}
function logo(){return `<div class="brand"><span class="brand-name">BloomIQ</span></div>`}

/* PAGE DEFINITIONS — each original route is preserved as an individual page entry. */
const PAGES=[
 // PAGE 01 — SIGN IN
 {id:1,path:'/sign-in',label:'Sign In',group:'Public',icon:'lock',public:true},
 // PAGE 02 — SIGN UP
 {id:2,path:'/sign-up',label:'Sign Up',group:'Public',icon:'users',public:true},
 // PAGE 03 — HOME
 {id:3,path:'/',label:'Home',group:'Public',icon:'home',public:true},
 // PAGE 04 — COURSE MANAGEMENT
 {id:4,path:'/admin/dashboard/courses-management',label:'Course Management',group:'Academic Management',icon:'book'},
 // PAGE 05 — DEPARTMENT MANAGEMENT
 {id:5,path:'/admin/dashboard/departments-management',label:'Department Management',group:'Academic Management',icon:'building'},
 // PAGE 06 — ADMIN DASHBOARD
 {id:6,path:'/admin/dashboard',label:'Dashboard',group:'Overview',icon:'home'},
 // PAGE 07 — QUESTION PAPER MANAGEMENT
 {id:7,path:'/admin/dashboard/question-paper',label:'Question Paper Management',group:'Academic Management',icon:'file'},
 // PAGE 08 — USER MANAGEMENT
 {id:8,path:'/admin/dashboard/users-management',label:'User Management',group:'Academic Management',icon:'users'},
 // PAGE 09 — COE GENERATE PAPER
 {id:9,path:'/coe/dashboard/generate-paper',label:'Generate Paper',group:'Examination Control',icon:'file'},
 // PAGE 10 — COE DASHBOARD
 {id:10,path:'/coe/dashboard',label:'COE Dashboard',group:'Examination Control',icon:'graduation'},
 // PAGE 11 — PAPER DETAILS
 {id:11,path:'/coe/dashboard/paper/details',label:'Paper Details',group:'Examination Control',icon:'eye'},
 // PAGE 12 — VIEW PAPERS
 {id:12,path:'/coe/dashboard/view-papers',label:'View Papers',group:'Examination Control',icon:'filecheck'},
 // PAGE 13 — KAI PDF CHAT
 {id:13,path:'/coordinator/dashboard/course-management/chat-pdf',label:'Kai — AI Assistant',group:'AI Assistance',icon:'chat'},
 // PAGE 14 — GENERATE QUESTIONS
 {id:14,path:'/coordinator/dashboard/course-management/generate-questions',label:'Generate Questions',group:'Question Workflow',icon:'spark'},
 // PAGE 15 — REVIEW GENERATED QUESTIONS
 {id:15,path:'/coordinator/dashboard/course-management/review-questions',label:'Review Generated Questions',group:'Question Workflow',icon:'check'},
 // PAGE 16 — UPLOAD MATERIALS
 {id:16,path:'/coordinator/dashboard/course-management/upload-material',label:'Upload Materials',group:'Question Workflow',icon:'upload'},
 // PAGE 17 — DEAN DASHBOARD
 {id:17,path:'/coordinator/dashboard/dean',label:'Dean Dashboard',group:'Role Dashboards',icon:'graduation'},
 // PAGE 18 — COORDINATOR GENERATE PAPER
 {id:18,path:'/coordinator/dashboard/generate-paper',label:'Generate Paper',group:'Question Workflow',icon:'file'},
 // PAGE 19 — HOD DASHBOARD
 {id:19,path:'/coordinator/dashboard/hod',label:'HoD Dashboard',group:'Role Dashboards',icon:'building'},
 // PAGE 20 — COURSE COORDINATOR DASHBOARD
 {id:20,path:'/coordinator/dashboard',label:'Coordinator Dashboard',group:'Role Dashboards',icon:'home'},
 // PAGE 21 — APPROVE PATTERNS
 {id:21,path:'/coordinator/dashboard/question-paper/approve-patterns',label:'Approve Patterns',group:'Question Workflow',icon:'shield'},
 // PAGE 22 — CREATE PATTERN
 {id:22,path:'/coordinator/dashboard/question-paper/create-pattern',label:'Create Pattern',group:'Question Workflow',icon:'plus'},
 // PAGE 23 — VIEW PATTERNS
 {id:23,path:'/coordinator/dashboard/question-paper/patterns',label:'View Patterns',group:'Question Workflow',icon:'clipboard'},
 // PAGE 24 — QUESTION BANK
 {id:24,path:'/coordinator/dashboard/question-paper/question-bank',label:'Question Bank',group:'Academic Management',icon:'database'},
 // PAGE 25 — REVIEW QUESTIONS
 {id:25,path:'/coordinator/dashboard/question-paper/review-questions',label:'Review Questions',group:'Question Workflow',icon:'check'},
 // PAGE 26 — SET PAPER LAYOUT
 {id:26,path:'/coordinator/dashboard/question-paper/set-paper-layout',label:'Set Paper Layout',group:'Question Workflow',icon:'sliders'},
 // PAGE 27 — VALIDATE PAPER
 {id:27,path:'/coordinator/dashboard/question-paper/validate',label:'Validate Paper',group:'Question Workflow',icon:'filecheck'},
 // PAGE 28 — UNAUTHORIZED
 {id:28,path:'/unauthorized',label:'Unauthorized',group:'Public',icon:'shield',public:true}
];
const pageById=id=>PAGES.find(p=>p.id===id);
const pageByPath=path=>PAGES.find(p=>p.path===path)||pageById(6);
const auth=()=>({authenticated:true,role:currentRole});
const navGroups=['Overview','Academic Management','Question Workflow','AI Assistance','Examination Control','Role Dashboards'];

function navMarkup(activeId){return navGroups.map(group=>{
 const list=PAGES.filter(p=>p.group===group && (p.public || (ROLES[currentRole]?.pages || []).includes(p.id))); 
 if(!list.length)return '';
 return `<section class="nav-section"><div class="nav-caption">${group}</div>${list.map(p=>`<a href="#${p.path}" class="nav-link ${activeId===p.id?'active':''}" data-page="${p.id}"><span class="nav-ico">${icon(p.icon)}</span><span class="nav-label">${p.label}</span></a>`).join('')}</section>`
 }).join('')}
function appShell(page,body){
 const user=auth();
 return `<div class="app-shell"><aside class="sidebar" id="sidebar"><div class="sidebar-head">${logo()}<button class="sidebar-collapse" type="button" title="Collapse navigation" data-action="collapse">${icon('menu')}</button></div><nav class="sidebar-nav" aria-label="Main navigation">${navMarkup(page.id)}</nav><div class="sidebar-foot"><div class="side-note">Learn. Create. Inspire.</div><div class="side-subnote">Local website preview · Backend services are not connected</div><button class="btn btn-plain btn-small" style="width:100%;margin-top:12px" data-action="logout">${icon('logout')} Sign out</button></div></aside><button class="sidebar-backdrop" id="sidebarBackdrop" data-action="close-mobile" aria-label="Close navigation"></button><div class="main-column"><header class="topbar"><button class="mobile-menu" data-action="open-mobile" aria-label="Open navigation">${icon('menu')}</button><label class="search-wrap">${icon('search')}<input id="globalSearch" type="search" placeholder="Search pages and features…" aria-label="Search pages"></label><div class="topbar-spacer"></div><button class="top-icon" title="Notifications are not connected" data-action="notifications">${icon('bell')}</button><div class="top-divider"></div><div class="session-pill"><span class="session-symbol">${icon('graduation')}</span><span class="session-copy"><span class="session-label">${currentRoleLabel()}</span><span class="session-role">Local UI preview</span></span></div></header><main class="page-main">${body}</main></div></div>`
}
function heading(eyebrow,title,subtitle,tag=true){return `<div class="page-eyebrow">${eyebrow||'ACADEMIC WORKSPACE'}</div><div class="page-title-row"><div><h1 class="page-title">${title}</h1>${subtitle?`<p class="page-subtitle">${subtitle}</p>`:''}</div>${tag?'<span class="preview-tag"><i class="preview-dot"></i> Local preview</span>':''}</div>`}
function hero(){return `<section class="hero"><div class="hero-copy"><div class="hero-kicker">BLOOMIQ · ACADEMIC WORKSPACE</div><h2 class="hero-title">Manage your academic work.</h2><p class="hero-text">Courses, learning materials, questions, reviews and examination papers in one place.</p><div class="hero-actions"><button class="btn btn-primary" data-go="14">Generate questions ${icon('arrow')}</button><button class="btn btn-plain" data-go="4">Explore courses</button></div></div></section>`}
function actionCard(id,title,desc,ico){return `<button class="action-card" data-go="${id}"><span class="action-icon">${icon(ico)}</span><span class="action-title">${title}</span><span class="action-desc">${desc}</span><span class="action-arrow">${icon('arrow')}</span></button>`}
function quickLink(id,title,ico){return `<button class="quick-link" data-go="${id}">${icon(ico)}<span>${title}</span></button>`}
function dashboard(title='Dashboard',actions=[14,24,15,9]){
 const items=[
  actionCard(14,'Generate Questions','Set the course, unit and question requirements.','spark'),
  actionCard(24,'Question Bank','Open and manage available questions.','database'),
  actionCard(15,'Review & Approve','Review questions submitted for approval.','shield'),
  actionCard(9,'Generate Paper','Prepare an examination paper.','file')
 ];
 return `${heading('ACADEMIC WORKSPACE',title,'Courses, questions, reviews and examination papers.')}${hero()}<div class="action-grid">${items.join('')}</div><div class="lower-grid"><section class="panel"><div class="panel-head"><div class="panel-title-wrap"><span class="panel-symbol">${icon('book')}</span><div><h2 class="panel-title">Workspace</h2><p class="panel-desc">Institution records and connected materials</p></div></div><span class="tag">Connected data required</span></div><div class="empty-workspace"><div class="empty-copy"><h3>No connected data</h3><p>When the backend is connected, your courses, materials and examination records will appear here. No sample records are included in this preview.</p></div></div></section><section class="panel"><div class="panel-head"><div class="panel-title-wrap"><span class="panel-symbol" style="background:#f0e6f1">${icon('spark')}</span><div><h2 class="panel-title">Quick Access</h2><p class="panel-desc">Open a workspace</p></div></div></div><div class="quick-grid">${quickLink(16,'Upload Materials','upload')}${quickLink(14,'Generate Questions','spark')}${quickLink(24,'Question Bank','database')}${quickLink(13,'Kai Assistant','chat')}${quickLink(22,'Create Pattern','plus')}${quickLink(12,'View Papers','eye')}</div></section></div>`
}
function emptyState(title,description,ico='file'){return `<div class="empty-state"><div class="empty-illustration">${icon(ico)}</div><h3>${title}</h3><p>${description}</p></div>`}
function tablePage(title,description,columns,ico='file'){
 return `${heading('ACADEMIC MANAGEMENT',title,description)}<section class="content-panel"><div class="data-toolbar"><label class="filter-search">${icon('search')}<input type="search" placeholder="Search ${title.toLowerCase()}…" aria-label="Search ${title}"></label><button class="btn btn-soft btn-small" data-action="connect">${icon('plus')} Add / Create</button></div><div class="table-wrap"><table data-testid="data-table"><thead><tr>${columns.map(c=>`<th scope="col" data-sortable>${c}</th>`).join('')}</tr></thead><tbody><tr><td class="table-empty" colspan="${columns.length}">No records are available. Connect the project API to load live data.</td></tr></tbody></table><div class="pagination" aria-label="Table pagination"><button class="btn btn-plain btn-small" disabled>Previous</button><span>Page 1</span><button class="btn btn-plain btn-small" disabled>Next</button></div></div></section>`
}
function field(label,name,type='text',placeholder='',full=false,extra=''){
 return `<label class="field ${full?'full':''}">${label}<input name="${name}" type="${type}" placeholder="${placeholder}" ${extra}></label>`
}
function selectField(label,name,options,full=false){
 const id=`select-${name}`;
 return `<label class="field ${full?'full':''}"><span>${label}</span><div class="custom-select" data-custom-select><input type="hidden" name="${name}" value="" class="custom-select-value"><button class="custom-select-trigger" type="button" id="${id}" data-select-trigger aria-haspopup="listbox" aria-expanded="false"><span data-select-label>Select ${label.toLowerCase()}</span><span class="custom-select-chevron" aria-hidden="true">⌄</span></button><div class="custom-select-menu" role="listbox" aria-labelledby="${id}" hidden>${options.map(o=>`<button type="button" class="custom-select-option" role="option" aria-selected="false" data-select-option="${o}">${o}</button>`).join('')}</div></div></label>`
}
function textareaField(label,name,placeholder,full=true){return `<label class="field ${full?'full':''}">${label}<textarea name="${name}" placeholder="${placeholder}"></textarea></label>`}
function formPage(title,description,fields,button='Save',eyebrow='ACADEMIC WORKSPACE',secondary='Cancel'){
 return `${heading(eyebrow,title,description)}<section class="content-panel" style="max-width:980px"><form data-preview-form><div class="field-grid">${fields.join('')}</div><div class="form-actions"><button class="btn btn-primary" type="submit">${button} ${icon('arrow')}</button><button class="btn btn-plain" type="reset">${secondary}</button></div></form><div class="callout" style="margin-top:17px">Preview only: this form is ready for the backend integration. Nothing is stored or submitted from this standalone HTML file.</div></section>`
}
function dashboardPage(title,subtitle){return `${heading('OVERVIEW',title,subtitle)}${hero()}<div class="action-grid">${actionCard(4,'Course Management','Open academic course records.','book')}${actionCard(14,'Generate Questions','Prepare questions from course materials.','spark')}${actionCard(21,'Approve Patterns','Review examination structures.','shield')}${actionCard(9,'Generate Paper','Open the paper preparation workspace.','file')}</div><section class="panel"><div class="panel-head"><div class="panel-title-wrap"><span class="panel-symbol">${icon('database')}</span><div><h2 class="panel-title">Workspace</h2><p class="panel-desc">Live data will appear after backend integration</p></div></div></div>${emptyState('No connected records','Connect the existing BloomIQ APIs and database to display institution data. No sample figures or activity are shown.','database')}</section>`}

/* PAGE 01 — SIGN IN */
function page01SignIn(){return `<div class="auth-page"><section class="auth-intro"><div class="auth-intro-inner">${logo()}<div class="page-eyebrow">ACADEMIC WORKSPACE</div><h1>Welcome to your academic workspace.</h1><p>Access courses, questions, reviews and examination papers through BloomIQ.</p></div></section><section class="auth-side"><div class="auth-card">${logo()}<h2>Sign in</h2><p>Enter your account details to continue.</p><form id="signInForm" class="auth-form">${field('Email address','email','email','Enter your email address',false,'required autocomplete="username"')}${field('Password','password','password','Enter your password',false,'required autocomplete="current-password"')}<button class="btn btn-primary auth-submit" type="submit">Sign in ${icon('arrow')}</button></form><div class="auth-footer">Need an account? <a href="#/sign-up" style="color:#345d42;font-weight:700">Sign up</a> · <a href="#/" style="color:#345d42;font-weight:700">Home</a></div></div></section></div>`}
/* PAGE 02 — SIGN UP */
function page02SignUp(){return `<div class="auth-page"><section class="auth-intro"><div class="auth-intro-inner">${logo()}<div class="page-eyebrow">BLOOMIQ</div><h1>Create your workspace account.</h1><p>Registration will be connected to the project authentication service.</p></div></section><section class="auth-side"><div class="auth-card">${logo()}<h2>Create account</h2><p>Enter your details to prepare a registration request.</p><form class="auth-form" data-preview-form>${field('Full name','name','text','Your name')}${field('Email address','email','email','name@institution.edu')}${field('Password','password','password','Create a password')}<button class="btn btn-primary auth-submit" type="submit">Create account ${icon('arrow')}</button></form><div class="auth-footer"><a href="#/sign-in" style="color:#345d42;font-weight:700">Return to sign in</a></div><div class="callout" style="margin-top:18px">Registration API is not connected in this standalone frontend.</div></div></section></div>`}
/* PAGE 03 — HOME */
function page03Home(){return `<div class="landing-page"><header class="landing-top">${logo()}<div style="display:flex;gap:9px"><a class="btn btn-plain" href="#/sign-in">Sign in</a><a class="btn btn-primary" href="#/sign-in">Open workspace ${icon('arrow')}</a></div></header><div class="landing-hero">${hero()}<div class="action-grid">${actionCard(4,'Courses','Browse academic course areas.','book')}${actionCard(14,'Questions','Prepare and review questions.','spark')}${actionCard(13,'Kai Assistant','Open the document chat workspace.','chat')}${actionCard(9,'Examination Papers','Open paper preparation.','file')}</div></div><footer class="landing-foot"><span>BloomIQ</span><span>Academic workspace</span></footer></div>`}
/* PAGE 04 — COURSE MANAGEMENT */
function page04CourseManagement(){return tablePage('Course Management','View and manage courses connected to your institution.',['Course Code','Course Name','Department','Coordinator','Actions'],'book')}
/* PAGE 05 — DEPARTMENT MANAGEMENT */
function page05DepartmentManagement(){return tablePage('Department Management','View and manage institution departments.',['Department','Department Code','Head of Department','Actions'],'building')}
/* PAGE 06 — ADMIN DASHBOARD */
function page06AdminDashboard(){return dashboard('Dashboard')}
/* PAGE 07 — QUESTION PAPER MANAGEMENT */
function page07QuestionPaperManagement(){return tablePage('Question Paper Management','View question papers and their current workflow status.',['Paper','Course','Examination','Status','Actions'],'file')}
/* PAGE 08 — USER MANAGEMENT */
function page08UserManagement(){return tablePage('User Management','View and manage accounts and access roles.',['Name','Email','Role','Status','Actions'],'users')}
/* PAGE 09 — COE GENERATE PAPER */
function page09CoeGeneratePaper(){return formPage('Generate Paper','Select the approved examination structure and prepare a paper.',[field('Course code','course','text','Enter course code'),field('Examination name','exam','text','Enter examination name'),field('Semester','semester','text','Enter semester'),field('Academic year','year','text','Enter academic year'),field('Paper pattern','pattern','text','Enter approved pattern name'),textareaField('Instructions','instructions','Enter examination instructions')],'Continue to paper assembly','EXAMINATION CONTROL')}
/* PAGE 10 — COE DASHBOARD */
function page10CoeDashboard(){return dashboardPage('Controller of Examinations','Paper preparation and examination review.')}
/* PAGE 11 — PAPER DETAILS */
function page11PaperDetails(){return `${heading('EXAMINATION CONTROL','Paper Details','Review a selected examination paper.') }<section class="content-panel">${emptyState('No paper selected','Open a paper from View Papers after the examination paper API is connected.','file')}</section>`}
/* PAGE 12 — VIEW PAPERS */
function page12ViewPapers(){return tablePage('View Papers','View papers available to the examination office.',['Paper Title','Course','Semester','Status','Last Updated','Actions'],'file')}
/* PAGE 13 — KAI PDF CHAT */
function page13KaiChat(){return `${heading('AI ASSISTANCE','Kai Assistant','Ask questions about connected course documents.') }<section class="chat-layout"><aside class="chat-side"><button class="btn btn-soft chat-new" data-action="new-chat">${icon('plus')} New chat</button><h3>Conversations</h3><div class="chat-history-empty">No conversations are available.</div></aside><div class="chat-main"><div class="chat-center"><div><div class="chat-orb">${icon('chat')}</div><h2>Start a conversation</h2><p>Connect the Kai API and course document retrieval service to ask questions about uploaded materials. This preview does not generate AI responses.</p></div></div><form class="chat-compose" id="chatForm"><textarea name="message" placeholder="Write a message…" aria-label="Message"></textarea><button class="btn btn-primary" type="submit">Send ${icon('arrow')}</button></form></div></section>`}
/* PAGE 14 — GENERATE QUESTIONS */
function page14GenerateQuestions(){return formPage('Generate Questions','Choose the source material and question requirements.',[field('Course code','course','text','Enter course code'),field('Unit','unit','text','Enter unit number'),selectField('Marks','marks',['2 marks','8 marks','16 marks']),selectField('Question type','type',['Direct','Problem-based','Scenario-based']),selectField("Bloom's Taxonomy level",'level',['Remember','Understand','Apply','Analyze','Evaluate','Create']),field('Number of questions','count','number','Enter number'),textareaField('Additional instructions','notes','Optional instructions')],'Generate Questions','QUESTION WORKFLOW')}
/* PAGE 15 — REVIEW GENERATED QUESTIONS */
function page15ReviewGeneratedQuestions(){return tablePage('Review Generated Questions','Review questions submitted from the generation workspace.',['Question','Course','Unit','Marks','Taxonomy Level','Status'],'check')}
/* PAGE 16 — UPLOAD MATERIALS */
function page16UploadMaterials(){return `${heading('QUESTION WORKFLOW','Upload Materials','Select a course document for the connected processing service.')}<section class="content-panel" style="max-width:900px"><form id="uploadForm"><div class="field-grid">${field('Course code','course','text','Enter course code')}${field('Unit number','unit','text','Enter unit number')}<label class="field full">Course material (PDF)<input id="materialFile" type="file" accept="application/pdf,.pdf" style="padding:9px"></label></div><div id="fileSelected" class="callout" style="margin-top:14px">No file selected.</div><div class="form-actions"><button class="btn btn-primary" type="submit">Prepare upload ${icon('upload')}</button></div></form><div class="callout" style="margin-top:17px">The file can be selected locally. Uploading and PDF processing require the backend service; this HTML preview does not transmit files.</div></section>`}
/* PAGE 17 — DEAN DASHBOARD */
function page17DeanDashboard(){return dashboardPage('Dean Dashboard','Academic oversight and review workspace.')}
/* PAGE 18 — COORDINATOR GENERATE PAPER */
function page18CoordinatorGeneratePaper(){return formPage('Generate Paper','Prepare a paper using the configured pattern and approved questions.',[field('Course code','course','text','Enter course code'),field('Pattern name','pattern','text','Enter pattern name'),field('Exam title','title','text','Enter examination title'),field('Duration','duration','text','Enter duration'),textareaField('Instructions','instructions','Enter instructions')],'Continue','QUESTION WORKFLOW')}
/* PAGE 19 — HOD DASHBOARD */
function page19HodDashboard(){return dashboardPage('Head of Department','Department review and academic coordination.')}
/* PAGE 20 — COURSE COORDINATOR DASHBOARD */
function page20CoordinatorDashboard(){return dashboardPage('Course Coordinator Dashboard','Course materials, questions and paper patterns.')}
/* PAGE 21 — APPROVE PATTERNS */
function page21ApprovePatterns(){return tablePage('Approve Patterns','Review paper patterns submitted for approval.',['Pattern','Course','Created By','Submitted On','Status','Actions'],'shield')}
/* PAGE 22 — CREATE PATTERN */
function page22CreatePattern(){return formPage('Create Pattern','Define the structure and marks distribution for an examination.',[field('Pattern name','name','text','Enter pattern name'),field('Course code','course','text','Enter course code'),field('Total marks','total','number','Enter total marks'),field('Duration','duration','text','Enter exam duration'),selectField('Part A marks','partA',['2 marks']),selectField('Part B marks','partB',['8 marks','16 marks']),textareaField('Pattern instructions','instructions','Enter pattern instructions')],'Save Pattern','QUESTION WORKFLOW')}
/* PAGE 23 — VIEW PATTERNS */
function page23ViewPatterns(){return tablePage('View Patterns','View examination patterns available to your role.',['Pattern','Course','Total Marks','Approval Status','Actions'],'clipboard')}
/* PAGE 24 — QUESTION BANK */
function page24QuestionBank(){return tablePage('Question Bank','Search and manage questions available to your courses.',['Question','Course','Unit','Marks','Bloom Level','Question Type'],'database')}
/* PAGE 25 — REVIEW QUESTIONS */
function page25ReviewQuestions(){return tablePage('Review Questions','Review questions routed to your approval level.',['Question','Course','Submitted By','Marks','Review Status','Actions'],'check')}
/* PAGE 26 — SET PAPER LAYOUT */
function page26SetPaperLayout(){return formPage('Set Paper Layout','Configure paper sections, instructions and page formatting.',[field('Layout name','layout','text','Enter layout name'),field('Paper title','title','text','Enter paper title'),field('Total pages','pages','number','Enter page count'),field('Total marks','marks','number','Enter total marks'),textareaField('Header instructions','header','Enter header text'),textareaField('General instructions','instructions','Enter general instructions')],'Save Layout','QUESTION WORKFLOW')}
/* PAGE 27 — VALIDATE PAPER */
function page27ValidatePaper(){return formPage('Validate Paper','Check a paper against its pattern and course requirements.',[field('Paper reference','paper','text','Enter paper reference'),field('Course code','course','text','Enter course code'),selectField('Validation scope','scope',['Marks distribution','Unit distribution',"Bloom's Taxonomy distribution",'All checks']),textareaField('Notes','notes','Optional validation notes')],'Run Validation','QUESTION WORKFLOW')}
/* PAGE 28 — UNAUTHORIZED */
function page28Unauthorized(){return `<div class="center-page"><div class="content-panel" style="max-width:520px;text-align:center;padding:38px">${logo()}<div style="margin:28px auto 12px;width:52px;height:52px;border-radius:16px;background:#f8e7df;color:#8b6553;display:grid;place-items:center">${icon('shield')}</div><h1 class="page-title" style="font-size:30px">Access unavailable</h1><p class="page-subtitle">This page requires permissions from the connected application. The standalone preview does not enforce production roles.</p><div class="form-actions" style="justify-content:center"><a class="btn btn-primary" href="#/sign-in">Return to sign in</a><a class="btn btn-plain" href="#/">Home</a></div></div></div>`}

const RENDERERS={1:page01SignIn,2:page02SignUp,3:page03Home,4:page04CourseManagement,5:page05DepartmentManagement,6:page06AdminDashboard,7:page07QuestionPaperManagement,8:page08UserManagement,9:page09CoeGeneratePaper,10:page10CoeDashboard,11:page11PaperDetails,12:page12ViewPapers,13:page13KaiChat,14:page14GenerateQuestions,15:page15ReviewGeneratedQuestions,16:page16UploadMaterials,17:page17DeanDashboard,18:page18CoordinatorGeneratePaper,19:page19HodDashboard,20:page20CoordinatorDashboard,21:page21ApprovePatterns,22:page22CreatePattern,23:page23ViewPatterns,24:page24QuestionBank,25:page25ReviewQuestions,26:page26SetPaperLayout,27:page27ValidatePaper,28:page28Unauthorized};

export const ROLES={
 admin:{label:'Administrator',pages:[4,5,6,7,8]},
 coe:{label:'Controller of Examinations',pages:[9,10,11,12]},
 coordinator:{label:'Course Coordinator',pages:[13,14,15,16,18,20,22,23,24]},
 hod:{label:'Head of Department',pages:[13,14,15,16,18,19,21,22,23,24,25,26,27]},
 dean:{label:'Dean',pages:[17,19,21,25,10,12]},
 // Temporary local website-review role only. The real backend must return the user's actual role.
 preview:{label:'Website Preview',pages:Array.from({length:24},(_,index)=>index+4)}
};
export let currentRole='admin';
export function setCurrentRole(role){if(ROLES[role])currentRole=role}
export function currentRoleLabel(){return ROLES[currentRole]?.label||'Guest'}
export const PAGES_DATA=PAGES;
export const PAGE_RENDERERS=RENDERERS;
export {appShell,logo,icon};
