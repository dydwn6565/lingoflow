import { Word, QuizQuestion, ReviewItem } from "./types";

export const INITIAL_WORDS: Word[] = [
  {
    id: "1",
    word: "Serendipity",
    phonetic: "/ˌser.ənˈdɪp.ə.t̬i/",
    partOfSpeech: "Noun",
    meaning: "The occurrence of events by chance in a happy way.",
    exampleSentence: "Finding that quaint little cafe was pure serendipity.",
    translation: "Descubrimiento afortunado",
    isBookmarked: false
  },
  {
    id: "2",
    word: "Ephemeral",
    phonetic: "/ɪˈfem.ɚ.əl/",
    partOfSpeech: "Adj",
    meaning: "Lasting for a very short time.",
    exampleSentence: "Fame in the world of pop music is largely ephemeral.",
    translation: "Efímero",
    isBookmarked: false
  },
  {
    id: "3",
    word: "Ubiquitous",
    phonetic: "/juːˈbɪk.wə.t̬əs/",
    partOfSpeech: "Adj",
    meaning: "Seeming to be everywhere.",
    exampleSentence: "Mobile phones have become ubiquitous.",
    translation: "Ubicuo",
    isBookmarked: true
  },
  {
    id: "4",
    word: "Undaunted",
    phonetic: "/ʌnˈdɔːntɪd/",
    partOfSpeech: "Adj",
    meaning: "Not intimidated or discouraged by difficulty, danger, or disappointment.",
    exampleSentence: "The climbers remained undaunted by the harsh weather conditions.",
    translation: "Intrépido / Inmutable",
    isBookmarked: false
  },
  {
    id: "5",
    word: "Resilient",
    phonetic: "[rɪˈzɪliənt]",
    partOfSpeech: "Adjective",
    meaning: "Able to withstand or recover quickly from difficult conditions.",
    exampleSentence: "Babies are generally far more resilient than new parents realize.",
    translation: "Resiliente",
    isBookmarked: true
  },
  {
    id: "6",
    word: "Tenacious",
    phonetic: "/təˈneɪ.ʃəs/",
    partOfSpeech: "Adj",
    meaning: "Tending to keep a firm hold of something; clinging or adhering closely.",
    exampleSentence: "Her tenacious grip on her dreams helped her overcome all obstacles.",
    translation: "Tenaz",
    isBookmarked: false
  },
  {
    id: "7",
    word: "Persevere",
    phonetic: "/ˌpɜː.sɪˈvɪə/",
    partOfSpeech: "Verb",
    meaning: "Continue in a course of action even in the face of difficulty.",
    exampleSentence: "If you persevere with your studies, you will eventually master the language.",
    translation: "Perseverar",
    isBookmarked: false
  },
  {
    id: "8",
    word: "Audacious",
    phonetic: "/ɔːˈdeɪ.ʃəs/",
    partOfSpeech: "Adj",
    meaning: "Showing a willingness to take surprisingly bold risks.",
    exampleSentence: "He made an audacious decision to quit his job and travel the world.",
    translation: "Audaz",
    isBookmarked: false
  }
];

export const INITIAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    sentenceBefore: "The beauty of the cherry blossoms is ",
    sentenceAfter: ", lasting only a few short weeks.",
    blankWord: "ephemeral",
    options: ["ubiquitous", "ephemeral", "tenacious", "audacious"],
    category: "Vocabulary",
    explanation: "Ephemeral means lasting for a very short time, which fits the fleeting nature of cherry blossoms.",
    hint: "Think of something that is beautiful but disappears very quickly."
  },
  {
    id: "q2",
    sentenceBefore: "It was pure ",
    sentenceAfter: " that we ran into each other in Paris after ten years.",
    blankWord: "serendipity",
    options: ["serendipity", "adversity", "tenacity", "audacity"],
    category: "Vocabulary",
    explanation: "Serendipity is the occurrence of happy events by pure chance.",
    hint: "Think about lucky coincidences or unexpected pleasant encounters."
  },
  {
    id: "q3",
    sentenceBefore: "Since smartphones were invented, they have become ",
    sentenceAfter: " in modern offices.",
    blankWord: "ubiquitous",
    options: ["ephemeral", "ubiquitous", "undaunted", "vibrant"],
    category: "Vocabulary",
    explanation: "Ubiquitous means seeming to be everywhere at once.",
    hint: "What word describes something that is so common you see it everywhere?"
  },
  {
    id: "q4",
    sentenceBefore: "Despite the freezing winds, the explorers walked on ",
    sentenceAfter: " toward the South Pole.",
    blankWord: "undaunted",
    options: ["fragile", "undaunted", "passive", "ephemeral"],
    category: "Vocabulary",
    explanation: "Undaunted means not discouraged or intimidated by danger or difficulty.",
    hint: "Which word means remaining brave and focused despite major hardships?"
  },
  {
    id: "q5",
    sentenceBefore: "She has a ",
    sentenceAfter: " personality, always bouncing back from difficulties.",
    blankWord: "resilient",
    options: ["fragile", "resilient", "passive", "vibrant"],
    category: "Vocabulary",
    explanation: "Resilient means able to withstand or recover quickly from difficult conditions, or 'bouncing back' like a spring.",
    hint: "Think about materials or minds that return to their original shape after being stretched or compressed."
  },
  {
    id: "q6",
    sentenceBefore: "The military executed an ",
    sentenceAfter: " plan to rescue the captives under the cover of darkness.",
    blankWord: "audacious",
    options: ["audacious", "ephemeral", "passive", "fragile"],
    category: "Vocabulary",
    explanation: "Audacious describes taking extremely bold risks with confidence.",
    hint: "Think about taking surprisingly daring, brave, or risky actions."
  }
];

export const INITIAL_REVIEWS: ReviewItem[] = [
  {
    id: "r1",
    category: "Grammar",
    title: "Fill in the blank:",
    sentenceWithBlank: "Je [blank] au cinéma.",
    wrongAnswer: "a allé",
    correctAnswer: "suis allé",
    explanation: "In French, the verb 'aller' (to go) uses the auxiliary verb 'être' instead of 'avoir' for the passé composé. Therefore, 'Je suis allé' is correct, whereas 'Je l'ai' is incorrect.",
    missedWhen: "Missed yesterday"
  },
  {
    id: "r2",
    category: "Vocabulary",
    title: "Translate to English:",
    sentenceWithBlank: "La biblioteca",
    wrongAnswer: "The bookstore",
    correctAnswer: "The library",
    explanation: "While 'biblioteca' sounds like 'bookstore' (a false friend), 'biblioteca' actually translates to 'library'. 'Bookstore' translates to 'la librería'.",
    missedWhen: "Missed 2 days ago"
  }
];

// Seed contribution squares for streak visualization
export const STREAK_SQUARES = Array.from({ length: 28 }, (_, i) => {
  // Patterned layout resembling a language learner's consistent study logs
  const levels = [2, 0, 3, 4, 3, 1, 4, 3, 2, 4, 3, 0, 2, 4, 3, 1, 2, 4, 0, 3, 4, 2, 3, 4, 1, 2, 3, 4];
  return levels[i % levels.length];
});
