/**
 * Sales copy for the skills modules, sold one at a time.
 *
 * Each follows the same pattern: the pain, why it matters, the benefits, what
 * ignoring it costs, and what changes. The module titles and "what it covers"
 * come from academy-modules.ts. This file only adds the selling.
 *
 * It seeds the Short courses collection once. After that everything is edited
 * in the admin, and nothing here overrides what Mustafa has saved.
 */

export const SKILLS_COURSE_PRICE = "$150";

type Copy = {
  tagline: string;
  pain: string;
  why: string;
  benefits: string[];
  consequences: string[];
  results: string;
};

export const skillsCopy: Record<string, Copy> = {
  "Positive Attitude & Mindset": {
    tagline: "Stay steady, positive and hireable when things get hard.",
    pain: "You walk into work or interviews carrying last week's rejection, and it shows. Your words come out flat, defensive or apologetic, and you can feel people pulling back.",
    why: "Attitude is the first thing people notice and the last thing they forget. Managers hire and promote the person who makes a hard day easier.",
    benefits: ["Reset your thinking quickly after a setback", "Use language that builds trust instead of doubt", "Stay calm and constructive under pressure"],
    consequences: ["You get labelled negative before you've shown your skills", "Small setbacks snowball into lost momentum", "Teams quietly stop including you"],
    results: "People who change how they frame problems change how others respond to them. Within a few weeks the same situations start going differently.",
  },
  "Communication Skills": {
    tagline: "Say it clearly, listen properly, and stop being misunderstood.",
    pain: "You know what you mean, but it lands wrong. Emails get misread, meetings go in circles, and you leave conversations thinking of what you should have said.",
    why: "Almost every workplace problem is a communication problem. Clear communicators get trusted with bigger work.",
    benefits: ["Ask questions that get real answers", "Listen so people feel heard", "Speak with calm confidence, even as an introvert"],
    consequences: ["Misunderstandings cost you time and credibility", "Your good ideas go unheard", "Quieter strengths are overlooked at review time"],
    results: "You learn a small set of habits you can use in your very next conversation, and people begin to respond differently almost straight away.",
  },
  "Problem-Solving & Critical Thinking": {
    tagline: "Turn a messy problem into a clear decision you can explain.",
    pain: "A problem lands on your desk, everyone is waiting, and you either freeze or jump to the first idea. Then you can't explain why you chose it.",
    why: "Employers pay for people who make good decisions without being told every step.",
    benefits: ["Break a problem into parts you can act on", "Weigh evidence instead of guessing", "Explain your decision with confidence"],
    consequences: ["You're handed only simple tasks", "Rushed decisions create rework", "Interview scenario questions trip you up"],
    results: "You'll have a repeatable way to approach any problem, and you'll use it in interviews as well as on the job.",
  },
  "Teamwork & Collaboration": {
    tagline: "Work well with people who aren't like you.",
    pain: "Group work is stressful. Someone doesn't pull their weight, someone takes over, and you're unsure how to raise it without creating a problem.",
    why: "Nearly every role depends on working with others. Teams keep people who make everyone around them better.",
    benefits: ["Agree roles and expectations early", "Give and receive feedback without friction", "Resolve conflict before it spreads"],
    consequences: ["Small disagreements turn into lasting resentment", "You're seen as hard to work with", "You miss out on the projects that get noticed"],
    results: "You'll know exactly what to say when a team gets stuck, and you'll be the person others want to work with.",
  },
  "Adaptability & Initiative": {
    tagline: "Be the person who gets on with it when plans change.",
    pain: "Priorities shift, you wait to be told what to do, and you feel behind in a new role while everyone else seems to know the rules.",
    why: "Workplaces change constantly. The people who adapt and act without being asked are the ones who get opportunities.",
    benefits: ["Keep momentum when priorities change", "Spot what needs doing and do it", "Learn quickly and ask for help at the right time"],
    consequences: ["You're seen as someone who needs managing", "You stall every time the plan changes", "Others get the stretch work"],
    results: "You start to see where you can help before anyone asks, and your manager notices.",
  },
  "Time & Priority Management": {
    tagline: "Know what matters most and deliver it reliably.",
    pain: "Everything feels urgent. You work hard, yet deadlines slip and you end the day unsure what you actually finished.",
    why: "Reliability is what makes a new hire dependable. It is built on how you choose and protect your time.",
    benefits: ["Decide what matters most each day", "Protect your focus from interruptions", "Deliver on time without burning out"],
    consequences: ["Missed deadlines damage your reputation", "You burn out doing the wrong things", "You're passed over for responsibility"],
    results: "You'll leave with a simple weekly routine that keeps you on top of your work, starting from the first week.",
  },
  "Outer Impact & Presence": {
    tagline: "Make a strong first impression before you say a word.",
    pain: "You feel nervous walking into a room, and you suspect people form a view of you in the first few seconds that you can't undo.",
    why: "Posture, eye contact and how you listen shape how your words are received.",
    benefits: ["Carry yourself with calm confidence", "Use eye contact and gesture well", "Read the room and adjust"],
    consequences: ["Strong skills are overlooked because you seem unsure", "Interviewers form the wrong impression", "You blend into the background"],
    results: "A few practical changes make you look and feel more confident, in interviews, meetings and networking.",
  },
  "Conversation & High-Impact Personality": {
    tagline: "Small talk, rapport and the art of being memorable.",
    pain: "You dread the networking coffee, the team lunch, the quiet lift ride. Conversation dries up and you feel forgettable.",
    why: "Opportunities come through people. Those who build rapport quickly are remembered and recommended.",
    benefits: ["Start and keep a conversation going", "Find common ground quickly", "Show enthusiasm with specifics"],
    consequences: ["You're overlooked in favour of people who connect", "Networking feels like a chore", "Job leads never reach you"],
    results: "Conversation becomes a skill you can practise, not a personality trait you either have or don't.",
  },
  "Personality Awareness & NLP": {
    tagline: "Understand how you're wired, and how to work with people who aren't.",
    pain: "You clash with certain people and can't see why. You aren't sure which roles actually suit you.",
    why: "Self-awareness shapes the careers you choose and the relationships you build.",
    benefits: ["Understand your strengths and blind spots", "Build rapport with very different people", "Choose roles that fit how you work"],
    consequences: ["You keep landing in jobs that drain you", "Avoidable conflicts repeat", "You struggle to explain who you are at interview"],
    results: "You'll understand yourself better and communicate with people unlike you with far less friction.",
  },
  "Goal Setting & the GROW Model": {
    tagline: "Turn 'I want a better job' into a plan you'll follow.",
    pain: "You know you want more, but goals stay vague. You start strong, drift, and end the year in the same place.",
    why: "A clear goal and plan beat motivation alone. GROW gives you a simple structure to use for any goal.",
    benefits: ["Set goals that are specific and honest", "See your options and choose one", "Commit to the next step and follow through"],
    consequences: ["Another year passes without progress", "Effort is scattered across too many things", "You wait for the right moment that never arrives"],
    results: "You finish with a written plan for one real goal and the next action to take this week.",
  },
  "Personal Branding": {
    tagline: "Be known for something, and say it consistently.",
    pain: "When someone asks what you do, you give a vague answer. Online you look like everyone else.",
    why: "Employers choose the candidate they can describe in a sentence. A clear brand makes you easy to remember and recommend.",
    benefits: ["Decide what you want to be known for", "Keep your message consistent across profiles", "Stand out for the right reasons"],
    consequences: ["You blend in with every other applicant", "People can't recommend you for what they can't describe", "Your profile says nothing about you"],
    results: "You'll have a clear, honest statement of what you offer, and a profile that supports it.",
  },
  "The 30-Second Elevator Pitch": {
    tagline: "Introduce yourself clearly in the time it takes to ride a lift.",
    pain: "'So, tell me about yourself.' You ramble, undersell or freeze. The moment passes.",
    why: "You'll be asked this at interviews, events and in the corridor. A good answer opens doors.",
    benefits: ["Build a short, confident introduction", "Adapt it for different audiences", "Deliver it naturally, not rehearsed"],
    consequences: ["You waste your best chance to be remembered", "Recruiters can't tell what you do", "You avoid networking because you're unprepared"],
    results: "You'll have a pitch you can say comfortably, in about 30 seconds, to anyone.",
  },
  "Resume & LinkedIn": {
    tagline: "A resume and profile that get read, not filtered out.",
    pain: "You send application after application and hear nothing. You suspect your resume is the reason, but you're not sure what's wrong.",
    why: "Your resume and LinkedIn are read before you ever speak to anyone. They decide whether you get the chance.",
    benefits: ["Structure a resume that's easy to scan", "Write achievements, not just duties", "Make your LinkedIn work while you sleep"],
    consequences: ["Applications are filtered out unseen", "Recruiters pass over your profile", "You keep applying without learning why it isn't working"],
    results: "You'll have a rewritten resume and profile you can send out with confidence.",
  },
  "Cover Letters": {
    tagline: "Say why you, why them, in one page they'll actually read.",
    pain: "Cover letters feel like a chore. You write something generic, and it reads like every other one.",
    why: "A strong cover letter can separate you from equally qualified applicants.",
    benefits: ["Open with something worth reading", "Connect your experience to their need", "Close with a clear next step"],
    consequences: ["Your application looks like everyone else's", "Employers can't see your motivation", "You skip the letter and lose the edge"],
    results: "You'll write a tailored cover letter in a fraction of the time, using a structure you can reuse.",
  },
  "Interview Preparation": {
    tagline: "Answer with substance and walk in prepared.",
    pain: "You get the interview, then freeze, ramble or give answers that sound rehearsed. You leave knowing it could have gone better.",
    why: "The interview is where most offers are won or lost. Preparation is the difference.",
    benefits: ["Prepare stories that prove your skills", "Handle difficult questions calmly", "Ask questions that show you're serious"],
    consequences: ["You lose offers to less qualified but better prepared people", "Nerves take over", "You keep repeating the same mistakes"],
    results: "You'll walk into interviews with a plan and answers you can adapt on the spot.",
  },
  "Networking & the Hidden Job Market": {
    tagline: "Reach the jobs that never get advertised.",
    pain: "You apply online and compete with hundreds. You suspect many roles are filled through people, and you don't know how to get in.",
    why: "Many opportunities come through conversations. Networking is a skill that can be learned.",
    benefits: ["Reach out without feeling awkward", "Have useful conversations with people in your field", "Build relationships that lead to opportunities"],
    consequences: ["You compete in the most crowded part of the market", "Opportunities pass you by", "You stay invisible to the people who hire"],
    results: "You'll have a simple outreach approach and a short list of people to contact this week.",
  },
  "Market & Industry Research": {
    tagline: "Know the industry before you walk in.",
    pain: "You apply broadly because you don't really know which companies or roles suit you. In interviews you can't talk about the industry with confidence.",
    why: "Informed candidates look serious and choose better. Research is what turns a guess into a target.",
    benefits: ["Find the companies and roles that suit you", "Understand trends in your industry", "Talk about the industry like an insider"],
    consequences: ["Scattered applications waste time", "Interviewers see you haven't done your homework", "You miss the roles that fit you best"],
    results: "You'll build a focused target list and be able to explain why each company is on it.",
  },
};
