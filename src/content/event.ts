import type { NextEvent } from './types';

/**
 * One next-event record drives every ticket button on the site (spec 6.4).
 * Needs VIBE: confirm this event is current and supply its date and venue.
 * Set `active` to false (or let `date` pass) and every Tickets button and the strip disappear.
 */
export const nextEvent: NextEvent = {
  active: true,
  name: 'Producers Day Show',
  subtitle: 'Disciples of Sgidongo Edition',
  date: undefined,
  venue: undefined,
  ticketUrl: 'https://www.quicket.co.za/events/398956-producers-day-show-disciples-of-sgidongo-edition/',
};
