# PBQ visual system design

This document records the approved visual system for the nine existing
performance-based questions (PBQs). The change adds one original, clean
technical illustration to every scenario. It improves visual orientation
without changing learning tasks, answer derivation, completion behavior, or
assessment integrity.

> **Decision:** Use original, semi-realistic technical illustrations. Do not use
> certification-provider branding, corporate logos, third-party screenshots, or
> embedded text in any image.

## Scope

The current PBQ templates provide scenario text and interactive controls, but
none includes a managed image element. The implementation adds a responsive
visual panel below each scenario heading and assigns a unique asset to every
lab.

| Track | PBQ | Visual subject |
| --- | --- | --- |
| Security+ | SIEM alert triage | Security analyst workstation with an abstract alert dashboard and a suspicious file indicator. |
| Security+ | Phishing analysis | Security analyst reviewing a suspicious email header beside a safe envelope-and-shield motif. |
| Security+ | Firewall rule review | Network security console with a stylized firewall, protected service zone, and highlighted review path. |
| Network+ | IPv4 subnetting | Clinic network planning board with segmented workstation groups and an abstract subnet grid. |
| Network+ | VLAN troubleshooting | Network rack with a managed switch, color-separated VLAN paths, and a gateway warning indicator. |
| Network+ | ACL review | Router policy review scene with filtered traffic paths and an access-list document motif. |
| A+ | RAM and storage upgrade | Open, generic laptop with visible memory slot and M.2 storage bay. |
| A+ | Windows boot troubleshooting | Generic workstation recovery scene with a boot-state diagnostic panel and recovery USB. |
| A+ | Network connectivity | Generic laptop on managed Wi-Fi with a DHCP lease path and an APIPA warning indicator. |

## Delivery approach

Each illustration is generated as a 16:9 WebP asset. Assets are stored under
the custom `mod_ctfflag` plugin, so each PBQ uses a same-origin, deployable
source rather than an external image URL. The seed process inserts a unique,
server-generated asset URL into the lab HTML. This avoids relative-path errors
when the content is rendered at a Moodle activity route.

The shared visual panel uses a semantic `figure` and `img` with concise,
scenario-specific alternative text. It preserves the surrounding scenario text
and collapses safely when the image is unavailable. A failed image must never
leave a blank card or block a learner from completing the PBQ.

## Visual treatment

The image set uses the platform's navy, gold, and teal palette. Every
illustration has a dark navy technical background, one clear focal point, and
subtle gold or teal state accents. Images contain no words, data values,
interface labels, answer clues, or hidden flag material. This prevents the
visual layer from revealing assessment answers or becoming unreadable on small
screens.

The layout displays each image at full panel width with an aspect ratio of
16:9, rounded corners, and a neutral surface border. It stays above the
interactive controls on wide and narrow screens. The implementation uses
`loading="lazy"` and `decoding="async"` to avoid delaying the first usable
interaction.

## Error handling and accessibility

The client-side image handler adds a safe fallback class when an image fails to
load. The fallback keeps the figure's caption and scenario text visible while
hiding the empty visual surface. Each alternative-text value identifies the
purpose of the image without repeating the task instructions or implying a
correct answer.

## Verification criteria

The change is complete when all nine lab templates contain exactly one unique
managed asset reference, every referenced asset exists, and all asset requests
return an image content type. Visual verification must confirm that each panel
renders above the PBQ controls without clipping or duplicate imagery. Automated
checks must confirm the expected lab-to-asset mapping, image fallback behavior,
and existing interaction behavior.

## Next steps

Create the nine original assets, integrate their server-generated URLs and
accessible markup, then run the module's relevant unit and browser tests before
submitting the change for review.
