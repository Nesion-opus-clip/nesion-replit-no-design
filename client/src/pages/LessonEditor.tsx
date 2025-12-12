import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { RichTextEditor } from "@/components/RichTextEditor";
import { LoadingPage, LoadingSpinner } from "@/components/LoadingSpinner";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ArrowLeft,
  Save,
  Eye,
  Video,
  FileText,
  HelpCircle,
  Plus,
  Trash2,
  GripVertical,
} from "lucide-react";
import type { Lesson, Quiz, QuizQuestion } from "@shared/schema";

type LessonWithQuiz = Lesson & { quizzes?: (Quiz & { questions: QuizQuestion[] })[] };

const lessonFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  type: z.enum(["video", "text", "quiz", "file"]),
  content: z.string().optional(),
  videoUrl: z.string().url().optional().or(z.literal("")),
  duration: z.number().min(0).optional(),
  isFree: z.boolean().default(false),
});

type LessonFormValues = z.infer<typeof lessonFormSchema>;

const questionFormSchema = z.object({
  question: z.string().min(1, "Question is required"),
  type: z.enum(["multiple_choice", "true_false", "short_answer"]),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string().min(1, "Correct answer is required"),
  explanation: z.string().optional(),
  points: z.number().min(1).default(1),
});

type QuestionFormValues = z.infer<typeof questionFormSchema>;

export default function LessonEditor() {
  const { courseId, lessonId } = useParams<{ courseId: string; lessonId: string }>();
  const { toast } = useToast();
  const [quizQuestions, setQuizQuestions] = useState<QuestionFormValues[]>([]);
  const [editingQuestion, setEditingQuestion] = useState<number | null>(null);

  const { data: lesson, isLoading } = useQuery<LessonWithQuiz>({
    queryKey: ["/api/lessons", lessonId],
    enabled: !!lessonId,
  });

  const form = useForm<LessonFormValues>({
    resolver: zodResolver(lessonFormSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "text",
      content: "",
      videoUrl: "",
      duration: 0,
      isFree: false,
    },
  });

  useEffect(() => {
    if (lesson) {
      form.reset({
        title: lesson.title,
        description: lesson.description || "",
        type: lesson.type as "video" | "text" | "quiz" | "file",
        content: lesson.content || "",
        videoUrl: lesson.videoUrl || "",
        duration: lesson.duration || 0,
        isFree: lesson.isFree || false,
      });
      if (lesson.quizzes?.[0]?.questions) {
        setQuizQuestions(
          lesson.quizzes[0].questions.map((q) => ({
            question: q.question,
            type: q.type as "multiple_choice" | "true_false" | "short_answer",
            options: (q.options as string[]) || [],
            correctAnswer: q.correctAnswer,
            explanation: q.explanation || "",
            points: q.points || 1,
          }))
        );
      }
    }
  }, [lesson, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: LessonFormValues) => {
      const payload = {
        ...data,
        quizQuestions: data.type === "quiz" ? quizQuestions : undefined,
      };
      return apiRequest("PATCH", `/api/lessons/${lessonId}`, payload);
    },
    onSuccess: () => {
      toast({ title: "Lesson saved successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/lessons", lessonId] });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId] });
    },
    onError: () => {
      toast({ title: "Failed to save lesson", variant: "destructive" });
    },
  });

  const onSubmit = (data: LessonFormValues) => {
    saveMutation.mutate(data);
  };

  const addQuestion = () => {
    setQuizQuestions([
      ...quizQuestions,
      {
        question: "",
        type: "multiple_choice",
        options: ["", "", "", ""],
        correctAnswer: "",
        explanation: "",
        points: 1,
      },
    ]);
    setEditingQuestion(quizQuestions.length);
  };

  const updateQuestion = (index: number, updates: Partial<QuestionFormValues>) => {
    const updated = [...quizQuestions];
    updated[index] = { ...updated[index], ...updates };
    setQuizQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    setQuizQuestions(quizQuestions.filter((_, i) => i !== index));
    setEditingQuestion(null);
  };

  const getLessonIcon = (type: string) => {
    switch (type) {
      case "video":
        return <Video className="h-4 w-4" />;
      case "quiz":
        return <HelpCircle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  if (isLoading) {
    return <LoadingPage />;
  }

  if (!lesson) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-xl font-semibold mb-2">Lesson not found</h2>
          <Link href={`/creator/courses/${courseId}`}>
            <Button>Back to Course</Button>
          </Link>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur h-16">
        <div className="flex items-center justify-between h-full px-4 gap-4">
          <div className="flex items-center gap-4">
            <Link href={`/creator/courses/${courseId}`}>
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div className="flex items-center gap-2">
              {getLessonIcon(form.watch("type"))}
              <span className="font-medium line-clamp-1">{form.watch("title") || "Edit Lesson"}</span>
              <Badge variant="outline">{form.watch("type")}</Badge>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/learn/${courseId}`}>
              <Button variant="outline" className="gap-2" data-testid="button-preview">
                <Eye className="h-4 w-4" />
                <span className="hidden sm:inline">Preview</span>
              </Button>
            </Link>
            <Button
              onClick={form.handleSubmit(onSubmit)}
              disabled={saveMutation.isPending}
              className="gap-2"
              data-testid="button-save-lesson"
            >
              {saveMutation.isPending ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Save</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-6 lg:p-8">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-6">Lesson Details</h2>
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Lesson Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="e.g., Introduction to JavaScript"
                          {...field}
                          data-testid="input-lesson-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Brief description of this lesson..."
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Lesson Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-type">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="video">Video</SelectItem>
                            <SelectItem value="text">Text/Article</SelectItem>
                            <SelectItem value="quiz">Quiz</SelectItem>
                            <SelectItem value="file">File/Download</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration (minutes)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            {...field}
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-duration"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="isFree"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Free Preview</FormLabel>
                        <FormDescription>
                          Allow non-enrolled users to access this lesson for free
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="switch-is-free"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </Card>

            {form.watch("type") === "video" && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-6">Video Content</h2>
                <FormField
                  control={form.control}
                  name="videoUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Video URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/..."
                          {...field}
                          data-testid="input-video-url"
                        />
                      </FormControl>
                      <FormDescription>
                        Supports YouTube, Vimeo, and direct video URLs
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {form.watch("videoUrl") && (
                  <div className="mt-4 aspect-video rounded-lg overflow-hidden bg-muted">
                    <iframe
                      src={form.watch("videoUrl").replace("watch?v=", "embed/")}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  </div>
                )}
              </Card>
            )}

            {form.watch("type") === "text" && (
              <Card className="p-6">
                <h2 className="text-xl font-semibold mb-6">Text Content</h2>
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <RichTextEditor
                          value={field.value || ""}
                          onChange={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </Card>
            )}

            {form.watch("type") === "quiz" && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold">Quiz Questions</h2>
                  <Button
                    type="button"
                    onClick={addQuestion}
                    className="gap-2"
                    data-testid="button-add-question"
                  >
                    <Plus className="h-4 w-4" />
                    Add Question
                  </Button>
                </div>

                {quizQuestions.length > 0 ? (
                  <div className="space-y-4">
                    {quizQuestions.map((question, index) => (
                      <Card key={index} className="p-4">
                        <div className="flex items-start gap-3">
                          <GripVertical className="h-5 w-5 text-muted-foreground mt-1" />
                          <div className="flex-1 space-y-4">
                            <div className="flex items-center justify-between gap-4">
                              <span className="font-medium">Question {index + 1}</span>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline">{question.type}</Badge>
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => removeQuestion(index)}
                                >
                                  <Trash2 className="h-4 w-4 text-destructive" />
                                </Button>
                              </div>
                            </div>

                            <Input
                              placeholder="Enter your question..."
                              value={question.question}
                              onChange={(e) =>
                                updateQuestion(index, { question: e.target.value })
                              }
                              data-testid={`input-question-${index}`}
                            />

                            <Select
                              value={question.type}
                              onValueChange={(value) =>
                                updateQuestion(index, {
                                  type: value as "multiple_choice" | "true_false" | "short_answer",
                                  options:
                                    value === "true_false"
                                      ? ["True", "False"]
                                      : value === "multiple_choice"
                                      ? ["", "", "", ""]
                                      : [],
                                })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Question type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                                <SelectItem value="true_false">True/False</SelectItem>
                                <SelectItem value="short_answer">Short Answer</SelectItem>
                              </SelectContent>
                            </Select>

                            {question.type === "multiple_choice" && (
                              <div className="space-y-2">
                                <FormLabel>Options</FormLabel>
                                {question.options?.map((option, optIndex) => (
                                  <div key={optIndex} className="flex items-center gap-2">
                                    <Input
                                      placeholder={`Option ${optIndex + 1}`}
                                      value={option}
                                      onChange={(e) => {
                                        const newOptions = [...(question.options || [])];
                                        newOptions[optIndex] = e.target.value;
                                        updateQuestion(index, { options: newOptions });
                                      }}
                                    />
                                    <Switch
                                      checked={question.correctAnswer === option}
                                      onCheckedChange={(checked) => {
                                        if (checked) {
                                          updateQuestion(index, { correctAnswer: option });
                                        }
                                      }}
                                    />
                                  </div>
                                ))}
                              </div>
                            )}

                            {question.type === "true_false" && (
                              <Select
                                value={question.correctAnswer}
                                onValueChange={(value) =>
                                  updateQuestion(index, { correctAnswer: value })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Correct answer" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="True">True</SelectItem>
                                  <SelectItem value="False">False</SelectItem>
                                </SelectContent>
                              </Select>
                            )}

                            {question.type === "short_answer" && (
                              <Input
                                placeholder="Correct answer"
                                value={question.correctAnswer}
                                onChange={(e) =>
                                  updateQuestion(index, { correctAnswer: e.target.value })
                                }
                              />
                            )}

                            <Textarea
                              placeholder="Explanation (optional)"
                              value={question.explanation}
                              onChange={(e) =>
                                updateQuestion(index, { explanation: e.target.value })
                              }
                            />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <HelpCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No questions yet. Add your first question to create a quiz.</p>
                  </div>
                )}
              </Card>
            )}
          </form>
        </Form>
      </main>
    </div>
  );
}
