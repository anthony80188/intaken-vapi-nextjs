/** Vapi configuration from environment variables */
export function getVapiConfig() {
  const publicKey = process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY ?? "";
  const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID ?? "";

  return {
    publicKey,
    assistantId,
    isConfigured: !!publicKey,
  };
}
