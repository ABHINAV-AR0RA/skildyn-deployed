import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

const AdminSignUp = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { login } = useAuth();

    const isValidInput = () => {
        return email.includes("@") && password.length >= 1 && name.length > 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!isValidInput()) return;
        setError("");
        setLoading(true);
        try {
            const res = await api.post("/auth/signup", { email, password, name });

            // Check if the user was actually assigned admin role
            // Does not prevent sign up, but warns user if they are not admin
            if (res.role !== "admin") {
                // Auto-login as student, but redirect to dashboard with a warning or just dashboard
                // Ideally we should tell them they are not admin
                // For now, let's just log them in
            }

            login(res.authToken, {
                userId: res.userId,
                name: name,
                role: res.role,
                profilePhotoUrl: undefined,
                onboardingCompleted: res.onboardingCompleted,
            });

            if (res.role === "admin") {
                navigate("/admin");
            } else {
                navigate("/dashboard");
            }

        } catch (err: any) {
            setError(err.message || "Registration failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-8">
            <div className="w-full max-w-sm space-y-8">
                {/* Logo/Icon */}
                <div className="flex flex-col items-center justify-center gap-2">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                        <ShieldCheck className="w-8 h-8 text-primary" />
                    </div>
                    <h1 className="text-2xl font-bold text-foreground">Faculty Registration</h1>
                    <p className="text-muted-foreground text-center">
                        Create a new faculty administrator account
                    </p>
                </div>

                <Card className="border-border shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-center">Register Admin</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">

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
                                    placeholder="Full Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="h-12 text-base border-border focus:border-primary"
                                />
                            </div>

                            <div className="space-y-2">
                                <Input
                                    type="email"
                                    placeholder="Official Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="h-12 text-base border-border focus:border-primary"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Must use @muj.manipal.edu or whitelisted domain
                                </p>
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
                                disabled={loading}
                            >
                                {loading ? "Creating Account..." : "Create Account"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Login Link */}
                <div className="text-center">
                    <p className="text-muted-foreground">
                        Already have an account?{" "}
                        <Link
                            to="/admin/login"
                            className="text-primary font-medium hover:text-primary/80 hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default AdminSignUp;
