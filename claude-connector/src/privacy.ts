/** The privacy note, served at /privacy and as the applyo://privacy resource. Keep PRIVACY.md in step. */
export const PRIVACY_MD = `# Applyo connector: privacy note

Last updated: 26 December 2026

Applyo is a free, open-source job-search helper made by Praveen Muralidharan. This note covers the Applyo connector for Claude.

## What happens to your résumé and job posts

- When Claude uses an Applyo tool, it sends the text it needs (for example your résumé and a job post) to the Applyo server.
- The server works on that text in memory, sends the answer straight back, and then forgets it.
- **Nothing is stored.** There is no database, no file storage and no account. The Word files it builds are made in memory and sent back in the same reply.
- **Nothing is logged.** The server code never writes your text to logs, and request logging is turned off in the hosting settings.
- **Nothing is shared or sold.** No analytics, no ads, no trackers. The connector tools never contact job sites, employers or AI models.
- **Nothing is applied for.** Applyo never submits an application or sends a message for you. You always tap Submit on the employer's own site.

## The web app's job-link reader

The Applyo web app can ask this server to read a job link for you (the address \`/read-job\`).

- **Only the job link is sent.** Your résumé, profile and details never leave your device for this.
- The server opens that one public job page, takes out the job's details (title, company, place, salary and description), sends them back to your browser and forgets them. Nothing is stored or logged.
- It identifies itself honestly as \`ApplyoJobReader\` and follows each site's robots.txt rules. It never signs in, so jobs that need a sign-in (such as LinkedIn) are not read; Applyo then asks you to paste the job text instead.
- It only answers Applyo's own pages, and only for ordinary public web addresses.

## What the host can see

The server runs on Cloudflare Workers. Like any web host, Cloudflare handles the network traffic and may keep basic technical records (such as IP addresses and timings) for security and abuse prevention, under its own privacy policy: https://www.cloudflare.com/privacypolicy/

## What Claude keeps

Your chat with Claude, including anything Claude sends to or gets back from Applyo, is kept by Claude under Anthropic's privacy policy and your Claude settings, not by Applyo.

## Check it yourself

The full source code is public under the MIT licence: https://github.com/praveenmnair/applyo. You can read exactly what the server does, or run your own copy.

## Questions

Open an issue on the GitHub repository above.
`;
