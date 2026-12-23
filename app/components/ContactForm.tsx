"use client";

import emailjs from "@emailjs/browser";
import { useState } from "react";
import { profile } from "../content";

type Status = "idle" | "sending" | "sent" | "failed";
type Field = HTMLInputElement | HTMLTextAreaElement;

const messages: Record<string, string> = {
  name: "Enter your name.",
  email: "Enter an email address, like name@example.com.",
  subject: "Enter a subject.",
  message: "Write a message.",
};

export default function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const check = (field: Field) => {
    const valid = field.validity.valid && field.value.trim() !== "";
    setErrors((all) => ({ ...all, [field.name]: valid ? "" : messages[field.name] }));
    return valid;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Array.from(form.querySelectorAll<Field>("input, textarea"));
    const invalid = fields.filter((field) => !check(field));
    if (invalid.length > 0) {
      invalid[0].focus();
      return;
    }
    setStatus("sending");
    try {
      await emailjs.sendForm(
        "service_9ekdp6p",
        "template_2qblctl",
        form,
        "DeUS2HuXxeNtJsWcG",
      );
      form.reset();
      setStatus("sent");
    } catch (error) {
      console.error(error);
      setStatus("failed");
    }
  };

  const props = (name: string) => ({
    id: `contact-${name}`,
    name,
    placeholder: " ",
    required: true,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
    onInput: (event: React.FormEvent<Field>) => {
      if (errors[name]) check(event.currentTarget);
      if (status !== "sending") setStatus("idle");
    },
    onBlur: (event: React.FocusEvent<Field>) => {
      if (event.currentTarget.value) check(event.currentTarget);
    },
  });
  const error = (name: string) =>
    errors[name] && (
      <p className="field-error" id={`contact-${name}-error`}>
        {errors[name]}
      </p>
    );

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <input {...props("name")} autoComplete="name" />
        <label htmlFor="contact-name">Name</label>
        {error("name")}
      </div>
      <div className="field">
        <input {...props("email")} type="email" autoComplete="email" />
        <label htmlFor="contact-email">Email</label>
        {error("email")}
      </div>
      <div className="field wide">
        <input {...props("subject")} />
        <label htmlFor="contact-subject">Subject</label>
        {error("subject")}
      </div>
      <div className="field wide">
        <textarea {...props("message")} rows={4} />
        <label htmlFor="contact-message">Message</label>
        {error("message")}
      </div>
      <div className="wide form-end">
        <button className="button" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Send message"}
        </button>
        <p role="status">
          {status === "sent" && "Message sent. I will reply by email."}
          {status === "failed" && (
            <>
              The message was not sent. Try again, or write to{" "}
              <a href={`mailto:${profile.email}`}>{profile.email}</a>.
            </>
          )}
        </p>
      </div>
    </form>
  );
}
