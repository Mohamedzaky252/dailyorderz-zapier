const authentication = require('./authentication');
const { callMcp } = require('./lib/mcpClient');

const dashboardOverview = {
  key: 'dashboard_overview',
  noun: 'Dashboard Overview',
  display: {
    label: 'Get Dashboard Overview',
    description: 'Fetches store operational KPIs and alerts summary via DailyOrderz MCP.',
  },
  operation: {
    inputFields: [],
    perform: async (z, bundle) => {
      const result = await callMcp(z, bundle, 'tools/call', {
        name: 'dashboard_overview',
        arguments: {},
      });
      return [result];
    },
    sample: { ok: true, summary: 'Store dashboard overview' },
  },
};

const listOrders = {
  key: 'orders_list',
  noun: 'Order',
  display: {
    label: 'Find Orders',
    description: 'Lists recent orders for your DailyOrderz store.',
  },
  operation: {
    inputFields: [
      { key: 'status', label: 'Status Filter', type: 'string', required: false },
      { key: 'limit', label: 'Limit', type: 'integer', required: false, default: 20 },
    ],
    perform: async (z, bundle) => {
      const args = {};
      if (bundle.inputData.status) args.status = bundle.inputData.status;
      if (bundle.inputData.limit) args.limit = Number(bundle.inputData.limit);
      const result = await callMcp(z, bundle, 'tools/call', {
        name: 'orders_list',
        arguments: args,
      });
      return Array.isArray(result) ? result : [result];
    },
    sample: { id: 1, status: 'pending' },
  },
};

const listTools = {
  key: 'tools_list',
  noun: 'MCP Tool',
  display: {
    label: 'List Available MCP Tools',
    description: 'Returns all 117 DailyOrderz Merchant MCP tools permitted for your token.',
  },
  operation: {
    inputFields: [],
    perform: async (z, bundle) => {
      const result = await callMcp(z, bundle, 'tools/list', {});
      return Array.isArray(result?.tools) ? result.tools : [result];
    },
    sample: { name: 'dashboard_overview', description: 'Get store dashboard overview' },
  },
};

const callMcpTool = {
  key: 'call_mcp_tool',
  noun: 'MCP Tool Call',
  display: {
    label: 'Call DailyOrderz MCP Tool (All 117 Tools)',
    description:
      'Executes any of the 117 strictly tenant-isolated DailyOrderz MCP tools. Write operations default to safe dry-run preview unless Confirm Write is enabled.',
  },
  operation: {
    inputFields: [
      {
        key: 'tool_name',
        label: 'MCP Tool Name',
        type: 'string',
        required: true,
        helpText: 'Exact tool name from tools/list (e.g. sales_report_summary, order_update_status, review_reply).',
      },
      {
        key: 'arguments_json',
        label: 'Arguments (JSON)',
        type: 'text',
        required: false,
        default: '{}',
        helpText: 'Valid JSON object passed as arguments to the MCP tool.',
      },
      {
        key: 'confirm_write',
        label: 'Confirm Write Operation',
        type: 'boolean',
        required: false,
        default: false,
        helpText: 'Leave disabled for safe before/after dry-run preview. Enable only to apply changes.',
      },
    ],
    perform: async (z, bundle) => {
      let args = {};
      const raw = (bundle.inputData.arguments_json || '').trim();
      if (raw) {
        try {
          args = JSON.parse(raw);
        } catch (err) {
          throw new z.errors.Error(`Invalid JSON in Arguments: ${err.message}`, 'ValidationError', 400);
        }
      }
      if (bundle.inputData.confirm_write && args.confirm === undefined) {
        args.confirm = true;
      }
      return callMcp(z, bundle, 'tools/call', {
        name: bundle.inputData.tool_name.trim(),
        arguments: args,
      });
    },
    sample: { ok: true, dry_run: true },
  },
};

module.exports = {
  version: require('./package.json').version,
  platformVersion: '15.10.0',
  authentication,
  triggers: {},
  searches: {
    [dashboardOverview.key]: dashboardOverview,
    [listOrders.key]: listOrders,
    [listTools.key]: listTools,
  },
  creates: {
    [callMcpTool.key]: callMcpTool,
  },
};
