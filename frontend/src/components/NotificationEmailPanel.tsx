import { useEffect, useState } from "react";

import { ApiError } from "../api/client";
import {
  useNotificationEmailStatus,
  useResendNotificationEmailConfirmation,
  useUpdateNotificationEmail,
  useUpdateNotificationPreferences,
} from "../api/hooks";
import type { NotificationKind, NotificationLocale } from "../api/types";
import type { Session } from "../wallet";

const KIND_LABELS: Record<NotificationKind, string> = {
  booking_locked: "Booking confirmations (.ics)",
  booking_rescheduled: "Reschedule updates (.ics)",
  booking_cancelled: "Cancellation notices (.ics)",
  approval_needed: "Approval requests",
  booking_released: "Deposit release notices",
  dispute_opened: "Dispute openings",
  dispute_resolved: "Dispute resolutions",
  appointment_reminder: "Appointment reminders",
  hold_expiring: "Hold expiry warnings",
  waitlist_slot_offered: "Waitlist openings",
};

interface NotificationEmailPanelProps {
  session: Session | undefined;
  role: "client" | "provider";
}

/**
 * Shared verified-email notification settings panel rendered on both
 * `BookingPage` (clients) and `ProfileEditorPage` (shops).
 *
 * Surfaces bounce/complaint disable notices clearly so users immediately know
 * when an address stopped receiving notifications, lets them add or change
 * their email (triggering a single-use confirmation link), select English or
 * Turkish, and toggle per-kind notification preferences.
 */
export function NotificationEmailPanel({ session, role }: NotificationEmailPanelProps) {
  const statusQuery = useNotificationEmailStatus(session);
  const updateEmail = useUpdateNotificationEmail(session);
  const resendConfirmation = useResendNotificationEmailConfirmation(session);
  const updatePreferences = useUpdateNotificationPreferences(session);

  const status = statusQuery.data;
  const [emailInput, setEmailInput] = useState("");
  const [localeInput, setLocaleInput] = useState<NotificationLocale>("en");
  const [feedback, setFeedback] = useState<string | undefined>();

  useEffect(() => {
    if (status) {
      setEmailInput(status.email ?? "");
      if (status.locale) {
        setLocaleInput(status.locale);
      }
    }
  }, [status?.email, status?.locale]);

  if (!session) {
    return null;
  }

  async function handleSaveEmail(event: React.FormEvent): Promise<void> {
    event.preventDefault();
    setFeedback(undefined);
    try {
      const res = await updateEmail.mutateAsync({
        email: emailInput.trim(),
        locale: localeInput,
      });
      setFeedback(
        res.confirmationSent
          ? "Confirmation link sent. Check your inbox and confirm before notifications start."
          : "Notification email preferences saved.",
      );
    } catch {
      // Error banner below renders the ApiError message.
    }
  }

  async function handleResend(): Promise<void> {
    setFeedback(undefined);
    try {
      await resendConfirmation.mutateAsync();
      setFeedback("A fresh confirmation link has been sent.");
    } catch {
      // Error banner below renders the ApiError message.
    }
  }

  async function handleToggleKind(kind: NotificationKind, enabled: boolean): Promise<void> {
    setFeedback(undefined);
    try {
      await updatePreferences.mutateAsync({ preferences: { [kind]: enabled } });
    } catch {
      // Error banner below renders the ApiError message.
    }
  }

  const activeError = updateEmail.error ?? resendConfirmation.error ?? updatePreferences.error;

  return (
    <section
      aria-label="Booking email notifications"
      style={{
        marginTop: "var(--space-6)",
        paddingTop: "var(--space-5)",
        borderTop: "1px solid var(--color-border)",
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        {role === "provider" ? "Shop notification email" : "Booking email notifications"}
      </h2>
      <p style={{ color: "var(--color-text-secondary)", fontSize: "var(--text-14)" }}>
        {role === "provider"
          ? "Receive booking confirmations, calendar invites, reminders and dispute alerts at a verified shop email."
          : "Confirm an email address to receive booking updates, reminders and calendar files even after closing this tab."}
      </p>

      {status?.disabled && status.notice && (
        <div className="banner banner--alert" role="alert">
          <p>{status.notice}</p>
        </div>
      )}

      {status && !status.disabled && !status.verified && status.email && status.notice && (
        <div className="banner" role="status">
          <p>{status.notice}</p>
          <button
            type="button"
            className="button-secondary"
            onClick={handleResend}
            disabled={resendConfirmation.isPending}
          >
            {resendConfirmation.isPending ? "Sending…" : "Resend confirmation email"}
          </button>
        </div>
      )}

      {feedback && (
        <div className="banner" role="status">
          <p>{feedback}</p>
        </div>
      )}

      {activeError && (
        <div className="banner banner--alert" role="alert">
          <p>{activeError instanceof ApiError ? activeError.message : "Could not update notification email."}</p>
        </div>
      )}

      <form onSubmit={handleSaveEmail}>
        <div className="field">
          <label htmlFor={`notification-email-${role}`}>Email address</label>
          <input
            id={`notification-email-${role}`}
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={emailInput}
            onChange={(event) => setEmailInput(event.target.value)}
            required
          />
          {status?.verified && status.email && (
            <span style={{ fontSize: "var(--text-12)", color: "var(--color-text-secondary)" }}>
              Verified ({status.email})
            </span>
          )}
        </div>
        <div className="field">
          <label htmlFor={`notification-locale-${role}`}>Email language</label>
          <select
            id={`notification-locale-${role}`}
            value={localeInput}
            onChange={(event) => setLocaleInput(event.target.value as NotificationLocale)}
          >
            <option value="en">English</option>
            <option value="tr">Türkçe</option>
          </select>
        </div>
        <button type="submit" className="button-secondary" disabled={updateEmail.isPending}>
          {updateEmail.isPending
            ? "Saving…"
            : status?.verified
              ? "Update email or language"
              : "Save & send confirmation link"}
        </button>
      </form>

      {status?.verified && (
        <div style={{ marginTop: "var(--space-4)" }}>
          <h3 style={{ fontSize: "var(--text-14)", marginBottom: "var(--space-2)" }}>
            Notification preferences
          </h3>
          <div style={{ display: "grid", gap: "var(--space-2)" }}>
            {(Object.keys(KIND_LABELS) as NotificationKind[]).map((kind) => (
              <label key={kind} style={{ display: "flex", alignItems: "center", gap: "var(--space-2)" }}>
                <input
                  type="checkbox"
                  checked={status.preferences[kind] ?? true}
                  disabled={updatePreferences.isPending}
                  onChange={(event) => void handleToggleKind(kind, event.target.checked)}
                />
                <span>{KIND_LABELS[kind]}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
