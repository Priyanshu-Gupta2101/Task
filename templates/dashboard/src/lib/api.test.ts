import { describe, expect, it, vi } from "vitest";
import { ApiError, buildUrl, createApiClient, fetchTransport, type Transport } from "./api";

describe("buildUrl", () => {
  it("joins base + path and drops empty query values", () => {
    expect(
      buildUrl("https://api.example.com/v1/", "/users", { page: 2, q: "", sort: undefined }),
    ).toBe("https://api.example.com/v1/users?page=2");
  });
});

describe("createApiClient", () => {
  it("attaches the bearer token and returns parsed data", async () => {
    const transport = vi.fn<Transport>().mockResolvedValue({ status: 200, data: { ok: true } });
    const api = createApiClient({ transport, getToken: () => "abc" });

    await expect(api.get("/me")).resolves.toEqual({ ok: true });
    expect(transport).toHaveBeenCalledWith(
      expect.objectContaining({
        method: "GET",
        path: "/me",
        headers: { Authorization: "Bearer abc" },
      }),
    );
  });

  it("throws ApiError with the server message (Express `message` or FastAPI `detail`)", async () => {
    const api = createApiClient({
      transport: async () => ({ status: 422, data: { detail: "Email is invalid" } }),
    });
    const err = await api.post("/users", {}).catch((e: unknown) => e);
    expect(err).toBeInstanceOf(ApiError);
    expect(err).toMatchObject({ status: 422, message: "Email is invalid" });
  });

  it("calls onUnauthorized on 401", async () => {
    const onUnauthorized = vi.fn();
    const api = createApiClient({
      transport: async () => ({ status: 401, data: null }),
      onUnauthorized,
    });
    await expect(api.get("/me")).rejects.toBeInstanceOf(ApiError);
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });
});

describe("fetchTransport", () => {
  it("sends JSON and parses the response", async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(JSON.stringify({ id: "1" }), { status: 201 }));
    const transport = fetchTransport("https://api.example.com", fetchMock);
    const res = await transport({ method: "POST", path: "/users", body: { name: "Ada" } });

    expect(res).toEqual({ status: 201, data: { id: "1" } });
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(url).toBe("https://api.example.com/users");
    expect(init).toMatchObject({ method: "POST", body: JSON.stringify({ name: "Ada" }) });
  });
});
