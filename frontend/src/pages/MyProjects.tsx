import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, Plus, Users, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import skildynLogo from "@/assets/skildyn-logo.jpeg";
import api from "@/lib/api";

const MyProjects = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await api.get("/projects/my");
        setProjects(data);
      } catch (err) {
        console.error("Failed to fetch my projects:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, []);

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
      case "open": return "Open";
      case "in_progress": return "In Progress";
      case "completed": return "Completed";
      default: return s;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate("/dashboard")}
                className="p-2 hover:bg-muted rounded-full transition-colors"
              >
                <ArrowLeft className="h-5 w-5 text-foreground" />
              </button>
              <img src={skildynLogo} alt="SkilDyn" className="h-8 w-8 rounded-lg" />
              <span className="font-medium text-foreground">My Projects</span>
            </div>
            <Button size="sm" onClick={() => navigate("/projects/create")} className="gap-1.5">
              <Plus className="h-4 w-4" />
              New
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {loading ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Loading...</p>
            </CardContent>
          </Card>
        ) : projects.length === 0 ? (
          <div className="text-center py-16">
            <FolderOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              You don't have any projects yet
            </p>
            <Button onClick={() => navigate("/projects/create")}>
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Project
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {projects.map((project) => (
              <Card
                key={project.id}
                className="border-border hover:shadow-sm hover:border-primary/30 transition-all cursor-pointer"
                onClick={() => navigate(`/projects/${project.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <FolderOpen className="h-5 w-5 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-medium text-foreground truncate">
                          {project.title}
                        </h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm text-muted-foreground">
                            {project.domain}
                          </span>
                          <span className="text-muted-foreground">-</span>
                          <span className="text-sm text-muted-foreground flex items-center gap-1">
                            <Users className="h-3.5 w-3.5" />
                            {project.memberCount}/{project.maxMembers}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge
                        variant="outline"
                        className={getStatusColor(project.status)}
                      >
                        {getStatusLabel(project.status)}
                      </Badge>
                      {project.isOwner && (
                        <Badge
                          variant="outline"
                          className="border-accent text-accent bg-accent/5"
                        >
                          Owner
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default MyProjects;
