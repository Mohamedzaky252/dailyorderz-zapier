const mcpBase = (z, bundle) =>
  (bundle.authData.endpoint || 'https://console.dailyorderz.com/api/mcp/v1').replace(/\/$/, '');

const testAuth = async (z, bundle) => {
  const response = await z.request({
    method: 'POST',
    url: mcpBase(z, bundle),
    headers: {
      Authorization: `Bearer ${bundle.authData.accessToken}`,
      'Content-Type': 'application/json',
      Accept: 'application/json, text/event-stream',
    },
    body: {
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/call',
      params: {
        name: 'dashboard_overview',
        arguments: {},
      },
    },
  });

  if (response.status === 401 || response.status === 403) {
    throw new z.errors.Error(
      'Invalid or expired DailyOrderz Merchant MCP access token.',
      'AuthenticationError',
      response.status,
    );
  }

  const data = response.json || JSON.parse(response.content || '{}');
  if (data.error || data.result?.isError) {
    throw new z.errors.Error(
      data.error?.message || data.result?.content?.[0]?.text || 'MCP auth check failed.',
      'AuthenticationError',
      401,
    );
  }

  return data.result || data;
};

module.exports = {
  type: 'custom',
  fields: [
    {
      key: 'endpoint',
      label: 'MCP Endpoint URL',
      type: 'string',
      required: true,
      default: 'https://console.dailyorderz.com/api/mcp/v1',
      helpText: 'Remote Streamable HTTP MCP endpoint for DailyOrderz Merchant Console.',
    },
    {
      key: 'accessToken',
      label: 'Merchant MCP Access Token',
      type: 'password',
      required: true,
      helpText:
        'Generate a scoped do_mcp_... token in console.dailyorderz.com/merchant/marketplace. Financial gateways, wallets, KYC, and staff permissions are permanently blocked.',
    },
  ],
  test: testAuth,
  connectionLabel: 'DailyOrderz Store (MCP)',
};
