import type { Order } from "./types";
import { extractCustomerName, extractCustomerPhone } from "./customerUtils";

export const NOTIFICATION_RECIPIENTS = [
  "kovaicustomizes@gmail.com",
  "yogamoorthydigitalarts@gmail.com",
];

/**
 * Sends an email notification to the production team when a new order is confirmed.
 * Supports Resend API (zero dependencies, works out of the box with RESEND_API_KEY).
 * Gracefully logs and succeeds if email credentials have not been configured yet.
 */
export async function sendNewOrderNotification(order: Order): Promise<void> {
  const customerName = extractCustomerName(order.customer_details);
  const customerPhone = extractCustomerPhone(order.customer_details);
  const isUrgent = order.urgency === "URGENT";
  const orderNumber = order.order_number;

  const subject = `${isUrgent ? "🚨 [URGENT] " : "✨ "}New Order Incoming: #${orderNumber} — ${customerName}`;

  const productsHtml = (order.line_items || [])
    .map((item, idx) => {
      const customLines = item.customization_data
        .filter((f) => f.value && f.value.trim().length > 0)
        .map((f) => `<div style="font-size: 13px; color: #555;"><b>${f.label}:</b> ${f.value}</div>`)
        .join("");

      return `
        <tr style="border-bottom: 1px solid #eee;">
          <td style="padding: 10px; vertical-align: top; font-weight: bold; width: 30px;">#${idx + 1}</td>
          <td style="padding: 10px; vertical-align: top;">
            <div style="font-size: 15px; font-weight: 600; color: #111;">${item.category_text} — ${item.product_text}</div>
            <div style="font-size: 13px; color: #666; margin-top: 4px;">
              ${item.size ? `<span><b>Size:</b> ${item.size}</span> · ` : ""}
              ${item.colour ? `<span><b>Colour:</b> ${item.colour}</span> · ` : ""}
              <span><b>Qty:</b> ${item.quantity}</span>
            </div>
            ${customLines ? `<div style="margin-top: 6px; padding: 6px 10px; background: #fafafa; border-radius: 6px;">${customLines}</div>` : ""}
          </td>
        </tr>
      `;
    })
    .join("");

  const html = `
    <!DOCTYPE html>
    <html>
      <head><meta charset="utf-8" /></head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f9f9fb; padding: 20px; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e5e5e9; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05);">
          <div style="background: ${isUrgent ? "#dc2626" : "#2563eb"}; padding: 20px; color: #fff;">
            <div style="font-size: 13px; text-transform: uppercase; letter-spacing: 1px; opacity: 0.9;">Kovai Customizes · New Order</div>
            <h1 style="margin: 6px 0 0; font-size: 24px; font-weight: 800;">Order #${orderNumber} ${isUrgent ? "(URGENT)" : ""}</h1>
          </div>

          <div style="padding: 24px;">
            <div style="background: #f4f4f7; padding: 14px 18px; border-radius: 12px; margin-bottom: 20px;">
              <div style="font-size: 12px; text-transform: uppercase; color: #777; font-weight: bold; margin-bottom: 4px;">Customer Info</div>
              <div style="font-size: 16px; font-weight: 700; color: #111;">${customerName}</div>
              ${customerPhone ? `<div style="font-size: 14px; color: #555; margin-top: 2px;">📞 ${customerPhone}</div>` : ""}
            </div>

            <h3 style="font-size: 16px; margin: 0 0 12px; color: #111;">Products in this Order (${order.line_items?.length || 0})</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 24px;">
              ${productsHtml}
            </table>

            <div style="text-align: center; margin-top: 24px; padding-top: 20px; border-top: 1px solid #eee;">
              <a href="https://internalorderofkovaifinal.vercel.app/orders/${order.id}" 
                 style="display: inline-block; background: #111; color: #fff; padding: 12px 28px; font-size: 15px; font-weight: 600; text-decoration: none; border-radius: 10px;">
                Open Order in Production App →
              </a>
            </div>
          </div>
        </div>
      </body>
    </html>
  `;

  const resendApiKey = process.env.RESEND_API_KEY;

  if (resendApiKey) {
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: "Kovai Orders <onboarding@resend.dev>",
          to: NOTIFICATION_RECIPIENTS,
          subject,
          html,
        }),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Resend notification error:", response.status, errorText);
      } else {
        console.log("✅ Email notification sent to:", NOTIFICATION_RECIPIENTS);
      }
    } catch (err) {
      console.error("Failed to send email notification via Resend:", err);
    }
  } else {
    // If RESEND_API_KEY is not set yet, log the ready notification
    console.log(
      `🔔 [NEW ORDER NOTIFICATION] Order #${orderNumber} for ${customerName} (${order.line_items?.length || 0} items). To enable live emails, add RESEND_API_KEY to your environment variables.`
    );
  }
}
