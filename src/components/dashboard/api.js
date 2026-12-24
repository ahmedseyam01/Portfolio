/** Calls an admin API route. Throws an Error with a readable message on failure. */
export async function adminFetch(url, { method = "GET", body } = {}) {
  let res;
  try {
    res = await fetch(url, {
      method,
      cache: "no-store",
      ...(body && {
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
    });
  } catch {
    throw new Error("Could not reach the server");
  }
  if (res.status === 401) {
    window.location.reload(); // the proxy sends us to the login page
    throw new Error("Please log in again");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}
