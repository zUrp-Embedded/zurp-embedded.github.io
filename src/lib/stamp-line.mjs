// The line of the footer's stamp that dates the build: « 27 DEC 2026 · rev 4218de0 », as a date
// stamp of the 1970s prints it — the day on two digits, the month in short, the year on four. The
// engine gives the day of the build as data, `YYYY-MM-DD` in UTC (zurp-o-matic/build-stamp.mjs), and
// leaves its layout to the site: this is it. The months are texts of content/site.yml and
// content/fr/site.yml (`shell.footer.stamp.months`), never the language data of the machine that
// builds (no Intl): every build writes the same line.
//
// The footer (src/components/v2/Footer.astro) and the guard of dist/ (scripts/check-dist.mjs) write
// the line with the same function, so that they never disagree on its form; the tests hold the form
// itself against lines written by hand (test/languages.test.mjs).

import { buildDate } from '../../zurp-o-matic/build-stamp.mjs';
import { fill } from './content.mjs';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * A day `YYYY-MM-DD` as the stamp writes it: `05 JAN 2027`.
 * @param {string} date
 * @param {readonly string[]} months the twelve months in short, January first
 */
export function stampDate(date, months) {
  if (!Array.isArray(months) || months.length !== 12) throw new Error(`content: \`shell.footer.stamp.months\` of site.yml must list the twelve months, January first (${Array.isArray(months) ? months.length : 'no list'})`);
  const [year, month, day] = date.split('-');
  return `${day} ${months[Number(month) - 1]} ${year}`;
}

/**
 * The line of the stamp in a language of the site: the day of the build, then its rev when the build
 * knows its commit.
 * @param {{ line: string, months: readonly string[] }} stamp `shell.footer.stamp` of siteContent, in that language
 * @param {{ date: string, rev: string | null }} build the day (`YYYY-MM-DD`) and the commit, short (buildStamp)
 */
export const stampLine = (stamp, { date, rev }) => fill(stamp.line, { date: stampDate(date, stamp.months), rev });

/**
 * The lines the stamp of a page built lately may say, for a check run after the build: today's, then
 * yesterday's (a build just before midnight, UTC).
 * @param {{ line: string, months: readonly string[] }} stamp as stampLine's
 * @param {{ rev: string | null, now?: Date }} build the commit, short, and the clock of the check
 */
export const stampLines = (stamp, { rev, now = new Date() }) =>
  [now, new Date(now.getTime() - DAY_MS)].map((day) => stampLine(stamp, { date: buildDate(day), rev }));
