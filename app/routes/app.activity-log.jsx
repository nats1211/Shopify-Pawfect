import { useLoaderData } from 'react-router'
import { authenticate } from '../shopify.server'
import { getAllActivityLogs } from '../services/activityLog.server'
import { ACTION_TONE, ACTION_LABEL } from '../constants/activityLogOptions'

export const loader = async ({ request }) => {
    await authenticate.admin(request);
    const logs = await getAllActivityLogs(50);
    return { logs }
};

export default function AuditTrailPage() {
    const { logs } = useLoaderData();

    return (
        <s-page heading='Activity Logs'>
            <s-section>
                {logs.length === 0 ? (
                    <s-box padding='500'>
                        <s-text tone='subdued'>No activity recorded yet</s-text>
                    </s-box>
                ) : (
                    <s-table>
                        <s-table-header-row>
                            <s-table-header>Action</s-table-header>
                            <s-table-header>Description</s-table-header>
                            <s-table-header>When</s-table-header>
                        </s-table-header-row>
                        <s-table-body>
                            {logs.map((log) => (
                                <s-table-row key={log.id}>
                                    <s-table-cell>
                                        <s-badge tone={ACTION_TONE[log.actionType] || "info"}>
                                            {ACTION_LABEL[log.actionType] || log.actionType}
                                        </s-badge>
                                    </s-table-cell>
                                    <s-table-cell>{log.description}</s-table-cell>
                                    <s-table-cell>
                                        {new Date(log.createdAt).toLocaleString()}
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