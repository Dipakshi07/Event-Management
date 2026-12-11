
import React, { useState } from "react";
import {
  CheckCircle2,
  Clock3,
  CalendarDays,
  Mail,
  Ticket,
  Copy,
  ArrowLeft,
} from "lucide-react";
import { Link } from "react-router-dom";
import "./RegistrationSuccess.css";

const RegistrationSuccess = ({ registration = {}, event = {} }) => {
  const [copied, setCopied] = useState(false);

  const registrationId =
    registration.registrationId ||
    registration.confirmationCode ||
    registration._id ||
    "Pending";

  const participantEmail =
    registration.attendeeEmail ||
    registration.email ||
    registration.participant?.email ||
    "";

  const registrationStatus = String(
    registration.status || "confirmed"
  ).toLowerCase();

  const isPending = registrationStatus === "pending";

  const copyId = async () => {
    try {
      await navigator.clipboard.writeText(String(registrationId));
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy registration ID:", error);
      setCopied(false);
    }
  };

  const eventTitle = event.title || event.name || "the event";

  const eventDate = event.startDate
    ? new Date(event.startDate).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  return (
    <div className="registration-success-card">
      <div className="registration-success-icon">
        {isPending ? (
          <Clock3 size={45} />
        ) : (
          <CheckCircle2 size={45} />
        )}
      </div>

      <span className="registration-success-label">
        {isPending
          ? "REGISTRATION SUBMITTED"
          : "REGISTRATION CONFIRMED"}
      </span>

      <h2>
        {isPending
          ? "Your registration is awaiting approval!"
          : "You're officially registered!"}
      </h2>

      <p className="registration-success-description">
        Thank you for registering for{" "}
        <strong>{eventTitle}</strong>.
        {isPending
          ? " The organizer will review your registration. You will receive an update once it is approved."
          : " We look forward to seeing you there."}
      </p>

      <div className="registration-id-box">
        <span>Your Registration ID</span>

        <div className="registration-id-value">
          <strong>{registrationId}</strong>

          <button
            type="button"
            onClick={copyId}
            aria-label="Copy registration ID"
            title="Copy registration ID"
          >
            <Copy size={17} />
          </button>
        </div>

        <small>
          {copied
            ? "Copied successfully!"
            : "Keep this ID for your records."}
        </small>
      </div>

      <div className="registration-success-details">
        <div>
          <CalendarDays size={19} />
          <span>{eventTitle}</span>
        </div>

        {eventDate && (
          <div>
            <CalendarDays size={19} />
            <span>{eventDate}</span>
          </div>
        )}

        {participantEmail && (
          <div>
            <Mail size={19} />
            <span>{participantEmail}</span>
          </div>
        )}

        {registration.ticketName && (
          <div>
            <Ticket size={19} />
            <span>
              {registration.ticketName} — Free
            </span>
          </div>
        )}

        {Number(registration.quantity || 0) > 0 && (
          <div>
            <Ticket size={19} />
            <span>
              {registration.quantity} ticket
              {Number(registration.quantity) > 1 ? "s" : ""}
            </span>
          </div>
        )}
      </div>

      <p className="registration-success-note">
        {isPending
          ? "Your registration has been received. Please keep your registration ID safe and check your email for updates."
          : "Your free registration is complete. Please keep your registration ID safe and check your email for event updates."}
      </p>

      <Link
        to={event.slug ? `/event/${event.slug}` : "/"}
        className="registration-success-home"
      >
        <ArrowLeft size={17} />
        Back to Event
      </Link>
    </div>
  );
};

export default RegistrationSuccess;
