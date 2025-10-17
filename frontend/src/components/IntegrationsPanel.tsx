import React, { useEffect, useState } from 'react';
import { fetchWebhookSubscriptions, registerWebhook, removeWebhook } from '../api/client';

interface WebhookSubscription {
  id: string;
  url: string;
  eventTypes: string[];
  createdAt: string;
}

const IntegrationsPanel: React.FC = () => {
  const [webhooks, setWebhooks] = useState<WebhookSubscription[]>([]);
  const [url, setUrl] = useState('');
  const [selectedEvents, setSelectedEvents] = useState<string[]>(['attachment.available']);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const response = await fetchWebhookSubscriptions();
      setWebhooks(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load webhooks');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleEvent = (event: string) => {
    setSelectedEvents((current) =>
      current.includes(event) ? current.filter((item) => item !== event) : [...current, event]
    );
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (selectedEvents.length === 0) {
      setError('Select at least one event to subscribe to.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await registerWebhook({ url, eventTypes: selectedEvents });
      setUrl('');
      setSelectedEvents(['attachment.available']);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to register webhook');
    } finally {
      setIsLoading(false);
    }
  };

  const onRemove = async (id: string) => {
    await removeWebhook(id);
    await load();
  };

  return (
    <section className="integrations">
      <header>
        <h2>Integrations</h2>
        <p>Wire attachments into your automation stack via webhooks or calendar exports.</p>
      </header>

      <form onSubmit={onSubmit} className="webhook-form">
        <label>
          Webhook URL
          <input
            type="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://hooks.zapier.com/..."
            required
          />
        </label>

        <fieldset>
          <legend>Events</legend>
          {['attachment.created', 'attachment.available', 'attachment.deleted'].map((event) => (
            <label key={event} className="checkbox">
              <input
                type="checkbox"
                checked={selectedEvents.includes(event)}
                onChange={() => toggleEvent(event)}
              />
              <span>{event}</span>
            </label>
          ))}
        </fieldset>

        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Registering…' : 'Register webhook'}
        </button>
      </form>

      {error && <p className="error">{error}</p>}

      {webhooks.length > 0 && (
        <div className="webhook-list">
          {webhooks.map((webhook) => (
            <article key={webhook.id}>
              <header>
                <h3>{webhook.url}</h3>
                <button type="button" onClick={() => onRemove(webhook.id)}>
                  Remove
                </button>
              </header>
              <p>Events: {webhook.eventTypes.join(', ')}</p>
              <small>Created at: {new Date(webhook.createdAt).toLocaleString()}</small>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default IntegrationsPanel;
