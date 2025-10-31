import Mailgen from "mailgen";
import nodemailer from "nodemailer";

const sendEmail = async (Option) => {
  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "task manager",
      link: "https://taskmanagelink.com",
    },
  });

  // ✅ Correct Mailgen usage
  const emailTextual = mailGenerator.generatePlaintext(Option.mailgenContent);
  const emailHtml = mailGenerator.generate(Option.mailgenContent);

  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: process.env.MAILTRAP_SMTP_PORT,
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS,
    },
  });

  const mail = {
    from: "mail.taskmanager@example.com",
    to: Option.email,
    subject: Option.subject,
    text: emailTextual,
    html: emailHtml,
  };

  try {
    await transporter.sendMail(mail);
  } catch (error) {
    console.error(
      "Email service failed silently. Make sure MAILTRAP credentials are set in the .env file."
    );
    console.error("Error:", error);
  }
};

// ✅ Verification email template
const emailVerificationMailgenContent = (username, verificationURL) => {
  return {
    body: {
      name: username,
      intro: "Welcome to our App! We're excited to have you on board.",
      action: {
        instructions: "To get started with App, please click here:",
        button: {
          color: "#1aae5aff",
          text: "Confirm your account",
          link: verificationURL,
        },
      },
      outro:
        "Need help or have questions? Just reply to this email — we'd love to help.",
    },
  };
};

// ✅ Forgot password template
const forgotPasswordMailgenContent = (username, passwordResetURL) => {
  return {
    body: {
      name: username,
      intro: "We got a request to reset your account password.",
      action: {
        instructions: "To reset your account password, please click here:",
        button: {
          color: "#22BC66",
          text: "Reset Password",
          link: passwordResetURL,
        },
      },
      outro:
        "Need help or have questions? Just reply to this email — we'd love to help.",
    },
  };
};

export {
  emailVerificationMailgenContent,
  forgotPasswordMailgenContent,
  sendEmail,
};
