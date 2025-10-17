import { Attachment } from '../models/Attachment';

const escape = (value: string) => value.replace(/\\/g, '\\\\').replace(/\n/g, '\\n');

export const generateAttachmentAvailableIcs = (attachment: Attachment): string => {
  const uid = `${attachment.id}@attachments-demo.local`;
  const timestamp = attachment.updatedAt ?? attachment.createdAt;
  const summary = `Attachment available: ${attachment.fileName}`;
  const description = `An attachment is ready for download. Size: ${Math.round(attachment.size / 1024)} KB.`;

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Attachments Demo//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `SUMMARY:${escape(summary)}`,
    `DESCRIPTION:${escape(description)}`,
    `DTSTAMP:${formatAsIcsDate(new Date(timestamp))}`,
    `DTSTART:${formatAsIcsDate(new Date(timestamp))}`,
    `DTEND:${formatAsIcsDate(new Date(new Date(timestamp).getTime() + 15 * 60 * 1000))}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
};

const pad = (input: number) => input.toString().padStart(2, '0');

const formatAsIcsDate = (date: Date) =>
  `${date.getUTCFullYear()}${pad(date.getUTCMonth() + 1)}${pad(date.getUTCDate())}T${pad(date.getUTCHours())}${pad(
    date.getUTCMinutes()
  )}${pad(date.getUTCSeconds())}Z`;
