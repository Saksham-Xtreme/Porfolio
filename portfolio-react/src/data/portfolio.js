export const PROJECTS = [
  {
    id: 1,
    title: "LinkUp – Real-Time Video Call & Chat",
    desc: "Real-time communication platform supporting 1:1 video calls and messaging using WebRTC peer-to-peer connections. Features Google OAuth login, JWT-based authentication, Socket.IO signaling, and persistent chat with MongoDB.",
    tags: ["React", "Node.js", "Express", "MongoDB", "WebRTC", "Socket.IO", "JWT", "Google OAuth"],
    demo: "https://link-up-sak.vercel.app/",
    github: "https://github.com/Saksham-Xtreme/LinkUp",
  },
  {
    id: 2,
    title: "Basera – Property Listing Platform",
    desc: "Full-stack property listing platform where users can create listings, upload images with Cloudinary, add reviews, and simulate bookings using a RESTful MVC architecture.",
    tags: ["Node.js", "Express", "MongoDB", "EJS", "Cloudinary"],
    demo: "https://basera-tijc.onrender.com/",
    github: "https://github.com/Saksham-Xtreme/Basera",
  },
  {
    id: 3,
    title: "PUBLIC THREAD – CRUD Chat Application",
    desc: "Full-stack chat application using Node.js, Express.js, MongoDB. Built REST APIs and implemented Create, Read, Update, Delete operations.",
    tags: ["Node.js", "Express", "MongoDB", "REST API"],
    demo: "https://publicthread.onrender.com/chats",
    github: "https://github.com/Saksham-Xtreme/YOUR_PUBLIC_THREAD",
  },
  {
    id: 4,
    title: "JaanRaksha – Emergency Response System",
    desc: "Real-time emergency response web application using Firebase Authentication and Realtime Database. Implemented role-based access for citizens, responders, and administrators.",
    tags: ["React", "Firebase", "Realtime DB", "Authentication"],
    demo: "https://jaan-raksha-firebase-4w5s2nymm-sakshams-projects-2387838f.vercel.app/",
    github: "https://github.com/Saksham-Xtreme/JaanRaksha_Firebase",
  }
];
export const SKILLS = {
  Frontend: [
    { name: "React ", level: 89 },
    { name: "HTML", level: 88 },
    { name: "CSS / Tailwind CSS", level: 92 },
    { name: "Javascript", level: 91 },
  ],
  Backend: [
    { name: "Node.js ", level: 90 },
    { name: "Express", level: 82 },
    { name: "REST API Design", level: 93 },
  ],
  Database: [
    { name: "MongoDB", level: 88 },
    { name: "MySQL", level: 81 },
  ],
  Deployment: [
    { name: "Render", level: 87 },
    { name: "Vercel", level: 93 },
  ],
};
export const TERMINAL_RESPONSES = {

  help: `
Available commands:

whoami      — identity
education   — education info
skills      — technical skills
projects    — list projects
contact     — contact info

github      — open GitHub
linkedin    — open LinkedIn
resume      — open resume

hello       — greeting
jarvis      — summon assistant
coffee      — increase energy
motivate    — motivation
joke        — random joke
system      — system information
date        — current system date
sudo hire   — special command

clear       — clear terminal
`,

  whoami: `
┌──────────────────────────────┐
│ Saksham Tripathi             │
│ Full Stack Developer         │
│ MERN Stack • Web Security    │
│ React • Node • MongoDB       │
└──────────────────────────────┘

Status: Available for hire
Location: India
`,

  education: `
B.Tech Computer Science Engineering
Noida Institute of Engineering and Technology
CGPA: 7.53
Duration: 2024 – 2028
`,

  skills: `
Frontend:
React, JavaScript, Tailwind, HTML, CSS

Backend:
Node.js, Express.js

Database:
MongoDB, MySQL, Firebase

Languages:
C++, Python, C

Tools:
Git, GitHub, Vercel, VS Code
`,

  projects: `
Projects:

1. JaanRaksha – Emergency Response System
   Stack: React, Firebase

2. PUBLIC THREAD – CRUD Chat Application
   Stack: Node.js, Express, MongoDB

Use GitHub command to view source code.
`,

  contact: `
Email: shivbhau2108@gmail.com
GitHub: github.com/Saksham-Xtreme
LinkedIn: linkedin.com/in/saksham-tripathi-7b25b0330

Response time: < 24 hours
`,

  hello: `
Hello 👋
Welcome to SakshamOS.

Type "help" to see available commands.
`,

  jarvis: `
Jarvis initialized.

How can I assist you, Saksham?
`,

  coffee: `
☕ Coffee brewed successfully.

Energy level: 100%
Productivity boost activated.
`,

  motivate: `
You are one commit away from success.

Keep building.
`,

  system: `
System Information:

OS: SakshamOS v1.0
Kernel: React + Framer Motion
Architecture: MERN Stack
Status: Fully Operational
Security: Enabled
`,

  date: () => {
    return new Date().toString();
  },

  "sudo hire": `
Permission granted.

Initializing hiring protocol...

Offer letter ready.
Welcome aboard.
`,

  joke: () => {
    const jokes = [
      "Why do programmers prefer dark mode? Because light attracts bugs.",
      "There are only 10 types of people: those who understand binary and those who don't.",
      "I don't always test my code, but when I do, I do it in production.",
      "Debugging: Removing needles from the haystack.",
      "Programmer: A machine that turns coffee into code."
    ];
    return jokes[Math.floor(Math.random() * jokes.length)];
  },

  github: () => {
    window.open("https://github.com/Saksham-Xtreme", "_blank");
    return "Opening GitHub profile...";
  },

  linkedin: () => {
    window.open(
      "https://linkedin.com/in/saksham-tripathi-7b25b0330",
      "_blank"
    );
    return "Opening LinkedIn profile...";
  },

  resume: () => {
    window.open("/Saksham_Instep_Resume.pdf", "_blank");
    return "Opening resume...";
  }

};


export const PALETTE = {
  sage: "#CCD5AE", cream1: "#E9EDC9", cream2: "#FEFAE0", peach: "#FAEDCD", tan: "#D4A373", olive: "#56633F", ink: "#2F261D", accent: "#7A4E26",
};

export const APP_ITEMS = [
  { id: "about", label: "About Me", icon: "profile" },
  { id: "projects", label: "Projects", icon: "finder" },
  { id: "skills", label: "Skills", icon: "skills" },
  { id: "contact", label: "Contact", icon: "mail" },
  { id: "resume", label: "Resume", icon: "document" },
  { id: "terminal", label: "Terminal", icon: "terminal" },
];

export const SKILL_GROUPS = {
  Frontend: ["React", "HTML", "CSS / Tailwind CSS", "Javascript"],
  Backend: ["Node.js", "Express", "REST API Design", "WebRTC", "Socket.IO", "JWT", "Google OAuth"],
  Database: ["MongoDB", "MySQL", "SQL", "Firebase", "Realtime DB"],
  Languages: ["C++", "C", "Python"],
  Tools: ["Git", "GitHub", "VS Code", "EJS", "Cloudinary", "Authentication"],
  Deployment: ["Render", "Vercel"],
};
