// =============================
// Auth Session Test
// =============================
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("auth session", () => {
  let storage;
  let session;

  beforeEach(async () => {
    storage = new Map();
    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key) => storage.get(key) ?? null),
      setItem: vi.fn((key, value) => storage.set(key, String(value))),
      removeItem: vi.fn((key) => storage.delete(key)),
    });
    vi.resetModules();
    session = await import("./authSession.js");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads an existing access token from local storage", () => {
    storage.set("accessToken", "existing-token");
    vi.resetModules();

    return import("./authSession.js").then(({ getAccessToken }) => {
      expect(getAccessToken()).toBe("existing-token");
    });
  });

  it("stores tokens and notifies subscribers", () => {
    const listener = vi.fn();
    session.subscribeToAccessToken(listener);

    session.setAccessToken("access-token");

    expect(session.getAccessToken()).toBe("access-token");
    expect(localStorage.setItem).toHaveBeenCalledWith(
      "accessToken",
      "access-token",
    );
    expect(listener).toHaveBeenCalledWith("access-token");
  });

  it("clears the token and notifies subscribers", () => {
    const listener = vi.fn();
    session.setAccessToken("access-token");
    session.subscribeToAccessToken(listener);

    session.clearAccessToken();

    expect(session.getAccessToken()).toBeNull();
    expect(localStorage.removeItem).toHaveBeenCalledWith("accessToken");
    expect(listener).toHaveBeenCalledWith(null);
  });

  it("stops notifying a listener after unsubscribe", () => {
    const listener = vi.fn();
    const unsubscribe = session.subscribeToAccessToken(listener);

    unsubscribe();
    session.setAccessToken("access-token");

    expect(listener).not.toHaveBeenCalled();
  });
});
