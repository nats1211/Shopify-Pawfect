import { useLoaderData } from 'react-router';
import { authenticate } from '../shopify.server';
import { actionLabels } from '../constants/actionLabelOption'
import { getDashboardData } from 'app/services/dashboard.server';

export const loader = async ({ request }) => {
  await authenticate.admin(request)
  return getDashboardData();
}

export default function Dashboard() {
  const { metrics, recentActivityLogs } = useLoaderData();

  return (
    <s-page heading="Dashboard">
      <s-section heading="Overview">
        <s-stack direction="inline" gap="400">
          <s-box padding="400" borderWidth="025" borderRadius="200" minInlineSize="200px">
            <s-stack gap="100">
              <s-text tone="subdued">Products</s-text>
              <s-heading>{metrics.products}</s-heading>
            </s-stack>
          </s-box>
          <s-box padding="400" borderWidth="025" borderRadius="200" minInlineSize="200px">
            <s-stack gap="100">
              <s-text tone="subdued">Pet profiles</s-text>
              <s-heading>{metrics.petProfiles}</s-heading>
            </s-stack>
          </s-box>
          <s-box padding="400" borderWidth="025" borderRadius="200" minInlineSize="200px">
            <s-stack gap="100">
              <s-text tone="subdued">Match scores calculated</s-text>
              <s-heading>{metrics.matchScores}</s-heading>
            </s-stack>
          </s-box>
        </s-stack>
      </s-section>

      <s-section heading="Recent activity" padding="5px">
        {recentActivityLogs.length === 0 ? (
          <s-box padding="800">
            <s-stack gap="200" alignItems="center">
              <s-heading>No activity yet</s-heading>
              <s-paragraph>
                Product updates and match calculations will show up here.
              </s-paragraph>
            </s-stack>
          </s-box>
        ) : (
          <s-table>
            <s-table-header-row>
              <s-table-header listSlot="primary">Action</s-table-header>
              <s-table-header listSlot="secondary">Description</s-table-header>
              <s-table-header listSlot="labeled">When</s-table-header>
            </s-table-header-row>
            <s-table-body>
              {recentActivityLogs.map((entry) => (
                <s-table-row key={entry.id}>
                  <s-table-cell>
                    <s-badge tone={actionLabels[entry.actionType]?.tone ?? "info"}>
                      {actionLabels[entry.actionType]?.label ?? entry.actionType}
                    </s-badge>
                  </s-table-cell>
                  <s-table-cell>{entry.description}</s-table-cell>
                  <s-table-cell>
                    {new Date(entry.createdAt).toLocaleString()}
                  </s-table-cell>
                </s-table-row>
              ))}
            </s-table-body>
          </s-table>
        )}
      </s-section>
    </s-page>
  )
}

