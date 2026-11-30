import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";

const release = vi.fn().mockResolvedValue(undefined);
const request = vi.fn().mockResolvedValue({ release });
Object.defineProperty(navigator, "wakeLock", { value: { request }, configurable: true });

// Imported after the mock so the hook sees wake lock support.
const { useWakeLock } = await import("./useWakeLock");

function Toggle() {
  const { enabled, toggle } = useWakeLock();
  return <button onClick={toggle}>{enabled ? "on" : "off"}</button>;
}

describe("useWakeLock", () => {
  beforeEach(() => {
    localStorage.clear();
    request.mockClear();
    release.mockClear();
  });

  it("is off by default and requests nothing", () => {
    render(<Toggle />);
    expect(screen.getByText("off")).toBeInTheDocument();
    expect(request).not.toHaveBeenCalled();
  });

  it("requests a screen lock when turned on and releases it when turned off", async () => {
    render(<Toggle />);
    fireEvent.click(screen.getByText("off"));
    await waitFor(() => expect(request).toHaveBeenCalledWith("screen"));
    fireEvent.click(screen.getByText("on"));
    await waitFor(() => expect(release).toHaveBeenCalled());
  });

  it("remembers the choice and re-requests the lock when the page becomes visible again", async () => {
    localStorage.setItem("cookbook_keep_screen_on", "1");
    render(<Toggle />);
    await waitFor(() => expect(request).toHaveBeenCalledTimes(1));
    document.dispatchEvent(new Event("visibilitychange"));
    await waitFor(() => expect(request).toHaveBeenCalledTimes(2));
  });
});
