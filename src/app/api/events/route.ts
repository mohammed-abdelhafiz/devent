import { NextRequest, NextResponse } from "next/server";
import type { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";
import cloudinary from "@/lib/cloudinary";
import { connectToDatabase } from "@/lib/mongodb";
import { Event } from "@/database";

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    const formData = await req.formData();

    const image = formData.get("image") as File | null;

    if (!image || image.size === 0) {
      return NextResponse.json(
        {
          message: "Image is required",
        },
        { status: 400 },
      );
    }

    // Build event payload from formData, excluding the file field
    const event: Record<string, unknown> = {};
    for (const [key, value] of formData.entries()) {
      if (key === "image") continue;
      event[key] = value;
    }

    const arrayBuffer = await image.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadResult = await new Promise<UploadApiResponse>(
      (resolve, reject) => {
        cloudinary.uploader
          .upload_stream(
            {
              resource_type: "image",
              folder: "devent/events",
            },
            (error?: UploadApiErrorResponse, result?: UploadApiResponse) => {
              if (error || !result) {
                return reject(
                  error ?? new Error("Upload failed: no result returned"),
                );
              }
              resolve(result);
            },
          )
          .end(buffer);
      },
    );

    event.image = uploadResult.secure_url;

    const createdEvent = await Event.create(event);
    return NextResponse.json(
      {
        message: "Event created successfully",
        event: createdEvent,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      {
        message: "Failed to create event",
      },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "10", 10);

    const validPage = isNaN(page) || page < 1 ? 1 : page;
    const validLimit = isNaN(limit) || limit < 1 ? 10 : limit;

    const skip = (validPage - 1) * validLimit;

    const total = await Event.countDocuments();
    const events = await Event.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(validLimit);

    return NextResponse.json({
      message: "Events fetched successfully",
      events,
      total,
      page: validPage,
      limit: validLimit,
    });
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      {
        message: "Failed to fetch events",
      },
      { status: 500 },
    );
  }
}
