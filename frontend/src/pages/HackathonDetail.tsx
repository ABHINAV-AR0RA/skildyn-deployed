import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Bookmark, Users, Plus, Calendar, MapPin, Building } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import skildynLogo from "@/assets/skildyn-logo.jpeg";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";

// Mock data removed

const HackathonDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [hackathon, setHackathon] = useState<any>(null);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const data = await api.get(`/hackathons/${id}`);
        setHackathon(data);
        setIsSaved(Boolean(data.isSaved ?? data.saved));
      } catch (err) {
        console.error("Failed to fetch hackathon detail:", err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchDetail();
  }, [id]);

  const toggleSave = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }
    setIsSaved(!isSaved);
    try {
      if (isSaved) {
        await api.delete(`/hackathons/saved/${id}`);
      } else {
        await api.post(`/hackathons/${id}/save`);
      }
    } catch {
      setIsSaved(isSaved);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!hackathon) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Hackathon not found</p>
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
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-foreground" />
            </button>
            <img
              src={skildynLogo}
              alt="SkilDyn"
              className="h-8 w-8 rounded-lg"
            />
            <span className="font-medium text-foreground">Hackathon Details</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Hackathon Header */}
        <div className="mb-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-foreground">
                {hackathon.name}
              </h1>
              <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                <Building className="h-4 w-4" />
                <span className="text-sm">{hackathon.organizer}</span>
              </div>
            </div>
            <button
              onClick={toggleSave}
              className="p-2 hover:bg-muted rounded-full transition-colors"
              aria-label={isSaved ? "Unsave" : "Save"}
            >
              <Bookmark
                className={`h-6 w-6 ${isSaved
                  ? "fill-primary text-primary"
                  : "text-muted-foreground"
                  }`}
              />
            </button>
          </div>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-3 mt-4">
            <Badge variant="secondary">{hackathon.domain}</Badge>
            <Badge
              variant="outline"
              className={`${hackathon.mode === "Online"
                ? "border-secondary text-secondary"
                : hackathon.mode === "Offline"
                  ? "border-accent text-accent"
                  : "border-primary text-primary"
                }`}
            >
              {hackathon.mode}
            </Badge>
          </div>

          <div className="flex flex-wrap gap-4 mt-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              <span>
                Deadline: {hackathon.deadline ? new Date(hackathon.deadline).toLocaleDateString() : "TBD"}
              </span>
            </div>
            {hackathon.location && (
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                <span>{hackathon.location}</span>
              </div>
            )}
          </div>
        </div>

        <Separator className="my-6" />

        {/* Description */}
        <Card className="mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">About</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              {hackathon.description}
            </p>
          </CardContent>
        </Card>

        {/* Prizes */}
        {(hackathon.prizes || []).length > 0 && (
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Prizes</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {hackathon.prizes.map((prize: string, index: number) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-muted-foreground"
                  >
                    <span className="w-2 h-2 rounded-full bg-secondary" />
                    {prize}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Requirements */}
        {(hackathon.requirements || []).length > 0 && (
          <Card className="mb-8">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {hackathon.requirements.map((req: string, index: number) => (
                  <li
                    key={index}
                    className="flex items-center gap-2 text-muted-foreground"
                  >
                    <span className="w-2 h-2 rounded-full bg-primary" />
                    {req}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Action Buttons */}
        <div className="sticky bottom-0 bg-background border-t border-border -mx-4 px-4 py-4">
          <div className="flex flex-col sm:flex-row gap-3 max-w-3xl mx-auto">
            <Button
              variant="outline"
              className="flex-1 gap-2"
              onClick={toggleSave}
            >
              <Bookmark
                className={`h-4 w-4 ${isSaved ? "fill-current" : ""}`}
              />
              {isSaved ? "Saved" : "Save"}
            </Button>
            <Link to={`/hackathons/${id}/teams`} className="flex-1">
              <Button variant="outline" className="w-full gap-2">
                <Users className="h-4 w-4" />
                View Teams
              </Button>
            </Link>
            <div className="flex-1">
              <Button
                className="w-full gap-2 bg-primary hover:bg-primary/90 text-primary-foreground"
                onClick={() => {
                  if (!isAuthenticated) {
                    navigate("/login");
                  } else {
                    navigate(`/teams/create?hackathonId=${id}`);
                  }
                }}
              >
                <Plus className="h-4 w-4" />
                Create Team
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default HackathonDetail;
