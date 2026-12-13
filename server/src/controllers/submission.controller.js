import { createSubmission } from "../services/submission.service.js";

export const create = async (req, res, next) => {
  try {
    const { formType, name, email, phone, company, subject, message, source } = req.body;

    const submission = await createSubmission({
      formType,
      name: name || (formType === "newsletter" ? "Newsletter Subscriber" : name),
      email,
      phone,
      company,
      subject,
      message,
      source,
      ip: req.ip,
      userAgent: req.get("user-agent") || "",
    });

    res.status(201).json({
      success: true,
      message: submission.emailSent
        ? "Thanks! Your message has been sent."
        : "Your message was saved, but the notification email could not be sent. Our team will still follow up.",
      data: {
        id: submission.id,
        formType: submission.formType,
        emailSent: submission.emailSent,
        createdAt: submission.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

export default { create };
