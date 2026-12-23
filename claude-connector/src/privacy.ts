/** The privacy note, served at /privacy and as the applyo://privacy resource. Keep PRIVACY.md in step. */
export const PRIVACY_MD = `# Applyo connector: privacy note

Last updated: 23 December 2026

Applyo is a free, open-source job-search helper made by Praveen Muralidharan. This note covers the Applyo connector for Claude.

## What happens to your résumé and job posts

- When Claude uses an Applyo tool, it sends the text it needs (for example your résumé and a job post) to the Applyo server.
- The server works on that text in memory, sends the answer straight back, and then forgets it.
- **Nothing is stored.** There is no database, no file storage and no account. The Word files it builds are made in memory and sent back in the same reply.
- **Nothing is logged.** The server code never writes your text to logs, and request logging is turned off in the hosting settings.
- **Nothing is shared or sold.** No analytics, no ads, no trackers, and no calls to any other service. The server never contacts job sites, employers or AI models.
- **Nothing is applied for.** Applyo never submits an application or sends a message for you. You always tap Submit on the employer's own site.

## What the host can see

The server runs on Cloudflare Workers. Like any web host, Cloudflare handles the network traffic and may keep basic technical records (such as IP addresses and timings) for security and abuse prevention, under its own privacy policy: https://www.cloudflare.com/privacypolicy/

## What Claude keeps

Your chat with Claude, including anything Claude sends to or gets back from Applyo, is kept by Claude under Anthropic's privacy policy and your Claude settings, not by Applyo.

## Check it yourself

The full source code is public under the MIT licence: https://github.com/praveenmnair/applyo. You can read exactly what the server does, or run your own copy.

## Questions

Open an issue on the GitHub repository above.
`;
