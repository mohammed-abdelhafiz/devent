import BookEvent from "@/components/BookEvent";
import { EventAgenda } from "@/components/EventAgenda";
import { EventDetailItem } from "@/components/EventDetailItem";
import { EventTags } from "@/components/EventTags";
import { EventCard } from "@/components/EventCard";
import { Calendar, Clock, Monitor, MapPin, Users } from "lucide-react";
import Image from "next/image";
import { notFound } from "next/navigation";
import { EventItem } from "@/lib/types";

function formatEventDate(dateStr: string): string {
  if (!dateStr) return "";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const day = d.getUTCDate();
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    const month = months[d.getUTCMonth()];
    const year = d.getUTCFullYear();
    let suffix = "th";
    if (day < 11 || day > 13) {
      switch (day % 10) {
        case 1: suffix = "st"; break;
        case 2: suffix = "nd"; break;
        case 3: suffix = "rd"; break;
      }
    }
    return `${day}${suffix} ${month} ${year}`;
  } catch {
    return dateStr;
  }
}

function formatEventTime(timeStr: string): string {
  if (!timeStr) return "";
  const match = timeStr.match(/^(\d{2}):(\d{2})$/);
  if (match) {
    const h = parseInt(match[1], 10);
    const m = match[2];
    const ampm = h >= 12 ? "PM" : "AM";
    const display = h % 12 || 12;
    return `${display}:${m} ${ampm}`;
  }
  return timeStr;
}

export default async function EventPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (!process.env.NEXT_PUBLIC_BASE_URL) {
    console.error("NEXT_PUBLIC_BASE_URL is not defined in environment variables.");
    return notFound();
  }

  let response;
  try {
    response = await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/events/${slug}`,
      { cache: "no-store" }
    );
  } catch (error: any) {
    if (error?.digest === "DYNAMIC_SERVER_USAGE") throw error;
    console.error("Error fetching event:", error);
    return notFound();
  }

  if (!response.ok) return notFound();

  let data;
  try {
    data = await response.json();
  } catch (error) {
    console.error("Error parsing event JSON response:", error);
    return notFound();
  }

  const event = data?.event;
  if (!event) return notFound();

  const {
    _id,
    title,
    description,
    image,
    overview,
    date,
    time,
    location,
    mode,
    audience,
    agenda,
    organizer,
    tags,
    bookings,
    similarEvents,
  } = event;

  if (!description) return notFound();

  const displayDate = formatEventDate(date);
  const displayTime = formatEventTime(time);

  return (
    <section id="event" className="flex flex-col">
      {/* ── Page Header ── */}
      <div className="mb-8">
        <h1 className="event-title mb-3">{title ?? "Event Details"}</h1>
        <p className="text-zinc-400 text-sm sm:text-[15px] leading-relaxed max-w-3xl">
          {description}
        </p>
      </div>

      {/* ── Main two-column grid ── */}
      <div className="flex w-full flex-col lg:flex-row gap-8 lg:gap-12 items-start">

        {/* LEFT — scrollable content */}
        <div className="flex flex-1 flex-col gap-9 min-w-0">

          {/* Hero image */}
          <div className="overflow-hidden rounded-xl">
            <Image
              src={image || "/images/event-full.png"}
              alt={title ?? "Event Banner"}
              width={800}
              height={457}
              className="max-h-[420px] w-full object-cover"
              priority
            />
          </div>

          {/* Mobile-only booking card — sits between hero and overview */}
          <div className="block lg:hidden">
            <BookingCard eventId={_id} slug={slug} idSuffix="mobile" bookings={bookings} />
          </div>

          {/* Overview */}
          <section className="flex flex-col gap-3">
            <h2 className="text-[17px] font-semibold text-white">Overview</h2>
            <p className="text-zinc-400 text-sm leading-[1.75] whitespace-pre-line">
              {overview}
            </p>
          </section>

          {/* Event Details */}
          <section className="flex flex-col gap-3">
            <h2 className="text-[17px] font-semibold text-white">Event Details</h2>
            <div className="flex flex-col gap-3">
              {displayDate && <EventDetailItem icon={Calendar} label="Date" value={displayDate} />}
              {displayTime && <EventDetailItem icon={Clock} label="Time" value={displayTime} />}
              {location    && <EventDetailItem icon={MapPin} label="Venue" value={location} />}
              {mode        && <EventDetailItem icon={Monitor} label="Mode" value={mode} />}
              {audience    && <EventDetailItem icon={Users} label="Audience" value={audience} />}
            </div>
          </section>

          {/* Agenda */}
          {agenda && agenda.length > 0 && (
            <EventAgenda agendaItems={agenda} />
          )}

          {/* About the Organizer */}
          {organizer && (
            <section className="flex flex-col gap-3">
              <h2 className="text-[17px] font-semibold text-white">About the Organizer</h2>
              <p className="text-zinc-400 text-sm leading-[1.75] whitespace-pre-line">
                {organizer}
              </p>
            </section>
          )}

          {/* Tags */}
          {tags && tags.length > 0 && <EventTags tags={tags} />}
        </div>

        {/* RIGHT — sticky desktop booking sidebar */}
        <aside className="hidden lg:flex lg:w-[300px] shrink-0 flex-col">
          <div className="sticky top-24">
            <BookingCard eventId={_id} slug={slug} idSuffix="desktop" bookings={bookings} />
          </div>
        </aside>
      </div>

      {/* ── Similar Events ── */}
      {similarEvents && similarEvents.length > 0 && (
        <div className="flex flex-col gap-5 mt-16 pt-10 border-t border-white/[0.06]">
          <h2 className="text-[17px] font-semibold text-white">Similar events</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {similarEvents.map((e: EventItem) => (
              <EventCard key={e.slug ?? e.title} event={e} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/* ─── Inline BookingCard component ─────────────────────────────────────────── */
function BookingCard({
  eventId,
  slug,
  idSuffix,
  bookings,
}: {
  eventId: string;
  slug: string;
  idSuffix: string;
  bookings?: number;
}) {
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-white/[0.08] bg-[#1a1a1a]/60 backdrop-blur-md p-5 shadow-[0_4px_32px_rgba(0,0,0,0.4)]">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-sm font-semibold text-white">Book Your Spot</h2>
        {typeof bookings === "number" && bookings > 0 ? (
          <p className="text-[11px] text-zinc-500">
            Join{" "}
            <span className="text-primary font-semibold">{bookings}</span>{" "}
            people who have already booked their spot!
          </p>
        ) : (
          <p className="text-[11px] text-zinc-500">Be the first to book your spot!</p>
        )}
      </div>
      <div className="h-px bg-white/[0.07]" />
      <BookEvent eventId={eventId} slug={slug} idSuffix={idSuffix} />
    </div>
  );
}



