import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ArrowLeft, CheckCircle, XCircle, FileText } from "lucide-react";
import api from "@/lib/api";

interface Applicant {
  id: string;
  userId: string;
  name: string;
  initials: string;
  aiSummary: string;
  skills: string[];
  appliedAt: string;
  status: "pending" | "accepted" | "rejected";
}

const TeamApplications = () => {
  const { teamId } = useParams();
  const navigate = useNavigate();
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const data = await api.get(`/applications/teams/${teamId}/applications`);
        setApplicants(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to fetch applications:", err);
      } finally {
        setLoading(false);
      }
    };
    if (teamId) fetchApplications();
  }, [teamId]);

  // Navigate back to team detail - never loop back here
  const handleBack = () => {
    navigate(`/teams/${teamId}`, { state: { fromApplications: true } });
  };

  const handleAccept = async (id: string) => {
    try {
      await api.post(`/applications/${id}/accept`);
      setApplicants((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "accepted" as const } : a))
      );
    } catch {
      // Revert if failed
    }
  };

  const handleReject = async (id: string) => {
    try {
      await api.post(`/applications/${id}/reject`);
      setApplicants((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "rejected" as const } : a))
      );
    } catch {
      // Revert
    }
  };

  const pendingCount = applicants.filter((a) => a.status === "pending").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Loading applications...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-card border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleBack}
              className="shrink-0"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div className="min-w-0">
              <h1 className="text-lg font-semibold text-foreground">Team Applications</h1>
              <p className="text-sm text-muted-foreground">
                {pendingCount} pending {pendingCount === 1 ? "application" : "applications"}
              </p>
            </div>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-4xl mx-auto px-4 py-6">
        <div className="space-y-4">
          {applicants.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No applications yet</p>
              </CardContent>
            </Card>
          ) : (
            applicants.map((applicant) => (
              <Card
                key={applicant.id}
                className={
                  applicant.status === "pending"
                    ? "border-amber-200"
                    : applicant.status === "accepted"
                      ? "border-green-200"
                      : "border-red-200"
                }
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {applicant.initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle
                          className="text-base cursor-pointer hover:text-primary transition-colors"
                          onClick={() => navigate(`/profile/${applicant.userId || applicant.id}`)}
                        >
                          {applicant.name}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          Applied on {applicant.appliedAt}
                        </p>
                      </div>
                    </div>
                    {applicant.status === "accepted" && (
                      <Badge className="bg-green-100 text-green-700">Accepted</Badge>
                    )}
                    {applicant.status === "rejected" && (
                      <Badge className="bg-red-100 text-red-700">Rejected</Badge>
                    )}
                    {applicant.status === "pending" && (
                      <Badge className="bg-amber-100 text-amber-700">Pending</Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* AI Summary */}
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">AI Summary</p>
                    <p className="text-sm text-foreground leading-relaxed">
                      {applicant.aiSummary}
                    </p>
                  </div>

                  {/* Skills */}
                  <div className="flex flex-wrap gap-2">
                    {applicant.skills.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  {/* Actions */}
                  {applicant.status === "pending" && (
                    <div className="flex gap-2 pt-2 border-t border-border">
                      <Button
                        onClick={() => handleAccept(applicant.id)}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        size="sm"
                      >
                        <CheckCircle className="w-4 h-4 mr-1" />
                        Accept
                      </Button>
                      <Button
                        onClick={() => handleReject(applicant.id)}
                        variant="outline"
                        className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
                        size="sm"
                      >
                        <XCircle className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default TeamApplications;
