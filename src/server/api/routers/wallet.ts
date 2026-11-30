import { z } from "zod";
import crypto from "crypto";
import { TRPCError } from "@trpc/server";
import { createTRPCRouter, publicProcedure } from "~/server/api/trpc";

export const walletRouter = createTRPCRouter({
  // This endpoint is intentionally fail-closed until WebAuthn challenges,
  // credential public keys, origins, signatures, and counters are verified
  // server-side and persisted. A random challenge alone is not authentication.
  generateChallenge: publicProcedure.query(() => {
    const challenge = crypto.randomBytes(32).toString("hex");
    return { challenge };
  }),

  // Do not accept a passkey assertion without full WebAuthn verification.
  // Keeping this route explicit makes older clients fail safely instead of
  // treating arbitrary client input as a successful login.
  verifyWebAuthn: publicProcedure
    .input(
      z.object({
        credentialId: z.string(),
        clientDataJSON: z.string(),
        authenticatorData: z.string(),
        signature: z.string().optional(),
        publicKey: z.string().optional(),
      }),
    )
    .mutation(async () => {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message:
          "Passkey sign-in is temporarily unavailable until server-side WebAuthn verification is implemented.",
      });
    }),
});
