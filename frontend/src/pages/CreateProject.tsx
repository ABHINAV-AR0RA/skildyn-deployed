import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Plus, X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import skildynLogo from "@/assets/skildyn-logo.jpeg";
import api from "@/lib/api";

const domains = [
  "Artificial Intelligence",
  "Web Development",
  "Mobile Development",
  "FinTech",
  "Healthcare",
  "Sustainability",
  "EdTech",
  "Other",
];

const skillLevels = ["Beginner", "Intermediate", "Advanced"];

interface RequiredSkill {
  skill: string;
  level: string;
}

const CreateProject = () => {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [domain, setDomain] = useState("");
  const [repoLink, setRepoLink] = useState("");
  const [liveLink, setLiveLink] = useState("");
  const [maxMembers, setMaxMembers] = useState("5");
  const [requiredSkills, setRequiredSkills] = useState<RequiredSkill[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState("Intermediate");
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [createdProjectId, setCreatedProjectId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const handleAddSkill = () => {
    if (newSkill.trim() && !requiredSkills.some(s => s.skill.toLowerCase() === newSkill.toLowerCase())) {
      setRequiredSkills([...requiredSkills, { skill: newSkill.trim(), level: newSkillLevel }]);
      setNewSkill("");
      setNewSkillLevel("Intermediate");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setRequiredSkills(requiredSkills.filter(s => s.skill !== skillToRemove));
  };

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !domain) return;
    setError("");
    try {
      const result = await api.post("/projects", {
        title,
        description,
        domain,
        repoLink,
        liveLink,
        maxMembers: Number(maxMembers) || 5,
        requiredSkills: requiredSkills.map(s => ({
          skill: s.skill,
          minLevel: s.level,
        })),
      });
      setCreatedProjectId(result.id);
      setIsSubmitted(true);
    } catch (err: any) {
      console.error("Failed to create project:", err);
      setError(err.message || "Failed to create project");
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case "Beginner":
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "Intermediate":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "Advanced":
        return "bg-primary/10 text-primary border-primary/20";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const isFormValid = title.trim() && description.trim() && domain;

  if (isSubmitted && createdProjectId) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <div className="w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center mb-6">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        </div>
        <h2 className="text-xl font-semibold text-foreground mb-3 text-center">
          Project created successfully
        </h2>
        <p className="text-muted-foreground mb-8 text-center max-w-md">
          Your project "{title}" is now live. Others can see it and pitch in to help.
        </p>
        <div className="w-full max-w-sm space-y-3">
          <Button
            onClick={() => navigate(`/projects/${createdProjectId}`)}
            className="w-full h-12 bg-primary hover:bg-primary/90"
          >
            View Project
          </Button>
          <Button
            onClick={() => navigate("/projects")}
            variant="outline"
            className="w-full h-12"
          >
            Browse Projects
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-foreground" />
            </button>
            <img src={skildynLogo} alt="SkilDyn" className="h-8 w-8 rounded-lg" />
            <span className="font-medium text-foreground">Create Project</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Project Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Project Title *</Label>
              <Input
                id="title"
                placeholder="Enter your project title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Description *</Label>
              <Textarea
                id="description"
                placeholder="Describe your project, what problem it solves, what help you need..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[120px] resize-none"
              />
            </div>

            {/* Domain */}
            <div className="space-y-2">
              <Label>Domain *</Label>
              <Select value={domain} onValueChange={setDomain}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a domain" />
                </SelectTrigger>
                <SelectContent>
                  {domains.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Repo Link */}
            <div className="space-y-2">
              <Label htmlFor="repoLink">Repository Link (optional)</Label>
              <Input
                id="repoLink"
                placeholder="https://github.com/..."
                value={repoLink}
                onChange={(e) => setRepoLink(e.target.value)}
              />
            </div>

            {/* Live Link */}
            <div className="space-y-2">
              <Label htmlFor="liveLink">Live Demo Link (optional)</Label>
              <Input
                id="liveLink"
                placeholder="https://..."
                value={liveLink}
                onChange={(e) => setLiveLink(e.target.value)}
              />
            </div>

            {/* Max Members */}
            <div className="space-y-2">
              <Label htmlFor="maxMembers">Max Team Size</Label>
              <Input
                id="maxMembers"
                type="number"
                min="2"
                max="20"
                value={maxMembers}
                onChange={(e) => setMaxMembers(e.target.value)}
              />
            </div>

            {/* Required Skills */}
            <div className="space-y-3">
              <Label>Required Skills & Minimum Level</Label>

              {requiredSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {requiredSkills.map((skill) => (
                    <Badge
                      key={skill.skill}
                      variant="outline"
                      className={`${getLevelColor(skill.level)} pr-1`}
                    >
                      {skill.skill} - {skill.level}
                      <button
                        onClick={() => handleRemoveSkill(skill.skill)}
                        className="ml-2 p-0.5 hover:bg-black/10 rounded-full"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <Input
                  placeholder="Skill name (e.g., React)"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSkill();
                    }
                  }}
                  className="flex-1"
                />
                <Select value={newSkillLevel} onValueChange={setNewSkillLevel}>
                  <SelectTrigger className="w-36">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {skillLevels.map((level) => (
                      <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleAddSkill}
                  disabled={!newSkill.trim()}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Submit */}
            <Button
              onClick={handleSubmit}
              disabled={!isFormValid}
              className="w-full h-12 bg-primary hover:bg-primary/90"
            >
              Create Project
            </Button>
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default CreateProject;
