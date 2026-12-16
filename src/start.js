import { createStart } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth-middleware";
import { errorCaptureFunctionMiddleware, errorCaptureRequestMiddleware } from "@/lib/error-capture";

// Error capture goes first, so it sees what the other middlewares and the handlers throw.
// authMiddleware attaches the owner token client-side on every server-fn call.
export const startInstance = createStart(() => ({
  requestMiddleware: [errorCaptureRequestMiddleware],
  functionMiddleware: [errorCaptureFunctionMiddleware, authMiddleware],
}));
