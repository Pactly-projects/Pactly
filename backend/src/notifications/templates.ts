/**
 * Localised booking email templates (English and Turkish) with plain-text and
 * HTML parts, shop-timezone date formatting, shared ICS attachments, RFC 8058
 * one-click unsubscribe headers/links, and unknown-language switch links.
 */
import { buildBookingCalendarEntry } from "../services/calendar.js";
import { DEFAULT_PROVIDER_TIMEZONE, isValidTimeZone } from "../services/timezone.js";
import {
  assertNoFullWalletAddress,
  CALENDAR_ATTACHMENT_KINDS,
  sanitizeBookingPayload,
  type BookingNotificationPayload,
  type EmailAttachment,
  type EmailMessage,
  type NotificationKind,
  type NotificationLocale,
} from "./types.js";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Formats UTC epoch seconds in the shop's IANA timezone and recipient's language. */
export function formatAppointmentTimeForLocale(
  epochSeconds: number | null | undefined,
  shopTimezone: string | null | undefined,
  locale: NotificationLocale,
): string {
  const tz = shopTimezone && isValidTimeZone(shopTimezone) ? shopTimezone : DEFAULT_PROVIDER_TIMEZONE;
  if (epochSeconds === null || epochSeconds === undefined) {
    return locale === "tr" ? "Randevu saati belirtilmedi" : "Appointment time not set";
  }
  const bcp47 = locale === "tr" ? "tr-TR" : "en-GB";
  const formatted = new Intl.DateTimeFormat(bcp47, {
    timeZone: tz,
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(epochSeconds * 1000));
  return `${formatted} (${tz})`;
}

interface CopyStrings {
  subject: string;
  heading: string;
  lead: string;
  ctaLabel: string;
  kindLabel: string;
}

function buildLocalizedCopy(
  kind: NotificationKind,
  locale: NotificationLocale,
  shopName: string,
  whenText: string,
  prevWhenText: string | null,
  payload: BookingNotificationPayload,
): CopyStrings {
  if (locale === "tr") {
    switch (kind) {
      case "booking_locked":
        return {
          subject: `Randevu onaylandı — ${shopName}`,
          heading: "Depozito kilitlendi ve randevunuz onaylandı",
          lead: `${shopName} ile ${whenText} tarihindeki randevunuzun depozitosu kilitlendi. Takvim dosyasını (.ics) ekte bulabilirsiniz.`,
          ctaLabel: "Randevuyu görüntüle",
          kindLabel: "Randevu onayları",
        };
      case "booking_rescheduled":
        return {
          subject: `Randevu saati güncellendi — ${shopName}`,
          heading: "Randevunuz yeni bir saate taşındı",
          lead: prevWhenText
            ? `${shopName} ile randevunuz ${prevWhenText} saatinden ${whenText} saatine taşındı. Güncel takvim dosyası (.ics) ektedir.`
            : `${shopName} ile randevunuz ${whenText} olarak güncellendi. Güncel takvim dosyası (.ics) ektedir.`,
          ctaLabel: "Güncel randevuyu gör",
          kindLabel: "Saat değişiklikleri",
        };
      case "booking_cancelled":
        return {
          subject: `Randevu iptal edildi — ${shopName}`,
          heading: "Randevunuz iptal edildi",
          lead: `${shopName} ile ${whenText} tarihindeki randevunuz iptal edildi. Takviminizden kaldırmak için iptal dosyası (.ics) ektedir.`,
          ctaLabel: "Randevu detaylarına git",
          kindLabel: "İptal bildirimleri",
        };
      case "approval_needed":
        return {
          subject: `Onayınız bekleniyor — ${shopName}`,
          heading: "Randevu tamamlandı, onayınız gerekiyor",
          lead: `${shopName}, ${whenText} tarihindeki randevunun tamamlandığını bildirdi. Emanetteki depozitonun serbest bırakılması için onayınızı verin.`,
          ctaLabel: "Randevuyu onayla",
          kindLabel: "Onay hatırlatmaları",
        };
      case "booking_released":
        return {
          subject: `Depozito serbest bırakıldı — ${shopName}`,
          heading: "Randevu tamamlandı ve depozito aktarıldı",
          lead: `${shopName} ile ${whenText} tarihindeki randevunuz tamamlandı ve depozito işletmeye aktarıldı.`,
          ctaLabel: "Emanet kanıtını gör",
          kindLabel: "Ödeme tamamlama bildirimleri",
        };
      case "dispute_opened":
        return {
          subject: `Anlaşmazlık açıldı — ${shopName}`,
          heading: "Randevunuz için anlaşmazlık başlatıldı",
          lead: `${shopName} ile ${whenText} tarihindeki randevu için bir anlaşmazlık açıldı. İnceleme süreci boyunca depozito güvende tutulur.`,
          ctaLabel: "Anlaşmazlığı incele",
          kindLabel: "Anlaşmazlık bildirimleri",
        };
      case "dispute_resolved": {
        const outcomeText =
          payload.disputeOutcome === "refund-client"
            ? "Depozito müşteriye iade edildi."
            : payload.disputeOutcome === "pay-provider"
              ? "Depozito işletmeye aktarıldı."
              : "Anlaşmazlık sonuçlandırıldı.";
        return {
          subject: `Anlaşmazlık sonuçlandı — ${shopName}`,
          heading: "Anlaşmazlık karara bağlandı",
          lead: `${shopName} ile ${whenText} tarihindeki randevu anlaşmazlığı sonuçlandı. ${outcomeText}`,
          ctaLabel: "Sonucu görüntüle",
          kindLabel: "Anlaşmazlık sonuçları",
        };
      }
      case "appointment_reminder":
        return {
          subject: `Yaklaşan randevu hatırlatması — ${shopName}`,
          heading: "Randevunuz yaklaşıyor",
          lead: `${shopName} ile ${whenText} tarihinde randevunuz bulunuyor.`,
          ctaLabel: "Randevu detaylarını gör",
          kindLabel: "Randevu hatırlatmaları",
        };
      case "hold_expiring": {
        const expText = payload.holdExpiresAt
          ? formatAppointmentTimeForLocale(payload.holdExpiresAt, payload.shopTimezone, "tr")
          : null;
        return {
          subject: `Ayırdığınız saat dolmak üzere — ${shopName}`,
          heading: "Rezervasyon süreniz dolmak üzere",
          lead: expText
            ? `${shopName} için ${whenText} saatindeki rezervasyonunuz ${expText} tarihinde sona erecek. Saati kaybetmemek için depozitoyu kilitleyin.`
            : `${shopName} için ${whenText} saatindeki rezervasyon süreniz yakında sona erecek. Saati kaybetmemek için depozitoyu kilitleyin.`,
          ctaLabel: "Depozitoyu kilitle",
          kindLabel: "Rezervasyon süre hatırlatmaları",
        };
      }
      case "waitlist_slot_offered":
        return {
          subject: `Bekleme listesinde boş saat açıldı — ${shopName}`,
          heading: "Beklediğiniz günde yeni bir saat açıldı",
          lead: payload.waitlistDate
            ? `${shopName} için ${payload.waitlistDate} tarihinde yeni bir randevu saati açıldı (${whenText}).`
            : `${shopName} için yeni bir randevu saati açıldı (${whenText}).`,
          ctaLabel: "Saati incele",
          kindLabel: "Bekleme listesi bildirimleri",
        };
    }
  }

  // English (default & unknown-locale fallback)
  switch (kind) {
    case "booking_locked":
      return {
        subject: `Appointment confirmed — ${shopName}`,
        heading: "Your deposit is locked and your appointment is confirmed",
        lead: `Your deposit for ${shopName} on ${whenText} is locked in escrow. A calendar invite (.ics) is attached.`,
        ctaLabel: "View booking",
        kindLabel: "Booking confirmations",
      };
    case "booking_rescheduled":
      return {
        subject: `Appointment rescheduled — ${shopName}`,
        heading: "Your appointment time has changed",
        lead: prevWhenText
          ? `Your appointment with ${shopName} moved from ${prevWhenText} to ${whenText}. An updated calendar file (.ics) is attached.`
          : `Your appointment with ${shopName} is now scheduled for ${whenText}. An updated calendar file (.ics) is attached.`,
        ctaLabel: "View updated booking",
        kindLabel: "Reschedule updates",
      };
    case "booking_cancelled":
      return {
        subject: `Appointment cancelled — ${shopName}`,
        heading: "Your appointment was cancelled",
        lead: `Your appointment with ${shopName} on ${whenText} has been cancelled. A calendar cancellation (.ics) is attached so you can remove it from your calendar.`,
        ctaLabel: "View booking details",
        kindLabel: "Cancellation notices",
      };
    case "approval_needed":
      return {
        subject: `Approval needed — ${shopName}`,
        heading: "Your approval is needed to release the deposit",
        lead: `${shopName} marked your appointment on ${whenText} as complete. Please review and approve to release the escrow deposit.`,
        ctaLabel: "Approve appointment",
        kindLabel: "Approval requests",
      };
    case "booking_released":
      return {
        subject: `Deposit released — ${shopName}`,
        heading: "Appointment complete and deposit released",
        lead: `Your appointment with ${shopName} on ${whenText} is complete and the escrow deposit has been released.`,
        ctaLabel: "View escrow proof",
        kindLabel: "Release confirmations",
      };
    case "dispute_opened":
      return {
        subject: `Dispute opened — ${shopName}`,
        heading: "A dispute was opened on your booking",
        lead: `A dispute has been opened for the booking with ${shopName} on ${whenText}. The deposit remains held in escrow while it is reviewed.`,
        ctaLabel: "View dispute status",
        kindLabel: "Dispute updates",
      };
    case "dispute_resolved": {
      const outcomeText =
        payload.disputeOutcome === "refund-client"
          ? "The deposit was refunded to the client."
          : payload.disputeOutcome === "pay-provider"
            ? "The deposit was paid to the shop."
            : "The dispute has been resolved.";
      return {
        subject: `Dispute resolved — ${shopName}`,
        heading: "Your dispute has been resolved",
        lead: `The dispute for ${shopName} on ${whenText} has been resolved. ${outcomeText}`,
        ctaLabel: "View resolution",
        kindLabel: "Dispute resolutions",
      };
    }
    case "appointment_reminder":
      return {
        subject: `Appointment reminder — ${shopName}`,
        heading: "Your appointment is coming up",
        lead: `Reminder: you have an appointment with ${shopName} on ${whenText}.`,
        ctaLabel: "View appointment",
        kindLabel: "Appointment reminders",
      };
    case "hold_expiring": {
      const expText = payload.holdExpiresAt
        ? formatAppointmentTimeForLocale(payload.holdExpiresAt, payload.shopTimezone, "en")
        : null;
      return {
        subject: `Your slot hold is about to expire — ${shopName}`,
        heading: "Complete your deposit before the hold expires",
        lead: expText
          ? `Your hold with ${shopName} for ${whenText} expires at ${expText}. Lock the deposit to keep this slot.`
          : `Your hold with ${shopName} for ${whenText} is about to expire. Lock the deposit to keep this slot.`,
        ctaLabel: "Lock deposit",
        kindLabel: "Hold expiry reminders",
      };
    }
    case "waitlist_slot_offered":
      return {
        subject: `Waitlist slot available — ${shopName}`,
        heading: "A slot opened up on your waitlisted date",
        lead: payload.waitlistDate
          ? `A new slot opened at ${shopName} on ${payload.waitlistDate} (${whenText}).`
          : `A new slot opened at ${shopName} (${whenText}).`,
        ctaLabel: "View open slot",
        kindLabel: "Waitlist alerts",
      };
  }
}

export interface RenderBookingEmailInput {
  to: string;
  from: string;
  kind: NotificationKind;
  /** `null` means the recipient's language is unknown -> English with a link to switch. */
  locale: NotificationLocale | null;
  payload: BookingNotificationPayload;
  appBaseUrl: string;
  unsubscribeUrl: string;
  /** Signed URL allowing an unknown-locale recipient to switch to Turkish. */
  switchToTurkishUrl?: string | null;
}

/**
 * Renders a complete booking notification email (plain-text + HTML + optional
 * `.ics` calendar attachment + RFC 8058 one-click unsubscribe headers).
 */
export function renderBookingNotificationEmail(input: RenderBookingEmailInput): EmailMessage {
  const safePayload = sanitizeBookingPayload(input.payload);
  const localeUnknown = input.locale === null;
  const effectiveLocale: NotificationLocale = input.locale ?? "en";
  const baseUrl = input.appBaseUrl.replace(/\/+$/, "");

  const whenText = formatAppointmentTimeForLocale(
    safePayload.startsAt,
    safePayload.shopTimezone,
    effectiveLocale,
  );
  const prevWhenText =
    safePayload.previousStartsAt !== null && safePayload.previousStartsAt !== undefined
      ? formatAppointmentTimeForLocale(
          safePayload.previousStartsAt,
          safePayload.shopTimezone,
          effectiveLocale,
        )
      : null;

  const shopName = safePayload.shopName.trim() || safePayload.providerProfileId;
  const copy = buildLocalizedCopy(
    input.kind,
    effectiveLocale,
    shopName,
    whenText,
    prevWhenText,
    safePayload,
  );

  const actionUrl =
    input.kind === "booking_released" && safePayload.proofUrl
      ? safePayload.proofUrl
      : `${baseUrl}/book/${encodeURIComponent(safePayload.providerProfileId)}${
          safePayload.startsAt !== null ? `?slot=${safePayload.startsAt}` : ""
        }`;

  const metaLinesText: string[] = [
    `${effectiveLocale === "tr" ? "İşletme" : "Shop"}: ${shopName}`,
    `${effectiveLocale === "tr" ? "Saat" : "When"}: ${whenText}`,
    `${effectiveLocale === "tr" ? "Rezervasyon kodu" : "Booking reference"}: ${safePayload.bookingId}`,
  ];
  if (safePayload.location && safePayload.sessionFormat?.toLowerCase() !== "online") {
    metaLinesText.push(
      `${effectiveLocale === "tr" ? "Konum" : "Location"}: ${safePayload.location}`,
    );
  }
  if (safePayload.audience === "provider" && safePayload.counterpartyLabel) {
    metaLinesText.push(
      `${effectiveLocale === "tr" ? "Müşteri" : "Client"}: ${safePayload.counterpartyLabel}`,
    );
  }

  const languageSwitchText =
    localeUnknown && input.switchToTurkishUrl
      ? `\nTürkçe e-posta almak ister misiniz? Dil tercihinizi değiştirin: ${input.switchToTurkishUrl}`
      : "";

  const unsubscribeText =
    effectiveLocale === "tr"
      ? `Bu tür bildirimleri (${copy.kindLabel}) durdurmak için tek tıkla abonelikten çıkın: ${input.unsubscribeUrl}`
      : `Unsubscribe from ${copy.kindLabel.toLowerCase()} with one click: ${input.unsubscribeUrl}`;

  const text = [
    copy.heading,
    "",
    copy.lead,
    "",
    ...metaLinesText,
    "",
    `${copy.ctaLabel}: ${actionUrl}`,
    languageSwitchText,
    "",
    "---",
    unsubscribeText,
  ]
    .filter((line, idx, arr) => !(line === "" && arr[idx - 1] === ""))
    .join("\n");

  const metaRowsHtml = metaLinesText
    .map((line) => {
      const colonIdx = line.indexOf(":");
      const label = colonIdx >= 0 ? line.slice(0, colonIdx) : "";
      const val = colonIdx >= 0 ? line.slice(colonIdx + 1).trim() : line;
      return `<tr><td style="padding:4px 12px 4px 0;color:#555;font-weight:600;">${escapeHtml(label)}</td><td style="padding:4px 0;color:#111;">${escapeHtml(val)}</td></tr>`;
    })
    .join("");

  const languageSwitchHtml =
    localeUnknown && input.switchToTurkishUrl
      ? `<p style="margin:16px 0 0;font-size:13px;color:#555;">Türkçe e-posta almak ister misiniz? <a href="${escapeHtml(input.switchToTurkishUrl)}" style="color:#1a56db;">Türkçe'ye geç</a>.</p>`
      : "";

  const unsubscribeHtml =
    effectiveLocale === "tr"
      ? `Bu tür bildirimleri (${escapeHtml(copy.kindLabel)}) durdurmak için <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#555;">tek tıkla abonelikten çıkın</a>.`
      : `Stop receiving ${escapeHtml(copy.kindLabel.toLowerCase())}: <a href="${escapeHtml(input.unsubscribeUrl)}" style="color:#555;">one-click unsubscribe</a>.`;

  const html = [
    `<!doctype html>`,
    `<html lang="${effectiveLocale}">`,
    `<body style="margin:0;padding:24px;background:#f7f7f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111;">`,
    `<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e0;border-radius:8px;padding:24px;">`,
    `<h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;">${escapeHtml(copy.heading)}</h1>`,
    `<p style="margin:0 0 16px;font-size:15px;line-height:1.5;color:#222;">${escapeHtml(copy.lead)}</p>`,
    `<table role="presentation" style="border-collapse:collapse;margin:0 0 20px;font-size:14px;">${metaRowsHtml}</table>`,
    `<p style="margin:0 0 16px;"><a href="${escapeHtml(actionUrl)}" style="display:inline-block;padding:10px 18px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:600;">${escapeHtml(copy.ctaLabel)}</a></p>`,
    languageSwitchHtml,
    `<hr style="border:none;border-top:1px solid #ecece7;margin:20px 0;" />`,
    `<p style="margin:0;font-size:12px;color:#666;">${unsubscribeHtml}</p>`,
    `</div>`,
    `</body>`,
    `</html>`,
  ].join("");

  const attachments: EmailAttachment[] = [];
  if (CALENDAR_ATTACHMENT_KINDS.has(input.kind) && safePayload.startsAt !== null) {
    const calendarEntry = buildBookingCalendarEntry({
      bookingId: safePayload.bookingId,
      providerProfileId: safePayload.providerProfileId,
      shopName,
      startsAt: safePayload.startsAt,
      durationMinutes: safePayload.durationMinutes,
      sequence: safePayload.calendarRevision ?? 0,
      status: input.kind === "booking_cancelled" ? "cancelled" : "confirmed",
      updatedAt: safePayload.updatedAt,
      sessionFormat: safePayload.sessionFormat,
      location: safePayload.location,
      shopTimezone: safePayload.shopTimezone,
      escrowPath: safePayload.escrowPath,
      appBaseUrl: baseUrl,
      audience: safePayload.audience,
      clientWalletAddress: safePayload.counterpartyLabel,
      reminderMinutesBefore: safePayload.reminderMinutesBefore,
    });
    attachments.push({
      filename: calendarEntry.filename,
      contentType: calendarEntry.contentType,
      content: calendarEntry.content,
      method: calendarEntry.method,
    });
  }

  // Final defense-in-depth guard: ensure no full Stellar address appears anywhere.
  assertNoFullWalletAddress(copy.subject, "email subject");
  assertNoFullWalletAddress(text, "email plain-text body");
  assertNoFullWalletAddress(html, "email HTML body");
  for (const att of attachments) {
    assertNoFullWalletAddress(att.content, `attachment ${att.filename}`);
  }

  return {
    to: input.to,
    from: input.from,
    subject: copy.subject,
    text,
    html,
    headers: {
      "List-Unsubscribe": `<${input.unsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      "X-Pactly-Notification-Kind": input.kind,
    },
    attachments,
  };
}

export interface RenderConfirmationEmailInput {
  to: string;
  from: string;
  locale: NotificationLocale | null;
  confirmUrl: string;
  expiresInHours: number;
  switchToTurkishUrl?: string | null;
}

/**
 * Renders the single-use email confirmation message. This is the ONLY email
 * ever sent to an unconfirmed address.
 */
export function renderEmailConfirmationMessage(input: RenderConfirmationEmailInput): EmailMessage {
  const localeUnknown = input.locale === null;
  const effectiveLocale: NotificationLocale = input.locale ?? "en";

  const subject =
    effectiveLocale === "tr"
      ? "Pactly e-posta adresinizi doğrulayın"
      : "Confirm your Pactly email address";
  const heading =
    effectiveLocale === "tr"
      ? "E-posta adresinizi doğrulayın"
      : "Confirm your email address";
  const lead =
    effectiveLocale === "tr"
      ? `Randevu bildirimleri alabilmek için aşağıdaki tek kullanımlık bağlantıya tıklayın. Bağlantı ${input.expiresInHours} saat boyunca geçerlidir.`
      : `Click the single-use link below to confirm this email address for Pactly booking notifications. This link expires in ${input.expiresInHours} hours.`;
  const ctaLabel =
    effectiveLocale === "tr" ? "E-posta adresimi doğrula" : "Confirm email address";
  const ignoreNote =
    effectiveLocale === "tr"
      ? "Bu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz."
      : "If you did not request this, you can safely ignore this email.";

  const switchText =
    localeUnknown && input.switchToTurkishUrl
      ? `\n\nTürkçe e-posta almak ister misiniz? ${input.switchToTurkishUrl}`
      : "";
  const switchHtml =
    localeUnknown && input.switchToTurkishUrl
      ? `<p style="margin:16px 0 0;font-size:13px;color:#555;">Türkçe e-posta almak ister misiniz? <a href="${escapeHtml(input.switchToTurkishUrl)}" style="color:#1a56db;">Türkçe'ye geç</a>.</p>`
      : "";

  const text = `${heading}\n\n${lead}\n\n${ctaLabel}: ${input.confirmUrl}${switchText}\n\n${ignoreNote}`;
  const html = [
    `<!doctype html>`,
    `<html lang="${effectiveLocale}">`,
    `<body style="margin:0;padding:24px;background:#f7f7f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#111;">`,
    `<div style="max-width:560px;margin:0 auto;background:#ffffff;border:1px solid #e5e5e0;border-radius:8px;padding:24px;">`,
    `<h1 style="margin:0 0 12px;font-size:20px;">${escapeHtml(heading)}</h1>`,
    `<p style="margin:0 0 20px;font-size:15px;line-height:1.5;color:#222;">${escapeHtml(lead)}</p>`,
    `<p style="margin:0 0 16px;"><a href="${escapeHtml(input.confirmUrl)}" style="display:inline-block;padding:10px 18px;background:#111;color:#fff;text-decoration:none;border-radius:6px;font-size:14px;font-weight:600;">${escapeHtml(ctaLabel)}</a></p>`,
    switchHtml,
    `<p style="margin:20px 0 0;font-size:12px;color:#666;">${escapeHtml(ignoreNote)}</p>`,
    `</div>`,
    `</body>`,
    `</html>`,
  ].join("");

  return {
    to: input.to,
    from: input.from,
    subject,
    text,
    html,
    headers: {
      "X-Pactly-Notification-Kind": "email_confirmation",
    },
    attachments: [],
  };
}
