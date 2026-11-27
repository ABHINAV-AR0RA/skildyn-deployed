import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import {
  ArrowLeft,
  Users,
  ExternalLink,
  Github,
  Globe,
  Calendar,
  UserPlus,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import skildynLogo from "@/assets/skildyn-logo.jpeg";
import api, { resolveAssetUrl } from "@/lib/api";

const ensureUrl = (url: string) => {
  if (!url) return url;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `https://${url}`;
};

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [project, setProject] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const data = await api.get(`/projects/${id}`);
        setProject(data);
      } catch (err: any) {
        console.error("Failed to fetch project:", err);
        setError(err.message || "Project not found");
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  const getStatusColor = (s: string) => {
    switch (s) {
      case "open":
        return "border-emerald-300 text-emerald-700 bg-emerald-50";
      case "in_progress":
        return "border-amber-300 text-amber-700 bg-amber-50";
      case "completed":
        return "border-muted text-muted-foreground bg-muted/50";
      default:
        return "";
    }
  };

  const getStatusLabel = (s: string) => {
    switch (s) {
      case "open": return "Open for Contributors";
      case "in_progress": return "In Progress";
      case "completed": return "Completed";
      default: return s;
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

  const isOwner = isAuthenticated && user?.userId && project?.createdBy?.id?.toString() === user.userId.toString();
  const isMember = isAuthenticated && user?.userId && project?.members?.some((m: any) => m.userId?.toString() === user.userId.toString());

  const handlePitchIn = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    navigate(`/projects/${id}/pitch`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading project...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <p className="text-muted-foreground mb-4">{error || "Project not found"}</p>
        <Button variant="outline" onClick={() => navigate("/projects")}>
          Back to Projects
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate("/projects")}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-foreground" />
            </button>
            <img src={skildynLogo} alt="SkilDyn" className="h-8 w-8 rounded-lg" />
            <span className="font-medium text-foreground truncate">{project.title}</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Project Info */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge variant="secondary">{project.domain}</Badge>
              <Badge variant="outline" className={getStatusColor(project.status)}>
                {getStatusLabel(project.status)}
              </Badge>
            </div>

            <h1 className="text-2xl font-semibold text-foreground mb-3">
              {project.title}
            </h1>

            <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {project.description}
            </p>

            {/* Links */}
            <div className="flex flex-wrap gap-3 mt-4">
              {project.repoLink && (
                <a
                  href={ensureUrl(project.repoLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                  <Github className="h-4 w-4" />
                  Repository
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
              {project.liveLink && (
                <a
                  href={ensureUrl(project.liveLink)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                >
                  <Globe className="h-4 w-4" />
                  Live Demo
                  <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>

            {/* Meta */}
            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <Users className="h-4 w-4" />
                {project.members?.length}/{project.maxMembers} members
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4" />
                {new Date(project.createdAt).toLocaleDateString()}
              </div>
              <span>by {project.createdBy?.name}</span>
            </div>
          </CardContent>
        </Card>

        {/* Required Skills */}
        {project.requiredSkills?.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Required Skills</CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="flex flex-wrap gap-2">
                {project.requiredSkills.map((s: any, i: number) => (
                  <Badge
                    key={i}
                    variant="outline"
                    className={getLevelColor(s.level)}
                  >
                    {s.skill} - {s.level}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Team Members */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Team Members</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              {project.members?.map((member: any) => (
                <div
                  key={member.userId}
                  className="flex items-center gap-3"
                >
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={resolveAssetUrl(member.photoUrl)} />
                    <AvatarFallback className="bg-primary/10 text-primary text-sm">
                      {member.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {member.name}
                    </p>
                    {member.skills?.length > 0 && (
                      <p className="text-xs text-muted-foreground truncate">
                        {member.skills.slice(0, 3).join(", ")}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className={
                      member.role === "Owner"
                        ? "border-accent text-accent bg-accent/5"
                        : "border-border text-muted-foreground"
                    }
                  >
                    {member.role}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="space-y-3">
          {project.status === "open" && !isOwner && !isMember && (
            <Button
              onClick={handlePitchIn}
              className="w-full h-12 bg-primary hover:bg-primary/90"
            >
              <UserPlus className="h-5 w-5 mr-2" />
              Pitch In - Join This Project
            </Button>
          )}

          {isOwner && (
            <div className="flex gap-3">
              <Button
                onClick={() => navigate(`/projects/${id}/pitches`)}
                variant="outline"
                className="flex-1 h-12"
              >
                View Pitches
              </Button>
            </div>
          )}

          {isMember && !isOwner && (
            <div className="bg-muted/50 rounded-lg p-4 text-center">
              <p className="text-sm text-muted-foreground">
                You are a member of this project
              </p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ProjectDetail;
