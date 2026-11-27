import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck } from "lucide-react";

const AdminLogin = () => {
    const [email, setEmail] = useState("");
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
            const res = await api.post("/auth/login", { email, password });

            if (res.role !== "admin") {
                setError("Access denied. You must be an administrator.");
                setLoading(false);
                return;
            }

            login(res.authToken, {
                userId: res.userId,
                name: res.name || "",
                role: res.role,
                profilePhotoUrl: res.profilePhotoUrl,
                onboardingCompleted: res.onboardingCompleted,
            });
            navigate("/admin");
        } catch (err: any) {
            setError(err.message || "Login failed");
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
                    <h1 className="text-2xl font-bold text-foreground">Faculty Portal</h1>
                    <p className="text-muted-foreground text-center">
                        Restricted access for authorized personnel only
                    </p>
                </div>

                <Card className="border-border shadow-lg">
                    <CardHeader>
                        <CardTitle className="text-center">Admin Login</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">

                        {/* Login Form */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Error Message Placeholder */}
                            {error && (
                                <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
                                    <p className="text-sm text-destructive">{error}</p>
                                </div>
                            )}

                            <div className="space-y-2">
                                <Input
                                    type="email"
                                    placeholder="Official Email address"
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
                                disabled={loading}
                            >
                                {loading ? "Logging in..." : "Access Portal"}
                            </Button>
                        </form>

                        {/* Forgot Password */}
                        <div className="text-center">
                            <Link
                                to="/forgot-password"
                                className="text-sm text-primary hover:text-primary/80 hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>
                    </CardContent>
                </Card>

                {/* Sign Up Link */}
                <div className="text-center">
                    <p className="text-muted-foreground">
                        New faculty member?{" "}
                        <Link
                            to="/admin/signup"
                            className="text-primary font-medium hover:text-primary/80 hover:underline"
                        >
                            Request Access
                        </Link>
                    </p>
                </div>

                <div className="text-center">
                    <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground hover:underline">
                        Back to Student Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default AdminLogin;
