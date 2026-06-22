"use client";

import { useState } from "react";

interface BookEventProps {
  eventId: string;
  slug: string;
  idSuffix?: string;
}

const BookEvent = ({ eventId, slug, idSuffix = "" }: BookEventProps) => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setLoading(true);
    // TODO: booking logic
    setTimeout(() => {
      setLoading(false);
      setEmail("");
      alert("Successfully booked spot!");
    }, 800);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label
          htmlFor={`email-${idSuffix}`}
          className="text-xs text-zinc-400 font-medium"
        >
          Email Address
        </label>
        <input
          id={`email-${idSuffix}`}
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="w-full h-10 rounded-lg border border-zinc-800 bg-zinc-950/60 px-3.5 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary transition-all"
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full h-10 rounded-lg bg-primary hover:bg-primary/90 text-zinc-950 text-sm font-semibold transition-all shadow-[0_0_20px_rgba(124,207,0,0.1)] active:scale-[0.98] cursor-pointer"
      >
        {loading ? "Booking..." : "Submit"}
      </button>
    </form>
  );
};

export default BookEvent;