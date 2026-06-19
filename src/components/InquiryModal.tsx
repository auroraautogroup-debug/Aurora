import React, { useState } from "react";
import { X, Send, CheckCircle2, Loader2, Mail, Phone, User, MessageSquare } from "lucide-react";
import { Vehicle } from "../types";
import { addCustomerInquiry } from "../db";

interface InquiryModalProps {
  vehicle?: Vehicle; // Optional, can be general contact form
  onClose: () => void;
}

export default function InquiryModal({ vehicle, onClose }: InquiryModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !email || !message) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await addCustomerInquiry({
        name,
        phone,
        email,
        message,
        vehicleId: vehicle?.id || "general",
        vehicleName: vehicle ? `${vehicle.year} ${vehicle.make} ${vehicle.model}` : "General Dealership Inquiry",
        date: new Date().toISOString().split("T")[0],
      });
      setSuccess(true);
    } catch (err) {
      setError("Failed to submit inquiry. Please try again.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/5" id="inquiry-modal-panel">
        
        {/* Header background accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-slate-900" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition"
          aria-label="Close dialog"
        >
          <X className="h-5 w-5" />
        </button>

        {!success ? (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8">
            <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
              {vehicle ? "Vehicle Inquiry" : "Contact Dealership"}
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              {vehicle ? (
                <span>
                  Ask a question about the{" "}
                  <b className="text-slate-800">{vehicle.year} {vehicle.make} {vehicle.model}</b>.
                </span>
              ) : (
                "Send a message to our Sales or Operations team in Fredericton, NB."
              )}
            </p>

            {error && (
              <div className="mt-3 rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <div className="mt-4 space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">Full Name *</label>
                <div className="relative mt-1">
                  <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>

              {/* Contacts Row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Phone Number *</label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(506) ___ ____"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Email Address *</label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Messages Textarea */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">Message *</label>
                <div className="relative mt-1">
                  <MessageSquare className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <textarea
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      vehicle
                        ? "I would like to inquire about pricing, financing, and trade-in eligibility..."
                        : "Write your message or inquiry details here..."
                    }
                    className="w-full rounded-lg border border-slate-200 pb-2 pl-9 pr-3 pt-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col space-y-2">
              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center space-x-2 rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:bg-slate-400 transition"
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    <span>Send Message</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="text-center text-xs font-semibold text-slate-500 hover:text-slate-800 py-1.5 transition"
              >
                Dismiss
              </button>
            </div>
          </form>
        ) : (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-sm animate-bounce">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900">
              Message Sent!
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-sm mx-auto">
              Your inquiry has been successfully transmitted. One of our team advisors will reach out inside the next business hour.
            </p>
            <div className="mt-6 pt-2">
              <button
                onClick={onClose}
                className="w-full rounded-lg bg-slate-900 py-2 text-sm font-semibold text-white hover:bg-slate-850"
              >
                Return to Gallery
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
