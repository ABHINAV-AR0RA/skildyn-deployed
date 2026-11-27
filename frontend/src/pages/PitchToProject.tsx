import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, MessageSquare, Loader2, CheckCircle2, Edit3, Paperclip, FileText, X } from "lucide-react";
import api from "@/lib/api";

type Step = "intro" | "input" | "review" | "loading" | "confirmation";

const PitchToProject = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [step, setStep] = useState<Step>("intro");
  const [content, setContent] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitError, setSubmitError] = useState("");

  const handleBack = () => {
    if (step === "input") {
      setStep("intro");
      setContent("");
    } else if (step === "review") {
      setStep("input");
    }
  };

  const handleNext = () => {
    if (content.trim()) {
      setStep("review");
    }
  };

  const handleEdit = () => {
    setStep("input");
  };

  const handleSubmit = async () => {
    if (!id) return;
    setStep("loading");
    setSubmitError("");
    try {
      if (resumeFile) {
        const formData = new FormData();
        formData.append("message", content);
        formData.append("resume", resumeFile);
        await api.upload(`/projects/${id}/pitch`, formData);
      } else {
        await api.post(`/projects/${id}/pitch`, { message: content });
      }
      setStep("confirmation");
    } catch (err: any) {
      console.error("Pitch submit error:", err);
      setSubmitError(err.message || "Failed to submit pitch. Please try again.");
      setStep("review");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      {step !== "loading" && step !== "confirmation" && (
        <header className="sticky top-0 z-10 bg-background border-b border-border">
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(`/projects/${id}`)}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-base font-medium text-foreground">Pitch In to Project</h1>
          </div>
        </header>
      )}

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Step 1: Intro */}
        {step === "intro" && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
              <MessageSquare className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-3">
              Tell the project owner why you want to join
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md">
              Describe your relevant skills, experience, and how much time you can commit to this project.
            </p>

            <div className="w-full max-w-sm space-y-3">
              <Button
                onClick={() => setStep("input")}
                className="w-full h-12 bg-primary hover:bg-primary/90"
              >
                <Edit3 className="h-5 w-5 mr-2" />
                Write Your Pitch
              </Button>
            </div>
          </div>
        )}

        {/* Step 2: Input */}
        {step === "input" && (
          <div className="py-4">
            <div className="text-center mb-6">
              <h2 className="text-lg font-medium text-foreground mb-2">
                Write your pitch
              </h2>
              <p className="text-sm text-muted-foreground">
                Explain why you'd be a great addition to this project.
              </p>
            </div>

            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="I'd like to join this project because... My relevant skills include... I can commit X hours per week..."
              className="min-h-[200px] text-base resize-none"
            />
            <p className="text-xs text-muted-foreground mt-2 text-right">
              {content.length} characters
            </p>

            {/* Resume Upload */}
            <div className="mt-6 space-y-2">
              <Label className="text-sm font-medium">
                <Paperclip className="h-4 w-4 inline mr-1.5" />
                Attach Resume (optional)
              </Label>
              {resumeFile ? (
                <div className="flex items-center gap-2 bg-muted/50 rounded-lg p-3">
                  <FileText className="h-5 w-5 text-primary shrink-0" />
                  <span className="text-sm text-foreground truncate flex-1">
                    {resumeFile.name}
                  </span>
                  <button
                    onClick={() => setResumeFile(null)}
                    className="p-1 hover:bg-muted rounded-full transition-colors shrink-0"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                </div>
              ) : (
                <Input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setResumeFile(file);
                  }}
                  className="cursor-pointer"
                />
              )}
              <p className="text-xs text-muted-foreground">
                PDF, DOC, or DOCX (max 10MB)
              </p>
            </div>

            <div className="flex gap-3 mt-8">
              <Button variant="outline" onClick={handleBack} className="flex-1 h-12">
                Back
              </Button>
              <Button
                onClick={handleNext}
                disabled={!content.trim()}
                className="flex-1 h-12 bg-primary hover:bg-primary/90"
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Review */}
        {step === "review" && (
          <div className="py-4">
            <div className="text-center mb-6">
              <h2 className="text-lg font-medium text-foreground mb-2">
                Review your pitch
              </h2>
              <p className="text-sm text-muted-foreground">
                Make sure everything looks good before submitting.
              </p>
            </div>

            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">Your Pitch</span>
                  <Button variant="ghost" size="sm" onClick={handleEdit} className="h-8 text-primary">
                    <Edit3 className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                </div>
                <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                  {content}
                </p>
              </CardContent>
            </Card>

            {resumeFile && (
              <Card className="mb-6">
                <CardContent className="p-4">
                  <span className="text-sm font-medium text-muted-foreground">Attached Resume</span>
                  <div className="flex items-center gap-2 mt-2">
                    <FileText className="h-5 w-5 text-primary" />
                    <span className="text-sm text-foreground">{resumeFile.name}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="bg-muted/50 rounded-lg p-4 mb-8">
              <p className="text-sm text-muted-foreground">
                By submitting, you agree to share this information with the project owner for review.
              </p>
            </div>

            {submitError && (
              <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 mb-6">
                <p className="text-sm text-destructive">{submitError}</p>
              </div>
            )}

            <div className="flex gap-3">
              <Button variant="outline" onClick={handleEdit} className="flex-1 h-12">
                Back
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1 h-12 bg-primary hover:bg-primary/90"
              >
                Submit Pitch
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Loading */}
        {step === "loading" && (
          <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
            <Loader2 className="h-12 w-12 text-primary animate-spin mb-6" />
            <h2 className="text-lg font-medium text-foreground mb-2">
              Submitting your pitch
            </h2>
            <p className="text-sm text-muted-foreground">
              This will only take a moment...
            </p>
          </div>
        )}

        {/* Step 5: Confirmation */}
        {step === "confirmation" && (
          <div className="flex flex-col items-center justify-center min-h-[80vh] text-center">
            <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
              <CheckCircle2 className="h-10 w-10 text-emerald-600" />
            </div>
            <h2 className="text-xl font-semibold text-foreground mb-3">
              Pitch sent successfully
            </h2>
            <p className="text-muted-foreground mb-8 max-w-md">
              The project owner will review your pitch and get back to you soon.
            </p>

            <div className="w-full max-w-sm space-y-3">
              <Button
                onClick={() => navigate("/projects")}
                className="w-full h-12 bg-primary hover:bg-primary/90"
              >
                Browse More Projects
              </Button>
              <Button
                onClick={() => navigate("/dashboard")}
                variant="outline"
                className="w-full h-12"
              >
                Go to Dashboard
              </Button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default PitchToProject;
