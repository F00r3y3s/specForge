import { Inngest } from "inngest";

export const inngest = new Inngest({ id: "petrohub", eventKey: process.env.INNGEST_EVENT_KEY || "local" });
