export interface Env {}

export default {
  async fetch(request: Request, _env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      const cf = (request as { cf?: { colo?: string } }).cf;
      return Response.json({
        ok: true,
        service: "library",
        colo: cf?.colo ?? null,
        time: new Date().toISOString()
      });
    }

    return new Response("Not Found", { status: 404 });
  }
};
