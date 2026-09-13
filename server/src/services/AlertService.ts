// ============================================================
// SentinelCyber — Alert Dispatch Service
// Simulates multi-channel notification dispatch using async
// ============================================================

import { v4 as uuidv4 } from 'uuid';
import db from '../config/database';
import { Alert, AlertTriggerRequest, AlertTriggerResponse, ChannelType } from '../models/types';

export class AlertService {
  /**
   * Triggers alert dispatch across multiple channels concurrently.
   * Uses Promise.allSettled for fault-tolerant multi-channel delivery.
   */
  async triggerAlert(
    request: AlertTriggerRequest,
    triggeredByUserId: string
  ): Promise<AlertTriggerResponse> {
    const { hotspotId, channels, message } = request;

    // Verify hotspot exists
    const hotspot = db.getHotspotById(hotspotId);
    if (!hotspot) {
      throw new Error(`Hotspot ${hotspotId} not found.`);
    }

    const alertId = `alt-${uuidv4().slice(0, 8)}`;

    // Dispatch across all channels concurrently
    const dispatchResults = await Promise.allSettled(
      channels.map((channel) => this.dispatchToChannel(channel, hotspot.locationName, message))
    );

    const dispatches = channels.map((channel, idx) => {
      const result = dispatchResults[idx];
      return {
        channel,
        success: result.status === 'fulfilled',
        timestamp: new Date().toISOString(),
      };
    });

    const allSucceeded = dispatches.every((d) => d.success);

    // Persist alert record
    const alert: Alert = {
      id: alertId,
      hotspotId,
      triggeredBy: triggeredByUserId,
      channelsDispatched: channels,
      dispatchStatus: allSucceeded ? 'DISPATCHED' : 'PENDING',
      dispatchResponse: Object.fromEntries(
        dispatches.map((d) => [d.channel, { delivered: d.success, timestamp: d.timestamp }])
      ),
      createdAt: new Date().toISOString(),
    };

    db.addAlert(alert);

    console.log(`[ALERT] Alert ${alertId} dispatched via ${channels.join(', ')} for hotspot ${hotspot.locationName}`);
    dispatches.forEach((d) => {
      console.log(`        → ${d.channel}: ${d.success ? '✓ Delivered' : '✗ Failed'} at ${d.timestamp}`);
    });

    return {
      alertId,
      status: alert.dispatchStatus,
      dispatches,
    };
  }

  /**
   * Simulates channel-specific notification dispatch.
   * In production, replace with actual SMS/Email/Push integrations.
   */
  private async dispatchToChannel(
    channel: ChannelType,
    locationName: string,
    customMessage?: string
  ): Promise<{ channel: ChannelType; deliveredAt: string }> {
    // Simulate network latency (100-500ms per channel)
    const delay = 100 + Math.random() * 400;
    await new Promise((resolve) => setTimeout(resolve, delay));

    // Simulate 95% success rate
    if (Math.random() < 0.05) {
      throw new Error(`Channel ${channel} temporarily unavailable`);
    }

    const message = customMessage || `[SentinelCyber ALERT] High-risk cash-out predicted at ${locationName}. Immediate patrol deployment recommended.`;

    switch (channel) {
      case 'SMS':
        console.log(`  [SMS] Sending to local police station: "${message.substring(0, 80)}..."`);
        break;
      case 'EMAIL':
        console.log(`  [EMAIL] Dispatching to nodal officers: "${message.substring(0, 80)}..."`);
        break;
      case 'DASHBOARD_PUSH':
        console.log(`  [PUSH] Broadcasting to active dashboard sessions`);
        break;
    }

    return {
      channel,
      deliveredAt: new Date().toISOString(),
    };
  }

  /**
   * Get all alerts for display.
   */
  getAlerts(): Alert[] {
    return db.getAlerts();
  }
}

export const alertService = new AlertService();
