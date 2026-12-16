import { createFileRoute } from "@tanstack/react-router";
import { UnlockPage } from "@/components/auth/UnlockPage";

export const Route = createFileRoute("/login")({ ssr: false, component: UnlockPage });