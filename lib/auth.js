import { betterAuth } from "better-auth";
import { jwt } from "better-auth/plugins";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { MongoClient } from "mongodb";
import { APIError, createAuthMiddleware } from "better-auth/api";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db(process.env.DB_NAME || "CaterHere");

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true, minPasswordLength: 8 },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
  user: {
    additionalFields: {
      // input: false means users cannot set these themselves
      role: { type: "string", defaultValue: "customer", input: false },
      status: { type: "string", defaultValue: "active", input: false },
      phone: { type: "string", required: false },
      businessName: { type: "string", required: false },
      businessDescription: { type: "string", required: false },
      address: { type: "string", required: false },
      businessImage: { type: "string", required: false },
    },
  },
  plugins: [jwt()],
hooks: {
  before: createAuthMiddleware(async (ctx) => {
    const bad = (message) => {
      throw new APIError("BAD_REQUEST", { message });
    };
    const strong = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

    if (ctx.path === "/sign-up/email" && !strong.test(ctx.body?.password || "")) {
      bad("Password needs 8+ characters with a letter and a number");
    }
    if (ctx.path === "/change-password" && !strong.test(ctx.body?.newPassword || "")) {
      bad("Password needs 8+ characters with a letter and a number");
    }
    if (ctx.path === "/update-user") {
      const { name, image, businessImage } = ctx.body || {};
      if (name !== undefined && !String(name).trim()) bad("Name is required");
      if ([image, businessImage].some((url) => url && !/^https?:\/\//.test(url))) {
        bad("Image must be a web link");
      }
    }
  }),
},
});