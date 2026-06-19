import React, { useState } from "react";
import { X, Calendar, Clock, Sparkles, CheckCircle2, Loader2, Phone, Mail, User } from "lucide-react";
import { Vehicle } from "../types";
import { addTestDriveRequest } from "../db";

interface TestDriveModalProps {
  vehicle: Vehicle;
  onClose: () => void;
}

export default function TestDriveModal({ vehicle, onClose }: TestDriveModalProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !email || !date || !time) {
      setError("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      await addTestDriveRequest({
        name,
        phone,
        email,
        preferredDate: date,
        preferredTime: time,
        vehicleId: vehicle.id,
        vehicleName: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
        message,
      });
      setSuccess(true);
    } catch (err) {
      setError("Failed to register your request. Please try again or call the dealership.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-55 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/5" id="test-drive-modal-panel">
        
        {/* Header decoration */}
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
              Book a Test Drive
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Schedule a test drive in Oromocto/Fredericton for the{" "}
              <b className="text-slate-800">{vehicle.year} {vehicle.make} {vehicle.model}</b>.
            </p>

            {error && (
              <div className="mt-3 rounded-lg bg-red-50 p-2 text-xs font-semibold text-red-650 text-red-700">
                {error}
              </div>
            )}

            <div className="mt-4 space-y-4">
              {/* Customer Name */}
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

              {/* Contacts Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-705 text-slate-700">Phone Number *</label>
                  <div className="relative mt-1">
                    <Phone className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(506) 555-0199"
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

              {/* Preferred Schedule Grid */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Preferred Date *</label>
                  <div className="relative mt-1">
                    <Calendar className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="date"
                      required
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Preferred Time *</label>
                  <div className="relative mt-1">
                    <Clock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">Notes / Questions</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us if you have a trade-in or if you're pre-approved for financing..."
                  rows={2}
                  className="mt-1 w-full rounded-lg border border-slate-200 p-2.5 text-sm focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
                />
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
                  <span>Submit Appointment Booking</span>
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="text-center text-xs font-semibold text-slate-505 text-slate-500 hover:text-slate-805 hover:text-slate-800 py-1.5 transition"
              >
                Go Back
              </button>
            </div>
          </form>
        ) : (
          <div className="p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-650 text-emerald-600 shadow-sm animate-bounce">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-xl font-extrabold text-slate-900">
              Booking Received!
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-sm mx-auto">
              Thank you, <b>{name}</b>! Your test drive appointment for the <br />
              <b className="text-slate-800">{vehicle.year} {vehicle.make} {vehicle.model}</b> is scheduled for review on <b>{date} at {time}</b>.
            </p>
            <div className="mt-4 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500 max-w-sm mx-auto text-left border border-slate-100">
              <p className="font-semibold text-slate-800 mb-1">What happens next?</p>
              <ul className="list-disc pl-4 space-y-1">
                <li>An Aurora Auto advisor will approve your date within 2 hours.</li>
                <li>You'll receive a confirmation email matching your contact.</li>
                <li>Visit our showroom at <b>95 Hodgson Road, Fredericton, NB</b>!</li>
              </ul>
            </div>
            <div className="mt-6 pt-2">
              <button
                onClick={onClose}
                className="w-full rounded-lg bg-slate-950 py-2 border border-slate-900 text-sm font-semibold text-white hover:bg-slate-850"
              >
                Close Window
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
