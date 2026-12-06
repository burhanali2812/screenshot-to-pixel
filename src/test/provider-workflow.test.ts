import { describe, expect, it } from "vitest";
import {
  initialState,
  providerReducer as reduce,
  eligibleWorkers,
  matchedRequests,
  type State,
} from "@/lib/provider-state";
const reserve = (s = initialState(), now = 1000) =>
  reduce(s, { type: "reserve", requestId: "REQ-1042", workerId: "W-01", now });
const send = (s = reserve(), now = 2000, price = 9999) =>
  reduce(s, { type: "send", offerId: "OFF-2001", notes: "Standard repair", price, now });
describe("ProntoGo provider business workflow", () => {
  it("only shows requests matched to the provider category, subcategory, and Islamabad location", () => {
    const s = initialState();
    const r = s.requests[0]!;
    s.requests.push(
      { ...r, id: "outside", address: "Lahore" },
      { ...r, id: "wrong-category", category: "Cleaning" },
      { ...r, id: "wrong-subcategory", subcategory: "Unlisted" },
    );
    expect(matchedRequests(s).map((r) => r.id)).not.toContain("outside");
    expect(matchedRequests(s).map((r) => r.id)).not.toContain("wrong-category");
    expect(matchedRequests(s).map((r) => r.id)).not.toContain("wrong-subcategory");
  });
  it("allows manual selection only of available workers with matching skills", () => {
    const s = initialState();
    expect(eligibleWorkers(s, s.requests[0]!).map((w) => w.id)).toEqual(["W-01"]);
    for (const workerId of ["W-02", "W-04", "W-05", "W-06"])
      expect(
        reduce(s, { type: "reserve", requestId: "REQ-1042", workerId, now: 1000 }).offers,
      ).toHaveLength(0);
  });
  it("temporarily reserves the worker for exactly 30 seconds", () => {
    const s = reserve();
    expect(s.workers.find((w) => w.id === "W-01")?.status).toBe("Reserved");
    expect(s.offers[0]?.deadline).toBe(31000);
    expect(s.requests[0]?.status).not.toBe("Accepted");
  });
  it("prevents duplicate reservations on another request", () => {
    let s = reserve();
    s = { ...s, requests: [...s.requests, { ...s.requests[0]!, id: "REQ-1043" }] };
    s = reduce(s, { type: "reserve", requestId: "REQ-1043", workerId: "W-01", now: 2000 });
    expect(s.offers).toHaveLength(1);
  });
  it("does not create multiple offers for the same active request", () => {
    let s = reserve();
    s = { ...s, workers: [...s.workers, { ...s.workers[0]!, id: "W-09", status: "Available" }] };
    expect(
      reduce(s, { type: "reserve", requestId: "REQ-1042", workerId: "W-09", now: 2000 }).offers,
    ).toHaveLength(1);
  });
  it("releases the worker when the 30-second submission deadline expires", () => {
    const s = reduce(reserve(), { type: "tick", now: 31000 });
    expect(s.offers[0]?.status).toBe("Expired");
    expect(s.workers[0]?.status).toBe("Available");
  });
  it("rejects an offer submitted at or after the reservation deadline", () => {
    const s = send(reserve(), 31000);
    expect(s.offers[0]?.status).toBe("Expired");
    expect(s.offers[0]?.sentAt).toBeNull();
  });
  it("keeps fixed pricing identical to the service catalog price", () => {
    const s = send();
    expect(s.offers[0]?.price).toBe(1500);
  });
  it("allows an estimated variable price to be set by the provider", () => {
    const s = reduce(initialState(), {
      type: "reserve",
      requestId: "REQ-1041",
      workerId: "W-02",
      now: 1000,
    });
    const sent = reduce(s, {
      type: "send",
      offerId: "OFF-2001",
      notes: "Final price agreed before work",
      price: 2200,
      now: 2000,
    });
    expect(sent.offers[0]?.price).toBe(2200);
  });
  it("uses the user-selected one-minute customer confirmation window", () => {
    const s = send();
    expect(s.offers[0]?.deadline).toBe(62000);
    expect(s.workers[0]?.status).toBe("Reserved");
  });
  it("only finalizes assignment after customer acceptance", () => {
    const s = reduce(send(), {
      type: "respond",
      offerId: "OFF-2001",
      outcome: "Accepted",
      now: 3000,
    });
    expect(s.workers[0]?.status).toBe("Assigned");
    expect(s.requests[0]?.status).toBe("Accepted");
    expect(s.notices[0]?.text).toBe("Worker assignment finalized");
  });
  it("releases a worker when the customer rejects and allows a new offer", () => {
    const s = reduce(send(), {
      type: "respond",
      offerId: "OFF-2001",
      outcome: "Rejected",
      now: 3000,
    });
    expect(s.workers[0]?.status).toBe("Available");
    expect(reserve(s, 4000).offers).toHaveLength(2);
  });
  it("expires customer confirmation after one minute and releases the worker", () => {
    const s = reduce(send(), { type: "tick", now: 62000 });
    expect(s.workers[0]?.status).toBe("Available");
    expect(s.offers[0]?.status).toBe("Expired");
  });
  it("does not accept an expired offer even if timer events were throttled", () => {
    const s = reduce(send(), {
      type: "respond",
      offerId: "OFF-2001",
      outcome: "Accepted",
      now: 62001,
    });
    expect(s.offers[0]?.status).toBe("Expired");
    expect(s.workers[0]?.status).toBe("Available");
  });
  it("does not release a confirmed assignment during later timer ticks", () => {
    const s = reduce(send(), {
      type: "respond",
      offerId: "OFF-2001",
      outcome: "Accepted",
      now: 3000,
    });
    expect(reduce(s, { type: "tick", now: 100000 }).workers[0]?.status).toBe("Assigned");
  });
  it("only appeals penalties without modifying the administrative facts", () => {
    const s = reduce(initialState(), {
      type: "appeal",
      id: "PEN-002",
      explanation: "A road closure prevented arrival.",
    });
    expect(s.penalties[0]?.status).toBe("Appealed");
    expect(s.penalties[0]?.amount).toBe(500);
    expect(s.penalties[0]?.type).toBe("Repeated cancellations");
    expect(
      reduce(s, { type: "appeal", id: "PEN-001", explanation: "Change resolved record" })
        .penalties[1]?.status,
    ).toBe("Resolved");
  });
  it("notifies the provider once when a reservation has 10 seconds remaining", () => {
    let s = reduce(reserve(), { type: "tick", now: 21000 });
    s = reduce(s, { type: "tick", now: 22000 });
    expect(s.notices.filter((n) => n.text === "Worker reservation about to expire")).toHaveLength(
      1,
    );
  });
  it("keeps unclear simulated documents in administrator review", () => {
    const s = initialState();
    const d = s.documents[2]!;
    const next = reduce(s, {
      type: "document",
      document: {
        ...d,
        status: "Manual Review Required",
        ocr: "Possible Mismatch",
        files: ["registration.png"],
      },
    });
    expect(next.documents[2]?.status).toBe("Manual Review Required");
    expect(next.documents[2]?.ocr).toBe("Possible Mismatch");
  });
  it("does not assign workers before an offer has been sent", () => {
    const s = reduce(reserve(), {
      type: "respond",
      offerId: "OFF-2001",
      outcome: "Accepted",
      now: 2000,
    });
    expect(s.offers[0]?.status).toBe("Reserved");
    expect(s.workers[0]?.status).toBe("Reserved");
  });
});
