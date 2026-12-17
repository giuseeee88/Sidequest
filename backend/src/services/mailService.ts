import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST ?? "localhost",
  port: Number(process.env.SMTP_PORT ?? 1025),
  secure: false,
});

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  const frontendUrl = process.env.FRONTEND_ORIGIN ?? "http://localhost:5173";
  const resetLink = `${frontendUrl}/reset-password?token=${encodeURIComponent(token)}`;

  await transporter.sendMail({
    from: '"SideQuest" <noreply@sidequest.local>',
    to,
    subject: "Recupero password - SideQuest",
    text: `Hai richiesto il reset della password. Usa questo link entro 15 minuti:\n${resetLink}\n\nToken: ${token}`,
    html: `
      <h2>Recupero password SideQuest</h2>
      <p>Hai richiesto di reimpostare la tua password. Il link è valido per <strong>15 minuti</strong>:</p>
      <p><a href="${resetLink}">Reimposta la password</a></p>
      <p>Oppure copia questo token:</p>
      <pre>${token}</pre>
    `,
  });
}
