const token = process.env.MCP_AUTH_TOKEN;

async function run() {
  const url = "https://fnpulse-mcp.jaguzman123.workers.dev/mcp";
  try {
    const initRes = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "test", version: "1.0.0" }
        }
      })
    });
    const sessionIdHeader = initRes.headers.get("mcp-session-id");

    // Dummy base64 of a 1x1 transparent PNG
    const dummyBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Authorization": `Bearer ${token}`,
        "Mcp-Session-Id": sessionIdHeader
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/call",
        params: {
          name: "upload_image",
          arguments: {
            filename: `test-image-${Date.now()}.png`,
            content_base64: dummyBase64,
            content_type: "image/png",
            folder: "articles"
          }
        }
      })
    });

    const text = await res.text();
    console.log("Upload Response:", text);
  } catch (err) {
    console.error(err);
  }
}

run();
