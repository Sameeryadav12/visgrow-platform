/**
 * Central place for values Visgrow will want to change without touching layout.
 * Replace MASTERCLASS_YOUTUBE_ID with the unlisted YouTube video ID once
 * Mustafa uploads the masterclass. The ID is the part after "v=" in the URL,
 * e.g. https://www.youtube.com/watch?v=dQw4w9WgXcQ  ->  "dQw4w9WgXcQ"
 */
export const MASTERCLASS_YOUTUBE_ID = "";

/**
 * A manual "stop selling the Accelerator" switch. Leave it false.
 *
 * The Accelerator opens for sale by itself the moment all 14 days are
 * published with a video (see getReadyDayCount), and shows "Coming soon"
 * until then. Set this to true only to pause sales even when it is ready.
 */
export const ACCELERATOR_COMING_SOON = false;

export const contact = {
  phone: "1300 891 365",
  phoneHref: "tel:1300891365",
  email: "admin@visgrow.com.au",
  address: "45 Pirie Street, Adelaide SA",
};

export const masterclassChapters = [
  "Why your current job search strategy isn't working",
  "The hidden job market — and how to actually reach it",
  "Resume mistakes that get you auto-rejected before a human reads it",
  "Building a LinkedIn profile recruiters engage with",
  "The 30-second pitch that makes people remember you",
  "How international students get hired without PR",
  "Interview answers that don't sound rehearsed",
  "What to do in the first week after watching this",
];
