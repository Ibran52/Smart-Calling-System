/**
 * API Configuration
 */

export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'
export const API_V1 = `${API_BASE_URL}/api/v1`

export const ENDPOINTS = {
    // Auth
    LOGIN: `${API_V1}/auth/login`,
    REGISTER: `${API_V1}/auth/register`,
    ME: `${API_V1}/auth/me`,

    // Leads
    LEADS: `${API_V1}/leads`,
    LEADS_UPLOAD: `${API_V1}/leads/upload`,
    LEADS_EXPORT: `${API_V1}/leads/export`,
    LEADS_BULK_DELETE: `${API_V1}/leads/bulk-delete`,
    LEAD_BY_ID: (id: number) => `${API_V1}/leads/${id}`,

    // Calls
    CALLS: `${API_V1}/calls`,
    CALLS_INITIATE: `${API_V1}/calls/initiate`,
    CALLS_CURRENT: `${API_V1}/calls/current`,
    CALLS_NEXT_LEAD: `${API_V1}/calls/next-lead`,
    CALLS_NEXT: `${API_V1}/calls/next`,
    CALLS_RECENT: `${API_V1}/calls/recent`,

    // Feedback
    FEEDBACK: `${API_V1}/feedback`,
    FEEDBACK_BY_CALL: (callId: number) => `${API_V1}/feedback/call/${callId}`,

    // Analytics
    ANALYTICS_DASHBOARD: `${API_V1}/analytics/dashboard`,
    ANALYTICS_CALLS_PER_DAY: `${API_V1}/analytics/calls-per-day`,
    ANALYTICS_CONVERSION: `${API_V1}/analytics/conversion-rate`,
    ANALYTICS_PRODUCTIVITY: `${API_V1}/analytics/caller-productivity`,
    ANALYTICS_SENTIMENT: `${API_V1}/analytics/sentiment-analysis`,
    ANALYTICS_TRENDS: `${API_V1}/analytics/trends`,
    ANALYTICS_PERFORMANCE: `${API_V1}/analytics/performance`,
    ANALYTICS_TOP_PERFORMERS: `${API_V1}/analytics/top-performers`,

    // Dashboard
    DASHBOARD_STATS: `${API_V1}/dashboard/stats`,
    DASHBOARD_RECENT_ACTIVITY: `${API_V1}/dashboard/recent-activity`,
}
