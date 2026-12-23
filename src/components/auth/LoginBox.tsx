import {Box, Button, Card, CardContent, Stack, Typography} from "@mui/material";
import {Apple, Facebook, Google} from "@mui/icons-material";
import {TITLE} from "@/config/constants";
import {googleLogin, appleLogin, facebookLogin} from "@/config/auth";
import {signIn, useSession} from "next-auth/react";
import {useRouter} from "next/router";
import Logo from "@/components/Logo";
import {safeRedirectPath} from "@/utils/urlUtils";

export default function LoginBox() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const isLoading = status === "loading";
    if (session) return null;

    // After signing in, return to where the user came from (or home when on /login itself).
    const callbackUrl = safeRedirectPath(router.query.callbackUrl, router.pathname === "/login" ? "/" : router.asPath);

    const socialLogins = [
        { enabled: googleLogin, provider: "google", label: "Continue with Google", icon: <Google /> },
        { enabled: appleLogin, provider: "apple", label: "Continue with Apple", icon: <Apple /> },
        { enabled: facebookLogin, provider: "facebook", label: "Continue with Facebook", icon: <Facebook /> },
    ].filter(l => l.enabled);

    return (
        <Box
            component="main"
            sx={(theme) => ({
                minHeight: "calc(100vh - 61px)",
                display: "grid",
                placeItems: "center",
                px: 2,
                backgroundImage: `radial-gradient(60rem 30rem at 50% -10%, color-mix(in srgb, ${(theme.vars ?? theme).palette.primary.main} 10%, transparent), transparent)`,
            })}
        >
            <Box sx={{ width: "100%", maxWidth: 400 }}>
                <Card>
                    <CardContent sx={{ p: { xs: 3, sm: 4 }, "&:last-child": { pb: { xs: 3, sm: 4 } } }}>
                        <Stack spacing={1} sx={{ alignItems: "center", textAlign: "center", mb: 3 }}>
                            <Logo showText={false} size={40} />
                            <Typography variant="h5" component="h1" sx={{ pt: 1 }}>
                                Sign in to {TITLE}
                            </Typography>
                            <Typography variant="body2" sx={{ color: "text.secondary" }}>
                                Welcome back! Please sign in to continue.
                            </Typography>
                        </Stack>

                        <Stack spacing={1.5}>
                            {socialLogins.map(l => (
                                <Button
                                    key={l.provider}
                                    onClick={() => signIn(l.provider, { callbackUrl })}
                                    variant="outlined"
                                    color="inherit"
                                    size="large"
                                    fullWidth
                                    disabled={isLoading}
                                    startIcon={l.icon}
                                >
                                    {l.label}
                                </Button>
                            ))}
                        </Stack>
                    </CardContent>
                </Card>
                <Typography variant="caption" component="p" sx={{ color: "text.secondary", textAlign: "center", mt: 3 }}>
                    By continuing you agree to our Terms and Privacy Policy.
                </Typography>
            </Box>
        </Box>
    );
}
