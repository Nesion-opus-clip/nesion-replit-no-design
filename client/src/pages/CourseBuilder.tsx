import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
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
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LoadingPage, LoadingSpinner } from "@/components/LoadingSpinner";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  ArrowLeft,
  Save,
  Eye,
  Settings,
  Plus,
  GripVertical,
  Video,
  FileText,
  HelpCircle,
  Trash2,
  MoreVertical,
  Upload,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Course, Module, Lesson } from "@shared/schema";

type CourseWithModules = Course & {
  modules: (Module & { lessons: Lesson[] })[];
};

const courseFormSchema = z.object({
  title: z.string().min(1, "Title is required").max(255),
  description: z.string().optional(),
  shortDescription: z.string().max(500).optional(),
  category: z.string().optional(),
  difficulty: z.string().optional(),
  price: z.string().optional(),
  thumbnailUrl: z.string().url().optional().or(z.literal("")),
});

type CourseFormValues = z.infer<typeof courseFormSchema>;

const categories = [
  "Development",
  "Business",
  "Design",
  "Marketing",
  "Photography",
  "Music",
  "Health & Fitness",
  "Personal Development",
];

const difficulties = ["Beginner", "Intermediate", "Advanced"];

export default function CourseBuilder() {
  const { courseId } = useParams<{ courseId: string }>();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const isNew = courseId === "new";
  const [activeTab, setActiveTab] = useState<"details" | "curriculum">("details");
  const [moduleDialogOpen, setModuleDialogOpen] = useState(false);
  const [newModuleTitle, setNewModuleTitle] = useState("");

  const { data: course, isLoading } = useQuery<CourseWithModules>({
    queryKey: ["/api/courses", courseId, "full"],
    enabled: !isNew,
  });

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "",
      description: "",
      shortDescription: "",
      category: "",
      difficulty: "",
      price: "0",
      thumbnailUrl: "",
    },
  });

  useEffect(() => {
    if (course) {
      form.reset({
        title: course.title,
        description: course.description || "",
        shortDescription: course.shortDescription || "",
        category: course.category || "",
        difficulty: course.difficulty || "",
        price: course.price || "0",
        thumbnailUrl: course.thumbnailUrl || "",
      });
    }
  }, [course, form]);

  const saveMutation = useMutation({
    mutationFn: async (data: CourseFormValues) => {
      if (isNew) {
        return apiRequest("POST", "/api/courses", data);
      }
      return apiRequest("PATCH", `/api/courses/${courseId}`, data);
    },
    onSuccess: async (response) => {
      if (isNew) {
        const newCourse = await response.json();
        toast({ title: "Course created successfully" });
        navigate(`/creator/courses/${newCourse.id}`);
      } else {
        toast({ title: "Course saved successfully" });
        queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId] });
      }
      queryClient.invalidateQueries({ queryKey: ["/api/creator/courses"] });
    },
    onError: () => {
      toast({ title: "Failed to save course", variant: "destructive" });
    },
  });

  const publishMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", `/api/courses/${courseId}/publish`);
    },
    onSuccess: () => {
      toast({ title: "Course published successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId] });
      queryClient.invalidateQueries({ queryKey: ["/api/creator/courses"] });
    },
    onError: () => {
      toast({ title: "Failed to publish course", variant: "destructive" });
    },
  });

  const addModuleMutation = useMutation({
    mutationFn: async (title: string) => {
      return apiRequest("POST", `/api/courses/${courseId}/modules`, { title });
    },
    onSuccess: () => {
      toast({ title: "Module added" });
      setModuleDialogOpen(false);
      setNewModuleTitle("");
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId] });
    },
    onError: () => {
      toast({ title: "Failed to add module", variant: "destructive" });
    },
  });

  const addLessonMutation = useMutation({
    mutationFn: async ({ moduleId, title, type }: { moduleId: string; title: string; type: string }) => {
      return apiRequest("POST", `/api/modules/${moduleId}/lessons`, { title, type });
    },
    onSuccess: () => {
      toast({ title: "Lesson added" });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId] });
    },
    onError: () => {
      toast({ title: "Failed to add lesson", variant: "destructive" });
    },
  });

  const deleteModuleMutation = useMutation({
    mutationFn: async (moduleId: string) => {
      return apiRequest("DELETE", `/api/modules/${moduleId}`);
    },
    onSuccess: () => {
      toast({ title: "Module deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId] });
    },
  });

  const deleteLessonMutation = useMutation({
    mutationFn: async (lessonId: string) => {
      return apiRequest("DELETE", `/api/lessons/${lessonId}`);
    },
    onSuccess: () => {
      toast({ title: "Lesson deleted" });
      queryClient.invalidateQueries({ queryKey: ["/api/courses", courseId] });
    },
  });

  const onSubmit = (data: CourseFormValues) => {
    saveMutation.mutate(data);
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

  if (!isNew && isLoading) {
    return <LoadingPage />;
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-background/95 backdrop-blur h-16">
        <div className="flex items-center justify-between h-full px-4 gap-4">
          <div className="flex items-center gap-4">
            <Link href="/creator/courses">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div>
              <p className="text-sm font-medium line-clamp-1">
                {isNew ? "New Course" : course?.title || "Course Builder"}
              </p>
              {!isNew && course && (
                <Badge variant={course.status === "published" ? "default" : "secondary"}>
                  {course.status}
                </Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isNew && (
              <Link href={`/course/${courseId}`}>
                <Button variant="outline" className="gap-2" data-testid="button-preview">
                  <Eye className="h-4 w-4" />
                  <span className="hidden sm:inline">Preview</span>
                </Button>
              </Link>
            )}
            <Button
              onClick={form.handleSubmit(onSubmit)}
              disabled={saveMutation.isPending}
              className="gap-2"
              data-testid="button-save-course"
            >
              {saveMutation.isPending ? (
                <LoadingSpinner size="sm" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span className="hidden sm:inline">Save</span>
            </Button>
            {!isNew && course?.status === "draft" && (
              <Button
                onClick={() => publishMutation.mutate()}
                disabled={publishMutation.isPending}
                variant="default"
                data-testid="button-publish"
              >
                {publishMutation.isPending ? <LoadingSpinner size="sm" /> : "Publish"}
              </Button>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex">
        <nav className="w-16 md:w-48 border-r h-[calc(100vh-4rem)] p-2 md:p-4">
          <div className="space-y-1">
            <Button
              variant={activeTab === "details" ? "secondary" : "ghost"}
              className="w-full justify-start gap-2"
              onClick={() => setActiveTab("details")}
              data-testid="tab-details"
            >
              <Settings className="h-4 w-4" />
              <span className="hidden md:inline">Details</span>
            </Button>
            <Button
              variant={activeTab === "curriculum" ? "secondary" : "ghost"}
              className="w-full justify-start gap-2"
              onClick={() => setActiveTab("curriculum")}
              disabled={isNew}
              data-testid="tab-curriculum"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden md:inline">Curriculum</span>
            </Button>
          </div>
        </nav>

        <main className="flex-1 p-6 lg:p-8 overflow-auto h-[calc(100vh-4rem)]">
          <div className="max-w-3xl mx-auto">
            {activeTab === "details" && (
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                  <Card className="p-6">
                    <h2 className="text-xl font-semibold mb-6">Course Details</h2>
                    <div className="space-y-6">
                      <FormField
                        control={form.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Course Title</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g., Complete Web Development Bootcamp"
                                {...field}
                                data-testid="input-course-title"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="shortDescription"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Short Description</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="Brief summary for course cards"
                                {...field}
                                data-testid="input-short-description"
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
                            <FormLabel>Full Description</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Detailed course description..."
                                className="min-h-[150px]"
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
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-category">
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {categories.map((cat) => (
                                    <SelectItem key={cat} value={cat}>
                                      {cat}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="difficulty"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Difficulty</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-difficulty">
                                    <SelectValue placeholder="Select difficulty" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {difficulties.map((diff) => (
                                    <SelectItem key={diff} value={diff}>
                                      {diff}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="price"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Price (USD)</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                step="0.01"
                                placeholder="0.00"
                                {...field}
                                data-testid="input-price"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="thumbnailUrl"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Thumbnail URL</FormLabel>
                            <FormControl>
                              <div className="space-y-2">
                                <Input
                                  placeholder="https://example.com/thumbnail.jpg"
                                  {...field}
                                  data-testid="input-thumbnail"
                                />
                                {field.value && (
                                  <div className="aspect-video max-w-xs rounded-lg overflow-hidden bg-muted">
                                    <img
                                      src={field.value}
                                      alt="Thumbnail preview"
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </Card>
                </form>
              </Form>
            )}

            {activeTab === "curriculum" && course && (
              <div className="space-y-6">
                <Card className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold">Course Curriculum</h2>
                    <Dialog open={moduleDialogOpen} onOpenChange={setModuleDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="gap-2" data-testid="button-add-module">
                          <Plus className="h-4 w-4" />
                          Add Module
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Add New Module</DialogTitle>
                          <DialogDescription>
                            Create a new module to organize your lessons.
                          </DialogDescription>
                        </DialogHeader>
                        <Input
                          placeholder="Module title"
                          value={newModuleTitle}
                          onChange={(e) => setNewModuleTitle(e.target.value)}
                          data-testid="input-module-title"
                        />
                        <DialogFooter>
                          <Button
                            onClick={() => addModuleMutation.mutate(newModuleTitle)}
                            disabled={!newModuleTitle.trim() || addModuleMutation.isPending}
                            data-testid="button-create-module"
                          >
                            {addModuleMutation.isPending ? <LoadingSpinner size="sm" /> : "Create Module"}
                          </Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </div>

                  {course.modules && course.modules.length > 0 ? (
                    <Accordion type="multiple" className="space-y-4">
                      {course.modules.map((module, moduleIndex) => (
                        <AccordionItem
                          key={module.id}
                          value={module.id}
                          className="border rounded-lg px-4"
                        >
                          <AccordionTrigger className="hover:no-underline py-4">
                            <div className="flex items-center gap-3 flex-1">
                              <GripVertical className="h-4 w-4 text-muted-foreground" />
                              <span className="font-medium">
                                Module {moduleIndex + 1}: {module.title}
                              </span>
                              <Badge variant="secondary" className="ml-2">
                                {module.lessons?.length || 0} lessons
                              </Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pb-4">
                            <div className="space-y-2 mb-4">
                              {module.lessons?.map((lesson) => (
                                <div
                                  key={lesson.id}
                                  className="flex items-center gap-3 p-3 rounded-lg hover-elevate group"
                                  data-testid={`lesson-item-${lesson.id}`}
                                >
                                  <GripVertical className="h-4 w-4 text-muted-foreground" />
                                  {getLessonIcon(lesson.type)}
                                  <Link
                                    href={`/creator/courses/${courseId}/lessons/${lesson.id}`}
                                    className="flex-1"
                                  >
                                    <span className="text-sm font-medium hover:underline">
                                      {lesson.title}
                                    </span>
                                  </Link>
                                  <Badge variant="outline" className="text-xs">
                                    {lesson.type}
                                  </Badge>
                                  <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        className="opacity-0 group-hover:opacity-100"
                                      >
                                        <MoreVertical className="h-4 w-4" />
                                      </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                      <Link href={`/creator/courses/${courseId}/lessons/${lesson.id}`}>
                                        <DropdownMenuItem>Edit</DropdownMenuItem>
                                      </Link>
                                      <DropdownMenuItem
                                        className="text-destructive"
                                        onClick={() => deleteLessonMutation.mutate(lesson.id)}
                                      >
                                        Delete
                                      </DropdownMenuItem>
                                    </DropdownMenuContent>
                                  </DropdownMenu>
                                </div>
                              ))}
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  addLessonMutation.mutate({
                                    moduleId: module.id,
                                    title: "New Lesson",
                                    type: "text",
                                  })
                                }
                                className="gap-1"
                              >
                                <Plus className="h-3 w-3" />
                                Text
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  addLessonMutation.mutate({
                                    moduleId: module.id,
                                    title: "New Video Lesson",
                                    type: "video",
                                  })
                                }
                                className="gap-1"
                              >
                                <Video className="h-3 w-3" />
                                Video
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  addLessonMutation.mutate({
                                    moduleId: module.id,
                                    title: "New Quiz",
                                    type: "quiz",
                                  })
                                }
                                className="gap-1"
                              >
                                <HelpCircle className="h-3 w-3" />
                                Quiz
                              </Button>
                              <div className="flex-1" />
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => deleteModuleMutation.mutate(module.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <div className="text-center py-12 text-muted-foreground">
                      <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No modules yet. Add your first module to get started.</p>
                    </div>
                  )}
                </Card>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
