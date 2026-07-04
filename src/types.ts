export interface Word {
  id: string;
  word: string;
  phonetic: string;
  partOfSpeech: string; // 'Noun', 'Adj', 'Verb', etc.
  meaning: string;
  exampleSentence: string;
  translation: string;
  isBookmarked?: boolean;
}

export interface QuizQuestion {
  id: string;
  sentenceBefore: string;
  sentenceAfter: string;
  blankWord: string;
  options: string[];
  category: string;
  explanation: string;
  hint: string;
}

export interface ReviewItem {
  id: string;
  category: 'Grammar' | 'Vocabulary';
  title: string;
  sentenceWithBlank?: string;
  wrongAnswer: string;
  correctAnswer: string;
  explanation: string;
  missedWhen: string;
}

export interface AIAnalysisResult {
  score: number;
  feedbackTitle: string;
  feedbackMessage: string;
  suggestedCorrection: string;
  notes: Array<{ title: string; description: string }>;
  isMock?: boolean;
}
