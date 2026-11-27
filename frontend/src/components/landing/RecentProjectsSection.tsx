import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Users, ChevronRight, FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import api from "@/lib/api";

const RecentProjectsSection = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await api.get("/projects");
        setProjects(data.slice(0, 6));
      } catch (err) {
        console.error("Failed to fetch projects:", err);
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

  if (loading || projects.length === 0) return null;

  return (
    <section className="py-16 sm:py-24 bg-muted/30">
      <div className="section-container">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">
              Recent Projects
            </h2>
            <p className="text-muted-foreground mt-2">
              Projects looking for contributors — jump in and help build something great.
            </p>
          </div>
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary hidden sm:flex" asChild>
            <Link to="/projects">
              View all <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((project) => (
            <Link key={project.id} to={`/projects/${project.id}`}>
              <Card className="h-full border-border hover:shadow-md hover:border-primary/30 transition-all">
                <CardContent className="p-4 space-y-3">
                  <div>
                    <h3 className="font-medium text-foreground line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {project.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary" className="text-xs">
                      {project.domain}
                    </Badge>
                    <Badge variant="outline" className={`text-xs ${getStatusColor(project.status)}`}>
                      {getStatusLabel(project.status)}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      <span>{project.memberCount}/{project.maxMembers}</span>
                    </div>
                    <span>by {project.createdBy?.name}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="mt-6 text-center sm:hidden">
          <Button variant="outline" asChild>
            <Link to="/projects">
              Browse All Projects <ChevronRight className="h-4 w-4 ml-1" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
};

export default RecentProjectsSection;
