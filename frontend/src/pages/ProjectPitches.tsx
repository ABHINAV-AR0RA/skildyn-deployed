import { useState, useEffect } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { ArrowLeft, Check, X, User, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import skildynLogo from "@/assets/skildyn-logo.jpeg";
import api, { resolveAssetUrl } from "@/lib/api";

const ProjectPitches = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pitches, setPitches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    const fetchPitches = async () => {
      try {
        const data = await api.get(`/projects/${id}/pitches`);
        setPitches(data);
      } catch (err) {
        console.error("Failed to fetch pitches:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPitches();
  }, [id]);

  const handleAccept = async (pitchId: string) => {
    setActionLoading(pitchId);
    try {
      await api.post(`/projects/pitches/${pitchId}/accept`);
      setPitches(prev =>
        prev.map(p => p.id === pitchId ? { ...p, status: "accepted" } : p)
      );
    } catch (err: any) {
      console.error("Failed to accept pitch:", err);
      alert(err.message || "Failed to accept pitch");
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (pitchId: string) => {
    setActionLoading(pitchId);
    try {
      await api.post(`/projects/pitches/${pitchId}/reject`);
      setPitches(prev =>
        prev.map(p => p.id === pitchId ? { ...p, status: "rejected" } : p)
      );
    } catch (err: any) {
      console.error("Failed to reject pitch:", err);
      alert(err.message || "Failed to reject pitch");
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "accepted":
        return <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">Accepted</Badge>;
      case "rejected":
        return <Badge className="bg-destructive/10 text-destructive border-destructive/20">Rejected</Badge>;
      default:
        return <Badge variant="outline" className="border-amber-300 text-amber-700 bg-amber-50">Pending</Badge>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-background border-b border-border">
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate(`/projects/${id}`)}
              className="p-2 hover:bg-muted rounded-full transition-colors"
            >
              <ArrowLeft className="h-5 w-5 text-foreground" />
            </button>
            <img src={skildynLogo} alt="SkilDyn" className="h-8 w-8 rounded-lg" />
            <span className="font-medium text-foreground">Project Pitches</span>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6">
        {loading ? (
          <Card>
            <CardContent className="p-8 text-center">
              <p className="text-muted-foreground">Loading pitches...</p>
            </CardContent>
          </Card>
        ) : pitches.length === 0 ? (
          <div className="text-center py-16">
            <User className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">
              No pitches received yet. Share your project to get contributors!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {pitches.map((pitch) => (
              <Card key={pitch.id}>
                <CardContent className="p-4">
                  {/* Pitch header */}
                  <div className="flex items-center gap-3 mb-3">
                    <Link to={`/profile/${pitch.userId}`} className="shrink-0">
                      <Avatar className="h-10 w-10 hover:ring-2 hover:ring-primary/50 transition-all cursor-pointer">
                        <AvatarImage src={resolveAssetUrl(pitch.photoUrl)} />
                        <AvatarFallback className="bg-primary/10 text-primary text-sm">
                          {pitch.initials}
                        </AvatarFallback>
                      </Avatar>
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/profile/${pitch.userId}`}
                        className="font-medium text-foreground truncate hover:text-primary hover:underline transition-colors block"
                      >
                        {pitch.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Pitched on {pitch.pitchedAt}
                      </p>
                    </div>
                    {getStatusBadge(pitch.status)}
                  </div>

                  {/* Skills */}
                  {pitch.skills?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {pitch.skills.map((skill: string, i: number) => (
                        <Badge key={i} variant="outline" className="text-xs font-normal">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {/* Message */}
                  <div className="bg-muted/50 rounded-lg p-3 mb-3">
                    <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap">
                      {pitch.message}
                    </p>
                  </div>

                  {/* Resume */}
                  {pitch.resumeUrl && (
                    <div className="mb-3">
                      <a
                        href={resolveAssetUrl(pitch.resumeUrl)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm text-primary hover:underline"
                      >
                        <FileText className="h-4 w-4" />
                        View Resume
                      </a>
                    </div>
                  )}

                  {/* Actions */}
                  {pitch.status === "pending" && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleAccept(pitch.id)}
                        disabled={actionLoading === pitch.id}
                        className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                      >
                        <Check className="h-4 w-4 mr-1" />
                        Accept
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleReject(pitch.id)}
                        disabled={actionLoading === pitch.id}
                        className="flex-1 text-destructive border-destructive/30 hover:bg-destructive/10"
                      >
                        <X className="h-4 w-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default ProjectPitches;
