import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { ArrowLeft, Plus, X, Trash2, Camera } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useProfilePhoto } from "@/contexts/ProfilePhotoContext";
import api, { resolveAssetUrl } from "@/lib/api";
type SkillLevel = "beginner" | "intermediate" | "advanced";

interface Skill {
  name: string;
  level: SkillLevel;
}

interface Project {
  name: string;
  link: string;
}

interface Certification {
  name: string;
  verificationLink: string;
}

const EditProfile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { profilePhoto, setProfilePhoto } = useProfilePhoto();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(profilePhoto);
  const [loading, setLoading] = useState(true);

  // State for all editable fields
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [year, setYear] = useState("");

  const [skills, setSkills] = useState<Skill[]>([]);
  const [newSkill, setNewSkill] = useState("");
  const [newSkillLevel, setNewSkillLevel] = useState<SkillLevel>("intermediate");

  const [interests, setInterests] = useState<string[]>([]);
  const [newInterest, setNewInterest] = useState("");

  const [hoursPerWeek, setHoursPerWeek] = useState(10);

  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectName, setNewProjectName] = useState("");
  const [newProjectLink, setNewProjectLink] = useState("");
  const [showProjectForm, setShowProjectForm] = useState(false);

  const [certifications, setCertifications] = useState<Certification[]>([]);
  const [newCertName, setNewCertName] = useState("");
  const [newCertLink, setNewCertLink] = useState("");
  const [showCertForm, setShowCertForm] = useState(false);

  const [linkedIn, setLinkedIn] = useState("");
  const [github, setGithub] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await api.get("/users/me");
        setName(data.name || "");
        setCourse(data.course || "");
        setYear(data.year || "");
        setSkills(data.skills || []);
        setInterests(data.interests || []);
        setHoursPerWeek(data.hoursPerWeek || 10);
        setProjects(data.projects || []);
        setCertifications(data.certifications || []);
        setLinkedIn(data.linkedIn || data.linkedinUrl || "");
        setGithub(data.github || data.githubUrl || "");
        setPreviewPhoto(resolveAssetUrl(data.profilePhotoUrl || data.photoUrl) || profilePhoto || null);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  // Handlers
  const handleAddSkill = () => {
    if (newSkill.trim() && !skills.find(s => s.name.toLowerCase() === newSkill.toLowerCase())) {
      setSkills([...skills, { name: newSkill.trim(), level: newSkillLevel }]);
      setNewSkill("");
      setNewSkillLevel("intermediate");
    }
  };

  const handleRemoveSkill = (index: number) => {
    setSkills(skills.filter((_, i) => i !== index));
  };

  const handleUpdateSkillLevel = (index: number, level: SkillLevel) => {
    const updated = [...skills];
    updated[index].level = level;
    setSkills(updated);
  };

  const handleAddInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()]);
      setNewInterest("");
    }
  };

  const handleRemoveInterest = (index: number) => {
    setInterests(interests.filter((_, i) => i !== index));
  };

  const handleAddProject = () => {
    if (newProjectName.trim() && newProjectLink.trim()) {
      setProjects([...projects, { name: newProjectName.trim(), link: newProjectLink.trim() }]);
      setNewProjectName("");
      setNewProjectLink("");
      setShowProjectForm(false);
    }
  };

  const handleRemoveProject = (index: number) => {
    setProjects(projects.filter((_, i) => i !== index));
  };

  const handleAddCert = () => {
    if (newCertName.trim() && newCertLink.trim()) {
      setCertifications([...certifications, { name: newCertName.trim(), verificationLink: newCertLink.trim() }]);
      setNewCertName("");
      setNewCertLink("");
      setShowCertForm(false);
    }
  };

  const handleRemoveCert = (index: number) => {
    setCertifications(certifications.filter((_, i) => i !== index));
  };

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const result = reader.result as string;
        setPreviewPhoto(result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // 1. Upload photo if changed
      if (selectedFile) {
        const formData = new FormData();
        formData.append("photo", selectedFile);
        // Use api.upload for multipart/form-data
        const photoRes = await api.upload<{ profilePhotoUrl: string }>("/users/me/photo", formData, "PUT");
        setProfilePhoto(resolveAssetUrl(photoRes.profilePhotoUrl));
      } else if (previewPhoto !== profilePhoto) {
        // If it was just a string change (unlikely with this logic but for safety)
        setProfilePhoto(previewPhoto);
      }

      // 2. Update profile data
      await api.put("/users/me", {
        name,
        course,
        year,
        skills,
        interests,
        hoursPerWeek,
        projects,
        certifications,
        linkedinUrl: linkedIn,
        githubUrl: github,
      });

      toast({
        title: "Changes saved",
        description: "Your profile has been updated successfully.",
      });
      navigate("/profile/me");
    } catch (err: any) {
      console.error("Failed to save profile:", err);
      toast({
        title: "Error",
        description: err.message || "Failed to save profile changes.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const getLevelColor = (level: string) => {
    switch ((level || "").toLowerCase()) {
      case "beginner":
        return "bg-amber-100 text-amber-700 border-amber-200";
      case "intermediate":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "advanced":
        return "bg-green-100 text-green-700 border-green-200";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-background border-b border-border sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/profile/me">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-semibold text-foreground">Edit Profile</h1>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6 pb-32">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Basic Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                placeholder="Your full name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="course">Course / Program</Label>
              <Input
                id="course"
                placeholder="B.Tech CSE, MCA, etc."
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="year">Year</Label>
              <Input
                id="year"
                placeholder="1st year, 2nd year, final year..."
                value={year}
                onChange={(e) => setYear(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Profile Photo Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Profile Photo</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="relative">
              {previewPhoto ? (
                <img
                  src={previewPhoto}
                  alt="Profile"
                  className="w-24 h-24 rounded-full object-cover"
                />
              ) : (
                <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-3xl font-semibold">
                  {(name || "User")
                    .split(" ")
                    .filter(Boolean)
                    .map((part) => part[0])
                    .join("")
                    .toUpperCase()}
                </div>
              )}
              <div className="absolute -bottom-1 -right-1 bg-primary rounded-full p-1.5">
                <Camera className="h-4 w-4 text-primary-foreground" />
              </div>
            </div>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handlePhotoChange}
              accept="image/*"
              className="hidden"
            />
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
              >
                Change photo
              </Button>
              {previewPhoto && (
                <Button
                  variant="outline"
                  onClick={() => setPreviewPhoto(null)}
                >
                  Remove photo
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Skills Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Skills</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing Skills */}
            <div className="space-y-3">
              {skills.map((skill, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border bg-muted/30"
                >
                  <span className="flex-1 font-medium text-foreground">{skill.name}</span>
                  <Select
                    value={skill.level}
                    onValueChange={(value: SkillLevel) => handleUpdateSkillLevel(index, value)}
                  >
                    <SelectTrigger className="w-32 h-9">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-muted-foreground hover:text-destructive"
                    onClick={() => handleRemoveSkill(index)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            {/* Add New Skill */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <Input
                placeholder="Add a skill..."
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddSkill()}
                className="flex-1"
              />
              <Select value={newSkillLevel} onValueChange={(value: SkillLevel) => setNewSkillLevel(value)}>
                <SelectTrigger className="w-full sm:w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleAddSkill} className="gap-2">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Interests Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Interests</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {interests.map((interest, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="px-3 py-1.5 text-sm flex items-center gap-2"
                >
                  {interest}
                  <button
                    onClick={() => handleRemoveInterest(index)}
                    className="hover:text-destructive transition-colors"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </Badge>
              ))}
            </div>

            <div className="flex gap-3">
              <Input
                placeholder="Add an interest..."
                value={newInterest}
                onChange={(e) => setNewInterest(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleAddInterest()}
                className="flex-1"
              />
              <Button onClick={handleAddInterest} className="gap-2">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Availability Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Label>Hours per week</Label>
              <div className="space-y-3">
                <Slider
                  value={[hoursPerWeek]}
                  onValueChange={(value) => setHoursPerWeek(value[0])}
                  min={1}
                  max={56}
                  step={1}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>1h/week</span>
                  <span className="font-medium text-foreground">{hoursPerWeek} hours/week</span>
                  <span>56h/week</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Projects Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Featured Projects</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Existing Projects */}
            <div className="space-y-3">
              {projects.map((project, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-border bg-muted/30"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-foreground">{project.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1 break-all">{project.link}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveProject(index)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Project Form */}
            {showProjectForm ? (
              <div className="p-4 rounded-lg border border-border space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="projectName">Project Name</Label>
                  <Input
                    id="projectName"
                    placeholder="Enter project name"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="projectLink">Project Link</Label>
                  <Input
                    id="projectLink"
                    placeholder="https://github.com/..."
                    value={newProjectLink}
                    onChange={(e) => setNewProjectLink(e.target.value)}
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleAddProject} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Project
                  </Button>
                  <Button variant="outline" onClick={() => setShowProjectForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" onClick={() => setShowProjectForm(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Project
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Certifications Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Certifications</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3">
              {certifications.map((cert, index) => (
                <div
                  key={index}
                  className="p-4 rounded-lg border border-border bg-muted/30"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-medium text-foreground">{cert.name}</h4>
                      <p className="text-sm text-muted-foreground mt-1 break-all">{cert.verificationLink}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => handleRemoveCert(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Certification Form */}
            {showCertForm ? (
              <div className="p-4 rounded-lg border border-border space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="certName">Certificate Name</Label>
                  <Input
                    id="certName"
                    placeholder="Enter certificate name"
                    value={newCertName}
                    onChange={(e) => setNewCertName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="certLink">Verification Link</Label>
                  <Input
                    id="certLink"
                    placeholder="https://..."
                    value={newCertLink}
                    onChange={(e) => setNewCertLink(e.target.value)}
                  />
                </div>
                <div className="flex gap-3">
                  <Button onClick={handleAddCert} className="gap-2">
                    <Plus className="h-4 w-4" />
                    Add Certification
                  </Button>
                  <Button variant="outline" onClick={() => setShowCertForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <Button variant="outline" onClick={() => setShowCertForm(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Certification
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Social Links Section */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Social Links</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="linkedin">LinkedIn URL</Label>
              <Input
                id="linkedin"
                placeholder="linkedin.com/in/yourprofile"
                value={linkedIn}
                onChange={(e) => setLinkedIn(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="github">GitHub URL</Label>
              <Input
                id="github"
                placeholder="github.com/yourusername"
                value={github}
                onChange={(e) => setGithub(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Sticky Footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-background border-t border-border p-4">
        <div className="max-w-3xl mx-auto flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => navigate("/profile/me")}>
            Cancel
          </Button>
          <Button className="flex-1" onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditProfile;
