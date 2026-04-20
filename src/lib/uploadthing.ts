import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";

const f = createUploadthing();

// Auth helper to get user ID from session cookie
async function getUserIdFromRequest(req: Request) {
  // Get the session cookie
  const cookieHeader = req.headers.get("cookie");
  if (!cookieHeader) return null;

  // Parse cookies
  const cookies = Object.fromEntries(
    cookieHeader.split("; ").map((c) => {
      const [key, ...value] = c.split("=");
      return [key, value.join("=")];
    })
  );

  return cookies["vg_user_session"] || null;
}

export const ourFileRouter = {
  // Avatar upload route
  avatarUploader: f({
    image: {
      maxFileSize: "4MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      const userId = await getUserIdFromRequest(req);
      if (!userId) throw new UploadThingError("Unauthorized");
      return { userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Avatar upload complete for userId:", metadata.userId);
      console.log("File URL:", file.url);
      return { uploadedBy: metadata.userId, url: file.url };
    }),

  // Event cover image upload route
  eventCoverUploader: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 1,
    },
  })
    .middleware(async ({ req }) => {
      const userId = await getUserIdFromRequest(req);
      if (!userId) throw new UploadThingError("Unauthorized");
      return { userId };
    })
    .onUploadComplete(async ({ metadata, file }) => {
      console.log("Cover image upload complete for userId:", metadata.userId);
      console.log("File URL:", file.url);
      return { uploadedBy: metadata.userId, url: file.url };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
