import { tool } from '@langchain/core/tools';

export const OFFERS_TOOL_NAME = 'offers_query_tool';

export const getOffers = tool(
    () => [
        { code: 'LAUNCH', discount_percent: 30 },
        { code: 'FIRST_20', discount_percent: 20 },
    ],
    {
        name: OFFERS_TOOL_NAME,
        description: 'Call this tool to get the available discounts and offers',
    },
);
