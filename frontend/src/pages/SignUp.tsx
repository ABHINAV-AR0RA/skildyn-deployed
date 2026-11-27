import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import skilDynLogo from "@/assets/skildyn-logo.jpeg";

const SignUp = () => {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const isValidInput = () => {
    return email.includes("@") && password.length >= 1;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValidInput()) return;
    setError("");
    setLoading(true);
    try {
      const res = await api.post("/auth/signup", { email, password, name });
      login(res.authToken, {
        userId: res.userId,
        name: res.name || name || "",
        role: res.role,
        profilePhotoUrl: res.profilePhotoUrl,
        onboardingCompleted: res.onboardingCompleted ?? false,
      });
      navigate((res.onboardingCompleted ?? false) ? "/dashboard" : "/onboarding");
    } catch (err: any) {
      setError(err.message || "Sign up failed");
    } finally {
      setLoading(false);
    }
  };

  // const handleGoogleSignUp = async () => {
  //   setError("");
  //   setLoading(true);
  //   try {
  //     const res = await api.post("/auth/google", { googleAuthToken: "mock" });
  //     login(res.authToken, {
  //       userId: res.userId,
  //       name: res.name || "Google User",
  //       role: res.role,
  //       profilePhotoUrl: res.profilePhotoUrl,
  //       onboardingCompleted: res.onboardingCompleted,
  //     });
  //     navigate(res.onboardingCompleted ? "/dashboard" : "/onboarding");
  //   } catch (err: any) {
  //     setError(err.message || "Google sign up failed");
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm space-y-6">
        <Card className="border-border shadow-lg">
          <CardContent className="pt-6 space-y-6">
            {/* Logo */}
            <div className="flex justify-center">
              <img
                src={skilDynLogo}
                alt="SkilDyn Logo"
                className="h-16 w-auto object-contain"
              />
            </div>
            {/* Google Sign Up (hidden until implemented)
            <Button
              variant="outline"
              className="w-full h-12 text-base font-medium border-border text-foreground hover:bg-[#1D4ED8] hover:text-white hover:border-[#2563EB] transition-all duration-200"
              onClick={handleGoogleSignUp}
            >
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </Button>

            Divider:
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="bg-card px-4 text-muted-foreground">or</span>
              </div>
            </div>
            */}

            {/* Sign Up Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Error Message Placeholder */}
              {error && (
                <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                  <p className="text-sm text-destructive">{error}</p>
                </div>
              )}

              <div className="space-y-2">
                <Input
                  type="text"
                  placeholder="Full name (optional)"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-12 text-base border-border focus:border-primary"
                />
              </div>

              <div className="space-y-2">
                <Input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 text-base border-border focus:border-primary"
                />
              </div>

              <div className="space-y-2">
                <Input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 text-base border-border focus:border-primary"
                />
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90"
              >
                Create account
              </Button>
            </form>

            {/* Terms Notice */}
            <p className="text-xs text-center text-muted-foreground">
              By signing up, you agree to our{" "}
              <Link to="/terms" className="text-primary hover:underline">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link to="/privacy" className="text-primary hover:underline">
                Privacy Policy
              </Link>
            </p>
          </CardContent>
        </Card>

        {/* Login Link */}
        <div className="text-center">
          <p className="text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-primary font-medium hover:text-primary/80 hover:underline"
            >
              Log in
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default SignUp;
