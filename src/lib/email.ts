export async function sendEmail(to: string, subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.log("[email skipped]", to, subject);
    return;
  }
  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM ?? "SoYouHub <onboarding@resend.dev>",
        to,
        subject,
        html,
      }),
    });
  } catch (e) {
    console.error("Email failed", e);
  }
}