import type { AppProps } from "next/app"
import Head from "next/head";
import {ThemeProvider} from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import {SessionProvider} from "next-auth/react";
import SessionWrapper from "@/components/SessionWrapper";
import theme from "@/styles/theme";
import {TITLE} from "@/config/constants";

/** Set `MyPage.requireAuth = true` on a page component to make it sign-in only. */
export type PageWithAuth = AppProps["Component"] & { requireAuth?: boolean };

export default function App({ Component, pageProps }: AppProps) {
    return (
        <SessionProvider session={pageProps.session}>
            <ThemeProvider theme={theme} defaultMode="light">
                <CssBaseline />
                <Head>
                    <title>{TITLE}</title>
                    <meta name="viewport" content="width=device-width, initial-scale=1" />
                </Head>
                <SessionWrapper requireAuth={(Component as PageWithAuth).requireAuth}>
                    <Component {...pageProps} />
                </SessionWrapper>
            </ThemeProvider>
        </SessionProvider>
    );
}
