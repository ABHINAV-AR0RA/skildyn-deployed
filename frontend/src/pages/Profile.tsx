import { useState, useEffect } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Edit, Linkedin, Github, Clock, Briefcase, Award, ExternalLink, Users, Sparkles, Loader2 } from "lucide-react";
import { useProfilePhoto } from "@/contexts/ProfilePhotoContext";
import { useAuth } from "@/contexts/AuthContext";
import api, { resolveAssetUrl } from "@/lib/api";

const Profile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { profilePhoto } = useProfilePhoto();
  const isOwnProfile = id === "me" || id === user?.userId;

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const endpoint = isOwnProfile ? "/users/me" : `/users/${id}`;
        const data = await api.get(endpoint);
        setProfile(data);
      } catch (err) {
        console.error("Failed to fetch profile:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [id, isOwnProfile]);

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">Loading...</p></div>;
  if (!profile) return <div className="min-h-screen bg-background flex items-center justify-center"><p className="text-muted-foreground">Profile not found</p></div>;

  const skills = Array.isArray(profile.skills) ? profile.skills : [];
  const interests = Array.isArray(profile.interests) ? profile.interests : [];
  const projects = Array.isArray(profile.projects) ? profile.projects : [];
  const certifications = Array.isArray(profile.certifications) ? profile.certifications : [];
  const avatarUrl = resolveAssetUrl((isOwnProfile ? profilePhoto : null) || profile.profilePhotoUrl || profile.photoUrl || "");
  const displayName = (profile.name || "").trim() || (isOwnProfile ? (user?.name || "").trim() : "") || "User";
  const profileMeta =
    [profile.course, profile.year].filter(Boolean).join(" - ") ||
    profile.preferredRoleText ||
    profile.preferredRole ||
    "Profile details not added";
  const availabilityLabel =
    profile.availability ||
    (typeof profile.hoursPerWeek === "number" ? `${profile.hoursPerWeek} hours/week` : "Availability not set");
  const linkedInUrl = profile.linkedIn || profile.linkedinUrl || "";
  const githubUrl = profile.github || profile.githubUrl || "";

  const getLevelColor = (level: string = "intermediate") => {
    const normalizedLevel = typeof level === "string" ? level.toLowerCase() : "intermediate";
    switch (normalizedLevel) {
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

  const getLevelLabel = (level: string = "intermediate") => {
    const normalizedLevel = typeof level === "string" && level ? level : "intermediate";
    return normalizedLevel.charAt(0).toUpperCase() + normalizedLevel.slice(1);
  };

  const withProtocol = (url: string) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return `https://${url}`;
  };

  const generateAISummary = async () => {
    setIsAnalyzing(true);
    setAiSummary(null);

    try {
      const result = await api.post("/ai/summarize-profile", { userId: profile.userId || id });
      setAiSummary(result.summary || "No summary available.");
    } catch (err) {
      console.error("AI Summary failed", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="bg-background border-b border-border sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/dashboard">
              <Button variant="ghost" size="icon" className="h-9 w-9">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-lg font-semibold text-foreground">Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={generateAISummary}
              disabled={isAnalyzing}
            >
              {isAnalyzing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {isAnalyzing ? "Analyzing..." : "Summarize Profile"}
            </Button>
            {isOwnProfile && (
              <Link to="/profile/edit">
                <Button variant="outline" size="sm" className="gap-2">
                  <Edit className="h-4 w-4" />
                  Edit
                </Button>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-6">
              <div className="flex-shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-24 h-24 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-primary text-3xl font-semibold">
                    {displayName
                      .split(" ")
                      .filter(Boolean)
                      .map((n: string) => n[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                )}
              </div>

              <div className="flex-1 space-y-3">
                <div>
                  <h2 className="text-2xl font-semibold text-foreground">{displayName}</h2>
                  <p className="text-muted-foreground flex items-center gap-2 mt-1">
                    <Briefcase className="h-4 w-4" />
                    {profileMeta}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm">{availabilityLabel}</span>
                </div>

                <div className="flex gap-3 pt-2">
                  {linkedInUrl && (
                    <a
                      href={withProtocol(linkedInUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Linkedin className="h-4 w-4" />
                      LinkedIn
                    </a>
                  )}
                  {githubUrl && (
                    <a
                      href={withProtocol(githubUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                    >
                      <Github className="h-4 w-4" />
                      GitHub
                    </a>
                  )}
                </div>
              </div>
            </div>

            {!isOwnProfile && (
              <div className="mt-6 pt-6 border-t border-border">
                <Button
                  className="w-full sm:w-auto gap-2"
                  onClick={() => navigate("/teams")}
                >
                  <Users className="h-4 w-4" />
                  Invite from My Teams
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {(isAnalyzing || aiSummary) && (
          <Card className="border-primary/30 bg-primary/5">
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                AI Profile Summary
              </h3>

              {isAnalyzing ? (
                <div className="flex items-center gap-3 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <span>Analyzing profile...</span>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-foreground leading-relaxed whitespace-pre-wrap">
                    {aiSummary}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill: any, index: number) => (
                <div
                  key={index}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-background"
                >
                  <span className="text-sm font-medium text-foreground">{skill.name}</span>
                  <Badge variant="outline" className={`text-xs ${getLevelColor(skill.level)}`}>
                    {getLevelLabel(skill.level)}
                  </Badge>
                </div>
              ))}
              {skills.length === 0 && <p className="text-sm text-muted-foreground">No skills added yet.</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Interests</h3>
            <div className="flex flex-wrap gap-2">
              {interests.map((interest: string, index: number) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="px-3 py-1 text-sm"
                >
                  {interest}
                </Badge>
              ))}
              {interests.length === 0 && <p className="text-sm text-muted-foreground">No interests added yet.</p>}
            </div>
          </CardContent>
        </Card>



        {projects.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Featured Projects</h3>
              <div className="space-y-3">
                {projects.map((project: any, index: number) => (
                  <a
                    key={index}
                    href={withProtocol(project.link)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block p-4 rounded-lg border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-foreground">{project.name}</h4>
                        <p className="text-sm text-muted-foreground mt-1">{project.description}</p>
                      </div>
                      <ExternalLink className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {certifications.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Certifications</h3>
              <div className="space-y-3">
                {certifications.map((cert: any, index: number) => (
                  <a
                    key={index}
                    href={withProtocol(cert.verificationLink)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors"
                  >
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                      <Award className="h-5 w-5 text-amber-600" />
                    </div>
                    <span className="font-medium text-foreground flex-1">{cert.name}</span>
                    <ExternalLink className="h-4 w-4 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
};

export default Profile;
