import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  GraduationCap,
  Flame,
  Search,
  Check,
  X,
  XCircle,
  Play,
  Volume2,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Plus,
  Edit2,
  Trash2,
  Sparkles,
  RotateCcw,
  BookOpen,
  Info,
  History,
  Trophy,
  Award,
  Languages,
  LogOut,
  Sliders,
  Shield,
  User,
  ExternalLink,
  BookMarked,
  Lightbulb,
  CornerDownRight,
  HelpCircle
} from "lucide-react";
import { Word, QuizQuestion, ReviewItem, AIAnalysisResult } from "./types";
import {
  INITIAL_WORDS,
  INITIAL_QUIZ_QUESTIONS,
  INITIAL_REVIEWS,
  STREAK_SQUARES
} from "./data";

export default function App() {
  // Session / Authentication state
  const [userRole, setUserRole] = useState<"guest" | "student" | "admin">("guest");
  const [username, setUsername] = useState<string>("Alex Learner");
  
  // App views: 'login' | 'dashboard' | 'study' | 'quiz' | 'ailab' | 'admin' | 'profile'
  const [currentView, setCurrentView] = useState<string>("login");

  // Global words state (synced with localStorage)
  const [words, setWords] = useState<Word[]>(() => {
    const saved = localStorage.getItem("lingoflow_words");
    return saved ? JSON.parse(saved) : INITIAL_WORDS;
  });

  useEffect(() => {
    localStorage.setItem("lingoflow_words", JSON.stringify(words));
  }, [words]);

  // Quiz State
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(INITIAL_QUIZ_QUESTIONS);
  const [currentQuizIndex, setCurrentQuizIndex] = useState<number>(4); // Default to resilient (q5 / index 4) to match screenshot
  const [selectedQuizOption, setSelectedQuizOption] = useState<string | null>(null);
  const [isQuizAnswered, setIsQuizAnswered] = useState<boolean>(false);
  const [quizScores, setQuizScores] = useState<Array<boolean | null>>([true, true, false, true, null, null]); // Matches '4/5 correct' design
  const [quizCompleted, setQuizCompleted] = useState<boolean>(false);

  // Flashcards state
  const [flashcardIndex, setFlashcardIndex] = useState<number>(0);
  const [isFlipped, setIsFlipped] = useState<boolean>(false);
  const [completedFlashcards, setCompletedFlashcards] = useState<boolean>(false);
  const [flashcardStreakCount, setFlashcardStreakCount] = useState<number>(5);

  // AI Lab state
  const [aiLabTargetWord, setAiLabTargetWord] = useState<Word>(INITIAL_WORDS[3]); // Default to "Undaunted"
  const [userSentence, setUserSentence] = useState<string>(
    "Despite the numerous failures during the early stages of the project, the team were undaunted and continuing their research."
  );
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysisResult | null>({
    score: 75,
    feedbackTitle: "Good effort!",
    feedbackMessage: "Great vocabulary, but watch out for verb agreement and tense consistency.",
    suggestedCorrection: 'Despite the numerous failures during the early stages of the project, the team <span class="bg-error-container text-on-error-container px-1 rounded line-through decoration-error">were</span> <span class="bg-secondary-container text-on-secondary-container px-1 rounded font-medium">was</span> undaunted and <span class="bg-error-container text-on-error-container px-1 rounded line-through decoration-error">continuing</span> <span class="bg-secondary-container text-on-secondary-container px-1 rounded font-medium">continued</span> their research.',
    notes: [
      {
        title: "Subject-Verb Agreement",
        description: '"Team" is generally treated as a singular collective noun in American English, so it takes the singular verb "was" rather than "were".'
      },
      {
        title: "Parallel Structure",
        description: 'To maintain parallel structure after "was undaunted", the following verb should also be in the past tense ("continued") rather than the present participle ("continuing").'
      }
    ]
  });
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  // Admin Search & Word list State
  const [adminSearchQuery, setAdminSearchQuery] = useState<string>("");
  const [adminPage, setAdminPage] = useState<number>(1);
  const wordsPerPage = 5;

  // Add/Edit Word Modal State
  const [isWordModalOpen, setIsWordModalOpen] = useState<boolean>(false);
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [wordForm, setWordForm] = useState({
    word: "",
    phonetic: "",
    partOfSpeech: "Noun",
    meaning: "",
    exampleSentence: "",
    translation: ""
  });

  // Review list state
  const [reviewItems, setReviewItems] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [activeReviewTab, setActiveReviewTab] = useState<"notes" | "bookmarks">("notes");
  const [activeExplanations, setActiveExplanations] = useState<Record<string, boolean>>({});
  const [retryStates, setRetryStates] = useState<Record<string, { active: boolean; input: string; feedback: string | null }>>({});

  // Pronounce word utilizing the browser speechSynthesis API
  const handlePronounce = (text: string) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Text-to-speech is not supported in this browser.");
    }
  };

  // Sign In handlers
  const handleLogin = (role: "student" | "admin") => {
    setUserRole(role);
    setUsername(role === "student" ? "Alex Learner" : "System Admin");
    setCurrentView(role === "student" ? "dashboard" : "admin");
  };

  // Admin filtering
  const filteredWords = useMemo(() => {
    if (!adminSearchQuery.trim()) return words;
    const query = adminSearchQuery.toLowerCase();
    return words.filter(
      w =>
        w.word.toLowerCase().includes(query) ||
        w.meaning.toLowerCase().includes(query) ||
        w.translation.toLowerCase().includes(query)
    );
  }, [words, adminSearchQuery]);

  const paginatedWords = useMemo(() => {
    const start = (adminPage - 1) * wordsPerPage;
    return filteredWords.slice(start, start + wordsPerPage);
  }, [filteredWords, adminPage]);

  const totalAdminPages = Math.ceil(filteredWords.length / wordsPerPage);

  // Bookmark Toggle
  const toggleBookmark = (wordId: string) => {
    setWords(prev =>
      prev.map(w => (w.id === wordId ? { ...w, isBookmarked: !w.isBookmarked } : w))
    );
  };

  // Word CRUD functions
  const handleOpenAddModal = () => {
    setEditingWord(null);
    setWordForm({
      word: "",
      phonetic: "",
      partOfSpeech: "Noun",
      meaning: "",
      exampleSentence: "",
      translation: ""
    });
    setIsWordModalOpen(true);
  };

  const handleOpenEditModal = (word: Word) => {
    setEditingWord(word);
    setWordForm({
      word: word.word,
      phonetic: word.phonetic,
      partOfSpeech: word.partOfSpeech,
      meaning: word.meaning,
      exampleSentence: word.exampleSentence,
      translation: word.translation
    });
    setIsWordModalOpen(true);
  };

  const handleDeleteWord = (id: string) => {
    if (confirm("Are you sure you want to delete this word from your vocabulary list?")) {
      setWords(prev => prev.filter(w => w.id !== id));
    }
  };

  const handleSaveWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wordForm.word.trim() || !wordForm.meaning.trim()) {
      alert("Word and Meaning are required.");
      return;
    }

    if (editingWord) {
      // Edit mode
      setWords(prev =>
        prev.map(w =>
          w.id === editingWord.id
            ? {
                ...w,
                word: wordForm.word,
                phonetic: wordForm.phonetic,
                partOfSpeech: wordForm.partOfSpeech,
                meaning: wordForm.meaning,
                exampleSentence: wordForm.exampleSentence,
                translation: wordForm.translation
              }
            : w
        )
      );
    } else {
      // Add mode
      const newWord: Word = {
        id: Date.now().toString(),
        word: wordForm.word,
        phonetic: wordForm.phonetic || "/.../",
        partOfSpeech: wordForm.partOfSpeech,
        meaning: wordForm.meaning,
        exampleSentence: wordForm.exampleSentence || "Example sentence was not provided yet.",
        translation: wordForm.translation || wordForm.word,
        isBookmarked: false
      };
      setWords(prev => [newWord, ...prev]);
    }

    setIsWordModalOpen(false);
  };

  // Quiz response logic
  const handleSelectQuizOption = (option: string) => {
    if (isQuizAnswered) return;
    setSelectedQuizOption(option);
    setIsQuizAnswered(true);

    const question = quizQuestions[currentQuizIndex];
    const isCorrect = option.toLowerCase() === question.blankWord.toLowerCase();

    // Update session score track
    setQuizScores(prev => {
      const copy = [...prev];
      copy[currentQuizIndex] = isCorrect;
      return copy;
    });
  };

  const handleNextQuizQuestion = () => {
    setSelectedQuizOption(null);
    setIsQuizAnswered(false);

    if (currentQuizIndex < quizQuestions.length - 1) {
      setCurrentQuizIndex(prev => prev + 1);
    } else {
      setQuizCompleted(true);
    }
  };

  const handleResetQuiz = () => {
    setCurrentQuizIndex(0);
    setSelectedQuizOption(null);
    setIsQuizAnswered(false);
    setQuizScores([null, null, null, null, null, null]);
    setQuizCompleted(false);
  };

  // AI Sentence Analysis via full-stack route
  const handleAnalyzeSentence = async () => {
    if (!userSentence.trim()) return;
    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const res = await fetch("/api/analyze-sentence", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sentence: userSentence,
          targetWord: aiLabTargetWord.word,
          wordDefinition: aiLabTargetWord.meaning
        })
      });

      if (!res.ok) {
        throw new Error("Failed to get response from server");
      }

      const data = await res.json();
      setAiAnalysis(data);
    } catch (err: any) {
      console.error(err);
      setAnalysisError("Could not connect to AI server. Please check your developer environment or try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Apply corrections inside AI Lab
  const applyAiCorrections = () => {
    if (!aiAnalysis) return;
    // Replace markdown HTML with pure text for textarea editing
    const parser = new DOMParser();
    const doc = parser.parseFromString(aiAnalysis.suggestedCorrection, "text/html");
    const cleanedText = doc.body.textContent || doc.body.innerText || userSentence;
    setUserSentence(cleanedText);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      {/* GLOBAL NAVBAR ON ACTIVE VIEWS */}
      {currentView !== "login" && (
        <nav className="bg-white border-b border-[#E2E8F0] shadow-sm sticky top-0 z-50">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
            
            {/* Logo Brand */}
            <button
              onClick={() => setCurrentView("dashboard")}
              className="flex items-center gap-2 cursor-pointer font-bold text-xl text-primary font-display"
            >
              <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white">
                <GraduationCap className="w-5 h-5" />
              </div>
              <span>LingoFlow</span>
            </button>

            {/* Desktop Center Links */}
            <div className="hidden md:flex items-center gap-8 h-full font-semibold text-sm">
              <button
                onClick={() => setCurrentView("dashboard")}
                className={`py-5 transition-all relative ${
                  currentView === "dashboard" ? "text-primary" : "text-gray-500 hover:text-primary"
                }`}
              >
                Home
                {currentView === "dashboard" && (
                  <motion.div layoutId="nav-pill" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
              
              <button
                onClick={() => {
                  setCurrentView("study");
                  setFlashcardIndex(0);
                  setIsFlipped(false);
                  setCompletedFlashcards(false);
                }}
                className={`py-5 transition-all relative ${
                  currentView === "study" ? "text-primary" : "text-gray-500 hover:text-primary"
                }`}
              >
                Study
                {currentView === "study" && (
                  <motion.div layoutId="nav-pill" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>

              <button
                onClick={() => {
                  setCurrentView("quiz");
                  handleResetQuiz();
                }}
                className={`py-5 transition-all relative ${
                  currentView === "quiz" ? "text-primary" : "text-gray-500 hover:text-primary"
                }`}
              >
                Quiz
                {currentView === "quiz" && (
                  <motion.div layoutId="nav-pill" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>

              <button
                onClick={() => setCurrentView("ailab")}
                className={`py-5 transition-all relative ${
                  currentView === "ailab" ? "text-primary" : "text-gray-500 hover:text-primary"
                }`}
              >
                AI Lab
                {currentView === "ailab" && (
                  <motion.div layoutId="nav-pill" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>

              <button
                onClick={() => setCurrentView("admin")}
                className={`py-5 transition-all relative ${
                  currentView === "admin" ? "text-primary" : "text-gray-500 hover:text-primary"
                }`}
              >
                Admin
                {currentView === "admin" && (
                  <motion.div layoutId="nav-pill" className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary" />
                )}
              </button>
            </div>

            {/* User Profile & Actions */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 text-orange-600 bg-orange-50 px-2.5 py-1 rounded-full text-xs font-bold">
                <Flame className="w-4 h-4 fill-orange-500" />
                <span>14 Day Streak</span>
              </div>

              <button
                onClick={() => setCurrentView("profile")}
                title="View Student Profile"
                className="w-9 h-9 rounded-full overflow-hidden border border-[#E2E8F0] hover:ring-2 hover:ring-primary transition-all cursor-pointer"
              >
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              </button>

              <button
                onClick={() => {
                  setUserRole("guest");
                  setCurrentView("login");
                }}
                title="Logout"
                className="p-2 text-gray-400 hover:text-red-500 transition-colors cursor-pointer"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>

          </div>
        </nav>
      )}

      {/* RENDER ACTIVE SCREEN */}
      <main className="flex-grow flex flex-col">
        <AnimatePresence mode="wait">
          
          {/* LOGIN SCREEN */}
          {currentView === "login" && (
            <motion.div
              key="login"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="flex-grow flex items-center justify-center p-4 relative overflow-hidden"
            >
              {/* Animated decorative background blobs */}
              <div className="absolute -top-[10%] -left-[10%] w-[45%] h-[45%] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
              <div className="absolute top-[60%] -right-[10%] w-[40%] h-[40%] rounded-full bg-emerald-500/10 blur-[100px] pointer-events-none" />

              <div className="w-full max-w-[440px] bg-white rounded-2xl shadow-[0_8px_32px_rgba(93,95,239,0.06)] border border-[#E2E8F0] p-8 relative overflow-hidden">
                
                {/* Logo Header */}
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-container text-white mb-3 shadow-sm">
                    <GraduationCap className="w-9 h-9" />
                  </div>
                  <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 font-display">LingoFlow</h1>
                  <p className="text-sm text-gray-500 mt-2">Welcome back! Continue your language journey.</p>
                </div>

                {/* Simulated Form */}
                <form onSubmit={(e) => { e.preventDefault(); handleLogin("student"); }} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 uppercase tracking-wider" htmlFor="email">Email address</label>
                    <div className="relative">
                      <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 rotate-90" />
                      <input
                        className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        id="email"
                        type="email"
                        placeholder="e.g. learner@lingoflow.com"
                        defaultValue="learner@lingoflow.com"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <label className="font-bold text-gray-700 uppercase tracking-wider" htmlFor="password">Password</label>
                      <a className="text-primary font-semibold hover:underline" href="#" onClick={(e) => e.preventDefault()}>Forgot password?</a>
                    </div>
                    <div className="relative">
                      <Sliders className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        className="w-full pl-10 pr-4 py-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-sm placeholder:text-gray-400 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        id="password"
                        type="password"
                        placeholder="••••••••"
                        defaultValue="password"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 py-1">
                    <input
                      className="w-4 h-4 rounded border-[#E2E8F0] text-primary focus:ring-primary cursor-pointer bg-[#F8FAFC]"
                      id="remember"
                      type="checkbox"
                      defaultChecked
                    />
                    <label className="text-xs text-gray-500 cursor-pointer select-none font-medium" htmlFor="remember">Remember me for 30 days</label>
                  </div>

                  {/* Standard Sign In */}
                  <button
                    type="submit"
                    className="w-full bg-primary hover:bg-surface-tint text-white font-bold py-3 px-4 rounded-xl shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer text-sm"
                  >
                    <span>Sign In</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </form>

                {/* Divider */}
                <div className="relative flex items-center py-6">
                  <div className="flex-grow border-t border-[#E2E8F0]"></div>
                  <span className="flex-shrink-0 mx-4 text-xs font-bold text-gray-400 uppercase tracking-wider">or quick sandbox access</span>
                  <div className="flex-grow border-t border-[#E2E8F0]"></div>
                </div>

                {/* Instant Quick Login Roles */}
                <div className="grid grid-cols-1 gap-3">
                  <button
                    onClick={() => handleLogin("student")}
                    className="flex items-center justify-between py-3 px-4 bg-[#F5F2FE] hover:bg-[#EFEBFD] border border-primary-container/20 rounded-xl transition-all cursor-pointer text-left"
                  >
                    <div>
                      <p className="text-xs font-bold text-primary">STUDENT DASHBOARD</p>
                      <p className="text-xs text-gray-500 font-medium">Log in as Alex Learner</p>
                    </div>
                    <User className="w-5 h-5 text-primary" />
                  </button>

                  <button
                    onClick={() => handleLogin("admin")}
                    className="flex items-center justify-between py-3 px-4 bg-emerald-50 hover:bg-emerald-100/70 border border-emerald-500/20 rounded-xl transition-all cursor-pointer text-left"
                  >
                    <div>
                      <p className="text-xs font-bold text-emerald-700">ADMINISTRATOR PANEL</p>
                      <p className="text-xs text-gray-500 font-medium">Manage words and statistics</p>
                    </div>
                    <Shield className="w-5 h-5 text-emerald-600" />
                  </button>
                </div>

                {/* Footer disclaimer */}
                <p className="mt-8 text-center text-xs text-gray-400">
                  © 2026 LingoFlow. Crafting language mastery.
                </p>

              </div>
            </motion.div>
          )}

          {/* STUDENT DASHBOARD */}
          {currentView === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full flex flex-col gap-8"
            >
              {/* Header search bar */}
              <div className="flex justify-end">
                <div className="relative w-full max-w-md">
                  <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search vocabulary, grammar, or topics..."
                    className="w-full pl-11 pr-4 py-3 bg-white border border-[#E2E8F0] rounded-2xl outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all shadow-sm text-sm placeholder:text-gray-400"
                    onChange={(e) => {
                      // Navigate to admin tab query if typing
                      setCurrentView("admin");
                      setAdminSearchQuery(e.target.value);
                    }}
                  />
                </div>
              </div>

              {/* Bento Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                
                {/* Welcome & Circle Progress Card */}
                <div className="col-span-1 md:col-span-8 bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-8 flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden group hover:shadow-md transition-shadow">
                  {/* Backdrop glowing sphere */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary-container/10 rounded-full blur-3xl pointer-events-none translate-x-12 -translate-y-12" />
                  
                  <div className="flex flex-col gap-4 z-10 w-full sm:w-2/3">
                    <h1 className="text-3xl font-bold font-display text-gray-900">Welcome back, {username}!</h1>
                    <p className="text-gray-500 font-medium text-base">Ready for your 15-minute study? You're so close to hitting your daily goal.</p>
                    
                    <div className="mt-2">
                      <button
                        onClick={() => {
                          setCurrentView("study");
                          setFlashcardIndex(0);
                          setIsFlipped(false);
                          setCompletedFlashcards(false);
                        }}
                        className="bg-primary hover:bg-surface-tint text-white font-semibold px-6 py-3 rounded-full transition-all flex items-center gap-1.5 cursor-pointer text-sm w-max shadow-sm"
                      >
                        <Play className="w-4 h-4 fill-white" />
                        <span>Start Study Session</span>
                      </button>
                    </div>
                  </div>

                  {/* Circular progress SVG */}
                  <div className="relative w-32 h-32 flex-shrink-0 z-10 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="42" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                      <circle
                        cx="50"
                        cy="50"
                        r="42"
                        fill="none"
                        stroke="url(#progressGrad)"
                        strokeWidth="8"
                        strokeDasharray={264}
                        strokeDashoffset={264 - (264 * 75) / 100}
                        strokeLinecap="round"
                      />
                      <defs>
                        <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#6dfe9c" />
                          <stop offset="100%" stopColor="#006d36" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute flex flex-col items-center">
                      <span className="text-2xl font-bold font-display text-gray-900">75%</span>
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Daily Goal</span>
                    </div>
                  </div>
                </div>

                {/* Streak Mini Graph Card */}
                <div className="col-span-1 md:col-span-4 bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col gap-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-center">
                    <h2 className="text-lg font-bold font-display text-gray-900 flex items-center gap-1.5">
                      <Flame className="w-5 h-5 text-primary fill-primary" />
                      <span>14 Day Streak</span>
                    </h2>
                  </div>
                  <p className="text-xs text-gray-500 font-medium">Keep it up! You're building great learning habits.</p>
                  
                  {/* Contribution Graph grid */}
                  <div className="mt-auto grid grid-cols-7 gap-1.5" id="streak-grid">
                    {STREAK_SQUARES.map((level, i) => (
                      <div
                        key={i}
                        className={`w-full aspect-square rounded-[4px] transition-all ${
                          level === 0
                            ? "bg-gray-100"
                            : level === 1
                            ? "bg-emerald-100"
                            : level === 2
                            ? "bg-emerald-300"
                            : level === 3
                            ? "bg-emerald-500"
                            : "bg-emerald-700"
                        }`}
                        title={`Activity Log: Day ${i + 1}`}
                      />
                    ))}
                  </div>
                </div>

              </div>

              {/* Recommended Study Section */}
              <section className="flex flex-col gap-6">
                <h2 className="text-xl font-bold font-display text-gray-900">Recommended Study</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Flashcard Practice */}
                  <div
                    onClick={() => {
                      setCurrentView("study");
                      setFlashcardIndex(0);
                      setIsFlipped(false);
                      setCompletedFlashcards(false);
                    }}
                    className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col gap-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#FFEBDC] flex items-center justify-center text-orange-700 group-hover:scale-110 transition-transform">
                      <BookOpen className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold text-orange-700 uppercase tracking-wider">Daily Practice</span>
                      <h3 className="text-lg font-bold font-display text-gray-900">Vocabulary of the Day</h3>
                      <p className="text-sm text-gray-500 font-medium line-clamp-2">Learn 5 new essential words related to business, science, and commerce.</p>
                    </div>
                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-500 bg-[#F1F5F9] px-2.5 py-1 rounded-full">5 mins</span>
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
                    </div>
                  </div>

                  {/* Interactive Quiz */}
                  <div
                    onClick={() => {
                      setCurrentView("quiz");
                      handleResetQuiz();
                    }}
                    className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col gap-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary-container/15 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <Languages className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-xs font-bold text-primary uppercase tracking-wider">Quick Test</span>
                      <h3 className="text-lg font-bold font-display text-gray-900">Quick Quiz: Travel Phrases</h3>
                      <p className="text-sm text-gray-500 font-medium line-clamp-2">Test your memory on essential phrases for navigating airport, hotel, and social contexts.</p>
                    </div>
                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-500 bg-[#F1F5F9] px-2.5 py-1 rounded-full">6 Qs</span>
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
                    </div>
                  </div>

                  {/* AI Lab */}
                  <div
                    onClick={() => setCurrentView("ailab")}
                    className="bg-white rounded-2xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col gap-4 hover:shadow-md hover:-translate-y-1 transition-all duration-300 cursor-pointer group relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="w-12 h-12 rounded-xl bg-gray-900 flex items-center justify-center text-white group-hover:scale-110 transition-transform z-10">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col gap-1 z-10">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Interactive AI</span>
                      <h3 className="text-lg font-bold font-display text-gray-900">AI Writing Challenge</h3>
                      <p className="text-sm text-gray-500 font-medium line-clamp-2">Compose phrases using target words and receive instant grammatical and stylistic analysis.</p>
                    </div>
                    <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between z-10">
                      <span className="text-xs font-bold text-gray-500 bg-[#F1F5F9] px-2.5 py-1 rounded-full">Adaptive</span>
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-primary transition-colors" />
                    </div>
                  </div>

                </div>
              </section>

            </motion.div>
          )}

          {/* FLASHCARD STUDY SESSION */}
          {currentView === "study" && (
            <motion.div
              key="study"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full flex-grow flex flex-col justify-between"
            >
              
              {/* Daily Progress indicator */}
              <div className="w-full max-w-2xl mx-auto mb-8">
                <div className="flex justify-between items-center mb-2 text-sm font-semibold">
                  <span className="text-gray-500">Daily Review</span>
                  <span className="text-primary font-bold">{completedFlashcards ? words.length : flashcardIndex + 1} / {words.length}</span>
                </div>
                <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-primary h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${((completedFlashcards ? words.length : flashcardIndex + 1) / words.length) * 100}%`
                    }}
                  />
                </div>
              </div>

              {/* Celebration / Finish card */}
              {completedFlashcards ? (
                <div className="flex-grow flex items-center justify-center w-full max-w-2xl mx-auto my-6">
                  <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-8 text-center flex flex-col items-center gap-6 w-full">
                    <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <Trophy className="w-10 h-10" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold font-display text-gray-900">Review Completed!</h2>
                      <p className="text-gray-500 font-medium mt-2">You have successfully run through all your cards for today.</p>
                      <div className="mt-4 inline-flex items-center gap-2 bg-[#F5F2FE] px-4 py-2 rounded-xl text-primary font-bold text-sm">
                        <Award className="w-5 h-5" />
                        <span>You earned +50 XP Points</span>
                      </div>
                    </div>
                    <div className="flex gap-4 w-full">
                      <button
                        onClick={() => {
                          setFlashcardIndex(0);
                          setIsFlipped(false);
                          setCompletedFlashcards(false);
                        }}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-all cursor-pointer text-sm"
                      >
                        Study Again
                      </button>
                      <button
                        onClick={() => setCurrentView("dashboard")}
                        className="flex-1 bg-primary hover:bg-surface-tint text-white font-semibold py-3 rounded-xl transition-all cursor-pointer text-sm"
                      >
                        Back to Home
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Card display section */
                <div className="flex-grow flex flex-col items-center justify-center w-full max-w-2xl mx-auto relative my-4">
                  
                  {/* Flip Card Stage */}
                  <div
                    onClick={() => setIsFlipped(!isFlipped)}
                    className="w-full h-[380px] sm:h-[420px] cursor-pointer group relative select-none"
                    style={{ perspective: "1000px" }}
                  >
                    
                    <motion.div
                      className="w-full h-full relative"
                      style={{ transformStyle: "preserve-3d" }}
                      animate={{ rotateY: isFlipped ? 180 : 0 }}
                      transition={{ duration: 0.5, ease: "easeInOut" }}
                    >
                      
                      {/* FRONT OF THE FLASHCARD */}
                      <div
                        className="absolute inset-0 w-full h-full bg-white border border-[#E2E8F0] rounded-2xl flex flex-col items-center justify-between p-8 shadow-sm hover:shadow-md transition-all"
                        style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden" }}
                      >
                        <div className="w-full flex justify-between items-center text-gray-400">
                          <span className="text-xs font-bold uppercase tracking-wider">Press card to flip</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmark(words[flashcardIndex].id);
                            }}
                            className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                          >
                            <Bookmark
                              className={`w-5 h-5 ${
                                words[flashcardIndex].isBookmarked
                                  ? "text-primary fill-primary"
                                  : "text-gray-400"
                              }`}
                            />
                          </button>
                        </div>

                        <div className="text-center">
                          <h2 className="text-4xl sm:text-5xl font-extrabold text-gray-900 font-display mb-3">
                            {words[flashcardIndex].word}
                          </h2>
                          <div className="flex items-center justify-center gap-1.5">
                            <span className="text-gray-500 font-medium font-sans text-sm">
                              {words[flashcardIndex].phonetic}
                            </span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePronounce(words[flashcardIndex].word);
                              }}
                              className="text-primary hover:text-white p-1.5 rounded-full hover:bg-primary transition-colors cursor-pointer"
                              title="Listen to pronunciation"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div>
                          <span className="bg-[#F5F2FE] text-primary px-4 py-1.5 rounded-full font-semibold text-xs">
                            {words[flashcardIndex].partOfSpeech}
                          </span>
                        </div>

                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5 opacity-70">
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Tap to reveal translation</span>
                        </div>
                      </div>

                      {/* BACK OF THE FLASHCARD */}
                      <div
                        className="absolute inset-0 w-full h-full bg-white border border-[#E2E8F0] rounded-2xl flex flex-col items-center justify-between p-8 shadow-sm"
                        style={{
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          transform: "rotateY(180deg)"
                        }}
                      >
                        <div className="w-full flex justify-between items-center text-gray-400">
                          <span className="text-xs font-bold uppercase tracking-wider text-primary">Definition & Context</span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleBookmark(words[flashcardIndex].id);
                            }}
                            className="p-1.5 rounded-full hover:bg-gray-100 transition-colors"
                          >
                            <Bookmark
                              className={`w-5 h-5 ${
                                words[flashcardIndex].isBookmarked
                                  ? "text-primary fill-primary"
                                  : "text-gray-400"
                              }`}
                            />
                          </button>
                        </div>

                        <div className="text-center max-w-md w-full">
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Meaning</p>
                          <h3 className="text-xl font-bold text-gray-900 mb-4 font-display">
                            {words[flashcardIndex].meaning}
                          </h3>
                          <div className="w-12 h-[1px] bg-gray-200 mx-auto my-3" />
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Example</p>
                          <p className="text-sm text-gray-500 font-medium italic">
                            "{words[flashcardIndex].exampleSentence}"
                          </p>
                          <div className="w-12 h-[1px] bg-gray-200 mx-auto my-3" />
                          <p className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-1">Translation</p>
                          <p className="text-base text-primary font-semibold">{words[flashcardIndex].translation}</p>
                        </div>

                        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest opacity-70">
                          Click to show word again
                        </div>
                      </div>

                    </motion.div>
                  </div>

                </div>
              )}

              {/* Controls Area (Spaced Repetition Buttons) */}
              {!completedFlashcards && (
                <div className="w-full max-w-2xl mx-auto flex flex-col gap-4 pb-4">
                  <AnimatePresence mode="wait">
                    {!isFlipped ? (
                      <motion.button
                        key="flip"
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        onClick={() => setIsFlipped(true)}
                        className="w-full bg-primary hover:bg-surface-tint text-white py-4 rounded-xl font-bold font-display shadow-sm hover:shadow transition-all cursor-pointer text-base"
                      >
                        Flip Card
                      </motion.button>
                    ) : (
                      <motion.div
                        key="srs"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="grid grid-cols-3 gap-4 w-full"
                      >
                        <button
                          onClick={() => {
                            setIsFlipped(false);
                            if (flashcardIndex < words.length - 1) {
                              setFlashcardIndex(prev => prev + 1);
                            } else {
                              setCompletedFlashcards(true);
                            }
                          }}
                          className="bg-white border border-red-200 text-red-600 hover:bg-red-50/50 py-3 rounded-xl font-bold transition-colors flex flex-col items-center gap-1 cursor-pointer text-sm"
                        >
                          <span className="text-sm font-display">Hard</span>
                          <span className="text-[10px] uppercase font-bold text-red-400">&lt; 1 min</span>
                        </button>
                        
                        <button
                          onClick={() => {
                            setIsFlipped(false);
                            if (flashcardIndex < words.length - 1) {
                              setFlashcardIndex(prev => prev + 1);
                            } else {
                              setCompletedFlashcards(true);
                            }
                          }}
                          className="bg-[#F5F2FE] border border-primary-container/20 text-primary hover:bg-[#EFEBFD] py-3 rounded-xl font-bold transition-colors flex flex-col items-center gap-1 cursor-pointer text-sm"
                        >
                          <span className="text-sm font-display">Good</span>
                          <span className="text-[10px] uppercase font-bold text-primary/60">10 mins</span>
                        </button>

                        <button
                          onClick={() => {
                            setIsFlipped(false);
                            if (flashcardIndex < words.length - 1) {
                              setFlashcardIndex(prev => prev + 1);
                            } else {
                              setCompletedFlashcards(true);
                            }
                          }}
                          className="bg-white border border-emerald-200 text-emerald-700 hover:bg-emerald-50/50 py-3 rounded-xl font-bold transition-colors flex flex-col items-center gap-1 cursor-pointer text-sm"
                        >
                          <span className="text-sm font-display">Easy</span>
                          <span className="text-[10px] uppercase font-bold text-emerald-400">4 days</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

            </motion.div>
          )}

          {/* INTERACTIVE QUIZ */}
          {currentView === "quiz" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full flex-grow flex flex-col md:flex-row gap-8 items-start"
            >
              
              {quizCompleted ? (
                /* Completion screen */
                <div className="w-full max-w-2xl mx-auto bg-white rounded-3xl border border-[#E2E8F0] p-8 text-center flex flex-col items-center gap-6 shadow-sm">
                  <div className="w-20 h-20 rounded-full bg-[#F5F2FE] text-primary flex items-center justify-center">
                    <Award className="w-11 h-11" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold font-display text-gray-900">Quiz Completed!</h2>
                    <p className="text-gray-500 font-medium mt-2">Awesome progress. You've answered all questions in this set.</p>
                    <div className="text-4xl font-extrabold text-primary font-display mt-4">
                      {quizScores.filter(s => s === true).length} / {quizQuestions.length} Correct
                    </div>
                  </div>
                  <div className="flex gap-4 w-full">
                    <button
                      onClick={handleResetQuiz}
                      className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold py-3 rounded-xl transition-all cursor-pointer text-sm animate-pulse"
                    >
                      Retry Quiz
                    </button>
                    <button
                      onClick={() => setCurrentView("dashboard")}
                      className="flex-1 bg-primary hover:bg-surface-tint text-white font-semibold py-3 rounded-xl transition-all cursor-pointer text-sm"
                    >
                      Back to Dashboard
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Quiz question container */}
                  <div className="w-full md:w-3/4 flex flex-col gap-6">
                    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E2E8F0] relative overflow-hidden shadow-sm">
                      
                      {/* Top thin line progress */}
                      <div className="absolute top-0 left-0 w-full h-1.5 bg-[#E2E8F0]">
                        <div
                          className="h-full bg-primary transition-all duration-300"
                          style={{
                            width: `${((currentQuizIndex + 1) / quizQuestions.length) * 100}%`
                          }}
                        />
                      </div>

                      {/* Info header */}
                      <div className="mt-4 mb-8 flex justify-between items-center text-sm font-semibold">
                        <span className="bg-[#F5F2FE] text-primary px-3.5 py-1 rounded-full text-xs">
                          {quizQuestions[currentQuizIndex].category}
                        </span>
                        <span className="text-gray-400">
                          Question {currentQuizIndex + 1} of {quizQuestions.length}
                        </span>
                      </div>

                      {/* Blank Question sentence */}
                      <h2 className="text-2xl font-bold font-display text-gray-900 leading-relaxed mb-8">
                        {quizQuestions[currentQuizIndex].sentenceBefore}
                        <span
                          className={`inline-block border-b-2 border-gray-300 mx-2 min-w-28 text-center text-primary font-bold align-bottom h-9 transition-all duration-300 ${
                            selectedQuizOption ? "border-transparent" : "animate-pulse"
                          }`}
                        >
                          {selectedQuizOption || ""}
                        </span>
                        {quizQuestions[currentQuizIndex].sentenceAfter}
                      </h2>

                      <p className="text-sm text-gray-400 font-medium mb-6">Choose the word that best fits the blank.</p>

                      {/* Options Grid */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
                        {quizQuestions[currentQuizIndex].options.map((option) => {
                          const isSelected = selectedQuizOption === option;
                          const isCorrectOption = option.toLowerCase() === quizQuestions[currentQuizIndex].blankWord.toLowerCase();

                          let btnClasses = "border-[#E2E8F0] bg-white text-gray-700 hover:border-primary hover:bg-[#F8FAFC]";
                          let indicatorClasses = "border-gray-300";

                          if (isQuizAnswered) {
                            if (isSelected) {
                              if (isCorrectOption) {
                                btnClasses = "border-emerald-500 bg-emerald-50/50 text-emerald-800 font-bold";
                                indicatorClasses = "border-emerald-500 bg-emerald-500 text-white";
                              } else {
                                btnClasses = "border-red-400 bg-red-50/50 text-red-800 font-bold";
                                indicatorClasses = "border-red-500 bg-red-500 text-white";
                              }
                            } else {
                              btnClasses = "border-gray-100 bg-gray-50/30 text-gray-400 opacity-60";
                              if (isCorrectOption) {
                                btnClasses = "border-emerald-300 bg-emerald-50/20 text-emerald-800 font-bold";
                              }
                            }
                          }

                          return (
                            <button
                              key={option}
                              disabled={isQuizAnswered}
                              onClick={() => handleSelectQuizOption(option)}
                              className={`flex items-center justify-between p-5 rounded-2xl border text-left w-full transition-all group outline-none cursor-pointer ${btnClasses}`}
                            >
                              <span className="text-lg font-bold font-display transition-colors">
                                {option}
                              </span>
                              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors text-xs ${indicatorClasses}`}>
                                {isQuizAnswered && isCorrectOption && <Check className="w-3.5 h-3.5 stroke-[3px]" />}
                                {isQuizAnswered && isSelected && !isCorrectOption && <X className="w-3.5 h-3.5 stroke-[3px]" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                    </div>

                    {/* Feedback Alert box (Revealed once answered) */}
                    {isQuizAnswered && (
                      <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`rounded-2xl p-6 border flex flex-col sm:flex-row items-start justify-between gap-6 ${
                          selectedQuizOption?.toLowerCase() === quizQuestions[currentQuizIndex].blankWord.toLowerCase()
                            ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                            : "bg-red-50 border-red-100 text-red-900"
                        }`}
                      >
                        <div className="flex gap-4">
                          <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 text-white ${
                            selectedQuizOption?.toLowerCase() === quizQuestions[currentQuizIndex].blankWord.toLowerCase()
                              ? "bg-emerald-600"
                              : "bg-red-500"
                          }`}>
                            {selectedQuizOption?.toLowerCase() === quizQuestions[currentQuizIndex].blankWord.toLowerCase() ? (
                              <Check className="w-6 h-6 stroke-[3px]" />
                            ) : (
                              <X className="w-6 h-6 stroke-[3px]" />
                            )}
                          </div>
                          <div>
                            <h3 className="text-lg font-bold font-display">
                              {selectedQuizOption?.toLowerCase() === quizQuestions[currentQuizIndex].blankWord.toLowerCase()
                                ? "Excellent!"
                                : "Not quite."}
                            </h3>
                            <p className="text-sm font-medium mt-1 leading-relaxed">
                              {quizQuestions[currentQuizIndex].explanation}
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={handleNextQuizQuestion}
                          className={`w-full sm:w-auto font-bold px-6 py-3 rounded-xl transition-colors flex items-center justify-center gap-1.5 text-sm cursor-pointer whitespace-nowrap text-white ${
                            selectedQuizOption?.toLowerCase() === quizQuestions[currentQuizIndex].blankWord.toLowerCase()
                              ? "bg-emerald-600 hover:bg-emerald-700"
                              : "bg-red-600 hover:bg-red-700"
                          }`}
                        >
                          <span>Continue</span>
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </motion.div>
                    )}

                  </div>

                  {/* Sidebar stats & Hover hint */}
                  <div className="w-full md:w-1/4 flex flex-col gap-6">
                    
                    {/* Scores Track grid card */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm flex flex-col gap-4">
                      <h3 className="text-base font-bold font-display text-gray-900">Current Session</h3>
                      
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold text-primary font-display">
                          {quizScores.filter(s => s === true).length}
                        </span>
                        <span className="text-lg font-bold text-gray-400 font-display">/{quizQuestions.length}</span>
                        <span className="text-xs font-bold text-gray-500 ml-2">Correct</span>
                      </div>

                      {/* Blocks checklist */}
                      <div className="flex flex-wrap gap-2 mt-2">
                        {quizScores.map((score, idx) => {
                          const isActive = idx === currentQuizIndex;
                          let blockClass = "border-2 border-dashed border-primary bg-white";
                          
                          if (score === true) blockClass = "bg-[#D1FAE5] border-transparent text-emerald-700";
                          else if (score === false) blockClass = "bg-red-100 border-transparent text-red-700";
                          else if (!isActive) blockClass = "bg-gray-100 border-transparent";

                          return (
                            <div
                              key={idx}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all ${blockClass} ${
                                isActive ? "ring-2 ring-primary ring-offset-2 scale-105" : ""
                              }`}
                            >
                              {score === true && <Check className="w-4 h-4 stroke-[3.5px]" />}
                              {score === false && <X className="w-4 h-4 stroke-[3.5px]" />}
                              {score === null && isActive && (
                                <span className="w-2.5 h-2.5 rounded-full bg-primary animate-pulse" />
                              )}
                              {score === null && !isActive && (idx + 1)}
                            </div>
                          );
                        })}
                      </div>

                    </div>

                    {/* Image Hint Card with hover actions */}
                    <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] relative group h-48 shadow-sm">
                      <img
                        src="https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=400&auto=format&fit=crop"
                        alt="Visual hint representation"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/40 to-transparent flex items-end p-4 transition-opacity">
                        <p className="text-white font-medium text-xs leading-relaxed opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <span className="font-bold text-primary block mb-1">💡 Quiz Hint</span>
                          {quizQuestions[currentQuizIndex].hint}
                        </p>
                      </div>
                      
                      <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-xs rounded-full py-1 px-2.5 flex items-center gap-1 text-[10px] font-bold text-gray-600 shadow-sm pointer-events-none group-hover:opacity-0 transition-opacity">
                        <Lightbulb className="w-3 h-3 text-primary" />
                        <span>Hover for hint</span>
                      </div>
                    </div>

                  </div>
                </>
              )}

            </motion.div>
          )}

          {/* AI LAB WRITING WORKSPACE */}
          {currentView === "ailab" && (
            <motion.div
              key="ailab"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full flex-grow flex flex-col gap-6"
            >
              
              {/* Header section */}
              <header className="flex flex-col gap-2">
                <h1 className="text-3xl font-bold font-display text-gray-900">Writing Feedback Lab</h1>
                <p className="text-gray-500 font-medium text-base max-w-2xl">
                  Practice using target vocabulary in context. Our advanced AI will analyze your grammar and style to provide instant corrections.
                </p>
              </header>

              {/* Bento Grid layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                
                {/* Left side editor workspace (7/12 cols) */}
                <div className="lg:col-span-7 flex flex-col gap-6">
                  
                  {/* Vocabulary context card */}
                  <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm flex flex-col gap-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-primary uppercase tracking-wider">Target Word</span>
                      <span className="bg-[#F5F2FE] text-primary text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                        {aiLabTargetWord.partOfSpeech}
                      </span>
                    </div>

                    <div className="flex items-baseline gap-2.5">
                      <h2 className="text-2xl font-bold text-gray-900 font-display">
                        {aiLabTargetWord.word}
                      </h2>
                      <span className="text-gray-400 font-medium text-sm">
                        {aiLabTargetWord.phonetic}
                      </span>
                    </div>

                    <p className="text-sm text-gray-500 font-medium">
                      {aiLabTargetWord.meaning}
                    </p>

                    <div className="bg-[#F8FAFC] p-4 rounded-xl border border-gray-100 flex gap-2">
                      <CornerDownRight className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-600 font-medium italic">
                        "{aiLabTargetWord.exampleSentence}"
                      </p>
                    </div>
                  </div>

                  {/* Textarea composition editor */}
                  <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden flex flex-col h-[350px]">
                    <div className="bg-[#F8FAFC] px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between text-xs font-bold text-gray-500 uppercase tracking-wider">
                      <span>Your Sentence</span>
                      <History className="w-4 h-4 text-gray-400 cursor-pointer hover:text-primary transition-colors" />
                    </div>

                    <textarea
                      value={userSentence}
                      onChange={(e) => setUserSentence(e.target.value)}
                      placeholder={`Compose an elegant sentence utilizing the target word "${aiLabTargetWord.word}"...`}
                      className="w-full flex-grow p-6 resize-none focus:outline-none focus:ring-1 focus:ring-primary border-none text-base font-medium text-gray-700 bg-white placeholder-gray-400"
                    />

                    <div className="p-4 border-t border-gray-100 flex justify-between items-center bg-[#F8FAFC]/50">
                      <span className="text-xs font-semibold text-gray-400">
                        {userSentence.trim() ? userSentence.trim().split(/\s+/).length : 0} words
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setUserSentence("")}
                          className="px-4 py-2 rounded-full border border-gray-200 hover:bg-gray-100 text-gray-500 font-bold text-xs cursor-pointer"
                        >
                          Clear
                        </button>
                        <button
                          onClick={handleAnalyzeSentence}
                          disabled={isAnalyzing}
                          className="px-5 py-2 rounded-full bg-primary hover:bg-surface-tint text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>{isAnalyzing ? "Analyzing..." : "Analyze"}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right side AI feedback panel (5/12 cols) */}
                <div className="lg:col-span-5 flex flex-col gap-6">
                  <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm overflow-hidden">
                    
                    {/* Panel Title */}
                    <div className="bg-[#F8FAFC] px-6 py-4 border-b border-[#E2E8F0] flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary-container text-white flex items-center justify-center">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <h3 className="text-base font-bold font-display text-gray-900">AI Feedback</h3>
                    </div>

                    {/* Loader */}
                    {isAnalyzing ? (
                      <div className="p-8 flex flex-col items-center justify-center gap-4 text-center h-[400px]">
                        <div className="w-12 h-12 rounded-full border-4 border-primary-container border-t-transparent animate-spin" />
                        <p className="text-sm font-semibold text-gray-500 animate-pulse">
                          Gemini is analyzing your grammar, style, and vocabulary choice...
                        </p>
                      </div>
                    ) : analysisError ? (
                      <div className="p-8 flex flex-col items-center justify-center gap-4 text-center text-red-600 h-[400px]">
                        <XCircle className="w-12 h-12" />
                        <p className="text-sm font-semibold leading-relaxed">
                          {analysisError}
                        </p>
                        <button
                          onClick={handleAnalyzeSentence}
                          className="px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 text-xs font-bold rounded-full cursor-pointer transition-colors"
                        >
                          Retry Connection
                        </button>
                      </div>
                    ) : aiAnalysis ? (
                      <div className="p-6 flex flex-col gap-6">
                        
                        {/* Status XP Circular score */}
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 rounded-full border-[5px] border-emerald-100 flex items-center justify-center text-emerald-800 font-bold text-lg font-display bg-emerald-50">
                            {aiAnalysis.score}%
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 text-base">{aiAnalysis.feedbackTitle}</h4>
                            <p className="text-xs text-gray-500 font-medium leading-normal mt-0.5">
                              {aiAnalysis.feedbackMessage}
                            </p>
                          </div>
                        </div>

                        {/* Suggested Inline Correction */}
                        <div className="flex flex-col gap-1.5">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Suggested Correction</span>
                          <div className="p-4 rounded-xl bg-[#FDFBF7] border border-amber-200 border-dashed text-sm text-gray-800 leading-relaxed font-medium">
                            {/* Render corrections with HTML markups styled safely */}
                            <div
                              dangerouslySetInnerHTML={{
                                __html: aiAnalysis.suggestedCorrection
                              }}
                            />
                          </div>
                        </div>

                        {/* Detailed correction item cards */}
                        <div className="flex flex-col gap-3">
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Detailed Notes</span>
                          {aiAnalysis.notes.map((note, idx) => (
                            <div key={idx} className="flex gap-3 items-start p-4 bg-[#F8FAFC] rounded-xl border border-gray-100">
                              <Info className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                              <div>
                                <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wider">{note.title}</h5>
                                <p className="text-xs text-gray-500 font-medium leading-relaxed mt-1">
                                  {note.description}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Refine / Apply Correction button */}
                        <button
                          onClick={applyAiCorrections}
                          className="w-full py-3 rounded-xl bg-primary hover:bg-surface-tint text-white font-bold font-display shadow-sm hover:shadow transition-all cursor-pointer text-xs uppercase tracking-wider"
                        >
                          Apply Corrections & Refine
                        </button>

                      </div>
                    ) : (
                      <div className="p-8 flex flex-col items-center justify-center gap-3 text-center text-gray-400 h-[400px]">
                        <BotIcon className="w-12 h-12 text-gray-300" />
                        <p className="text-sm font-semibold">
                          Write a sentence on the left and click "Analyze" to see feedback.
                        </p>
                      </div>
                    )}

                  </div>
                </div>

              </div>

              {/* Practice pool selection menu */}
              <section className="mt-4">
                <h3 className="text-lg font-bold font-display text-gray-900 mb-4">Next Words to Practice</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {words.slice(4, 8).map((word) => (
                    <button
                      key={word.id}
                      onClick={() => {
                        setAiLabTargetWord(word);
                        setUserSentence(`This is a practice sentence containing ${word.word.toLowerCase()}.`);
                        setAiAnalysis(null);
                        setAnalysisError(null);
                      }}
                      className={`text-left bg-white p-4 rounded-2xl border transition-all duration-300 cursor-pointer shadow-xs hover:shadow-md ${
                        aiLabTargetWord.id === word.id ? "border-primary bg-[#F5F2FE]/30 ring-1 ring-primary" : "border-[#E2E8F0]"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="font-bold text-gray-900 font-display text-base group-hover:text-primary">
                          {word.word}
                        </span>
                        <span className="bg-[#F1F5F9] text-gray-500 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full">
                          {word.partOfSpeech}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 font-medium leading-normal line-clamp-2">
                        {word.meaning}
                      </p>
                    </button>
                  ))}
                </div>
              </section>

            </motion.div>
          )}

          {/* ADMIN MANAGEMENT */}
          {currentView === "admin" && (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full flex-grow flex flex-col md:flex-row gap-8 items-start"
            >
              
              {/* Admin sidebar selectors */}
              <aside className="w-full md:w-60 flex flex-col gap-3">
                <div className="bg-white rounded-2xl border border-[#E2E8F0] p-4 flex items-center gap-3 shadow-xs">
                  <img
                    src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop"
                    alt="Admin portrait"
                    className="w-10 h-10 rounded-full object-cover border border-[#E2E8F0]"
                  />
                  <div>
                    <h2 className="text-sm font-bold font-display text-gray-900">Admin Panel</h2>
                    <p className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Manage LingoFlow</p>
                  </div>
                </div>

                <div className="flex flex-col gap-1 w-full">
                  <button className="flex items-center gap-3 bg-primary text-white font-semibold text-sm rounded-xl px-4 py-3 text-left w-full shadow-sm">
                    <BookMarked className="w-4 h-4" />
                    <span>Word Management</span>
                  </button>
                  <button
                    onClick={() => alert("Quiz Creator wizard module under development. Standard vocabulary quiz questions are live under the Quiz tab.")}
                    className="flex items-center gap-3 text-gray-500 hover:bg-gray-100 font-semibold text-sm rounded-xl px-4 py-3 text-left w-full transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Quiz Creator</span>
                  </button>
                  <button
                    onClick={() => alert("Analytics and metrics tracking is fully optimized. See active total word lists and class statistics in the overview.")}
                    className="flex items-center gap-3 text-gray-500 hover:bg-gray-100 font-semibold text-sm rounded-xl px-4 py-3 text-left w-full transition-colors"
                  >
                    <Award className="w-4 h-4" />
                    <span>Analytics</span>
                  </button>
                </div>
              </aside>

              {/* Main admin dashboard workspace */}
              <div className="flex-grow w-full flex flex-col gap-8">
                
                {/* Stats row */}
                <div>
                  <h1 className="text-3xl font-bold font-display text-gray-900 mb-6">Dashboard Overview</h1>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    
                    {/* Stat Card 1 */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-xs hover:shadow-sm transition-shadow flex flex-col gap-2 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Words</span>
                      <div className="text-3xl font-extrabold text-primary font-display">1,240</div>
                      <div className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-1">
                        <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                        <span>24 this week</span>
                      </div>
                    </div>

                    {/* Stat Card 2 */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-xs hover:shadow-sm transition-shadow flex flex-col gap-2 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Total Students</span>
                      <div className="text-3xl font-extrabold text-primary font-display">350</div>
                      <div className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-1">
                        <Plus className="w-3.5 h-3.5 stroke-[3px]" />
                        <span>12 new signups</span>
                      </div>
                    </div>

                    {/* Stat Card 3 */}
                    <div className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-xs hover:shadow-sm transition-shadow flex flex-col gap-2 relative overflow-hidden">
                      <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
                      <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">Avg. Quiz Score</span>
                      <div className="text-3xl font-extrabold text-primary font-display">82%</div>
                      <div className="w-full bg-gray-100 h-2 rounded-full mt-2 overflow-hidden">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: "82%" }} />
                      </div>
                    </div>

                  </div>
                </div>

                {/* Management list section */}
                <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden flex flex-col">
                  
                  {/* Toolbar */}
                  <div className="p-4 sm:p-6 border-b border-[#E2E8F0] flex flex-col sm:flex-row justify-between items-center gap-4 bg-[#F8FAFC]/50">
                    <div className="relative w-full sm:w-80">
                      <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        value={adminSearchQuery}
                        onChange={(e) => {
                          setAdminSearchQuery(e.target.value);
                          setAdminPage(1);
                        }}
                        placeholder="Search words, meanings, or sentences..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E2E8F0] rounded-xl text-sm focus:ring-1 focus:ring-primary focus:border-primary outline-none transition-all placeholder:text-gray-400"
                      />
                    </div>
                    <button
                      onClick={handleOpenAddModal}
                      className="w-full sm:w-auto bg-primary hover:bg-surface-tint text-white font-bold px-5 py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer text-sm shadow-sm"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Word</span>
                    </button>
                  </div>

                  {/* Words Data Table */}
                  <div className="overflow-x-auto w-full">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-[#F8FAFC] border-b border-[#E2E8F0] text-xs font-bold text-gray-400 uppercase tracking-wider">
                          <th className="p-4 pl-6">Word</th>
                          <th className="p-4">Phonetic</th>
                          <th className="p-4">Meaning</th>
                          <th className="p-4 hidden lg:table-cell">Example Sentence</th>
                          <th className="p-4 hidden md:table-cell">Translation</th>
                          <th className="p-4 pr-6 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm font-medium text-gray-700 divide-y divide-gray-100">
                        {paginatedWords.map((word) => (
                          <tr key={word.id} className="hover:bg-gray-50/50 transition-all group">
                            
                            {/* Word & tag */}
                            <td className="p-4 pl-6">
                              <span className="font-bold text-primary font-display text-base">
                                {word.word}
                              </span>
                            </td>

                            {/* Phonetic */}
                            <td className="p-4 text-gray-400 font-sans">
                              {word.phonetic}
                            </td>

                            {/* Meaning */}
                            <td className="p-4 max-w-xs">
                              <span className="inline-block bg-[#F5F2FE] text-primary text-[10px] font-bold px-2 py-0.5 rounded-full mr-2">
                                {word.partOfSpeech}
                              </span>
                              <span className="text-gray-600 text-xs font-medium">
                                {word.meaning}
                              </span>
                            </td>

                            {/* Example Sentence */}
                            <td className="p-4 text-xs font-medium text-gray-500 italic hidden lg:table-cell max-w-sm">
                              "{word.exampleSentence}"
                            </td>

                            {/* Translation */}
                            <td className="p-4 text-xs text-gray-500 hidden md:table-cell">
                              {word.translation}
                            </td>

                            {/* Action edit delete buttons */}
                            <td className="p-4 pr-6 text-right">
                              <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => handleOpenEditModal(word)}
                                  className="p-1.5 text-gray-400 hover:text-primary hover:bg-gray-100 rounded-lg transition-colors cursor-pointer"
                                  title="Edit Word"
                                >
                                  <Edit2 className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleDeleteWord(word.id)}
                                  className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Delete Word"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>

                          </tr>
                        ))}

                        {paginatedWords.length === 0 && (
                          <tr>
                            <td colSpan={6} className="p-8 text-center text-gray-400 font-semibold">
                              No vocabulary words match your search criteria.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Footer */}
                  {totalAdminPages > 1 && (
                    <div className="p-4 border-t border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]/30 text-xs">
                      <span className="text-gray-500 font-semibold">
                        Showing {(adminPage - 1) * wordsPerPage + 1} to {Math.min(adminPage * wordsPerPage, filteredWords.length)} of {filteredWords.length} entries
                      </span>
                      
                      <div className="flex items-center gap-1.5">
                        <button
                          disabled={adminPage === 1}
                          onClick={() => setAdminPage(prev => prev - 1)}
                          className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>

                        {Array.from({ length: totalAdminPages }, (_, i) => i + 1).map((page) => (
                          <button
                            key={page}
                            onClick={() => setAdminPage(page)}
                            className={`w-7 h-7 rounded-lg font-bold transition-all ${
                              adminPage === page
                                ? "bg-primary text-white"
                                : "text-gray-600 hover:bg-gray-100"
                            }`}
                          >
                            {page}
                          </button>
                        ))}

                        <button
                          disabled={adminPage === totalAdminPages}
                          onClick={() => setAdminPage(prev => prev + 1)}
                          className="p-1 rounded-lg hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}

                </div>

              </div>

            </motion.div>
          )}

          {/* MY PAGE & STUDENT PROFILE */}
          {currentView === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 w-full flex-grow flex flex-col gap-8"
            >
              
              {/* Profile card summary */}
              <section className="flex flex-col sm:flex-row gap-6 items-start sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-sm flex-shrink-0">
                    <img
                      src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
                      alt="Portrait photograph of student"
                      className="object-cover w-full h-full"
                    />
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold font-display text-gray-900">{username}</h1>
                    <p className="text-sm font-semibold text-gray-500 mt-1">Polyglot in Training • Level 12</p>
                  </div>
                </div>

                <div className="flex-grow" />

                <div className="flex gap-3">
                  <div className="bg-[#F8FAFC] rounded-2xl p-4 flex flex-col items-center min-w-[100px] border border-gray-100 shadow-xs">
                    <Award className="w-5 h-5 text-amber-500 mb-1" />
                    <span className="text-xl font-bold font-display text-gray-900">24</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Badges</span>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-2xl p-4 flex flex-col items-center min-w-[100px] border border-gray-100 shadow-xs">
                    <Trophy className="w-5 h-5 text-emerald-500 mb-1" />
                    <span className="text-xl font-bold font-display text-gray-900">1,450</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Points</span>
                  </div>
                  <div className="bg-[#F8FAFC] rounded-2xl p-4 flex flex-col items-center min-w-[100px] border border-gray-100 shadow-xs">
                    <Languages className="w-5 h-5 text-primary mb-1" />
                    <span className="text-xl font-bold font-display text-gray-900">3</span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-0.5">Languages</span>
                  </div>
                </div>
              </section>

              {/* Stats overview (Bento grid Style) */}
              <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Learning Streak card */}
                <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-lg font-bold font-display text-gray-900">Learning Streak</h3>
                    <Flame className="w-5 h-5 text-emerald-600 fill-emerald-500" />
                  </div>
                  <div className="flex items-baseline gap-1 mt-2">
                    <span className="text-4xl font-extrabold text-primary font-display">14</span>
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest pb-1">Days</span>
                  </div>
                  
                  {/* Contribution Graph */}
                  <div className="grid grid-cols-7 gap-1 mt-auto">
                    {STREAK_SQUARES.slice(0, 14).map((level, idx) => (
                      <div
                        key={idx}
                        className={`w-full aspect-square rounded-[4px] transition-all ${
                          level === 0 ? "bg-gray-100" : "bg-emerald-400"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Skill Mastery card */}
                <div className="bg-white rounded-3xl border border-[#E2E8F0] shadow-sm p-6 md:col-span-2 flex flex-col gap-4">
                  <h3 className="text-lg font-bold font-display text-gray-900">Skill Mastery</h3>
                  
                  <div className="flex flex-col gap-4 mt-2">
                    
                    {/* Listening */}
                    <div>
                      <div className="flex justify-between items-center mb-1 text-sm font-semibold">
                        <span className="text-gray-700 flex items-center gap-1.5">
                          <Volume2 className="w-4 h-4 text-gray-400" />
                          <span>Listening</span>
                        </span>
                        <span className="text-gray-500">75%</span>
                      </div>
                      <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                        <div className="bg-primary h-full rounded-full" style={{ width: "75%" }} />
                      </div>
                    </div>

                    {/* Writing */}
                    <div>
                      <div className="flex justify-between items-center mb-1 text-sm font-semibold">
                        <span className="text-gray-700 flex items-center gap-1.5">
                          <Edit2 className="w-4 h-4 text-gray-400" />
                          <span>Writing</span>
                        </span>
                        <span className="text-gray-500">45%</span>
                      </div>
                      <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                        <div className="bg-emerald-600 h-full rounded-full" style={{ width: "45%" }} />
                      </div>
                    </div>

                    {/* Vocabulary */}
                    <div>
                      <div className="flex justify-between items-center mb-1 text-sm font-semibold">
                        <span className="text-gray-700 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-gray-400" />
                          <span>Vocabulary</span>
                        </span>
                        <span className="text-gray-500">90%</span>
                      </div>
                      <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                        <div className="bg-orange-500 h-full rounded-full" style={{ width: "90%" }} />
                      </div>
                    </div>

                  </div>
                </div>

              </section>

              {/* Tabs list view */}
              <section className="mt-4">
                <div className="flex border-b border-[#E2E8F0] mb-6 gap-6 text-sm font-bold">
                  <button
                    onClick={() => setActiveReviewTab("notes")}
                    className={`pb-3 border-b-2 transition-all cursor-pointer ${
                      activeReviewTab === "notes" ? "border-primary text-primary" : "border-transparent text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    Review Note (Incorrect Answers)
                  </button>
                  <button
                    onClick={() => setActiveReviewTab("bookmarks")}
                    className={`pb-3 border-b-2 transition-all cursor-pointer ${
                      activeReviewTab === "bookmarks" ? "border-primary text-primary" : "border-transparent text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    Bookmarked Words ({words.filter(w => w.isBookmarked).length})
                  </button>
                </div>

                {/* TAB CONTENT: REVIEW NOTE */}
                {activeReviewTab === "notes" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reviewItems.map((item) => {
                      const isExplanationOpen = !!activeExplanations[item.id];
                      const isRetryOpen = !!retryStates[item.id]?.active;
                      const retryState = retryStates[item.id] || { active: false, input: "", feedback: null };

                      return (
                        <div key={item.id} className="bg-white rounded-2xl border border-[#E2E8F0] p-6 flex flex-col gap-4 shadow-sm hover:shadow transition-all relative">
                          <div className="flex justify-between items-start">
                            <span className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                              item.category === "Grammar" ? "bg-[#F5F2FE] text-primary" : "bg-orange-50 text-orange-700"
                            }`}>
                              {item.category}
                            </span>
                            <span className="text-xs font-bold text-gray-400">{item.missedWhen}</span>
                          </div>

                          <div className="my-2">
                            <p className="text-sm font-semibold text-gray-500 mb-2">{item.title}</p>
                            
                            {/* Incorrect phrase preview */}
                            <div className="bg-[#F8FAFC] p-4 rounded-xl border border-gray-100 font-display text-lg font-bold text-gray-800">
                              {item.category === "Grammar" ? (
                                <>
                                  Je <span className="text-red-500 border-b-2 border-red-500 border-dotted">a allé</span> au cinéma.
                                </>
                              ) : (
                                <div className="flex flex-col gap-1.5">
                                  <span>{item.sentenceWithBlank}</span>
                                  <span className="text-xs font-bold text-red-500 flex items-center gap-1">
                                    <X className="w-3.5 h-3.5 stroke-[3px]" />
                                    <span>Your answer: {item.wrongAnswer}</span>
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Explanation Dropdown section */}
                          {isExplanationOpen && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              className="text-xs text-gray-600 leading-relaxed font-medium bg-blue-50/50 p-4 rounded-xl border border-blue-100 flex gap-2"
                            >
                              <Lightbulb className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                              <div>
                                <p className="font-bold text-gray-900 mb-0.5">Grammar Rule Explanation</p>
                                <p>{item.explanation}</p>
                                <p className="mt-1 font-bold text-primary">Correct Answer: {item.correctAnswer}</p>
                              </div>
                            </motion.div>
                          )}

                          {/* Retry panel overlay */}
                          {isRetryOpen && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="bg-[#F8FAFC] p-4 rounded-xl border border-[#E2E8F0]"
                            >
                              <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Write the correct answer:</p>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  value={retryState.input}
                                  onChange={(e) => {
                                    setRetryStates(prev => ({
                                      ...prev,
                                      [item.id]: { ...retryState, input: e.target.value }
                                    }));
                                  }}
                                  placeholder={item.category === "Grammar" ? "e.g. suis allé" : "e.g. library"}
                                  className="flex-grow px-3 py-1.5 border border-[#E2E8F0] bg-white rounded-lg text-xs outline-none focus:border-primary font-bold text-gray-700"
                                />
                                <button
                                  onClick={() => {
                                    const isCorrect = retryState.input.toLowerCase().trim() === item.correctAnswer.toLowerCase().trim();
                                    setRetryStates(prev => ({
                                      ...prev,
                                      [item.id]: {
                                        ...retryState,
                                        feedback: isCorrect
                                          ? "Correct! Well done!"
                                          : `Incorrect. Try again or check the explanation.`
                                      }
                                    }));
                                  }}
                                  className="bg-primary text-white font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer"
                                >
                                  Submit
                                </button>
                              </div>
                              {retryState.feedback && (
                                <p className={`text-[11px] font-bold mt-2 ${
                                  retryState.feedback.includes("Correct") ? "text-emerald-600" : "text-red-500"
                                }`}>
                                  {retryState.feedback}
                                </p>
                              )}
                            </motion.div>
                          )}

                          {/* Control action triggers */}
                          <div className="flex gap-3 mt-auto pt-4 border-t border-gray-100">
                            <button
                              onClick={() => {
                                setRetryStates(prev => ({
                                  ...prev,
                                  [item.id]: { active: !isRetryOpen, input: "", feedback: null }
                                }));
                              }}
                              className="flex-1 bg-primary text-white font-bold px-4 py-2 rounded-xl text-xs hover:bg-surface-tint transition-all flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>{isRetryOpen ? "Close Retry" : "Retry"}</span>
                            </button>
                            <button
                              onClick={() => {
                                setActiveExplanations(prev => ({
                                  ...prev,
                                  [item.id]: !isExplanationOpen
                                }));
                              }}
                              className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold px-4 py-2 rounded-xl text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                            >
                              <Lightbulb className="w-3.5 h-3.5" />
                              <span>{isExplanationOpen ? "Hide Explanation" : "View Explanation"}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* TAB CONTENT: BOOKMARKED WORDS */}
                {activeReviewTab === "bookmarks" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {words
                      .filter(w => w.isBookmarked)
                      .map((word) => (
                        <div
                          key={word.id}
                          className="bg-white rounded-2xl p-6 border border-[#E2E8F0] shadow-sm flex flex-col gap-3 hover:shadow-md transition-all relative group"
                        >
                          <div className="flex justify-between items-start">
                            <span className="font-extrabold text-primary font-display text-lg">
                              {word.word}
                            </span>
                            <button
                              onClick={() => toggleBookmark(word.id)}
                              className="p-1 text-primary hover:bg-gray-100 rounded-full"
                              title="Remove Bookmark"
                            >
                              <Bookmark className="w-4 h-4 fill-primary text-primary" />
                            </button>
                          </div>
                          
                          <p className="text-xs font-semibold text-gray-400 font-sans">
                            {word.phonetic} • {word.partOfSpeech}
                          </p>

                          <p className="text-xs font-medium text-gray-600 leading-normal mt-1">
                            {word.meaning}
                          </p>

                          <div className="bg-[#F8FAFC] p-3 rounded-lg border border-gray-50 text-[11px] text-gray-500 font-medium italic mt-auto">
                            "{word.exampleSentence}"
                          </div>
                        </div>
                      ))}

                    {words.filter(w => w.isBookmarked).length === 0 && (
                      <div className="col-span-full p-8 text-center text-gray-400 font-semibold">
                        You have not bookmarked any vocabulary words yet. Tap the bookmark icon on flashcards to save.
                      </div>
                    )}
                  </div>
                )}

              </section>

            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-[#E2E8F0] py-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="font-bold text-lg text-primary font-display">LingoFlow</div>
          
          <div className="flex gap-6 text-xs font-semibold text-gray-400">
            <a href="#" onClick={(e) => { e.preventDefault(); alert("Privacy Policy is maintained in standard legal records."); }} className="hover:text-primary transition-colors">Privacy Policy</a>
            <a href="#" onClick={(e) => { e.preventDefault(); alert("Terms of Service is maintained in standard legal records."); }} className="hover:text-primary transition-colors">Terms of Service</a>
            <a href="#" onClick={(e) => { e.preventDefault(); alert("Language settings are currently optimized for English learners."); }} className="hover:text-primary transition-colors">Language Settings</a>
          </div>

          <div className="text-xs text-gray-400 font-semibold">
            © 2026 LingoFlow. Effortless Progress.
          </div>
        </div>
      </footer>

      {/* DIALOG MODAL: ADD / EDIT WORD */}
      {isWordModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl border border-[#E2E8F0] shadow-xl max-w-lg w-full overflow-hidden flex flex-col"
          >
            {/* Modal Header */}
            <div className="bg-[#F8FAFC] px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
              <h3 className="text-lg font-bold font-display text-gray-900">
                {editingWord ? "Edit Vocabulary Word" : "Add New Vocabulary Word"}
              </h3>
              <button
                onClick={() => setIsWordModalOpen(false)}
                className="p-1 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveWord} className="p-6 space-y-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider" htmlFor="m_word">Word</label>
                  <input
                    type="text"
                    id="m_word"
                    required
                    value={wordForm.word}
                    onChange={(e) => setWordForm(prev => ({ ...prev, word: e.target.value }))}
                    placeholder="e.g. Resilient"
                    className="w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:border-primary outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider" htmlFor="m_phonetic">Phonetic</label>
                  <input
                    type="text"
                    id="m_phonetic"
                    value={wordForm.phonetic}
                    onChange={(e) => setWordForm(prev => ({ ...prev, phonetic: e.target.value }))}
                    placeholder="e.g. [rɪˈzɪliənt]"
                    className="w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:border-primary outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider" htmlFor="m_pos">Part of Speech</label>
                <select
                  id="m_pos"
                  value={wordForm.partOfSpeech}
                  onChange={(e) => setWordForm(prev => ({ ...prev, partOfSpeech: e.target.value }))}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm bg-white focus:border-primary outline-none"
                >
                  <option value="Noun">Noun</option>
                  <option value="Adjective">Adjective</option>
                  <option value="Adj">Adj (Abbr)</option>
                  <option value="Verb">Verb</option>
                  <option value="Adverb">Adverb</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider" htmlFor="m_meaning">Meaning / Definition</label>
                <textarea
                  id="m_meaning"
                  required
                  rows={2}
                  value={wordForm.meaning}
                  onChange={(e) => setWordForm(prev => ({ ...prev, meaning: e.target.value }))}
                  placeholder="e.g. Able to withstand or recover quickly from difficult conditions."
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:border-primary outline-none resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider" htmlFor="m_example">Example Sentence</label>
                <textarea
                  id="m_example"
                  rows={2}
                  value={wordForm.exampleSentence}
                  onChange={(e) => setWordForm(prev => ({ ...prev, exampleSentence: e.target.value }))}
                  placeholder="e.g. Babies are generally far more resilient than new parents realize."
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:border-primary outline-none resize-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider" htmlFor="m_translation">Translation</label>
                <input
                  type="text"
                  id="m_translation"
                  value={wordForm.translation}
                  onChange={(e) => setWordForm(prev => ({ ...prev, translation: e.target.value }))}
                  placeholder="e.g. Resiliente"
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-xl text-sm focus:border-primary outline-none"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-4 flex gap-3 justify-end border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsWordModalOpen(false)}
                  className="px-4 py-2 border border-gray-200 text-gray-500 font-bold rounded-xl text-xs cursor-pointer hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-primary hover:bg-surface-tint text-white font-bold rounded-xl text-xs cursor-pointer shadow-xs"
                >
                  {editingWord ? "Save Changes" : "Add Word"}
                </button>
              </div>

            </form>

          </motion.div>
        </div>
      )}

    </div>
  );
}

// Simple Custom Bot Icon fallback inside UI
function BotIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={1.5}
      stroke="currentColor"
      className={className}
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25"
      />
    </svg>
  );
}
