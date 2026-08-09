import { useLoaderData } from "react-router";
import PropTypes from "prop-types";

import { authenticate } from "../shopify.server";
import { actionLabels } from "../constants/actionLabelOption";

import { getDashboardData } from "app/services/dashboard.server";

export const loader = async ({ request }) => {
  const { admin } = await authenticate.admin(request);

  return getDashboardData(admin);
};

export default function Dashboard() {
  const {
    metrics,
    matchQuality,
    recentActivityLogs,
  } = useLoaderData();

  const totalProducts =
    metrics.totalShopifyProducts ?? 0;

  return (
    <s-page heading="Dashboard">

      <s-section heading="Overview">
        <s-stack direction="inline" gap="400">

          <StatBox
            label="Total Products"
            value={totalProducts}
            accent="#5C6AC4"
          />

          <StatBox
            label="Pet Profiles"
            value={metrics.petProfiles}
            accent="#008060"
          />

          <StatBox
            label="Match Scores Calculated"
            value={metrics.matchScores}
            accent="#EEA92B"
          />

        </s-stack>
      </s-section>

      <s-section heading="Insights">
        {metrics.matchScores === 0 ? (
          <s-box
            padding="600"
            borderWidth="025"
            borderRadius="200"
            boxShadow="card"
          >
            <s-text tone="subdued">
              No recommendation data available yet.
            </s-text>
          </s-box>
        ) : (
          <s-stack direction="inline" gap="400">

            <s-box
              padding="600"
              borderWidth="025"
              borderRadius="200"
              boxShadow="card"
              minInlineSize="280px"
            >
              <s-stack gap="200" alignItems="center">

                <s-text tone="subdued">
                  Recommendation Health
                </s-text>

                <s-heading size="heading2xl">
                  {matchQuality.averageScore ?? "--"}%
                </s-heading>

                <s-badge
                  tone={
                    matchQuality.averageScore >= 70
                      ? "success"
                      : matchQuality.averageScore >= 40
                        ? "warning"
                        : "critical"
                  }
                >
                  {matchQuality.averageScore >= 70
                    ? "Excellent"
                    : matchQuality.averageScore >= 40
                      ? "Fair"
                      : "Needs Improvement"}
                </s-badge>

                <s-text tone="subdued" size="sm">
                  Average compatibility score across all
                  recommendations generated.
                </s-text>

              </s-stack>
            </s-box>

            <s-box
              padding="600"
              borderWidth="025"
              borderRadius="200"
              boxShadow="card"
              minInlineSize="280px"
            >
              <s-stack gap="200" alignItems="center">

                <s-text tone="subdued">
                  Recommendation Coverage
                </s-text>

                <s-heading size="heading2xl">
                  {metrics.recommendationCoverage}%
                </s-heading>

                <s-text tone="subdued" size="sm">
                  {metrics.matchScores} recommendations generated
                </s-text>

                <s-text tone="subdued" size="sm">
                  out of {metrics.possibleMatches} possible matches
                </s-text>

              </s-stack>
            </s-box>

          </s-stack>
        )}
      </s-section>


      <s-section heading="Recent Activity">

        {recentActivityLogs.length === 0 ? (
          <s-box padding="800">
            <s-stack
              gap="200"
              alignItems="center"
            >
              <s-heading>
                No activity yet
              </s-heading>

              <s-paragraph>
                Product updates and match
                calculations will appear here.
              </s-paragraph>
            </s-stack>
          </s-box>
        ) : (
          <s-table>

            <s-table-header-row>
              <s-table-header listSlot="primary">
                Action
              </s-table-header>

              <s-table-header listSlot="secondary">
                Description
              </s-table-header>

              <s-table-header listSlot="labeled">
                When
              </s-table-header>
            </s-table-header-row>

            <s-table-body>

              {recentActivityLogs.map((entry) => (
                <s-table-row key={entry.id}>

                  <s-table-cell>
                    <s-badge
                      tone={
                        actionLabels[
                          entry.actionType
                        ]?.tone ?? "info"
                      }
                    >
                      {
                        actionLabels[
                          entry.actionType
                        ]?.label ??
                        entry.actionType
                      }
                    </s-badge>
                  </s-table-cell>

                  <s-table-cell>
                    {entry.description}
                  </s-table-cell>

                  <s-table-cell>
                    {new Date(
                      entry.createdAt,
                    ).toLocaleString()}
                  </s-table-cell>

                </s-table-row>
              ))}

            </s-table-body>

          </s-table>
        )}

      </s-section>

    </s-page>
  );
}

function StatBox({ label, value, accent }) {
  return (
    <s-box
      padding="500"
      borderWidth="025"
      borderRadius="200"
      boxShadow="card"
      minInlineSize="250px"
      style={{
        borderTop: `4px solid ${accent}`,
      }}
    >
      <s-stack gap="100">

        <s-text tone="subdued">
          {label}
        </s-text>

        <s-heading size="headingXl">
          {value}
        </s-heading>

      </s-stack>
    </s-box>
  );
}
StatBox.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.string,
  ]).isRequired,
  accent: PropTypes.string.isRequired,
};