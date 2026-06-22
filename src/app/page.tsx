import { EventCard } from "@/components/EventCard";
import { ExploreBtn } from "@/components/ExploreBtn";
import { IEvent } from "@/database/event.model";

export default async function HomePage() {
  const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL;
  let events: IEvent[] = [];

  if (!BASE_URL) {
    console.error("NEXT_PUBLIC_BASE_URL is not defined in the environment variables.");
  } else {
    try {
      const response = await fetch(`${BASE_URL}/api/events`, {
        cache: "no-store",
      });
      if (response.ok) {
        const data = await response.json();
        events = data?.events || [];
      } else {
        console.error(`Failed to fetch events: Status ${response.status}`);
      }
    } catch (error: any) {
      if (error?.digest === "DYNAMIC_SERVER_USAGE") {
        throw error;
      }
      console.error("Error fetching events:", error);
    }
  }
  return (
    <section>
      <div className="flex flex-col items-center mt-14">
        <h1 className="text-center">
          The hub for every dev <br />
          event you can&apos;t miss
        </h1>
        <p className="text-center mt-5">
          Hackathons, meetups, conferences, and more — all in one place.
        </p>
        <ExploreBtn />
      </div>
      <div className="mt-20 space-y-7">
        <h3 className="text-2xl font-semibold">Featured events</h3>
        <ul className="grid md:grid-cols-3 gap-10 sm:grid-cols-2 grid-cols-1">
          {events && events.length > 0 ? (
            events.map((event: IEvent) => (
              <EventCard key={event.slug} event={event} />
            ))
          ) : (
            <p className="text-center col-span-full mt-10 italic text-muted-foreground">
              No events found
            </p>
          )}
        </ul>
      </div>
    </section>
  );
}
