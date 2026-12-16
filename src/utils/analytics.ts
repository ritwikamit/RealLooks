export type AnalyticsEventName =
  | 'appointment_click'
  | 'appointment_submit'
  | 'whatsapp_click'
  | 'phone_click'
  | 'directions_click'
  | 'services_view'
  | 'pricing_view'
  | 'review_link_click'
  | 'social_profile_click';

export function trackEvent(
  eventName: AnalyticsEventName,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as {
    gtag?: (cmd: string, name: string, params?: Record<string, unknown>) => void;
  };
  if (typeof w.gtag === 'function') {
    w.gtag('event', eventName, params);
  }
}
