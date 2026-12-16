export interface Course {
  slug: string;
  title: string;
  description: string;
  category: string;
  level: string;
  ages: string[];
  languages: string[];
  formats: string[];
  status: "launch" | "conditional" | "planned";
  objective: string;
  prerequisite: string;
  syllabus: string[];
  method: string;
  duration: string;
}
export interface CatalogueProvider {
  list(): Promise<Course[]>;
}
const common = {
  ages: ["Children", "Adults"],
  languages: ["English", "Arabic", "Urdu"],
  formats: ["Private", "Group"],
  duration: "Pace and lesson length to be agreed after assessment.",
};
const records: Course[] = [
  {
    ...common,
    slug: "noorani-qaida",
    title: "Noorani Qaida",
    category: "Reading",
    description: "Recognize Arabic letters and sound out your first words.",
    level: "Beginner",
    status: "launch",
    objective: "Read simple joined words with short vowels.",
    prerequisite: "No prior reading experience.",
    syllabus: [
      "Letter shapes and sounds",
      "Short vowels and joined letters",
      "Blending and reading words",
    ],
    method: "Listen to one sound, repeat it and use it in a short word.",
  },
  {
    ...common,
    slug: "quran-nazra",
    title: "Quran Nazra",
    category: "Reading",
    description: "Build fluency and confidence reading the Quran aloud.",
    level: "Elementary",
    status: "launch",
    objective: "Read connected passages with fewer pauses.",
    prerequisite: "Recognize joined Arabic letters and vowel marks.",
    syllabus: ["Word recognition", "Guided reading", "Independent recitation"],
    method:
      "Alternate model reading with short passages and individual corrections.",
  },
  {
    ...common,
    slug: "tajweed",
    title: "Tajweed",
    category: "Recitation",
    description: "Refine pronunciation and rhythm through guided recitation.",
    level: "Intermediate",
    status: "launch",
    objective: "Apply introductory recitation rules while reading.",
    prerequisite: "Read short passages independently.",
    syllabus: [
      "Articulation points",
      "Lengthening sounds",
      "Pausing and resuming",
    ],
    method:
      "Compare sounds, practice with a teacher and revisit difficult passages.",
  },
  {
    ...common,
    slug: "hifz",
    title: "Hifz",
    category: "Memorization",
    description: "Balance new memorization with a steady revision routine.",
    level: "Advanced",
    formats: ["Private"],
    status: "conditional",
    objective: "Develop accurate recall with a sustainable daily routine.",
    prerequisite: "Fluent reading and an assessment of readiness.",
    syllabus: [
      "Revision planning",
      "Short memorization assignments",
      "Cumulative recall",
    ],
    method:
      "Recite from memory, correct slips and review previously learned passages.",
  },
  {
    ...common,
    slug: "arabic-foundations",
    title: "Arabic Foundations",
    category: "Arabic",
    description: "Explore everyday vocabulary and simple sentences.",
    level: "Beginner",
    languages: [],
    formats: [],
    status: "planned",
    objective: "Recognize familiar words in simple sentences.",
    prerequisite: "To be confirmed.",
    syllabus: ["Greetings", "Everyday nouns", "Short sentences"],
    method: "Guided listening and paired practice.",
  },
];
export const catalogue: CatalogueProvider = {
  async list() {
    return records;
  },
};
export const availability = (course: Course) =>
  course.status === "launch"
    ? "Available to explore"
    : course.status === "conditional"
      ? "Subject to teacher availability and academic readiness"
      : "Coming soon";
