import { headers } from "next/headers";
import { checkBasicAuth } from "./basic-auth";

// The admin page is protected with HTTP Basic auth in middleware.ts; server actions check again here.
export async function isAdmin(): Promise<boolean> {
  return checkBasicAuth((await headers()).get("authorization"));
}
