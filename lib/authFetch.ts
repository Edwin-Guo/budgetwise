/*
 * Name: Edwin Guo
 * Date: December 7, 2026
 * Description:
 *  A small wrapper around fetch used by pages that call the BudgetWise API routes.
 *  It reads the current access token from the Supabase session in the browser.
 *  It sends the token in an Authorization header so the API can identify the user.
 *  It returns the normal fetch Response so callers handle the result as usual.
 */
import { supabase } from "@/lib/supabase";

export const authFetch = async (url: string, init: RequestInit = {}) => {
  const { data } = await supabase.auth.getSession();
  const headers = new Headers(init.headers);
  if (data.session) {
    headers.set("Authorization", "Bearer " + data.session.access_token);
  }
  if (init.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(url, { ...init, headers });
};
