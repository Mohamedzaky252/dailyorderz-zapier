const callMcp = async (z, bundle, method, params = {}) => {
  const endpoint = (bundle.authData.endpoint || 'https://console.dailyorderz.com/api/mcp/v1').replace(/\/$/, '');
  const response = await z.request({
    method: 'POST',
    url: endpoint,
    headers: {
      Authorization: `Bearer ${bundle.authData.accessToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: {
      jsonrpc: '2.0',
      id: Date.now(),
      method,
      params,
    },
  });

  const data = response.json || JSON.parse(response.content || '{}');
  if (data.error) {
    throw new z.errors.Error(
      `DailyOrderz MCP error: ${data.error.message || JSON.stringify(data.error)}`,
      'McpError',
      response.status || 400,
    );
  }

  const result = data.result ?? data;
  if (method === 'tools/call' && result?.isError) {
    throw new z.errors.Error(
      result?.content?.[0]?.text || 'DailyOrderz MCP tool returned an error.',
      'McpToolError',
      400,
    );
  }

  if (method === 'tools/call' && typeof result?.content?.[0]?.text === 'string') {
    try {
      return JSON.parse(result.content[0].text);
    } catch {
      return { text: result.content[0].text };
    }
  }

  return result;
};

module.exports = { callMcp };
