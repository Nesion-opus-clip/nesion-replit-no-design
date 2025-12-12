import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from "lucide-react";
import type { Quiz, QuizQuestion } from "@shared/schema";

interface QuizComponentProps {
  quiz: Quiz & { questions: QuizQuestion[] };
  onComplete?: (score: number, passed: boolean) => void;
}

export function QuizComponent({ quiz, onComplete }: QuizComponentProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResults, setShowResults] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const currentQuestion = quiz.questions[currentIndex];
  const progress = ((currentIndex + 1) / quiz.questions.length) * 100;

  const handleAnswer = (answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: answer,
    }));
  };

  const handleNext = () => {
    if (currentIndex < quiz.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleSubmit = () => {
    const correctAnswers = quiz.questions.filter(
      (q) => answers[q.id]?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()
    ).length;
    const score = Math.round((correctAnswers / quiz.questions.length) * 100);
    const passed = score >= (quiz.passingScore || 70);
    setSubmitted(true);
    setShowResults(true);
    onComplete?.(score, passed);
  };

  const handleRetry = () => {
    setAnswers({});
    setCurrentIndex(0);
    setShowResults(false);
    setSubmitted(false);
  };

  const getScore = () => {
    const correctAnswers = quiz.questions.filter(
      (q) => answers[q.id]?.toLowerCase().trim() === q.correctAnswer.toLowerCase().trim()
    ).length;
    return Math.round((correctAnswers / quiz.questions.length) * 100);
  };

  if (showResults) {
    const score = getScore();
    const passed = score >= (quiz.passingScore || 70);

    return (
      <Card className="p-8 max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div
            className={`w-20 h-20 rounded-full mx-auto mb-4 flex items-center justify-center ${
              passed ? "bg-green-100 dark:bg-green-900/30" : "bg-red-100 dark:bg-red-900/30"
            }`}
          >
            {passed ? (
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            ) : (
              <XCircle className="h-10 w-10 text-red-600 dark:text-red-400" />
            )}
          </div>
          <h2 className="text-2xl font-bold mb-2">
            {passed ? "Congratulations!" : "Keep Practicing!"}
          </h2>
          <p className="text-muted-foreground">
            You scored {score}% on this quiz
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Passing score: {quiz.passingScore || 70}%
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {quiz.questions.map((question, index) => {
            const userAnswer = answers[question.id];
            const isCorrect =
              userAnswer?.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim();

            return (
              <div
                key={question.id}
                className={`p-4 rounded-lg border ${
                  isCorrect
                    ? "border-green-500/50 bg-green-50 dark:bg-green-900/10"
                    : "border-red-500/50 bg-red-50 dark:bg-red-900/10"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-sm font-medium text-muted-foreground">
                    Q{index + 1}
                  </span>
                  <div className="flex-1">
                    <p className="font-medium mb-2">{question.question}</p>
                    <p className="text-sm">
                      <span className="text-muted-foreground">Your answer: </span>
                      <span className={isCorrect ? "text-green-600" : "text-red-600"}>
                        {userAnswer || "No answer"}
                      </span>
                    </p>
                    {!isCorrect && (
                      <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                        Correct answer: {question.correctAnswer}
                      </p>
                    )}
                    {question.explanation && (
                      <p className="text-sm text-muted-foreground mt-2 italic">
                        {question.explanation}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <Button onClick={handleRetry} className="w-full" data-testid="button-retry-quiz">
          <RotateCcw className="h-4 w-4 mr-2" />
          Try Again
        </Button>
      </Card>
    );
  }

  return (
    <Card className="p-8 max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium">
            Question {currentIndex + 1} of {quiz.questions.length}
          </span>
          <span className="text-sm text-muted-foreground">
            {Math.round(progress)}% complete
          </span>
        </div>
        <Progress value={progress} className="h-2" />
      </div>

      <div className="mb-8">
        <h3 className="text-xl font-semibold mb-6">{currentQuestion.question}</h3>

        {currentQuestion.type === "multiple_choice" && (
          <RadioGroup
            value={answers[currentQuestion.id] || ""}
            onValueChange={handleAnswer}
            className="space-y-3"
          >
            {(currentQuestion.options as string[])?.map((option, index) => (
              <div
                key={index}
                className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate cursor-pointer"
              >
                <RadioGroupItem
                  value={option}
                  id={`option-${index}`}
                  data-testid={`radio-option-${index}`}
                />
                <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {currentQuestion.type === "true_false" && (
          <RadioGroup
            value={answers[currentQuestion.id] || ""}
            onValueChange={handleAnswer}
            className="space-y-3"
          >
            {["True", "False"].map((option) => (
              <div
                key={option}
                className="flex items-center space-x-3 p-4 rounded-lg border hover-elevate cursor-pointer"
              >
                <RadioGroupItem
                  value={option}
                  id={`option-${option}`}
                  data-testid={`radio-option-${option.toLowerCase()}`}
                />
                <Label htmlFor={`option-${option}`} className="flex-1 cursor-pointer">
                  {option}
                </Label>
              </div>
            ))}
          </RadioGroup>
        )}

        {currentQuestion.type === "short_answer" && (
          <Textarea
            value={answers[currentQuestion.id] || ""}
            onChange={(e) => handleAnswer(e.target.value)}
            placeholder="Type your answer here..."
            className="min-h-[120px]"
            data-testid="input-short-answer"
          />
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        <Button
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          data-testid="button-previous-question"
        >
          Previous
        </Button>

        {currentIndex === quiz.questions.length - 1 ? (
          <Button
            onClick={handleSubmit}
            disabled={!answers[currentQuestion.id]}
            data-testid="button-submit-quiz"
          >
            Submit Quiz
          </Button>
        ) : (
          <Button
            onClick={handleNext}
            disabled={!answers[currentQuestion.id]}
            data-testid="button-next-question"
          >
            Next
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}
      </div>
    </Card>
  );
}
