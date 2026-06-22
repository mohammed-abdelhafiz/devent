import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/database";

interface RouteParams {
  params: Promise<{
    slug: string;
  }>;
}

/**
 * GET /api/events/[slug]
 * Retrieves details of a specific event by its slug.
 *
 * @param request - The incoming Next.js request object
 * @param context - Route context containing the dynamic parameters promise
 * @returns A promise resolving to the NextResponse JSON object
 */
export async function GET(
  request: NextRequest,
  { params }: RouteParams
): Promise<NextResponse> {
  try {
    // 1. Resolve and validate the dynamic 'slug' parameter from the route promise
    const resolvedParams = await params;
    const slug = resolvedParams?.slug;

    if (!slug || typeof slug !== "string" || slug.trim() === "") {
      return NextResponse.json(
        { message: "Slug parameter is required and must be a valid string." },
        { status: 400 }
      );
    }

    // 2. Establish a connection to the MongoDB database
    await connectToDatabase();

    // 3. Query the Event database model by slug
    const event = await Event.findOne({ slug: slug.trim() });

    // 4. Return a 404 response if the event was not found
    if (!event) {
      return NextResponse.json(
        { message: `Event with slug '${slug}' was not found.` },
        { status: 404 }
      );
    }

    // 5. Return the retrieved event with a 200 OK status
    return NextResponse.json(
      {
        message: "Event fetched successfully.",
        event,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching event by slug:", error);

    // Return a 500 Internal Server Error for any unexpected runtime errors
    return NextResponse.json(
      {
        message: "An unexpected error occurred while fetching the event.",
      },
      { status: 500 }
    );
  }
}
