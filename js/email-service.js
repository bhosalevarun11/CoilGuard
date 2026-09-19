import { EMAILJS_CONFIG } from "./firebase-config.js";
import { BUSINESS } from "./data.js";

/**
 * Send an email notification using EmailJS REST API.
 * @param {Object} templateParams
 * @returns {Promise<boolean>}
 */
export async function sendEmailNotification(templateParams) {
  try {
    const payload = {
      service_id: EMAILJS_CONFIG.serviceId,
      template_id: EMAILJS_CONFIG.templateId,
      user_id: EMAILJS_CONFIG.publicKey,
      template_params: {
        to_email: BUSINESS.ownerNotifyEmail,
        to_name: BUSINESS.name,
        reply_to: templateParams.from_email || templateParams.from_phone || "",
        ...templateParams,
      },
    };

    const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      return true;
    } else {
      const errText = await response.text();
      console.warn("EmailJS warning:", errText);
      return false;
    }
  } catch (err) {
    console.warn("EmailJS dispatch error:", err);
    return false;
  }
}
