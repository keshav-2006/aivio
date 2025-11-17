"use client";
import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Upload, Play, Download, ChevronLeft, ChevronRight, Eye, EyeOff, CheckCircle, XCircle, Zap, Brain, ArrowLeft } from 'lucide-react';
import FlashcardSlider from '@/components/FlashcardSlider';
import jsPDF from 'jspdf';
import ReactMarkdown from "react-markdown";

const languages = [
  { code: 'en', name: 'English' },
];

// const mockQuizData = [
//   {
//     question: "What is the primary focus of the video?",
//     options: ["Historical development of AI", "Machine learning applications", "Programming languages", "Computer hardware"],
//     correct: 1
//   },
//   {
//     question: "According to the video, which of the following is NOT an application of machine learning?",
//     options: ["Voice assistants", "Recommendation systems", "Mechanical engineering", "Image recognition"],
//     correct: 2
//   },
//   {
//     question: "What term did the speaker use to describe the process of improving model accuracy?",
//     options: ["Reinforcement", "Iteration", "Transformation", "Compilation"],
//     correct: 1
//   },
//   {
//     question: "Which learning type focuses on finding patterns in unlabeled data?",
//     options: ["Supervised learning", "Unsupervised learning", "Reinforcement learning", "Deep learning"],
//     correct: 1
//   },
//   {
//     question: "What is the main advantage of neural networks mentioned in the video?",
//     options: ["Speed", "Accuracy", "Pattern recognition", "Memory efficiency"],
//     correct: 2
//   },
//   {
//     question: "What is the role of activation functions in neural networks?",
//     options: ["Data storage", "Network topology", "Non-linear transformations", "Memory management"],
//     correct: 2
//   },
//   {
//     question: "Which technique is used to prevent overfitting in machine learning models?",
//     options: ["Regularization", "Amplification", "Multiplication", "Division"],
//     correct: 0
//   }
// ];

// const mockFlashcardsData = [
//   {
//     front: "Machine Learning Definition",
//     back: "A subset of artificial intelligence that enables computers to learn and improve from experience without being explicitly programmed for every task."
//   },
//   {
//     front: "Supervised Learning",
//     back: "Learning method where the algorithm learns from labeled training data to make predictions or decisions on new, unseen data."
//   },
//   {
//     front: "Unsupervised Learning", 
//     back: "Learning method that finds hidden patterns or intrinsic structures in input data without labeled examples or guidance."
//   },
//   {
//     front: "Neural Networks",
//     back: "Computing systems inspired by biological neural networks, consisting of interconnected nodes that process information through weighted connections."
//   },
//   {
//     front: "Deep Learning",
//     back: "A subset of machine learning using neural networks with multiple layers to extract and transform features from data automatically."
//   },
//   {
//     front: "Algorithm Training",
//     back: "The process of teaching a machine learning model to make accurate predictions by feeding it data and adjusting its parameters."
//   }
// ];

// const mockExercises = [
//   {
//     type: "fill-blank",
//     question: "Machine learning is a subset of _______ intelligence that enables computers to learn without explicit programming.",
//     answer: "artificial",
//     explanation: "Machine learning is indeed a subset of artificial intelligence (AI) that gives computers the ability to learn and improve from experience automatically."
//   },
//   {
//     type: "short-answer",
//     question: "Explain the difference between supervised and unsupervised learning in 2-3 sentences.",
//     answer: "Supervised learning uses labeled data to train models, where the algorithm learns from input-output pairs to make predictions. Unsupervised learning finds patterns in unlabeled data without knowing the correct answers beforehand.",
//     explanation: "This fundamental distinction is crucial in machine learning as it determines the type of problems each approach can solve and the kind of data required."
//   },
//   {
//     type: "multiple-choice",
//     question: "Which of the following is NOT a common application of machine learning?",
//     options: ["Image recognition", "Natural language processing", "Manual data entry", "Recommendation systems"],
//     correct: 2,
//     answer: "Manual data entry",
//     explanation: "Manual data entry is a human task that doesn't involve machine learning algorithms, while the other options are all common ML applications."
//   },
//   {
//     type: "long-answer",
//     question: "Describe how neural networks mimic the human brain and provide three real-world applications.",
//     answer: "Neural networks are computational models inspired by biological neural networks in the human brain. They consist of interconnected nodes (neurons) that process information through weighted connections, similar to how brain neurons communicate through synapses. The network learns by adjusting these weights based on training data. Three real-world applications include: 1) Image recognition in smartphones for face detection and photo tagging, 2) Natural language processing in virtual assistants like Siri and Alexa for understanding speech, and 3) Autonomous vehicle navigation for object detection and decision-making while driving.",
//     explanation: "This demonstrates the biological inspiration behind neural networks and their practical applications in modern technology."
//   },
//   {
//     type: "code-completion",
//     question: "Complete this Python code to create a simple linear regression model:\n\nfrom sklearn.linear_model import _______\nmodel = _______()\nmodel.fit(X_train, _______)",
//     answer: "from sklearn.linear_model import LinearRegression\nmodel = LinearRegression()\nmodel.fit(X_train, y_train)",
//     explanation: "This shows the basic structure for creating and training a linear regression model using scikit-learn, one of the most popular machine learning libraries."
//   },
//   {
//     type: "scenario-based",
//     question: "You're tasked with building a system to detect spam emails. What type of machine learning approach would you use and why?",
//     answer: "I would use supervised learning, specifically text classification. This approach is suitable because we have labeled examples of spam and non-spam emails to train the model. The algorithm would learn from features like word frequency, sender information, and email structure to classify new emails.",
//     explanation: "Spam detection is a classic supervised learning problem where historical labeled data is used to train a classifier for future predictions."
//   }
// ];

const VideoLinguaGen = () => {
  const { toast } = useToast();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const BASE_URL = `${process.env.NEXT_PUBLIC_BACKEND_NODE_URL}/api/content`;

  const handleGoToDashboard = () => {
    // Get user role from localStorage
    const userRole = typeof window !== 'undefined' ? localStorage.getItem('role') : null;
    
    // Navigate to appropriate dashboard based on role
    switch(userRole) {
        case 'candidate':
            router.push('/candidate-dashboard');
            break;
        case 'recruiter':
            router.push('/recruiter-dashboard');
            break;
        case 'tpo':
            router.push('/tpo-dashboard');
            break;
        case 'admin':
            router.push('/admin');
            break;
        default:
            router.push('/dashboard');
            break;
    }
  };

  const endpoints = {
    summary: `${BASE_URL}/summary`,
    flashcards: `${BASE_URL}/flashcards`,
    quiz: `${BASE_URL}/quiz`,
    exercises: `${BASE_URL}/exercise`,
    transcript: `${BASE_URL}/user/transcriptions`,
    note: `${BASE_URL}/generate-note`,
    transcribe: `${BASE_URL}/transcribe`,
    transcribeLink: `${BASE_URL}/transcribelink`,
  };


  type QuizQuestion = {
    question: string;
    options: string[];
    correct: number; // index of correct answer
  };

  type Exercise = {
    type: 'fill-blank' | 'multiple-choice' | 'code-completion' | 'short-answer' | 'long-answer' | 'scenario-based';
    question: string;
    options?: string[];
    answer: string;
    explanation?: string;
  };

  type HistoryItem = {
    title: string;
    date: string;
    type: string;
    hasVideo: boolean;
    videoTitle: string;
    created_at?: string; // optional for API responses
    source_type?: 'file' | 'youtube'; // optional for API responses
  };


  // State management
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [originalLanguage, setOriginalLanguage] = useState('');
  const [transcriptLanguage, setTranscriptLanguage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [progress, setProgress] = useState(0);
  const [hasContent, setHasContent] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');

  // Content state
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [transcript, setTranscript] = useState('');
  const [summary, setSummary] = useState('');
  const [flashcards, setFlashcards] = useState<{ front: string, back: string }[]>([]);
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<{ [key: number]: number }>({});
  const [showQuizResults, setShowQuizResults] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [showExerciseAnswers, setShowExerciseAnswers] = useState<{ [key: number]: boolean }>({});
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [exerciseAnswers, setExerciseAnswers] = useState<Record<number, string>>({});


  // Individual section generation states
  const [isGeneratingFlashcards, setIsGeneratingFlashcards] = useState(false);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [isGeneratingExercises, setIsGeneratingExercises] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [isGeneratingTranscript, setIsGeneratingTranscript] = useState(false);
  const [sectionsGenerated, setSectionsGenerated] = useState({
    summary: false,
    flashcards: false,
    quiz: false,
    exercises: false,
    transcript: false
  });

  // History state
  // const [history, setHistory] = useState([
  //   {
  //     title: "Machine Learning Basics",
  //     date: "Today, 2:45 PM",
  //     type: "complete",
  //     hasVideo: true,
  //     videoTitle: "Machine Learning Basics - Complete Course"
  //   },
  //   {
  //     title: "Data Science Workshop",
  //     date: "Yesterday, 10:20 AM",
  //     type: "complete",
  //     hasVideo: true,
  //     videoTitle: "Data Science Workshop - Full Tutorial"
  //   },
  //   {
  //     title: "Python Programming Tutorial",
  //     date: "Aug 12, 2023",
  //     type: "complete",
  //     hasVideo: true,
  //     videoTitle: "Python Programming - Complete Guide"
  //   }
  // ]);

  // useEffect(() => {
  //   const fetchHistory = async () => {
  //     try {
  //       const res = await fetch("https://node.skillara.asia/api/content/user/history", {
  //         headers: {
            //           Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`
  //         }
  //       });

  //       if (!res.ok) throw new Error("Failed to fetch history");

  //       const data = await res.json();
  //       setHistory(data.history); // or adjust this based on actual response
  //     } catch (err) {
  //       console.error("Error fetching history:", err);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchHistory();
  // }, []);

  const getYouTubeVideoId = (url: string) => {
    const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
    return match ? match[1] : null;
  };

  const getYouTubeEmbedUrl = (videoId: string) => {
    return `https://www.youtube.com/embed/${videoId}`;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 500 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select a file smaller than 500MB",
          variant: "destructive"
        });
        return;
      }
      if (!file.type.includes('video')) {
        toast({
          title: "Invalid file type",
          description: "Please select a video file (MP4, MOV)",
          variant: "destructive"
        });
        return;
      }
      setSelectedFile(file);
      setVideoUrl('');
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const file = event.dataTransfer.files[0];
    if (file) {
      if (file.size > 500 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select a file smaller than 500MB",
          variant: "destructive"
        });
        return;
      }
      if (!file.type.includes('video')) {
        toast({
          title: "Invalid file type",
          description: "Please select a video file (MP4, MOV)",
          variant: "destructive"
        });
        return;
      }
      setSelectedFile(file);
      setVideoUrl('');
    }
  };

  const simulateProcessing = async (steps: { name: string, duration: number }[]) => {
    let totalProgress = 0;

    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(steps[i].name);
      await new Promise(resolve => setTimeout(resolve, steps[i].duration));
      totalProgress = ((i + 1) / steps.length) * 100;
      setProgress(totalProgress);
    }
  };

  const handleVideoTranscription = async () => {
    const formData = new FormData();
    formData.append("video", selectedFile!);
    formData.append("target_language", transcriptLanguage);

    const res = await fetch(`${endpoints.transcribe}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`
      },
      body: formData
    });

    if (!res.ok) throw new Error("Video transcription failed");
    const data = await res.json();
    return data.transcriptId; // optional if you need it
  };

  const handleYouTubeTranscription = async () => {
    const formData = new FormData();
    formData.append("youtube_link", videoUrl);
    formData.append("target_language", transcriptLanguage);

    const res = await fetch(`${endpoints.transcribeLink}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`
        // ❌ DO NOT set "Content-Type" manually when using FormData
      },
      body: formData
    });

    if (!res.ok) throw new Error("YouTube transcription failed");
    const data = await res.json();
    return data.transcriptId; // optional if needed
  };




  const getAuthHeaders = () => ({
    Authorization: `Bearer ${typeof window !== 'undefined' ? localStorage.getItem('token') : ''}`
  });

  function convertToMarkdown(text: string): string {
    return text
      .split("\n")
      .map(line => `- ${line.trim()}`) // Turn each line into a bullet point
      .join("\n");
  }


  const buildQuery = (params: Record<string, string | undefined>) =>
    Object.entries(params)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .filter(([_key, v]) => v !== undefined)
      .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v!)}`)
      .join("&");

  // -------------------------
  // ✅ SUMMARY
  // -------------------------
  const generateSummaryContent = async () => {
    const steps = [
      { name: "Uploading video...", duration: 1000 },
      { name: "Detecting language...", duration: 1500 },
      { name: "Analyzing content...", duration: 2000 },
      { name: "Generating summary...", duration: 1500 },
      { name: "Finalizing...", duration: 500 }
    ];
    await simulateProcessing(steps);

    try {
      const query = buildQuery({
        videoUrl,
        language: transcriptLanguage,
        fileName: selectedFile?.name
      });

      const res = await fetch(`${endpoints.summary}?${query}`, {
        method: "GET",
        headers: getAuthHeaders()
      });

      if (!res.ok) throw new Error("Summary request failed");
      const data = await res.json();

      // setSummary(data.summary);
      setSummary(convertToMarkdown(data.summary));
      setSectionsGenerated(prev => ({ ...prev, summary: true }));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      toast({
        title: "Summary Error",
        description: "Failed to generate summary",
        variant: "destructive"
      });
    }
  };

  // -------------------------
  // ✅ FLASHCARDS
  // -------------------------
  const generateFlashcards = async () => {
    setIsGeneratingFlashcards(true);
    setProgress(0);

    try {
      await simulateProcessing([
        { name: "Analyzing video content...", duration: 1000 },
        { name: "Extracting key concepts...", duration: 1500 },
        { name: "Creating flashcards...", duration: 1000 }
      ]);

      const query = buildQuery({
        videoUrl,
        fileName: selectedFile?.name
      });

      const res = await fetch(`${endpoints.flashcards}?${query}`, {
        method: "GET",
        headers: getAuthHeaders()
      });

      if (!res.ok) throw new Error("Flashcards request failed");

      const data = await res.json();

      // ✅ Convert string[] into FlashcardData[]
      const formattedFlashcards = data.flashcards.map((text: string) => ({
        front: text,                   // Show raw text as front
        back: "Refer to the video for more explanation." // Placeholder back
      }));

      setFlashcards(formattedFlashcards);
      setSectionsGenerated(prev => ({ ...prev, flashcards: true }));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast({
        title: "Flashcard Error",
        description: "Failed to fetch flashcards",
        variant: "destructive"
      });
    }

    setIsGeneratingFlashcards(false);
  };



  // -------------------------
  // ✅ QUIZ
  // -------------------------
  const generateQuiz = async () => {
    setIsGeneratingQuiz(true);
    setProgress(0);

    await simulateProcessing([
      { name: "Analyzing video content...", duration: 1000 },
      { name: "Creating questions...", duration: 1500 },
      { name: "Generating options...", duration: 1000 }
    ]);

    try {
      const query = buildQuery({
        videoUrl,
        fileName: selectedFile?.name
      });

      const res = await fetch(`${endpoints.quiz}?${query}`, {
        method: "GET",
        headers: getAuthHeaders()
      });

      if (!res.ok) throw new Error("Quiz request failed");

      const data = await res.json();

      // ✅ Transform API data to match expected quiz format
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transformed = data.map((item: any) => {
        const correctIndex = item.options.findIndex((opt: string) =>
          opt.trim().startsWith(item.answer + ".")
        );

        return {
          question: item.question,
          options: item.options,
          correct: correctIndex
        };
      });

      setQuizQuestions(transformed);
      setSectionsGenerated(prev => ({ ...prev, quiz: true }));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast({
        title: "Quiz Error",
        description: "Failed to generate quiz",
        variant: "destructive"
      });
    }

    setIsGeneratingQuiz(false);
  };

  // -------------------------
  // ✅ EXERCISES
  // -------------------------
  const generateExercises = async () => {
    setIsGeneratingExercises(true);
    setProgress(0);

    await simulateProcessing([
      { name: "Analyzing video content...", duration: 1000 },
      { name: "Creating exercises...", duration: 1500 },
      { name: "Generating answers...", duration: 1000 }
    ]);

    try {
      const query = buildQuery({
        videoUrl,
        fileName: selectedFile?.name
      });

      const res = await fetch(`${endpoints.exercises}?${query}`, {
        method: "GET",
        headers: getAuthHeaders()
      });

      if (!res.ok) throw new Error("Exercise request failed");

      const data = await res.json();

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const transformedExercises: any[] = [];

      // 1. Fill in the Blanks
      data.fillBlanks.forEach((question: string, idx: number) => {
        transformedExercises.push({
          type: "fill-blank",
          question,
          answer: data.answers.fillBlanks[idx] || ""
        });
      });

      // 2. Short Answer
      data.shortAnswer.forEach((question: string, idx: number) => {
        transformedExercises.push({
          type: "short-answer",
          question,
          answer: data.answers.shortAnswer[idx] || ""
        });
      });

      // 3. Long Answer
      data.longAnswer.forEach((question: string, idx: number) => {
        transformedExercises.push({
          type: "long-answer",
          question,
          answer: data.answers.longAnswer[idx] || ""
        });
      });

      // ✅ Optional: shuffle the exercises if you want randomized order
      // transformedExercises.sort(() => Math.random() - 0.5);

      setExercises(transformedExercises);
      setSectionsGenerated(prev => ({ ...prev, exercises: true }));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast({
        title: "Exercise Error",
        description: "Failed to generate exercises",
        variant: "destructive"
      });
    }

    setIsGeneratingExercises(false);
  };


  // -------------------------
  // ✅ MASTER TRIGGER
  // -------------------------
  const generateContent = async () => {
    if (!selectedFile && !videoUrl) {
      toast({
        title: "No video selected",
        description: "Please upload a video or provide a URL",
        variant: "destructive"
      });
      return;
    }

    if (!transcriptLanguage) {
      toast({
        title: "Language not selected",
        description: "Please select a transcript language",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);
    setProgress(0);

    try {
      // Step 1: Transcribe based on source
      if (selectedFile) {
        await handleVideoTranscription();
      } else if (videoUrl) {
        await handleYouTubeTranscription();
      }

      // Step 2: Generate Summary
      await generateSummaryContent();

      // Step 3: Mark content as ready
      setIsProcessing(false);
      setHasContent(true);
      setActiveTab("content");

      // Step 4: Add to history
      const title = selectedFile
        ? selectedFile.name.replace(/\.[^/.]+$/, "")
        : "Video Content";

      const newHistoryItem = {
        title,
        date: new Date().toLocaleString(),
        type: "complete",
        hasVideo: true,
        videoTitle: `${title} - Complete Course`
      };

      setHistory([newHistoryItem, ...history]);

      // Step 5: Toast
      toast({
        title: "Summary generated successfully!",
        description: "Your video summary has been processed and is ready for review."
      });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      setIsProcessing(false);
      toast({
        title: "Generation Failed",
        description: (error as Error).message || "An error occurred while generating content.",
        variant: "destructive"
      });
    }
  };

  useEffect(() => {
    const fetchTranscriptions = async () => {
      try {
        const query = buildQuery({ videoUrl, transcriptLanguage }); // Optional: Adjust query params
        const res = await fetch(`${endpoints.transcript}?${query}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders(),
          },
        });

        const data = await res.json();
        setHistory(data.transcriptions || []);
      } catch (error) {
        console.error("Failed to fetch transcription history", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTranscriptions();
  }, [endpoints.transcript, videoUrl, transcriptLanguage]);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const generatePDFfromAPI = (item: any) => {
    const doc = new jsPDF();
    const margin = 20;
    let y = margin;

    doc.setFontSize(18);
    doc.text("Complete Content Package", margin, y);
    y += 10;

    doc.setFontSize(12);
    doc.text(`Generated on: ${new Date(item.created_at).toLocaleString()}`, margin, y);
    y += 10;

    // Summary
    if (item.summary) {
      doc.setFontSize(16);
      doc.text("Summary", margin, y);
      y += 8;

      doc.setFontSize(12);
      const lines = doc.splitTextToSize(item.summary, 170);
      doc.text(lines, margin, y);
      y += lines.length * 6 + 5;
    }

    // Flashcards
    if (item.flashcards?.length) {
      doc.addPage();
      y = margin;
      doc.setFontSize(16);
      doc.text("Flashcards", margin, y);
      y += 10;

      item.flashcards.forEach((fc: string, idx: number) => {
        const lines = doc.splitTextToSize(`${idx + 1}. ${fc}`, 170);
        lines.forEach((line:string) => {
          if (y > 280) {
            doc.addPage();
            y = margin;
          }
          doc.text(line, margin, y);
          y += 6;
        });
        y += 5;
      });
    }

    // Quiz
    if (item.quiz?.length) {
      doc.addPage();
      y = margin;
      doc.setFontSize(16);
      doc.text("Quiz Questions", margin, y);
      y += 10;

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      item.quiz.forEach((q: any, idx: number) => {
        const questionLines = doc.splitTextToSize(`${idx + 1}. ${q.question}`, 170);
        doc.text(questionLines, margin, y);
        y += questionLines.length * 6 + 4;

        q.options.forEach((opt: string, optIdx: number) => {
          const isCorrect = q.answer === ["A", "B", "C", "D"][optIdx];
          const prefix = isCorrect ? "✓" : " ";
          doc.text(`${prefix} ${String.fromCharCode(65 + optIdx)}. ${opt}`, margin + 8, y);
          y += 5;
        });
        y += 6;
      });
    }

    // Exercises
    if (item.exercises?.fillBlanks?.length || item.exercises?.longAnswer?.length || item.exercises?.shortAnswer?.length) {
      doc.addPage();
      y = margin;
      doc.setFontSize(16);
      doc.text("Practice Exercises", margin, y);
      y += 10;

      const addExerciseSection = (title: string, questions: string[], answers: string[]) => {
        doc.setFontSize(14);
        doc.text(title, margin, y);
        y += 8;

        questions.forEach((q, i) => {
          if (y > 260) {
            doc.addPage();
            y = margin;
          }

          doc.setFontSize(12);
          doc.text(`Q${i + 1}: ${q}`, margin, y);
          y += 6;
          doc.text(`A: ${answers[i]}`, margin + 6, y);
          y += 10;
        });
      };

      addExerciseSection("Fill in the Blanks", item.exercises.fillBlanks || [], item.exercises.answers.fillBlanks || []);
      addExerciseSection("Short Answers", item.exercises.shortAnswer || [], item.exercises.answers.shortAnswer || []);
      addExerciseSection("Long Answers", item.exercises.longAnswer || [], item.exercises.answers.longAnswer || []);
    }

    // Transcript
    if (item.translated_transcript) {
      doc.addPage();
      y = margin;
      doc.setFontSize(16);
      doc.text("Transcript", margin, y);
      y += 10;

      const lines = doc.splitTextToSize(item.translated_transcript, 170);
      lines.forEach((line:string) => {
        if (y > 280) {
          doc.addPage();
          y = margin;
        }
        doc.text(line, margin, y);
        y += 6;
      });
    }

    doc.save(`content_package_${item.id}.pdf`);
    toast({ title: "PDF Downloaded", description: "The complete content was saved as PDF." });
  };



  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const generateTranscriptContent = async () => {
    setIsGeneratingTranscript(true);
    setProgress(0);

    await simulateProcessing([
      { name: 'Processing audio...', duration: 1000 },
      { name: 'Converting speech to text...', duration: 2000 },
      { name: 'Formatting transcript...', duration: 1000 }
    ]);

    try {
      const query = buildQuery({
        videoUrl,
        transcriptLanguage
      });

      const res = await fetch(`${endpoints.transcript}?${query}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders()
        }
      });

      if (!res.ok) throw new Error("Transcript request failed");

      const data = await res.json();

      // ✅ Extract translated_transcript from the response
      const latestTranscription = data.transcriptions?.[0]; // Assume latest/first item
      const translatedTranscript = latestTranscription?.translated_transcript || "No transcript found.";

      setTranscript(translatedTranscript);
      setSectionsGenerated(prev => ({ ...prev, transcript: true }));
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (err) {
      toast({
        title: "Transcript Error",
        description: "Failed to fetch transcript",
        variant: "destructive"
      });
    }

    setIsGeneratingTranscript(false);
  };


  const handleQuizAnswer = (questionIndex: number, answerIndex: number) => {
    setQuizAnswers({ ...quizAnswers, [questionIndex]: answerIndex });
  };

  const checkQuizAnswer = (questionIndex: number) => {
    const userAnswer = quizAnswers[questionIndex];
    const correctAnswer = quizQuestions[questionIndex]?.correct;
    return userAnswer === correctAnswer;
  };

  const getQuizScore = () => {
    let correct = 0;
    quizQuestions.forEach((_, index) => {
      if (checkQuizAnswer(index)) correct++;
    });
    return { correct, total: quizQuestions.length };
  };

  const toggleExerciseAnswer = (index: number) => {
    setShowExerciseAnswers({
      ...showExerciseAnswers,
      [index]: !showExerciseAnswers[index]
    });
  };



  // const generatePDF = (item: HistoryItem) => {
  //   const doc = new jsPDF();
  //   const margin = 20;
  //   let yPosition = margin;

  //   // Add title
  //   doc.setFontSize(20);
  //   doc.text(item.title, margin, yPosition);
  //   yPosition += 15;

  //   // Add date
  //   doc.setFontSize(12);
  //   doc.text(`Generated on: ${item.date}`, margin, yPosition);
  //   yPosition += 20;

  //   // Add Summary section
  //   if (sectionsGenerated.summary && summary) {
  //     doc.setFontSize(16);
  //     doc.text('Summary', margin, yPosition);
  //     yPosition += 10;

  //     doc.setFontSize(12);
  //     const summaryLines = doc.splitTextToSize(summary, 170);
  //     doc.text(summaryLines, margin, yPosition);
  //     yPosition += summaryLines.length * 6 + 15;
  //   }

  //   // Add Flashcards section
  //   if (sectionsGenerated.flashcards && flashcards.length > 0) {
  //     doc.setFontSize(16);
  //     doc.text('Flashcards', margin, yPosition);
  //     yPosition += 10;

  //     flashcards.forEach((card, index) => {
  //       if (yPosition > 250) {
  //         doc.addPage();
  //         yPosition = margin;
  //       }

  //       doc.setFontSize(12);
  //       doc.text(`${index + 1}. ${card.front}`, margin, yPosition);
  //       yPosition += 8;

  //       const backLines = doc.splitTextToSize(card.back, 170);
  //       doc.text(backLines, margin + 10, yPosition);
  //       yPosition += backLines.length * 6 + 10;
  //     });
  //     yPosition += 10;
  //   }

  //   // Add Quiz section
  //   if (sectionsGenerated.quiz && quizQuestions.length > 0) {
  //     if (yPosition > 200) {
  //       doc.addPage();
  //       yPosition = margin;
  //     }

  //     doc.setFontSize(16);
  //     doc.text('Quiz Questions', margin, yPosition);
  //     yPosition += 10;

  //     quizQuestions.forEach((question: any, index: number) => {
  //       if (yPosition > 230) {
  //         doc.addPage();
  //         yPosition = margin;
  //       }

  //       doc.setFontSize(12);
  //       const questionLines = doc.splitTextToSize(`${index + 1}. ${question.question}`, 170);
  //       doc.text(questionLines, margin, yPosition);
  //       yPosition += questionLines.length * 6 + 5;

  //       question.options.forEach((option: string, optIndex: number) => {
  //         const isCorrect = optIndex === question.correct;
  //         const prefix = isCorrect ? '✓ ' : '  ';
  //         doc.text(`${prefix}${String.fromCharCode(65 + optIndex)}. ${option}`, margin + 10, yPosition);
  //         yPosition += 6;
  //       });
  //       yPosition += 10;
  //     });
  //   }

  //   // Add Exercises section
  //   if (sectionsGenerated.exercises && exercises.length > 0) {
  //     doc.addPage();
  //     yPosition = margin;

  //     doc.setFontSize(16);
  //     doc.text('Practice Exercises', margin, yPosition);
  //     yPosition += 10;

  //     exercises.forEach((exercise: any, index: number) => {
  //       if (yPosition > 220) {
  //         doc.addPage();
  //         yPosition = margin;
  //       }

  //       doc.setFontSize(12);
  //       doc.text(`Exercise ${index + 1} (${exercise.type?.toUpperCase()})`, margin, yPosition);
  //       yPosition += 8;

  //       const questionLines = doc.splitTextToSize(exercise.question, 170);
  //       doc.text(questionLines, margin, yPosition);
  //       yPosition += questionLines.length * 6 + 8;

  //       doc.text('Answer:', margin, yPosition);
  //       yPosition += 6;

  //       const answerLines = doc.splitTextToSize(exercise.answer, 170);
  //       doc.text(answerLines, margin + 10, yPosition);
  //       yPosition += answerLines.length * 6 + 15;
  //     });
  //   }

  //   // Add Transcript section
  //   if (sectionsGenerated.transcript && transcript) {
  //     doc.addPage();
  //     yPosition = margin;

  //     doc.setFontSize(16);
  //     doc.text('Full Transcript', margin, yPosition);
  //     yPosition += 10;

  //     doc.setFontSize(12);
  //     const transcriptLines = doc.splitTextToSize(transcript, 170);
  //     transcriptLines.forEach((line: string) => {
  //       if (yPosition > 280) {
  //         doc.addPage();
  //         yPosition = margin;
  //       }
  //       doc.text(line, margin, yPosition);
  //       yPosition += 6;
  //     });
  //   }

  //   // Save PDF
  //   doc.save(`${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_complete_content.pdf`);

  //   toast({
  //     title: "PDF Generated Successfully!",
  //     description: `Complete content package for "${item.title}" has been downloaded.`,
  //   });
  // };


  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-300 via-yellow-500 to-orange-400">
      <div className="container mx-auto px-4 py-8">
        {/* Go to Dashboard Button */}
        <div className="mb-6">
          <Button
            onClick={handleGoToDashboard}
            className="bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center gap-2"
          >
            <ArrowLeft className="h-4 w-4 mr-0 max-[425px]:mr-0" />
            <span className="inline-block max-[425px]:hidden">Go to Dashboard</span>
          </Button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold mb-4 text-yellow-700 drop-shadow-lg">
            Content Generator
          </h1>
          <p className="text-xl text-yellow-900/80">Transform videos into comprehensive learning materials</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-yellow-200/60 rounded-lg shadow">
            <TabsTrigger value="upload" className="flex items-center gap-2 text-yellow-900 data-[state=active]:bg-yellow-400 data-[state=active]:text-yellow-900">
              <Upload className="w-4 h-4" />
              Upload & Process
            </TabsTrigger>
            <TabsTrigger value="content" disabled={!hasContent} className="flex items-center gap-2 text-yellow-900 data-[state=active]:bg-yellow-400 data-[state=active]:text-yellow-900">
              <Brain className="w-4 h-4" />
              Generated Content
            </TabsTrigger>
           {/*<TabsTrigger value="history" className="flex items-center gap-2 text-yellow-900 data-[state=active]:bg-yellow-400 data-[state=active]:text-yellow-900">
              <Clock className="w-4 h-4" />
              History
            </TabsTrigger>*/}
          </TabsList>

          <TabsContent value="upload" className="mt-8">
            <Card className="w-full max-w-4xl mx-auto bg-yellow-100/80 border-yellow-300 shadow-lg">
              <CardHeader>
                <CardTitle>
                  Upload Your Video or Paste a Link
                </CardTitle>
                <CardDescription>
                  Support for MP4, MOV formats (Max: 500MB). Generate transcripts, summaries, flashcards, and quizzes in multiple languages.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Video Preview */}
                {(selectedFile || videoUrl) && (
                  <div className="mb-6">
                    <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                      <h4 className="font-medium mb-3 flex items-center gap-2 text-yellow-900">
                        <Play className="w-4 h-4 text-yellow-700" />
                        Video Preview
                      </h4>
                      {selectedFile && (
                        <div className="aspect-video bg-yellow-100 rounded-lg overflow-hidden">
                          <video
                            controls
                            className="w-full h-full object-cover"
                            src={URL.createObjectURL(selectedFile)}
                          >
                            Your browser does not support the video tag.
                          </video>
                            <div className="p-4 text-center bg-yellow-50">
                            <p className="font-medium text-yellow-900">{selectedFile.name}</p>
                            <p className="text-sm text-yellow-900/70">
                              {(selectedFile.size / (1024 * 1024)).toFixed(1)} MB
                            </p>
                          </div>
                        </div>
                      )}
                      {videoUrl && !selectedFile && (
                        <div className="aspect-video bg-yellow-100 rounded-lg overflow-hidden">
                          {getYouTubeVideoId(videoUrl) ? (
                            <iframe
                              src={getYouTubeEmbedUrl(getYouTubeVideoId(videoUrl)!)}
                              className="w-full h-full"
                              frameBorder="0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <div className="text-center">
                                <Play className="w-12 h-12 text-yellow-700 mx-auto mb-2" />
                                <p className="font-medium text-yellow-900">Video URL Detected</p>
                                <p className="text-sm text-yellow-900/70 break-all px-4">
                                  {videoUrl}
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* File Upload Area */}
                <div
                  className="border-2 border-dashed border-yellow-400 rounded-lg p-8 text-center hover:border-yellow-500 transition-colors cursor-pointer bg-yellow-50/80"
                  onDrop={handleDrop}
                  onDragOver={(e) => e.preventDefault()}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-12 h-12 text-yellow-700 mx-auto mb-4" />
                  <p className="text-lg mb-2 text-yellow-900">
                    {selectedFile ? selectedFile.name : "Drag & Drop your video file here or"}
                  </p>
                  <Button variant="default" className="mb-2 bg-yellow-400 text-yellow-900 hover:bg-yellow-500">
                    Browse Files
                  </Button>
                  <p className="text-sm text-yellow-900/70">
                    Supported formats: MP4, MOV (Max: 500MB)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>

                <div className="text-center">
                  <span className="text-yellow-700 font-semibold">OR</span>
                </div>

                {/* URL Input */}
                <div className="space-y-2">
                  <Label htmlFor="video-url" className="flex items-center gap-2 text-yellow-900">
                    <Play className="w-4 h-4 text-yellow-700" />
                    Paste YouTube/Video Link
                  </Label>
                  <Input
                    id="video-url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={videoUrl}
                    onChange={(e) => {
                      setVideoUrl(e.target.value);
                      setSelectedFile(null);
                    }}
                    className="bg-yellow-50 border-yellow-300 text-yellow-900 placeholder-yellow-700"
                  />
                </div>

                {/* Language Selection */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-yellow-900">Select Transcript Language</Label>
                    <Select value={transcriptLanguage} onValueChange={setTranscriptLanguage}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose language for content generation" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((lang) => (
                          <SelectItem key={lang.code} value={lang.code}>
                            {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-yellow-900">Original Language (Auto-detected)</Label>
                    <Select value={originalLanguage} onValueChange={setOriginalLanguage}>
                      <SelectTrigger>
                        <SelectValue placeholder="Original Language" />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map((lang) => (
                          <SelectItem key={lang.code} value={lang.code}>
                            {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Processing Status */}
                {isProcessing && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-700 animate-pulse" />
                      <span className="font-medium text-yellow-900">{processingStep}</span>
                    </div>
                    <Progress value={progress} className="w-full bg-yellow-200" />
                  </div>
                )}

                {/* Generate Button */}
                <Button
                  onClick={generateContent}
                  disabled={isProcessing || (!selectedFile && !videoUrl) || !transcriptLanguage}
                  className="w-full h-12 text-lg bg-yellow-400 text-yellow-900 hover:bg-yellow-500"
                >
                  {isProcessing ? (
                    <>
                      <Zap className="w-5 h-5 mr-2 animate-pulse text-yellow-700" />
                      Generating Content...
                    </>
                  ) : (
                    <>
                      <Zap className="w-5 h-5 mr-2 text-yellow-700" />
                      Generate Content
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="mt-8">
            <div className="max-w-6xl mx-auto space-y-8">
              <div className="text-center">
                <h2 className="text-3xl font-bold mb-2 text-yellow-700 drop-shadow">Generated Content</h2>
                <p className="text-yellow-900/80">Your video has been processed and content is ready</p>
              </div>

              <Tabs defaultValue="summary" className="w-full">
                <TabsList className="grid w-full grid-cols-4 bg-yellow-200/60 rounded-lg shadow">
                  <TabsTrigger value="summary" className="text-yellow-900 data-[state=active]:bg-yellow-400 data-[state=active]:text-yellow-900">Summary</TabsTrigger>
                  <TabsTrigger value="flashcards" className="text-yellow-900 data-[state=active]:bg-yellow-400 data-[state=active]:text-yellow-900">Flashcards</TabsTrigger>
                  <TabsTrigger value="quiz" className="text-yellow-900 data-[state=active]:bg-yellow-400 data-[state=active]:text-yellow-900">Quiz</TabsTrigger>
                  <TabsTrigger value="exercises" className="text-yellow-900 data-[state=active]:bg-yellow-400 data-[state=active]:text-yellow-900">Exercises</TabsTrigger>
                  {/* <TabsTrigger value="transcript">Transcript</TabsTrigger> */}
                </TabsList>

                <TabsContent value="summary" className="mt-6">
                  <Card className="bg-yellow-100/80 border-yellow-300 shadow-lg">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>
                          Summary
                        </CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {sectionsGenerated.summary ? (
                        <div className="bg-muted p-6 rounded-lg">
                          <p className="text-foreground leading-relaxed"><ReactMarkdown>{summary}</ReactMarkdown></p>
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-muted-foreground mb-4">Summary is automatically generated when you process a video.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="flashcards" className="mt-6">
                  <Card className="bg-yellow-100/80 border-yellow-300 shadow-lg">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>
                          Flashcards
                        </CardTitle>
                        <Button
                          variant="outline"
                          onClick={generateFlashcards}
                          disabled={isGeneratingFlashcards}
                          className="flex items-center gap-2"
                        >
                          <Zap className="w-4 h-4" />
                          {isGeneratingFlashcards ? 'Generating...' : 'Generate'}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {isGeneratingFlashcards && (
                        <div className="space-y-4 mb-6">
                          <div className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-primary animate-pulse" />
                            <span className="font-medium">{processingStep}</span>
                          </div>
                          <Progress value={progress} className="w-full" />
                        </div>
                      )}

                      {sectionsGenerated.flashcards ? (
                        <FlashcardSlider flashcards={flashcards} />
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-muted-foreground mb-4">Click generate to create flashcards from your video content.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="quiz" className="mt-6">
                  <Card className="bg-yellow-100/80 border-yellow-300 shadow-lg">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>
                          Interactive Quiz
                        </CardTitle>
                        <Button
                          variant="outline"
                          onClick={generateQuiz}
                          disabled={isGeneratingQuiz}
                          className="flex items-center gap-2"
                        >
                          <Zap className="w-4 h-4" />
                          {isGeneratingQuiz ? 'Generating...' : 'Generate'}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {isGeneratingQuiz && (
                        <div className="space-y-4 mb-6">
                          <div className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-primary animate-pulse" />
                            <span className="font-medium">{processingStep}</span>
                          </div>
                          <Progress value={progress} className="w-full" />
                        </div>
                      )}

                      {sectionsGenerated.quiz ? (
                        !showQuizResults ? (
                          <div className="space-y-6">
                            <div className="flex items-center justify-between">
                              <Badge variant="outline">
                                Question {currentQuizIndex + 1} of {quizQuestions.length}
                              </Badge>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => setCurrentQuizIndex(Math.max(0, currentQuizIndex - 1))}
                                  disabled={currentQuizIndex === 0}
                                >
                                  <ChevronLeft className="w-4 h-4" />
                                </Button>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setCurrentQuizIndex(Math.min(quizQuestions.length - 1, currentQuizIndex + 1))
                                  }
                                  disabled={currentQuizIndex === quizQuestions.length - 1}
                                >
                                  <ChevronRight className="w-4 h-4" />
                                </Button>
                              </div>
                            </div>

                            <div className="space-y-4">
                              <h3 className="text-lg font-medium">{quizQuestions[currentQuizIndex]?.question}</h3>

                              <RadioGroup
                                value={quizAnswers[currentQuizIndex] !== undefined ? quizAnswers[currentQuizIndex].toString() : ""}
                                onValueChange={(value) => handleQuizAnswer(currentQuizIndex, parseInt(value))}
                              >

                                {quizQuestions[currentQuizIndex]?.options?.map((option, index) => (
                                  <div key={index} className="flex items-center space-x-2">
                                    <RadioGroupItem value={index.toString()} id={`option-${index}`} />
                                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                                      {option}
                                    </Label>
                                    {quizAnswers[currentQuizIndex] !== undefined && (
                                      <>
                                        {index === quizQuestions[currentQuizIndex].correct && (
                                          <CheckCircle className="w-5 h-5 text-green-500" />
                                        )}
                                        {index === quizAnswers[currentQuizIndex] &&
                                          index !== quizQuestions[currentQuizIndex].correct && (
                                            <XCircle className="w-5 h-5 text-red-500" />
                                          )}
                                      </>
                                    )}
                                  </div>
                                ))}
                              </RadioGroup>

                              {quizAnswers[currentQuizIndex] !== undefined && (
                                <div className="p-4 rounded-lg bg-muted">
                                  <p className="font-medium">
                                    {checkQuizAnswer(currentQuizIndex) ? (
                                      <span className="text-green-600">Correct!</span>
                                    ) : (
                                      <span className="text-red-600">
                                        Incorrect. The correct answer is:{' '}
                                        {quizQuestions[currentQuizIndex]?.options[quizQuestions[currentQuizIndex]?.correct]}
                                      </span>
                                    )}
                                  </p>
                                </div>
                              )}
                            </div>

                            {currentQuizIndex === quizQuestions.length - 1 &&
                              Object.keys(quizAnswers).length === quizQuestions.length && (
                                <Button onClick={() => setShowQuizResults(true)} className="w-full">
                                  View Results
                                </Button>
                              )}
                          </div>
                        ) : (
                          <div className="text-center space-y-4">
                            <h3 className="text-2xl font-bold">Quiz Results</h3>
                            <div className="text-lg">
                              You scored {getQuizScore().correct} out of {getQuizScore().total}
                            </div>
                            <Progress
                              value={(getQuizScore().correct / getQuizScore().total) * 100}
                              className="w-full"
                            />
                            <Button
                              onClick={() => {
                                setShowQuizResults(false);
                                setCurrentQuizIndex(0);
                                setQuizAnswers({});
                              }}
                            >
                              Retake Quiz
                            </Button>
                          </div>
                        )
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-muted-foreground mb-4">
                            Click generate to create an interactive quiz from your video content.
                          </p>
                        </div>
                      )}

                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="exercises" className="mt-6">
                  <Card className="bg-yellow-100/80 border-yellow-300 shadow-lg">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>
                          Practice Exercises
                        </CardTitle>
                        <Button
                          variant="outline"
                          onClick={generateExercises}
                          disabled={isGeneratingExercises}
                          className="flex items-center gap-2"
                        >
                          <Zap className="w-4 h-4" />
                          {isGeneratingExercises ? 'Generating...' : 'Generate'}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {isGeneratingExercises && (
                        <div className="space-y-4 mb-6">
                          <div className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-primary animate-pulse" />
                            <span className="font-medium">{processingStep}</span>
                          </div>
                          <Progress value={progress} className="w-full" />
                        </div>
                      )}

                      {sectionsGenerated.exercises ? (
                        <div className="space-y-6">
                          {/* <div className="flex items-center justify-between">
                            <Badge variant="outline">
                              Exercise {currentExerciseIndex + 1} of {exercises.length}
                            </Badge>
                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setCurrentExerciseIndex(Math.max(0, currentExerciseIndex - 1))}
                                disabled={currentExerciseIndex === 0}
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setCurrentExerciseIndex(Math.min(exercises.length - 1, currentExerciseIndex + 1))
                                }
                                disabled={currentExerciseIndex === exercises.length - 1}
                              >
                                <ChevronRight className="w-4 h-4" />
                              </Button>
                            </div>
                          </div> */}

                          {sectionsGenerated.exercises ? (
                            <div className="space-y-6">
                              <div className="flex items-center justify-between">
                                <Badge variant="outline">
                                  Exercise {currentExerciseIndex + 1} of {exercises.length}
                                </Badge>
                                <div className="flex gap-2">
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setCurrentExerciseIndex(Math.max(0, currentExerciseIndex - 1))}
                                    disabled={currentExerciseIndex === 0}
                                  >
                                    <ChevronLeft className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setCurrentExerciseIndex(Math.min(exercises.length - 1, currentExerciseIndex + 1))}
                                    disabled={currentExerciseIndex === exercises.length - 1}
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>

                              {/* Exercise Content */}
                              <div className="space-y-4">
                                <div className="flex items-center gap-2">
                                  <Badge variant="secondary">
                                    {exercises[currentExerciseIndex].type.replace('-', ' ').toUpperCase()}
                                  </Badge>
                                </div>

                                <div className="space-y-4">
                                  <p className="text-lg font-medium">{exercises[currentExerciseIndex].question}</p>

                                  {/* Fill in the blank */}
                                  {exercises[currentExerciseIndex].type === 'fill-blank' && (
                                    <Input
                                      placeholder="Your answer..."
                                      className="w-full"
                                      value={exerciseAnswers[currentExerciseIndex] || ""}
                                      onChange={(e) =>
                                        setExerciseAnswers((prev) => ({
                                          ...prev,
                                          [currentExerciseIndex]: e.target.value,
                                        }))
                                      }
                                    />

                                  )}

                                  {/* Multiple Choice */}
                                  {exercises[currentExerciseIndex].type === 'multiple-choice' && (
                                    <RadioGroup
                                      className="space-y-2"
                                      value={exerciseAnswers[currentExerciseIndex] || ""}
                                      onValueChange={(value) =>
                                        setExerciseAnswers((prev) => ({
                                          ...prev,
                                          [currentExerciseIndex]: value,
                                        }))
                                      }
                                    >
                                      {exercises[currentExerciseIndex].options?.map((option, index) => (
                                        <div key={index} className="flex items-center space-x-2">
                                          <RadioGroupItem value={index.toString()} id={`ex-option-${index}`} />
                                          <Label htmlFor={`ex-option-${index}`} className="flex-1 cursor-pointer">
                                            {option}
                                          </Label>
                                        </div>
                                      ))}
                                    </RadioGroup>

                                  )}

                                  {/* Code Completion */}
                                  {exercises[currentExerciseIndex].type === 'code-completion' && (
                                    <div className="bg-muted p-4 rounded-lg">
                                      <pre className="text-sm whitespace-pre-wrap">
                                        {exercises[currentExerciseIndex].question}
                                      </pre>
                                      <Textarea
                                        placeholder="Complete the code..."
                                        className="w-full mt-2 font-mono"
                                        rows={4}
                                        value={exerciseAnswers[currentExerciseIndex] || ""}
                                        onChange={(e) =>
                                          setExerciseAnswers((prev) => ({
                                            ...prev,
                                            [currentExerciseIndex]: e.target.value,
                                          }))
                                        }
                                      />

                                    </div>
                                  )}

                                  {/* Short/Long/Scenario Based Answers */}
                                  {['short-answer', 'long-answer', 'scenario-based'].includes(exercises[currentExerciseIndex].type) && (
                                    <Textarea
                                      placeholder="Type your answer here..."
                                      className="w-full"
                                      rows={
                                        exercises[currentExerciseIndex].type === "long-answer" ||
                                          exercises[currentExerciseIndex].type === "scenario-based"
                                          ? 6
                                          : 3
                                      }
                                      value={exerciseAnswers[currentExerciseIndex] || ""}
                                      onChange={(e) =>
                                        setExerciseAnswers((prev) => ({
                                          ...prev,
                                          [currentExerciseIndex]: e.target.value,
                                        }))
                                      }
                                    />

                                  )}
                                </div>

                                {/* Show/Hide Answer Button */}
                                <div className="flex items-center gap-2">
                                  <Button
                                    variant="outline"
                                    onClick={() => toggleExerciseAnswer(currentExerciseIndex)}
                                    className="flex items-center gap-2"
                                  >
                                    {showExerciseAnswers[currentExerciseIndex] ? (
                                      <>
                                        <EyeOff className="w-4 h-4" />
                                        Hide Answer
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-4 h-4" />
                                        Show Answer
                                      </>
                                    )}
                                  </Button>
                                </div>

                                {/* Answer & Explanation Display */}
                                {showExerciseAnswers[currentExerciseIndex] && (
                                  <div className="p-4 bg-muted rounded-lg space-y-3">
                                    <div>
                                      <h4 className="font-medium mb-2">Answer:</h4>
                                      <div className="bg-background p-3 rounded border">
                                        <pre className="text-sm whitespace-pre-wrap">
                                          {exercises[currentExerciseIndex].answer}
                                        </pre>
                                      </div>
                                    </div>
                                    {exercises[currentExerciseIndex].explanation && (
                                      <div>
                                        <h4 className="font-medium mb-2">Explanation:</h4>
                                        <p className="text-sm text-muted-foreground">
                                          {exercises[currentExerciseIndex].explanation}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div className="text-center py-8">
                              <p className="text-muted-foreground mb-4">Click generate to create practice exercises from your video content.</p>
                            </div>
                          )}

                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-muted-foreground mb-4">
                            Click generate to create practice exercises from your video content.
                          </p>
                        </div>
                      )}

                    </CardContent>
                  </Card>
                </TabsContent>

                {/* <TabsContent value="transcript" className="mt-6">
                  <Card>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle>
                          Transcript
                        </CardTitle>
                        <Button
                          variant="outline"
                          onClick={generateTranscriptContent}
                          disabled={isGeneratingTranscript}
                          className="flex items-center gap-2"
                        >
                          <Zap className="w-4 h-4" />
                          {isGeneratingTranscript ? 'Generating...' : 'Generate'}
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {isGeneratingTranscript && (
                        <div className="space-y-4 mb-6">
                          <div className="flex items-center gap-2">
                            <Zap className="w-5 h-5 text-primary animate-pulse" />
                            <span className="font-medium">{processingStep}</span>
                          </div>
                          <Progress value={progress} className="w-full" />
                        </div>
                      )}

                      {sectionsGenerated.transcript ? (
                        <div className="bg-muted p-6 rounded-lg">
                          <p className="text-foreground leading-relaxed whitespace-pre-line">{transcript}</p>
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-muted-foreground mb-4">Click generate to create a transcript from your video content.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent> */}
              </Tabs>
            </div>
          </TabsContent>

          <TabsContent value="history" className="mt-8">
            <Card className="w-full max-w-4xl mx-auto bg-yellow-100/80 border-yellow-300 shadow-lg">
              <CardHeader>
                <CardTitle>Content History</CardTitle>
                <CardDescription>
                  All your generated content is saved here. Download complete PDF packages with all content.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-center text-muted-foreground">Loading history...</p>
                ) : history.length === 0 ? (
                  <p className="text-center text-muted-foreground">No history found.</p>
                ) : (
                  <div className="space-y-4">
                    {history.map((item, index) => (
                      <Card key={index} className="hover:shadow-md transition-shadow">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium">Transcript #{index + 1}</h4>
                              {/* <p className="text-sm text-muted-foreground">
                                {new Date(item.created_at).toLocaleString()}
                              </p>
                              <div className="flex gap-2 mt-2">
                                <Badge variant="secondary">Complete Content Package</Badge>
                                {item.source_type === "video_upload" && (
                                  <Badge variant="outline">Video Uploaded</Badge>
                                )}
                              </div>
                              {item.source_url && (
                                <p className="text-sm text-muted-foreground mt-1">
                                  Source: {item.source_url}
                                </p>
                              )} */}
                            </div>

                            <div className="flex gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => generatePDFfromAPI(item)}
                              >
                                <Download className="w-4 h-4 mr-2" />
                                Download PDF
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>
    </div >
  );
};

export default VideoLinguaGen;
