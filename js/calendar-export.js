/**
 * QueueLess – Appointment Calendar (.ics) Exporter
 * Generates an RFC 5545 .ics file so customers can save their booking
 * to Google Calendar, Outlook, or Apple Calendar.
 */

window.QLCalendar = (function () {
  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function parseSlotToDate(dateStr, slotLabel) {
    const [y, m, d] = String(dateStr || '').split('-').map(Number);
    const match = String(slotLabel || '10:00 AM').trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
    let hour = match ? Number(match[1]) : 10;
    const minute = match ? Number(match[2]) : 0;
    const ampm = match ? match[3].toUpperCase() : 'AM';
    if (ampm === 'PM' && hour !== 12) hour += 12;
    if (ampm === 'AM' && hour === 12) hour = 0;
    return new Date(y, (m || 1) - 1, d || 1, hour, minute, 0);
  }

  function toICSDate(dt) {
    return (
      dt.getFullYear() +
      pad(dt.getMonth() + 1) +
      pad(dt.getDate()) +
      'T' +
      pad(dt.getHours()) +
      pad(dt.getMinutes()) +
      '00'
    );
  }

  function escapeICS(str) {
    return String(str || '').replace(/([,;\\])/g, '\\$1').replace(/\r?\n/g, '\\n');
  }

  function download({ token, serviceName, centreName, address, date, slot, durationMins = 15 }) {
    const start = parseSlotToDate(date, slot);
    const end = new Date(start.getTime() + durationMins * 60 * 1000);
    const now = toICSDate(new Date());
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//QueueLess//Smart Appointment System//EN',
      'BEGIN:VEVENT',
      `UID:${token}-${date}@queueless.app`,
      `DTSTAMP:${now}`,
      `DTSTART:${toICSDate(start)}`,
      `DTEND:${toICSDate(end)}`,
      `SUMMARY:${escapeICS(`QueueLess Token ${token} – ${serviceName}`)}`,
      `LOCATION:${escapeICS(`${centreName}${address ? ', ' + address : ''}`)}`,
      `DESCRIPTION:${escapeICS(`Digital Token: ${token}\\nService: ${serviceName}\\nCentre: ${centreName}`)}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `queueless-${token}.ics`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return { download, parseSlotToDate, toICSDate };
})();
