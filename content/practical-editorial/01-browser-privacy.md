# What information does my browser reveal? A practical privacy check

**Revision:** update the existing browser-privacy article rather than publishing a duplicate. Keep its existing slug and publication date; update the modified date.
**Description:** Check the signals a website can see, understand what they mean and decide which privacy settings to change.
**Category:** Digital Safety

A website does not need access to your contacts or photos to learn something about your device. Even before you sign in, your browser may supply information about its language, display and capabilities. Some signals are useful for compatibility; combined with other information they can also contribute to tracking.

## Try it on your own device

Open [Kloptic's browser privacy check](/tools/browser-privacy-checker). It reads selected browser-exposed properties locally. Compare the results in your usual browser and a private window. Record the browser family, viewport, language and time zone. Do not share a screenshot containing values you consider private.

| Signal | What it can indicate | What it does not prove |
|---|---|---|
| Language preference | A preferred language for displaying content | Nationality |
| Time zone | A configured regional time setting | Exact physical location |
| Viewport dimensions | Available space for page layout | Exact device model |
| User agent | Some browser and platform information | A unique identity |
| Cookie availability | Whether the browser reports cookie support | Whether every site can set third-party cookies |

A private window may still show the same values. Private browsing primarily limits some local browsing records; it is not an anonymity service. A website or intermediary may also see your network IP address in ordinary web requests. Our check deliberately does not call an IP lookup service, so its results are not a complete inventory of information a remote server could receive.

## Reduce information you share

1. In browser settings, review third-party cookie and tracking protection options. Names vary by browser.
2. Review site permissions for location, microphone, camera and notifications; revoke permissions no longer needed.
3. Remove extensions you do not recognise or use. Extensions can have broader access than a normal webpage.
4. Avoid installing multiple unusual fingerprinting extensions blindly. A distinctive configuration can sometimes make a browser easier to distinguish.
5. Repeat the check after changing one setting at a time. Record what changed and what did not.

If a site stops working, restore the specific setting only for that site if you trust it. Global changes are not always necessary.

## A practical test sheet

| Comparison | Before | After |
|---|---|---|
| Private window vs ordinary window | Your observation | Your observation |
| Site permissions reviewed | Your observation | Your observation |
| Tracking protection enabled | Your observation | Your observation |

The aim is not to obtain a perfectly blank profile. It is to avoid unnecessary exposure and make deliberate decisions about the sites and permissions you trust.

For more background on fingerprinting, use Mozilla's [browser fingerprinting guidance](https://support.mozilla.org/en-US/kb/firefox-protection-against-fingerprinting).

**Before publishing:** verify the tool in two browsers and add your own dated screenshot, with identifying details hidden. Do not present a hypothetical result as a real test.
