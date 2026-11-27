import { useState, useEffect } from "react";
import { ArrowLeft, Calendar, Bookmark, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import skildynLogo from "@/assets/skildyn-logo.jpeg";
import api from "@/lib/api";

export default function SavedHackathons() {
  const navigate = useNavigate();
  const [savedHackathons, setSavedHackathons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSaved = async () => {
      try {
        const data = await api.get("/hackathons/saved");
        setSavedHackathons(data);
      } catch (err) {
        console.error("Failed to fetch saved hackathons:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSaved();
  }, []);

  const handleRemove = async (id: string) => {
    setSavedHackathons((prev) => prev.filter((h) => (h._id || h.id) !== id));
    try {
      await api.delete(`/hackathons/saved/${id}`);
    } catch {
      // Refetch on error
      const data = await api.get("/hackathons/saved");
      setSavedHackathons(data);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate("/dashboard")}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="flex items-center gap-2">
              <img
                src={skildynLogo}
                alt="SkilDyn"
                className="h-8 w-8 rounded-lg object-cover"
              />
              <h1 className="text-lg font-semibold text-foreground">
                Saved Hackathons
              </h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading...</p>
          </div>
        ) : savedHackathons.length === 0 ? (
          <div className="text-center py-12">
            <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Bookmark className="h-8 w-8 text-muted-foreground" />
            </div>
            <h2 className="text-lg font-medium text-foreground mb-2">
              No saved hackathons
            </h2>
            <p className="text-muted-foreground mb-4">
              Save hackathons to find them quickly later.
            </p>
            <Button
              onClick={() => navigate("/hackathons")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
            >
              Browse Hackathons
            </Button>
          </div>
        ) : (
          <div className="space-y-3">
            {savedHackathons.map((hackathon) => (
              <Card
                key={hackathon._id || hackathon.id}
                className="border-border hover:shadow-sm transition-all cursor-pointer"
                onClick={() => navigate(`/hackathons/${hackathon._id || hackathon.id}`)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-foreground mb-1">
                        {hackathon.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2 line-clamp-1">
                        {hackathon.description}
                      </p>
                      <div className="flex items-center gap-3 flex-wrap">
                        <Badge
                          variant="secondary"
                          className="bg-muted text-muted-foreground font-normal"
                        >
                          {hackathon.domain}
                        </Badge>
                        <div className="flex items-center text-sm text-muted-foreground">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>{hackathon.deadline ? new Date(hackathon.deadline).toLocaleDateString() : "TBD"}</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0 text-muted-foreground hover:text-destructive"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemove(hackathon._id || hackathon.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
