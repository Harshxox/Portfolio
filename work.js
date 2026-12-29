// Portfolio content. The first three entries appear as featured projects.
// Each project has a durable slug, categories, tools, a summary and a detail page.
const projects = [
 {id:"ergocare", title:"ErgoCare AI", type:"AI/ML · Hardware", tools:"ESP32, MiniLM, Multilingual E5", repo:"VBYLD-2027",event:"https://mybharat.gov.in/pages/hack-for-social-cause",
  demo:"https://drive.google.com/file/d/14X7rOB4qwmAodeaaF95S1YOx9dwb4tKK/view?usp=sharing",
  intro:"A multilingual workplace assessment that combines answers with wearable data.",
  story:["I led Team Upright and wrote the ESP32 firmware for our stress and posture screening prototype. It records pulse, skin conductance and arm motion using a MAX30102, a GSR sensor and an MPU6050. A 60-second baseline gives each session a personal reference.",
  "The 40 questions accept spoken or typed answers in English, Hindi and Kannada. Our team used MiniLM and multilingual E5 embeddings to match responses. Correct matches rose from 439 to 492 on the same 500 synthetic responses (87.8% to 98.4%). This measures answer matching only. The prototype does not diagnose health conditions.",
  "We finished among Karnataka’s top six teams at Hack for Social Cause, VBYLD 2027. In December 2026 we presented to representatives of NIT Calicut and the Government of Karnataka."]},
 {id:"intentlock",title:"IntentLock",type:"AI/ML · Software",tools:"FastAPI, Tree-sitter, Gemini",repo:"Inter-Lock",
  demo:"https://drive.google.com/file/d/1kuTgP5Trat2UEuvCdBdHFLC54TbvfwRi/view?usp=sharing",
  intro:"A policy check for AI-generated code that runs before an agent can execute it.",
  story:["I used Gemini to translate a developer’s instructions into a structured YAML policy. FastAPI passes proposed code to Tree-sitter, which turns the source into an abstract syntax tree.",
  "The checker inspects imports, function calls and network requests against the policy. It records decisions and violations with the ArmorIQ SDK so developers can review why a particular action was blocked."]},
 {id:"agora",title:"Agora-Link",type:"AI/ML · Software",tools:"scikit-learn, Flask, Node.js",repo:"agora-link-bridge",
  intro:"A payment anomaly detector for a Stripe to Ethereum testnet bridge.",
  story:["I used Isolation Forest to score transactions using three features — payment amount, wallet age and transaction frequency. A Flask API returns risk scores to a Node.js gateway.",
  "A React dashboard displays decisions stored in MongoDB. I tested the settlement flow on Sepolia using Solidity and Ethers.js, with a CSV export for reviewing the transaction log."]},
 {id:"fire",title:"FIRE EV Battery Intelligence System",type:"AI/ML · Hardware",tools:"Embedded systems, BMS, IoT",repo:"Team_Fire_EV",label:"Team repository",
  intro:"Real-time battery state estimation and anomaly detection for electric vehicles.",
  story:["Our team combined sensor data with machine learning to flag unusual battery behavior in a battery management prototype. We presented the work to C-DAC and industry reviewers at the IIIC CHRIST and VLSI System Design national challenge, finishing in the top seven."]},
 {id:"agriscan",title:"AgriScan AI",type:"AI/ML · Vision",tools:"MobileNetV3, EfficientNetV2, Grad-CAM",repo:"agriscan-ai",
  intro:"A crop disease classifier that highlights the parts of a leaf behind each prediction.",
  story:["Our team designed a 38-class pipeline using PlantVillage and PlantDoc data. It checks for blur, non-leaf images and uncertainty before returning a prediction.",
  "We compared a custom convolutional network with MobileNetV3 for edge devices and EfficientNetV2 for the cloud. Grad-CAM overlays show which regions influenced the prediction."]},
 {id:"netra",title:"Netra",type:"AI/ML · Vision",tools:"MATLAB, Computer vision, Explainable AI",repo:"netra_matlab",
  intro:"An explainable retinal image screening prototype for Smart India Hackathon 2026.",
  story:["Our project addresses the MathWorks MedTech problem statement. It estimates a diabetic retinopathy grade on a five-level scale from a fundus photograph and presents visual evidence for clinician review. It is a hackathon prototype with no claim of clinical validation."]},
 {id:"shopfloor",title:"ShopFloor Copilot",type:"AI/ML · Vision",tools:"SAM 3.1, Muse Spark, Speech recognition",repo:"shopfloor-copilot",
  intro:"A training assistant that compares a worker’s actions with a recorded demonstration.",
  story:["For the Meta Global AI Developer Hackathon, I worked on a system that turns an expert’s video into step-by-step guidance. It uses vision to check actions and spoken prompts to help a learner correct a missed step in their own language."]},
 {id:"security",title:"Cognitive Security Dashboard",type:"AI/ML · Software",tools:"FastAPI, PyTorch, MongoDB",repo:"lt-cognitive-security-dashboard",
  intro:"Password feedback and locally generated visual memory cues for an identity vault.",
  story:["At L&T EduTech I used browser-side language processing for personal information checks and a five-character hash prefix for breach lookups. I moved SD-Turbo image generation to a background task and added a PyTorch CPU fallback.",
  "I also made MongoDB writes asynchronous and compressed image data to reduce transfer delays. The repository contains the Agorax vault and administration interface."]},
 {id:"study",title:"AI Student Productivity Agent",type:"AI/ML · Software",tools:"n8n, OpenAI, Gemini, Google Sheets, Gmail",
  intro:"Six connected workflows for task management, study planning and deadline reminders.",
  story:["I built an assistant during my CSRBOX, IBM SkillsBuild and AICTE internship. A webhook receives a request, a model identifies intent, and n8n routes it to task creation, queries, due dates, completion, planning or reminders.",
  "The planner reads deadlines and priorities from Google Sheets. A background job checks every 15 minutes and sends a Gmail reminder for tasks due within the next hour."]},
 {id:"music",title:"AI Music Composer",type:"AI/ML · Software",tools:"YAMNet, MusicGen, Flask, FastAPI, Firebase",repo:"AI-Music-Composer_Infosys",
  intro:"A genre classifier and text-to-music interface built during Infosys Springboard.",
  story:["I trained a ten-genre classifier on GTZAN using YAMNet embeddings from 3- and 30-second clips. The classifier achieved 87% accuracy in our project evaluation.",
  "I served predictions with Flask, connected model generation through FastAPI and integrated Firebase authentication and library management. I also cached inference results and fixed token renewal issues."]},
 {id:"edge",title:"Edge AI Social Platform",type:"AI/ML · Software",tools:"Python, Edge AI, React",
  intro:"An accessible social platform for low-bandwidth and offline use.",
  story:["Our TechBizz team built this prototype at Presidency University with Hitachi R&D. We designed visual assistance and adaptive content delivery for people with limited connectivity and users with visual impairments."]},
 {id:"labloan",title:"LabLoan",type:"AI/ML · Software",tools:"Node.js, Fetch.ai, ASI:One",repo:"LabLoan",
  intro:"An equipment library where students can find and reserve shared project gear.",
  story:["The web application includes a borrower flow and a private lender dashboard. A Fetch.ai agent uses the same API to check availability and reserve equipment through ASI:One."]},
 {id:"evmarket",title:"EV Market Intelligence Agent",type:"AI/ML · Data",tools:"Amazon Quick Suite, Data analysis",repo:"Udacity_Market_Intelligence_Agent",
  intro:"A research agent for comparing EV charging expansion opportunities.",
  story:["I combined the Global EV Data 2024 dataset with AI-assisted web research in Amazon Quick Suite to prepare a market expansion brief for a Udacity project."]},
 {id:"nova",title:"NovaTech Revenue Intelligence",type:"Data",tools:"Data validation, Dashboard design",repo:"NovaTech_Dashboard_Submission_Udacity",
  intro:"A revenue dashboard with a documented verification process.",
  story:["For this Udacity project, I prepared a revenue dashboard for NovaTech Solutions and documented checks for completeness and data integrity alongside the submission."]},
 {id:"rto",title:"RTO Vehicle Registration Engine",type:"Software",tools:"Python, pytest",repo:"RTO-Vehicle-Registration-Fitness-and-Challan-Engine",
  intro:"A command-line system for vehicle registration, fitness, permits and traffic fines.",
  story:["The engine processes command files using the Python standard library. It handles transfers, migration, taxes, licence points and reports, with an optional pytest suite."]},
 {id:"luxe",title:"Luxe Drive",type:"Software",tools:"Node.js, Express, MySQL",repo:"car_rental_system_project",
  intro:"A role-based rental platform backed by a relational database.",
  story:["I developed this full-stack car rental application for database management coursework. The Express backend connects the browser interface to a normalized MySQL schema."]},
 {id:"pixelforge",title:"PixelForge Nexus",type:"Software",tools:"Flask, SQLAlchemy, bcrypt",
  intro:"A project management app with role-based access and protected sign-in.",
  story:["I implemented access rules in Flask, used bcrypt for password hashing and managed the application’s relational records with SQLAlchemy."]},
 {id:"learnhub",title:"LearnHub",type:"Software",tools:"Angular 21, TypeScript",repo:"Learning-and-Course-Enrollment-Platform",label:"Coursework fork",
  intro:"An Angular learning platform for browsing courses and following enrolment progress.",
  story:["This coursework repository is a fork. The platform brings the course catalogue, enrolment and progress tracking into one interface."]},
 {id:"fitness",title:"Gym Membership Manager",type:"Software",tools:"Full-stack development, Databases",repo:"L_AND_T_PROJECT_CIA-3_PROJECT_DEVELOPMENT",
  intro:"A team application for handling day-to-day gym membership operations.",
  story:["Our L&T coursework team built a web application that brings member and fitness management workflows together for gym staff."]},
 {id:"focus",title:"FocusForge",type:"Software",tools:"Web development, UI design",repo:"Task-Management-Application",
  intro:"A student planner for organizing tasks and tracking habits.",
  story:["The planner brings tasks, daily habits and progress into one view, giving students a quick way to check their workload."]},
 {id:"scopetrace",title:"ScopeTrace",type:"AI/ML · Software",tools:"Product design, Requirements analysis",
  intro:"A CodePulse 48 concept for turning vague client requests into editable project briefs.",
  story:["Team Upright’s proposal advanced to Round 2. The design links each confirmed requirement to the client’s wording, compares private developer assumptions, and ranks questions by the cost of a wrong decision. This entry describes the proposed design."]}
];

const papers = [
 {id:"industry",status:"Conference presentation",title:"Industry 4.0 Based Smart Manufacturing System with Real-Time Analytics and Remote Production Control",meta:"IEEE AISIGHSD 2026 · Centurion University",
  body:"I co-authored and presented this paper in collaboration with Centurion University. We linked a simulated Factory I/O production line and a CODESYS controller to Python over OPC UA. Node-RED displayed live data and Telegram carried alerts and remote commands. All 50 simulated batches triggered alerts, with a mean response time of 1.15 seconds.",link:"https://www.aisigh-sd.co.in/",label:"Conference website"},
 {id:"rag",status:"Completed study",title:"Multi-agent retrieval and hallucination detection",meta:"LangGraph · ChromaDB · Retrieval-augmented generation",
  body:"I built a four-agent pipeline that rewrites questions, retrieves documents, generates an answer and checks each sentence against the retrieved evidence. I compared five configurations on a 60-question SQuAD 2.0 pilot and worked with HaluEval and RAGTruth for evaluation.",repo:"reserch-multi-agent-for-hassulination"},
 {id:"thermal",status:"In progress",title:"Contactless vital signs from thermal video",meta:"Thermal imaging · Signal processing · Regression",
  body:"I’m studying how thermal video can capture breathing patterns and forehead temperature changes, with pulse estimation as a further research question. I compared seven methods on 74 development clips. Combining spectral estimates and ridge regression gave a mean absolute error of 1.81 breaths per minute against provisional reference counts. The reference counts are provisional and the system has no clinical validation.",repo:"Thermal-fever-RR"},
 {id:"wearable",status:"In progress",title:"Wearable AI for stress monitoring among women faculty",meta:"NIMHANS, Bengaluru · Wearable sensing",
  body:"I’m developing a wristband and feedback system in collaboration with a neurologist at NIMHANS. The study explores how wearable signals could inform personal stress monitoring and support suggestions for women faculty members."},
 {id:"gesture",status:"In progress",title:"Deep learning for hand gesture recognition in automotive digital twins",meta:"Computer vision · Automotive interfaces",
  body:"I’m investigating how a camera-based recognition model can translate hand movements into vehicle interface commands. A digital twin lets us study the response of a virtual interface before moving to in-vehicle tests."},
 {id:"regression",status:"In progress",title:"AI-assisted cross-device regression testing",meta:"Software testing · Automotive infotainment",
  body:"I’m studying how AI can help identify changes in interface behavior across devices and software releases, particularly in automotive infotainment systems where the same interaction may look different on different displays."}
];

const jobs = [
 ["May – Jun 2026","NSP","Automation Engineer (AI/ML)","I simulated production lines in Factory I/O and programmed PLC logic with CODESYS to study predictive automation.","industry"],
 ["Apr – May 2026","L&T EduTech","Cybersecurity Intern","I built browser-side password checks and moved image generation to a FastAPI background task with a CPU fallback.","security"],
 ["Mar – Apr 2026","CSRBOX · IBM SkillsBuild · AICTE","AI Strategy & Business Intelligence Intern","I connected six n8n workflows to OpenAI, Gemini, Google Sheets and Gmail to help students plan their studies.","study"],
 ["Sep – Nov 2025","Infosys Springboard","Machine Learning & Full-Stack Engineer Intern · Virtual","I trained a ten-genre classifier with YAMNet embeddings, then served predictions and integrated a generation API.","music"],
 ["Aug 2024 – Apr 2025","Vennture","Agency Manager","I coordinated agency operations, client relationships and creative direction across projects."],
 ["Mar 2021 – Apr 2025","Freelance","Graphic Designer & Video Editor","I designed graphics and edited videos for clients, from the first brief to final delivery."]
];

const skills = [
 ["Languages & foundations","Python, SQL, JavaScript, TypeScript, Java, C, Solidity, data structures, algorithms, object-oriented programming, databases and operating systems."],
 ["Machine learning","PyTorch, TensorFlow, scikit-learn, NumPy, pandas, deep learning, computer vision, NLP, feature extraction, anomaly detection and model evaluation."],
 ["Generative AI","LLMs, retrieval-augmented generation, embeddings, vector search, LangGraph, ChromaDB, OpenAI, Gemini, YAMNet, MusicGen and n8n."],
 ["Web & data","FastAPI, Flask, Node.js, Express, REST APIs, React, Next.js, Angular, Tailwind CSS, Bootstrap, HTML, CSS, MySQL, MongoDB, SQLAlchemy and Firebase."],
 ["Hardware & automation","ESP32, IoT, embedded systems, battery management, Factory I/O, PLCs, CODESYS, OPC UA and Node-RED."],
 ["Platforms & tools","AWS, Google AI Studio, Docker, Git, GitHub, pytest, Jupyter, VS Code, Tree-sitter, ArmorIQ, Stripe, Ethers.js and Remix IDE."]
];
const courses = [
 ["AWS Certified AI Practitioner","Earned 20 August 2026 · Valid through 20 August 2029. AWS AI Practitioner Challenge, Udacity AWS AI & ML Scholars Program.","https://aws.amazon.com/certification/certified-ai-practitioner/"],
 ["L&T EduTech","Front-End UI and UX Developer and Advanced JavaScript Frontend Frameworks (Angular), both A+. Additional training in React, Node.js and Express."],
 ["Infosys Springboard","Computer Vision 101, Generative AI Unleashing, Prelude, Introduction to AI, Deep Learning for Developers and Introduction to OpenAI GPT Models."],
 ["Google AI Studio","Build & Deploy Apps with Google AI Studio and Multilingual AI Speech App with Vibe Coding."]
];
const honors = [
 ["VBYLD 2026 · Young Leader","I presented a roadmap for semiconductor manufacturing in India to the Prime Minister of India at the Viksit Bharat Young Leaders Dialogue at Bharat Mandapam, New Delhi.","https://www.pib.gov.in/PressReleasePage.aspx?PRID=2213973&lang=1&reg=3"],
 ["VBYLD 2027 · Karnataka top six","I led Team Upright at Hack for Social Cause and presented ErgoCare AI to NIT Calicut and Government of Karnataka representatives.","#ergocare"],
 ["Millennium Fellowship 2026 · Campus Director","I co-led the CHRIST University cohort of the social impact program run by United Nations Academic Impact and Millennium Campus Network.","https://www.millenniumfellows.org/"],
 ["Google Student Ambassador","Since May 2026, I’ve organized campus workshops and community sessions on developer tools."],
 ["Salesforce Trainer · AI Accelerate 2026","Since August 2026, I’ve taught AI concepts, Data Cloud and Salesforce development through CHRIST University’s Centre for AI."],
 ["IEEE Tech Summit 2025 · Student panelist","I joined an industry discussion on emerging technologies and the future of 6G."],
 ["Hackathons & community","I competed in NASA Space Apps, took part in Unbound Creativity with Trae and built projects at TechBizz and the national EV Battery Intelligence Challenge."]
];
const photos = [
 ["photo4.jpg","Bharat Mandapam, New Delhi","Harshdeep at the Viksit Bharat Young Leaders Dialogue 2026","72% 54%"],
 ["photo3.jpg","Viksit Bharat Exhibition","Harshdeep by the exhibition entrance","32% 50%"],
 ["photo5.png","VBYLD 2026, New Delhi","Harshdeep outside Bharat Mandapam","50% 60%"],
 ["journey-ieee.jpg","IEEE Tech Summit 2025","Harshdeep speaking into a microphone on the panel","50% 35%"],
 ["journey-ev.jpg","EV Battery Intelligence Challenge","Harshdeep presenting FIRE EV","50% 50%"],
 ["journey-nasa.jpg","NASA Space Apps Challenge","The team working side by side at the hackathon","65% 50%"],
 ["journey-techbiz.jpg","TechBizz, Presidency University","The hackathon team posing for a photo","50% 50%"]
];
