"use client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, TrendingUp, Award, MessageSquare, Home } from "lucide-react";
// import { useNavigate } from "react-router-dom";
import { useRouter } from "next/navigation";

const InterviewAnalysis = () => {
  // const navigate = useNavigate();
  const router = useRouter();

  const overallScore = 85;
  const scores = {
    technical: 88,
    communication: 82,
    problemSolving: 90,
    culturalFit: 80
  };

  const strengths = [
    "Strong technical knowledge in React and JavaScript",
    "Clear and concise communication style",
    "Excellent problem-solving approach",
    "Good understanding of software architecture"
  ];

  const improvements = [
    "Could elaborate more on team collaboration experiences",
    "Consider adding more specific examples from past projects",
    "Work on explaining complex concepts more simply"
  ];

  const questionAnalysis = [
    {
      question: "Tell me about yourself and your background",
      score: 85,
      feedback: "Good overview of background, well-structured response",
      keywords: ["experience", "projects", "skills"]
    },
    {
      question: "Most challenging project you've worked on",
      score: 90,
      feedback: "Excellent detailed explanation with clear problem-solution approach",
      keywords: ["problem-solving", "technical", "leadership"]
    },
    {
      question: "How do you stay updated with technology",
      score: 80,
      feedback: "Good methods mentioned, could be more specific about resources",
      keywords: ["learning", "growth", "curiosity"]
    },
    {
      question: "Working with difficult team members",
      score: 78,
      feedback: "Decent response, could use more specific examples",
      keywords: ["teamwork", "communication", "conflict resolution"]
    },
    {
      question: "Where do you see yourself in 5 years",
      score: 87,
      feedback: "Clear career vision with realistic goals",
      keywords: ["career goals", "growth", "leadership"]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="max-w-6xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Interview Analysis Report
          </h1>
          <p className="text-lg text-muted-foreground">
            Detailed AI-powered analysis of your interview performance
          </p>
        </div>

        {/* Overall Score */}
        <Card className="mb-8 bg-gradient-card shadow-interview border-0">
          <CardContent className="p-8 text-center">
            <div className="w-32 h-32 mx-auto bg-gradient-primary rounded-full flex items-center justify-center shadow-golden mb-6">
              <div className="text-3xl font-bold text-primary-foreground">{overallScore}%</div>
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Overall Interview Score</h2>
            <p className="text-muted-foreground">Strong performance with room for growth</p>
          </CardContent>
        </Card>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="detailed">Question Analysis</TabsTrigger>
            <TabsTrigger value="skills">Skills Assessment</TabsTrigger>
            <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Score Breakdown */}
              <Card className="bg-gradient-card shadow-interview border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5" />
                    Score Breakdown
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {Object.entries(scores).map(([category, score]) => (
                    <div key={category} className="space-y-2">
                      <div className="flex justify-between">
                        <span className="capitalize font-medium">{category.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="font-semibold">{score}%</span>
                      </div>
                      <Progress value={score} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Key Insights */}
              <Card className="bg-gradient-card shadow-interview border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Key Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-success mb-2">Top Strengths</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {strengths.slice(0, 2).map((strength, index) => (
                        <li key={index}>• {strength}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold text-warning mb-2">Areas to Improve</h4>
                    <ul className="space-y-1 text-sm text-muted-foreground">
                      {improvements.slice(0, 2).map((improvement, index) => (
                        <li key={index}>• {improvement}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Detailed Analysis Tab */}
          <TabsContent value="detailed" className="space-y-6">
            {questionAnalysis.map((qa, index) => (
              <Card key={index} className="bg-gradient-card shadow-interview border-0">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg">Question {index + 1}</CardTitle>
                      <p className="text-muted-foreground mt-1">{qa.question}</p>
                    </div>
                    <Badge variant={qa.score >= 85 ? "default" : qa.score >= 70 ? "secondary" : "destructive"}>
                      {qa.score}%
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-semibold mb-2">AI Feedback</h4>
                    <p className="text-muted-foreground">{qa.feedback}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-2">Keywords Detected</h4>
                    <div className="flex flex-wrap gap-2">
                      {qa.keywords.map((keyword, kidx) => (
                        <Badge key={kidx} variant="outline">{keyword}</Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Skills Assessment Tab */}
          <TabsContent value="skills" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-gradient-card shadow-interview border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="w-5 h-5" />
                    Strengths
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {strengths.map((strength, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-success rounded-full mt-2"></div>
                        <span className="text-muted-foreground">{strength}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <Card className="bg-gradient-card shadow-interview border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Areas for Improvement
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3">
                    {improvements.map((improvement, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="w-2 h-2 bg-warning rounded-full mt-2"></div>
                        <span className="text-muted-foreground">{improvement}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card className="bg-gradient-card shadow-interview border-0">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  Personalized Recommendations
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold mb-3">📚 Learning Resources</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Practice behavioral questions with the STAR method</li>
                    <li>• Study system design fundamentals</li>
                    <li>• Read &quot;Clean Code&quot; by Robert Martin for better code practices</li>
                    <li>• Join technical communities and practice mock interviews</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">🎯 Focus Areas</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Prepare more specific examples from your project experience</li>
                    <li>• Practice explaining technical concepts to non-technical audiences</li>
                    <li>• Develop stronger narratives around team collaboration</li>
                    <li>• Work on structuring your responses more clearly</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-3">🚀 Next Steps</h4>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>• Schedule another practice interview in 2 weeks</li>
                    <li>• Apply to 3-5 positions matching your target role</li>
                    <li>• Build a portfolio project showcasing your new skills</li>
                    <li>• Network with professionals in your target companies</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
          <Button
            // variant="interview"
            size="lg"
            onClick={() => router.push("/welcome")}
          >
            Take Another Interview
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => router.push("/")}
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InterviewAnalysis;