# Returnjar UI source

Files are listed by their repository paths. Copy each code block into its matching file. Keep the existing PNG assets in assets/ and rebuild the generated dashboard bundle with npm run build.

## index.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f5f0">
  <meta name="description" content="Track shopping returns from deadline to refund.">
  <link rel="icon" type="image/png" href="assets/returnsjar-mark.png">
  <link rel="stylesheet" href="styles.css?v=33">
  <title>returnsjar</title>
  <script type="module" src="app.js?v=30"></script>
</head>
<body>
  <header class="site-header">
    <div class="shell header-content">
      <a class="brand" href="./"><img class="brand-mark" src="assets/returnsjar-mark.png" alt="" width="36" height="36"> returnsjar</a>
      <div class="header-actions">
        <a class="text-button" href="account.html" id="sign-in" hidden>Sign in</a>
        <button class="text-button" type="button" id="sign-out" hidden>Sign out</button>
        <button class="button primary" type="button" data-add disabled><span aria-hidden="true">+</span> Add return</button>
      </div>
    </div>
  </header>

  <main class="shell">
    <section class="intro" aria-labelledby="main-heading">
      <h1 id="main-heading">Get your money back</h1>
      <p class="return-summary">Every dollar counts, and every return makes room. Track your deadlines and refunds in one place.</p>
      <p class="return-summary" id="return-summary" aria-live="polite"></p>
      <div class="intro-links">
        <a class="text-button" href="return-policies.html" data-return-policy aria-haspopup="dialog">Return policies</a>
        <a class="text-button" href="about.html">About returnsjar</a>
      </div>
    </section>

    <section class="empty guest-gate" aria-labelledby="guest-heading" id="guest-gate" hidden>
      <h2 id="guest-heading">Sign in to see your returns</h2>
      <p id="guest-copy">Add a return as a guest and save it here until you’re ready to sign in.</p>
      <a class="button primary" href="account.html" id="guest-sign-in">Sign in</a>
    </section>

    <section class="guest-claim" id="guest-claim" aria-labelledby="claim-heading" hidden>
      <div>
        <h2 id="claim-heading">Returns saved on this device</h2>
        <p id="claim-copy"></p>
      </div>
      <button class="button secondary" id="claim-returns" type="button">Save to my account</button>
    </section>

    <section class="workspace" aria-label="Returns" id="account-returns" hidden>
      <div class="dashboard-tools">
        <a class="button secondary" href="email-imports.html">Review emails</a>
      </div>
      <div class="return-controls">
        <nav class="filters" aria-label="Filter by return status">
          <button type="button" data-filter="open" aria-pressed="true">To return <span aria-hidden="true"></span></button>
          <button type="button" data-filter="sent" aria-pressed="false">Refund pending <span aria-hidden="true"></span></button>
          <button type="button" data-filter="done" aria-pressed="false">Completed <span aria-hidden="true"></span></button>
        </nav>
        <div class="return-view-controls">
          <div class="return-select">
            <label for="return-platform">Platform</label>
            <select id="return-platform">
              <option value="">All platforms</option>
            </select>
          </div>
          <div class="return-select">
            <label for="return-sort">Sort by</label>
            <select id="return-sort">
              <option value="default">Default</option>
              <option value="platform">Platform A–Z</option>
            </select>
          </div>
        </div>
      </div>
      <div id="return-list"></div>
    </section>

    <footer class="dashboard-footer" id="dashboard-footer" hidden>
      <span class="storage-label"><span aria-hidden="true"></span> <span id="storage-text"></span></span>
    </footer>
    <p id="message" role="status" aria-live="polite"></p>
  </main>

  <dialog id="return-dialog" aria-labelledby="dialog-title">
    <form id="return-form">
      <div class="dialog-header">
        <h2 id="dialog-title">Add return</h2>
        <button class="icon-button" type="button" id="close-dialog" aria-label="Close">×</button>
      </div>

      <div class="entry-methods" aria-label="How to add a return">
        <button type="button" id="choose-paste" aria-pressed="true" aria-controls="paste-panel">From email</button>
        <button type="button" id="choose-manual" aria-pressed="false" aria-controls="edit-panel">Enter manually</button>
      </div>

      <div class="entry-panel" id="paste-panel">
        <a id="find-mail" class="button primary" target="_blank" rel="noopener noreferrer" hidden><span id="find-mail-label">Find return in email</span> <span aria-hidden="true">↗</span></a>
        <p id="email-next-note" class="field-note" hidden>Find the email in Gmail, then come back here to add it.</p>
        <p id="email-search-error" class="field-note" role="status" hidden></p>
        <section class="email-handoff" id="gmail-handoff" aria-labelledby="gmail-handoff-title" hidden>
          <h3 id="gmail-handoff-title">Add the emails you found</h3>
          <p class="field-note" id="gmail-handoff-text"></p>
          <button type="button" class="button primary" id="choose-found-emails" hidden>Choose email files</button>
          <input id="found-email-files" type="file" accept=".eml,message/rfc822" multiple hidden>
          <button type="button" class="button secondary" id="paste-found-email" hidden>Paste confirmation</button>
          <p id="found-email-status" class="field-note" role="status"></p>
        </section>
        <details class="email-options" id="email-search-options">
          <summary>Search options <span id="email-search-scope">Last 30 days</span></summary>
          <div class="fields email-search-fields">
            <fieldset id="email-search-period">
              <legend>Look back</legend>
              <div class="email-period-options">
                <label><input type="radio" name="email-age" value="30" checked><span>30 days</span></label>
                <label><input type="radio" name="email-age" value="60"><span>60 days</span></label>
              </div>
            </fieldset>
            <div>
              <label for="email-platform">Retailer</label>
              <select id="email-platform">
                <option value="">All retailers</option>
              </select>
            </div>
          </div>
        </details>
        <div id="quick-forward" hidden>
          <p class="field-note">Find return in email also copies your private address. In desktop Gmail, select the emails and choose <strong>More → Forward as attachment</strong>. Send them to the copied address. Up to 2 MB per batch.</p>
          <p id="forward-copy-status" class="field-note" role="status"></p>
          <details id="forward-options" class="email-options">
            <summary>Forwarding address and settings</summary>
            <label for="quick-forward-address">Your private forwarding address</label>
            <div class="forward-address-row">
              <input id="quick-forward-address" type="text" readonly>
              <button id="copy-forward-address" class="button secondary" type="button">Copy</button>
            </div>
            <div class="email-entry-actions">
              <a id="gmail-draft" class="text-button" target="_blank" rel="noopener noreferrer">Open Gmail draft <span aria-hidden="true">↗</span></a>
              <a id="set-up-return-forwarding" class="text-button" href="gmail-forwarding.html">Set up automatic forwarding</a>
            </div>
            <p class="field-note">The draft is addressed to your private returnsjar inbox. Attach the return emails, then send when ready.</p>
          </details>
        </div>
        <div class="email-entry-actions">
          <a id="upload-return-email" class="text-button" href="email-imports.html#email-upload" hidden>Upload email files</a>
          <a id="review-return-email" class="text-button" href="email-imports.html" hidden>Review emails</a>
        </div>
        <p id="forward-arrival-status" class="field-note" role="status"></p>
        <button class="file-drop" id="screenshot-drop" type="button" hidden>
          Drop a screenshot here <span>or choose an image</span>
        </button>
        <input id="screenshot-files" type="file" accept="image/png,image/jpeg" multiple hidden>
        <p id="screenshot-status" class="field-note" role="status"></p>
        <details id="paste-options" class="email-options" open>
          <summary>Paste a return confirmation</summary>
          <textarea id="confirmation" rows="4" maxlength="12000" aria-label="Return confirmation" placeholder="eBay · Order #12-12345-12345&#10;Item: Running shoes&#10;Ship by Jan 12, 2027"></textarea>
          <p class="field-note" id="paste-note" role="alert"></p>
          <div class="dialog-footer">
            <button class="button primary" id="parse" type="button">Fill details</button>
          </div>
        </details>
      </div>

      <div class="entry-panel" id="edit-panel" hidden>
        <p class="field-note" id="import-note" aria-live="polite"></p>
        <div class="manual-layout">
        <div class="fields">
          <label class="retailer-picker">Retailer
            <select name="retailer" size="10">
              <option value="" hidden disabled selected>Choose retailer</option>
              <option>Amazon</option><option>Best Buy</option><option>Costco</option><option>eBay</option>
              <option>The Home Depot</option><option>Kohl's</option><option>Macy's</option><option>Target</option>
              <option>Walmart</option><option>Other</option>
            </select>
          </label>
          <label id="other-label" hidden>Store name <input name="other" maxlength="70"></label>
          <div class="field-pair">
            <label>Item name <input name="item" maxlength="100" placeholder="e.g. Running shoes" aria-describedby="item-note"></label>
            <label>Order or item ID <input name="reference" maxlength="100" placeholder="e.g. 12-12345-12345" spellcheck="false" aria-describedby="item-note"></label>
          </div>
          <p class="field-note" id="item-note">Enter an item name or an ID.</p>
          <a id="entry-policy" class="text-button" href="return-policies.html" data-return-policy aria-haspopup="dialog" hidden>Check retailer return policy</a>
        </div>

        <section class="deadline-controls" aria-labelledby="deadline-heading">
            <h3 id="deadline-heading">Deadline <span class="optional">(optional)</span></h3>
            <label>Date <input id="return-deadline" name="deadline" type="date"></label>
            <fieldset class="deadline-actions">
              <legend>Action</legend>
              <label><input type="radio" name="action" value="return" checked> Return by</label>
              <label><input type="radio" name="action" value="start"> Start return by</label>
              <label><input type="radio" name="action" value="ship"> Ship by</label>
              <label><input type="radio" name="action" value="drop"> Drop off by</label>
            </fieldset>
            <div id="deadline-calendar">
              <div class="calendar-nav">
                <button class="button secondary" type="button" data-month="-1" aria-label="Previous month">‹</button>
                <button class="button secondary" type="button" id="calendar-today">Current month</button>
                <button class="button secondary" type="button" data-month="1" aria-label="Next month">›</button>
              </div>
              <div class="calendar-months" aria-live="polite"></div>
            </div>
        </section>
        </div>

        <p class="form-error" id="form-error" role="alert"></p>
        <div class="dialog-footer">
          <button class="button primary" type="submit">Save return</button>
        </div>
      </div>
    </form>
  </dialog>
</body>
</html>
````

## styles.css

````css
:root {
  color-scheme: light;
  --paper: #f4f5f0;
  --surface: #fff;
  --ink: #172820;
  --quiet: #536259;
  --line: #dce3da;
  --forest: #20513c;
  --forest-dark: #143c2b;
  --mint: #e8f0e8;
  --orange: #83421f;
  --peach: #faeddf;
  font: 400 16px/1.5 "Avenir Next", system-ui, sans-serif;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
body { margin: 0; background: var(--paper); color: var(--ink); }
button, input, select, textarea { font: inherit; }
button, summary { cursor: pointer; }
a { color: var(--forest); }
:focus-visible { outline: 3px solid #408767; outline-offset: 3px; }
h1, h2, h3, p { margin: 0; }
.shell { width: min(100% - 32px, 768px); margin-inline: auto; }
.site-header { background: var(--surface); border-bottom: 1px solid var(--line); }
.header-content { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 70px; padding-block: 9px; }
.brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; font-weight: 750; letter-spacing: -.035em; font-size: 1.2rem; }
.brand-mark { display: block; flex: none; width: 36px; height: 36px; }
.button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; padding: 8px 13px; border: 1px solid transparent; border-radius: 8px; font-size: .875rem; font-weight: 700; text-align: center; text-decoration: none; }
.primary { background: var(--forest); color: white; }
.primary:hover { background: var(--forest-dark); }
.secondary { background: var(--surface); border-color: var(--line); color: var(--forest); }
.secondary:hover { background: var(--mint); }
.account-header { column-gap: 8px; }
.account-header .text-button { margin-inline-start: auto; }
.about-link { display: inline-grid; place-items: center; flex: 0 0 44px; height: 44px; border-radius: 8px; color: var(--forest); }
.about-link:hover, .about-link:focus-visible { background: var(--mint); }
.header-actions { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; justify-content: flex-end; }
.header-actions .text-button { text-decoration: none; }
.header-actions .button span { font-size: 1.17rem; line-height: 1; }
.intro { padding: clamp(26px, 5vw, 50px) 0 20px; }
h1 { font: 500 clamp(2.1rem, 6vw, 3.6rem)/1.06 Georgia, serif; letter-spacing: -.055em; }
.return-summary { margin-top: 8px; color: var(--quiet); font-size: .9rem; }
.about-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 8px; margin-top: 16px; }
.intro-links { display: flex; flex-wrap: wrap; gap: 4px 8px; margin-inline-start: -8px; }
.policy-grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 265px), 1fr)); }
.policy-card { display: flex; flex-direction: column; align-items: flex-start; gap: 7px; margin: 0; scroll-margin-top: 12px; }
.policy-card:target { border-color: var(--forest); }
.policy-card h2 { font-size: 1.125rem; }
.policy-card p { color: var(--quiet); font-size: .875rem; }
.policy-card .text-button { margin-top: auto; margin-inline-start: -8px; }
.policy-reviewed { margin: 14px 0 24px; }
.about-steps { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin: 12px 0 18px; padding: 0; list-style: none; }
.about-steps .return-card { margin: 0; }
.about-steps h3 { font-size: 1.0625rem; margin-bottom: 5px; }
.about-steps p, .about-account { color: var(--quiet); font-size: .875rem; }
.about-account { margin-bottom: 26px; }
.return-summary:empty, .form-error:empty, .field-note:empty { display: none; }
.dashboard-tools, .import-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 10px; }
.dashboard-tools { margin-bottom: 12px; }
.mail-workspace { margin-bottom: 28px; }
.import-toolbar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 4px 10px; margin-bottom: 10px; padding: 6px 10px 6px 14px; border-radius: 12px; background: var(--mint); }
.import-card { padding-bottom: 0; }
.import-card:has([data-select-import]:checked) { border-color: #82a38e; }
.import-card h2 { font-size: 1.2rem; line-height: 1.22; overflow-wrap: anywhere; }
.import-heading { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: 5px; }
.import-retailer { margin-bottom: 2px; color: var(--forest); font-size: .8125rem; font-weight: 700; overflow-wrap: anywhere; }
.import-order { margin-top: 3px; }
.import-choice { display: grid; place-items: center; min-width: 44px; min-height: 44px; cursor: pointer; }
.import-choice:has(:disabled) { cursor: default; }
.import-facts { display: flex; flex-wrap: wrap; gap: 2px 16px; margin-top: 9px; color: var(--quiet); font-size: .875rem; }
.import-refund { color: var(--forest); font-weight: 700; }
.import-refund:empty { display: none; }
.import-edit { margin-top: 9px; border-top: 1px solid var(--line); }
.import-edit summary, .import-upload summary { min-height: 44px; padding-block: 11px; color: var(--forest); font-weight: 700; font-size: .875rem; }
.import-review-form { padding-bottom: 12px; }
.import-upload { margin-top: 16px; padding-block: 0; }
.import-upload form { padding-bottom: 12px; }
.import-upload input { margin-block: 4px; }
.import-upload input::file-selector-button { margin-right: 8px; }
.import-actions { margin-top: 8px; }
#mail-status:not(:empty), #import-access { margin-block: 12px; color: var(--forest); }
.import-card .deadline-fields { margin: 0; }
.return-controls { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 6px 12px; margin-bottom: 14px; border-bottom: 1px solid var(--line); }
.filters { display: flex; min-width: 0; gap: 2px; overflow-x: auto; scrollbar-width: none; }
.filters::-webkit-scrollbar { display: none; }
.return-view-controls { display: flex; align-items: center; flex-wrap: wrap; gap: 2px 12px; }
.return-select { display: flex; align-items: center; gap: 6px; color: var(--quiet); font-size: .8125rem; white-space: nowrap; }
.return-select select { width: auto; padding-block: 4px; background: transparent; border-color: transparent; font-size: .875rem; }
#return-platform { max-width: 9.5rem; text-overflow: ellipsis; }
.filters button { display: flex; flex: 0 0 auto; align-items: center; justify-content: center; gap: 7px; min-height: 46px; padding: 5px clamp(8px, 1.7vw, 15px); border: 0; border-bottom: 2px solid transparent; border-radius: 8px 8px 0 0; background: transparent; color: var(--quiet); font-size: .84375rem; white-space: nowrap; }
.filters button:hover:not([aria-pressed="true"]) { background: var(--mint); }
.filters button[aria-pressed="true"] { border-bottom-color: var(--forest); color: var(--forest); font-weight: 750; }
.filters button span { display: inline-flex; align-items: center; justify-content: center; min-width: 1.35rem; height: 1.35rem; padding-inline: 5px; border-radius: 999px; background: #e8ece5; color: var(--quiet); font-size: .72rem; font-variant-numeric: tabular-nums; text-align: center; }
.filters button[aria-pressed="true"] span { background: var(--mint); color: var(--forest); }
.empty { padding: 38px 16px; text-align: center; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; }
.empty h3 { overflow-wrap: anywhere; }
.empty p { color: var(--quiet); margin: 5px auto 14px; }
.guest-gate h2, .guest-claim h2 { font-size: 1.125rem; }
.guest-claim { display: flex; justify-content: space-between; align-items: center; gap: 10px 15px; flex-wrap: wrap; margin-bottom: 14px; padding: 13px 15px; background: var(--mint); border: 1px solid var(--line); border-radius: 10px; }
.guest-claim p { color: var(--quiet); font-size: .875rem; }
.return-card { margin-bottom: 10px; padding: 15px clamp(11px, 3vw, 19px); background: var(--surface); border: 1px solid var(--line); border-radius: 12px; }
.return-head, .return-identity, .return-footer, .return-actions, .dialog-header, .dialog-footer { display: flex; align-items: center; gap: 10px; }
.return-head { justify-content: space-between; align-items: flex-start; }
.return-identity { min-width: 0; }
.return-identity > div { min-width: 0; }
.retailer-icon { position: relative; display: grid; place-items: center; flex: 0 0 43px; width: 43px; height: 43px; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: var(--mint); color: var(--forest); font-size: .95rem; font-weight: 750; }
.retailer-icon img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.return-head h3 { font-size: 1.0625rem; line-height: 1.25; overflow-wrap: anywhere; }
.return-meta, .field-note, .optional { color: var(--quiet); font-size: .8125rem; overflow-wrap: anywhere; }
.return-meta { margin-top: 2px; }
.refund-estimate { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; margin-top: 5px; color: var(--forest); font-size: .8125rem; font-weight: 700; }
.value-badge { padding: 2px 6px; border-radius: 5px; background: var(--mint); font-size: .75rem; }
.return-badge { flex-shrink: 0; padding: 4px 8px; border-radius: 6px; background: var(--mint); color: var(--forest); font-size: .75rem; font-weight: 700; }
.return-badge.urgent { background: var(--peach); color: var(--orange); }
.return-timeline { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); margin: 13px 0 0; padding: 11px 12px; list-style: none; background: #f7f8f4; border-radius: 8px; }
.timeline-step { position: relative; min-width: 0; padding-inline-end: 7px; font-size: .8125rem; overflow-wrap: anywhere; }
.timeline-step::before { content: ''; display: block; width: 11px; height: 11px; box-sizing: border-box; margin-bottom: 5px; border: 2px solid #8c9c90; border-radius: 50%; }
.timeline-step:not(:last-child)::after { content: ''; position: absolute; inset: 5px -1px auto 13px; border-top: 1px solid #c6d3c8; }
.timeline-step.current::before { border-color: var(--forest); background: var(--forest); box-shadow: inset 0 0 0 2px #f7f8f4; }
.timeline-step.complete::before { border-color: var(--forest); background: var(--forest); }
.timeline-step.complete::after { border-color: #55846b; }
.timeline-step strong, .timeline-step span, .timeline-step time { display: block; }
.timeline-step span, .timeline-step time { color: var(--quiet); font-size: .78rem; }
.timeline-step.current strong, .timeline-step.current time { color: var(--forest); }
.return-footer { justify-content: space-between; align-items: flex-start; gap: 4px; margin-top: 10px; }
.return-actions { flex-wrap: wrap; gap: 6px; }
.text-button, .card-options summary, .return-activity summary { display: inline-flex; align-items: center; min-height: 44px; padding: 6px 8px; border: 0; border-radius: 6px; background: transparent; color: var(--forest); font-size: .8125rem; font-weight: 700; }
.text-button:hover, .card-options summary:hover, .return-activity summary:hover { text-decoration: underline; }
.card-options { position: relative; flex-shrink: 0; }
.card-options summary::-webkit-details-marker, .return-activity summary::-webkit-details-marker { display: none; }
.card-options summary::after { content: '⌄'; margin-inline-start: 5px; font-size: 1rem; }
.option-list { position: absolute; z-index: 2; top: 100%; right: 0; display: grid; min-width: 164px; max-width: 260px; padding: 4px; background: var(--surface); border: 1px solid var(--line); border-radius: 8px; box-shadow: 0 6px 18px #17282016; }
.option-list > * { padding: 6px 10px; text-align: start; white-space: nowrap; text-decoration: none; }
.option-list > *:hover { background: var(--mint); }
.return-activity { font-size: .8125rem; }
.return-activity summary { padding-inline: 0; }
.return-activity ol { margin: 0 0 6px; padding-inline-start: 20px; }
.return-activity li { padding-block: 3px; }
.return-activity time { margin-inline-start: 7px; color: var(--quiet); white-space: nowrap; }
.dashboard-footer { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 4px 12px; margin-top: 13px; }
.storage-label { display: inline-flex; align-items: center; gap: 7px; color: var(--quiet); font-size: .8rem; }
.storage-label [aria-hidden] { width: 7px; height: 7px; border-radius: 50%; background: #4a8062; }
#message { min-height: 24px; margin-bottom: 16px; color: var(--forest); font-size: .875rem; }
dialog { width: min(500px, calc(100% - 20px)); max-height: calc(100% - 20px); padding: clamp(15px, 4vw, 23px); border: 1px solid var(--line); border-radius: 14px; color: var(--ink); background: var(--surface); }
dialog::backdrop { background: #16291f80; }
#policy-dialog { width: min(640px, calc(100% - 20px)); }
#policy-note, #policy-status { margin-block: 7px 12px; }
#policy-content > .policy-card { padding-inline: 0; border: 0; }
.dialog-header { justify-content: space-between; }
.dialog-header h2 { font-size: 1.375rem; letter-spacing: -.03em; }
.icon-button { min-width: 44px; min-height: 44px; border: 1px solid var(--line); border-radius: 8px; background: transparent; color: var(--ink); font-size: 1.28rem; }
.entry-methods { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; margin: 13px 0; padding: 4px; background: var(--paper); border-radius: 9px; }
.entry-methods button { min-height: 44px; border: 1px solid transparent; border-radius: 7px; background: transparent; color: var(--quiet); font-size: .875rem; }
.entry-methods button[aria-pressed="true"] { border-color: var(--line); background: var(--surface); color: var(--forest); font-weight: 750; }
.entry-panel label { display: block; font-size: .875rem; font-weight: 700; }
.entry-panel .field-note { margin-block: 5px; }
.entry-panel label > input, .entry-panel label > select, #confirmation { margin-top: 4px; }
input, select, textarea { display: block; width: 100%; min-width: 0; min-height: 44px; padding: 7px 9px; border: 1px solid #bdcbbf; border-radius: 8px; background: var(--surface); color: var(--ink); font-size: 1rem; }
textarea { resize: vertical; }
.fields, .field-pair { display: grid; gap: 9px; }
.field-pair { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.deadline-fields { margin-block: 11px; border: 1px solid var(--line); border-radius: 8px; padding: 0 9px; }
.deadline-fields summary { min-height: 44px; padding-block: 10px; color: var(--forest); font-size: .875rem; font-weight: 700; }
.deadline-fields .field-pair { padding-bottom: 10px; }
.manual-layout { display: grid; grid-template-columns: minmax(230px, 1fr) minmax(0, 2.35fr); align-items: start; gap: clamp(12px, 2vw, 22px); }
#return-dialog:has(#edit-panel:not([hidden])) { width: min(1080px, calc(100% - 20px)); }
.retailer-picker option { padding: 4px 7px; }
.deadline-controls { display: grid; gap: 8px; padding: 10px; border: 1px solid var(--line); border-radius: 8px; }
.deadline-controls h3 { font-size: .9375rem; color: var(--forest); }
#return-deadline { max-width: 12rem; }
#return-deadline::-webkit-calendar-picker-indicator { display: none; }
.calendar-nav { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 4px 0 8px; }
.calendar-months { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
.calendar-months section { padding: 7px; border: 1px solid var(--line); border-radius: 8px; }
.calendar-months h3 { margin-bottom: 6px; text-align: center; font-size: .875rem; }
.calendar-days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 2px; text-align: center; }
.calendar-days span { font-size: .625rem; color: var(--quiet); }
.calendar-days button { min-height: 32px; padding: 0; border: 1px solid transparent; border-radius: 5px; background: transparent; color: var(--ink); font-size: .8rem; }
.calendar-days button:hover { background: var(--mint); }
.calendar-days button[aria-current="date"] { border-color: var(--forest); }
.calendar-days button[aria-pressed="true"] { background: var(--forest); color: #fff; }
.deadline-actions { display: flex; flex-wrap: wrap; gap: 4px 8px; margin: 0; padding: 0; border: 0; }
.deadline-actions legend { font-size: .875rem; font-weight: 700; }
.entry-panel .deadline-actions label { display: flex; align-items: center; gap: 6px; min-height: 38px; padding: 4px 8px; border: 1px solid var(--line); border-radius: 7px; font-weight: 500; cursor: pointer; }
.entry-panel .deadline-actions label:has(:checked) { border-color: var(--forest); background: var(--mint); }
.entry-panel .deadline-actions input { width: 16px; min-height: 0; height: 16px; margin: 0; accent-color: var(--forest); }
@media (max-width: 840px) {
  .manual-layout { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 620px) {
  .calendar-months { grid-template-columns: 1fr; }
  .calendar-days button { min-height: 40px; }
}
.optional { font-weight: 400; }
.form-error, #paste-note { color: #89291d; font-size: .875rem; margin-block: 7px; }
.dialog-footer { justify-content: flex-end; margin-top: 12px; }
#find-mail { width: 100%; }
.file-drop { display: grid; justify-items: center; width: 100%; margin-block: 8px 12px; padding: 12px; border: 1px dashed #82a38e; border-radius: 9px; background: var(--paper); color: var(--forest); font-size: .875rem; font-weight: 700; }
.file-drop span { color: var(--quiet); font-weight: 400; }
.file-drop:hover, .file-drop[data-dragging], #email-upload[data-dragging] { background: var(--mint); }
.email-handoff { margin-block: 10px 12px; padding: 11px 12px; border: 1px solid var(--line); border-radius: 10px; background: var(--mint); }
.email-handoff h3 { font-size: .9375rem; }
.email-handoff .button { margin-top: 3px; }
#email-search-scope { margin-inline-start: 4px; color: var(--quiet); font-weight: 400; }
.email-search-fields { margin-bottom: 11px; }
.email-search-fields select { margin-top: 4px; }
#email-search-period { margin: 0; padding: 0; border: 0; min-width: 0; }
#email-search-period legend { padding: 0; font-size: .875rem; font-weight: 700; }
.email-period-options { display: grid; grid-template-columns: 1fr 1fr; gap: 3px; margin-top: 4px; padding: 3px; background: var(--paper); border-radius: 9px; }
.email-period-options label { position: relative; cursor: pointer; }
.email-period-options input { position: absolute; width: 1px; height: 1px; min-height: 0; opacity: 0; }
.email-period-options span { display: grid; place-items: center; min-height: 44px; padding: 4px; border: 1px solid transparent; border-radius: 7px; color: var(--quiet); }
.email-period-options input:checked + span { border-color: var(--line); color: var(--forest); background: var(--surface); }
.email-period-options input:focus-visible + span { outline: 2px solid var(--forest); outline-offset: -2px; }
.import-selection { display: flex; align-items: center; min-height: 44px; gap: 7px; }
.import-selection input, .import-choice input { width: 1.05rem; min-height: 1.05rem; height: 1.05rem; margin: 0; accent-color: var(--forest); }
.email-entry-actions, .forward-address-row { display: flex; align-items: center; gap: 4px 6px; }
.email-entry-actions { flex-wrap: wrap; margin-inline-start: -8px; }
.forward-address-row { margin-top: 4px; }
.forward-address-row input { min-width: 0; }
.email-options { border-top: 1px solid var(--line); }
.email-options summary { min-height: 44px; padding-block: 11px; font-size: .875rem; font-weight: 700; color: var(--forest); }
#forward-arrival-status:not(:empty) { color: var(--forest); }
.account-shell { width: min(100% - 32px, 440px); margin: clamp(26px, 8vw, 80px) auto; }
.account-card { padding: clamp(17px, 5vw, 30px); background: var(--surface); border: 1px solid var(--line); border-radius: 12px; }
.account-card h1 { font-size: clamp(2rem, 7vw, 2.75rem); }
.account-card > p { margin: 8px 0 18px; color: var(--quiet); }
.account-card .fields { gap: 13px; }
.password-control { display: flex; align-items: center; gap: 6px; margin-top: 4px; }
.password-control input { flex: 1; }
.password-control button { flex: 0 0 44px; padding: 0; }
.account-card button[type="submit"] { width: 100%; }
.account-card .field-note { display: block; margin-top: 4px; }
.account-footer { display: flex; align-items: center; justify-content: center; gap: 3px; flex-wrap: wrap; margin-top: 5px; color: var(--quiet); font-size: .875rem; }
.forwarding-shell { width: min(100% - 32px, 530px); }
.retailer-options { min-width: 0; margin: 0; padding: 0; border: 0; }
.retailer-options legend { margin-bottom: 4px; padding: 0; font-size: .875rem; font-weight: 700; }
.retailer-choices { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
.retailer-choices label { display: flex; align-items: center; gap: 7px; min-height: 44px; padding-inline: 8px; border: 1px solid var(--line); border-radius: 7px; cursor: pointer; }
.retailer-choices input { width: 1rem; min-height: 1rem; height: 1rem; margin: 0; accent-color: var(--forest); }
.forwarding-actions { display: grid; gap: 7px; }
.forwarding-review { padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--paper); overflow-wrap: anywhere; }
.forwarding-review h2 { font-size: .9375rem; margin-bottom: 4px; }
.forwarding-review p { font-size: .875rem; }
.forwarding-review p + p { margin-top: 6px; color: var(--quiet); }
.filter-next { margin-top: 18px; padding-top: 13px; border-top: 1px solid var(--line); }
.filter-next h2 { margin-bottom: 4px; font-size: 1rem; }
.filter-next p { font-size: .875rem; }
.stop-forwarding { margin-top: 7px; }
#gmail-filter-status:not(:empty) { margin-top: 7px; color: var(--forest); }
.button:disabled, .text-button:disabled { cursor: wait; opacity: .6; }
@media (max-width: 650px) {
  .about-steps { grid-template-columns: 1fr; }
}
@media (max-width: 430px) {
  .account-header { gap: 4px; }
  .account-header .brand { gap: 7px; font-size: 1.1rem; }
  .account-header .brand-mark { width: 32px; height: 32px; }
  .return-head { flex-wrap: wrap; gap: 6px; }
  .return-badge { margin-inline-start: 53px; }
  .return-footer { gap: 2px; }
  .return-actions .button { padding-inline: 8px; font-size: .8rem; }
  .filters button { gap: 5px; padding-inline: 8px; font-size: .8rem; }
  .field-pair { grid-template-columns: 1fr; }
}
@media (max-width: 380px) {
  .filters { width: 100%; overflow: visible; }
  .filters button { flex: 1; flex-direction: column; gap: 2px; min-width: 0; min-height: 54px; padding: 4px; line-height: 1.15; white-space: normal; }
}
````

## return-entry.js

````js
import { ensureForwardingInbox, gmailLookupQuery, loadEmailRetailers, recentGmailSearch } from './gmail-filter.js?v=9';
import { bindReturnDrop, readReturnFiles } from './email-upload.js?v=2';
import { bindDeadlineCalendar } from './assets/deadline-calendar.js?v=2';

export function createReturnEntry({ retailers, getSession, getPlatform, isReady, isSaving, getMessage,
  commitItem, onSave, localDateString }) {
  const dialog = document.querySelector('#return-dialog');
  const form = document.querySelector('#return-form');
  const fields = Object.fromEntries(
    ['retailer', 'other', 'item', 'reference', 'deadline', 'action'].map((name) => [name, form.elements.namedItem(name)])
  );
  const other = document.querySelector('#other-label');
  const formError = document.querySelector('#form-error');
  const pastePanel = document.querySelector('#paste-panel');
  const editPanel = document.querySelector('#edit-panel');
  const choosePaste = document.querySelector('#choose-paste');
  const chooseManual = document.querySelector('#choose-manual');
  const calendar = bindDeadlineCalendar(fields.deadline, localDateString);
  const pasteNote = document.querySelector('#paste-note');
  const importNote = document.querySelector('#import-note');
  const confirmation = document.querySelector('#confirmation');
  const emailPlatform = document.querySelector('#email-platform');
  const emailSearchOptions = document.querySelector('#email-search-options');
  const emailSearchScope = document.querySelector('#email-search-scope');
  const emailSearchPeriod = document.querySelector('#email-search-period');
  const findMail = document.querySelector('#find-mail');
  const findMailLabel = document.querySelector('#find-mail-label');
  const emailNextNote = document.querySelector('#email-next-note');
  const emailHandoff = document.querySelector('#gmail-handoff');
  const foundEmails = document.querySelector('#found-email-files');
  const chooseFoundEmails = document.querySelector('#choose-found-emails');
  const uploadReturnEmail = document.querySelector('#upload-return-email');
  const pasteFoundEmail = document.querySelector('#paste-found-email');
  const foundEmailStatus = document.querySelector('#found-email-status');
  const screenshotDrop = document.querySelector('#screenshot-drop');
  const screenshotFiles = document.querySelector('#screenshot-files');
  const screenshotStatus = document.querySelector('#screenshot-status');
  const quickForward = document.querySelector('#quick-forward');
  const gmailDraft = document.querySelector('#gmail-draft');
  const setUpForwarding = document.querySelector('#set-up-return-forwarding');
  const forwardAddress = document.querySelector('#quick-forward-address');
  const forwardOptions = document.querySelector('#forward-options');
  const forwardCopyStatus = document.querySelector('#forward-copy-status');
  const forwardArrival = document.querySelector('#forward-arrival-status');
  const pasteOptions = document.querySelector('#paste-options');
  const reviewEmail = document.querySelector('#review-return-email');

  const monthNumbers = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ');
  let emailRetailers = [];
  let editing = null;
  let parsedDeadline = null;
  let inboxRequest = null;
  let forwardWatch = null;

  function initialActivity(item, at) {
    const activity = [{ type: 'added', at }];
    if (item.deadline) activity.push({ type: 'deadline', at, date: item.deadline, action: item.action });
    return activity;
  }

  function showEntry(mode) {
    const isPaste = mode === 'paste';
    pastePanel.hidden = !isPaste;
    editPanel.hidden = isPaste;
    choosePaste.setAttribute('aria-pressed', String(mode !== 'manual'));
    chooseManual.setAttribute('aria-pressed', String(mode === 'manual'));
    if (isPaste) {
      (findMail.hidden ? emailSearchOptions.querySelector('summary') : findMail).focus();
      prepareForwarding();
    } else {
      if (forwardWatch) {
        stopForwardWatch();
        forwardArrival.textContent = '';
      }
      calendar.open();
      fields.retailer.focus();
    }
  }

  function updateGmailSearch() {
    const store = emailPlatform.value;
    const days = emailSearchPeriod.querySelector('input:checked').value;
    const query = gmailLookupQuery(store);
    if (query) findMail.href = recentGmailSearch(query, days);
    else findMail.removeAttribute('href');
    findMail.hidden = !query;
    emailNextNote.hidden = !query || !emailHandoff.hidden || !quickForward.hidden;
    setUpForwarding.href = 'gmail-forwarding.html' + (store ? '?store=' + encodeURIComponent(store) : '');
    const selected = emailRetailers.find(({ id }) => id === store);
    emailSearchScope.textContent = `Last ${days} days${selected ? ' · ' + selected.name : ''}`;
  }

  function selectDashboardRetailer() {
    const selected = emailRetailers.find(({ name }) => name.toLowerCase() === getPlatform());
    emailPlatform.value = selected?.id ?? '';
  }

  async function prepareForwarding() {
    if (!getSession()?.username) return;
    screenshotDrop.hidden = false;
    uploadReturnEmail.hidden = !emailHandoff.hidden;
    reviewEmail.hidden = false;
    if (!quickForward.hidden) return;
    inboxRequest ??= ensureForwardingInbox(getSession()).catch(() => {
      inboxRequest = null;
      return null;
    });
    const inbox = await inboxRequest;
    if (!inbox?.address) return;
    forwardAddress.defaultValue = forwardAddress.value = inbox.address;
    const compose = new URL('https://mail.google.com/mail/u/0/');
    compose.search = new URLSearchParams({ view: 'cm', fs: '1', to: inbox.address, su: 'Return emails' });
    gmailDraft.href = compose.href;
    quickForward.hidden = false;
    emailNextNote.hidden = true;
    forwardArrival.textContent = '';
    if (!confirmation.value && !pasteOptions.contains(document.activeElement)) pasteOptions.open = false;
  }

  async function copyForwardingAddress() {
    try {
      await navigator.clipboard.writeText(forwardAddress.value);
      forwardCopyStatus.textContent = 'Address copied.';
    } catch {
      forwardOptions.open = true;
      forwardAddress.focus();
      forwardAddress.select();
      forwardCopyStatus.textContent = 'Copy the selected address to use in your email.';
    }
  }

  async function latestEmailReceivedAt() {
    const response = await fetch('/api/imports?limit=1');
    if (!response.ok) throw new Error('Could not check the review queue');
    const page = await response.json();
    return page.items[0]?.receivedAt ?? null;
  }

  function watchForForward() {
    if (forwardWatch) return;
    forwardWatch = {
      baseline: latestEmailReceivedAt().catch(() => undefined),
      expires: Date.now() + 5 * 60_000,
      checking: false,
      timer: window.setInterval(checkForForward, 8_000)
    };
    forwardArrival.textContent = 'Waiting for your return emails…';
  }

  async function checkForForward() {
    const watch = forwardWatch;
    if (!watch) return;
    if (Date.now() >= watch.expires) {
      stopForwardWatch();
      forwardArrival.textContent = 'Open Review emails to check for your confirmation.';
      return;
    }
    if (document.hidden || watch.checking) return;
    watch.checking = true;
    try {
      const [baseline, latest] = await Promise.all([watch.baseline, latestEmailReceivedAt()]);
      if (watch !== forwardWatch) return;
      if (baseline === undefined) watch.baseline = Promise.resolve(latest);
      else if (latest && (!baseline || Date.parse(latest) > Date.parse(baseline))) {
        stopForwardWatch();
        forwardArrival.textContent = 'Return emails are ready to review.';
      }
    } catch {
      // The next check can recover from a temporary connection problem.
    } finally {
      watch.checking = false;
    }
  }

  function stopForwardWatch() {
    if (!forwardWatch) return;
    window.clearInterval(forwardWatch.timer);
    forwardWatch = null;
  }

  function showGmailHandoff() {
    emailHandoff.hidden = false;
    emailNextNote.hidden = true;
    findMailLabel.textContent = 'Search Gmail again';
    findMail.classList.replace('primary', 'secondary');
    uploadReturnEmail.hidden = true;
    if (!confirmation.value) pasteOptions.open = false;
    const text = document.querySelector('#gmail-handoff-text');
    text.textContent = getSession()?.username
      ? 'In desktop Gmail, open a matching email and choose More → Download message. Come back here to add the email file.'
      : 'Copy the return details in Gmail, then come back here and paste them.';
    chooseFoundEmails.hidden = !getSession()?.username;
    pasteFoundEmail.hidden = Boolean(getSession()?.username);
  }

  function openForm(item = null, addDeadline = false) {
    if (!isReady()) return;
    editing = item;
    parsedDeadline = null;
    form.reset();
    emailHandoff.hidden = true;
    findMailLabel.textContent = 'Find return in email';
    findMail.classList.replace('secondary', 'primary');
    selectDashboardRetailer();
    updateGmailSearch();
    formError.textContent = '';
    pasteNote.textContent = '';
    importNote.textContent = '';
    forwardCopyStatus.textContent = '';
    forwardArrival.textContent = '';
    foundEmailStatus.textContent = '';
    if (!screenshotDrop.disabled) screenshotStatus.textContent = '';
    forwardOptions.open = false;
    emailSearchOptions.open = false;
    pasteOptions.open = quickForward.hidden;
    document.querySelector('#dialog-title').textContent = item ? 'Edit return' : 'Add return';
    if (item) {
      for (const [name, control] of Object.entries(fields)) {
        control.value = item[name] ?? (name === 'action' ? 'return' : '');
      }
      selectRetailer(item.retailer === 'Other' ? item.other : item.retailer);
    }
    toggleOther();
    dialog.showModal();
    showEntry('manual');
    if (addDeadline) fields.deadline.focus();
  }

  function selectRetailer(name) {
    const option = [...fields.retailer.options].find((entry) => entry.value.toLowerCase() === name?.toLowerCase());
    fields.retailer.value = option?.value ?? (name ? 'Other' : '');
    fields.other.value = fields.retailer.value === 'Other' && name !== 'Other' ? name : '';
  }

  function toggleOther() {
    const isOther = fields.retailer.value === 'Other';
    other.hidden = !isOther;
    fields.other.required = isOther;
    const policy = document.querySelector('#entry-policy');
    const retailer = fields.retailer.value;
    policy.hidden = !Object.hasOwn(retailers, retailer);
    if (!policy.hidden) policy.href = 'return-policies.html#' + retailers[retailer].policy;
  }

  function parseDate(value) {
    let parts;
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      parts = value.split('-').map(Number);
    } else if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(value)) {
      const [month, day, year] = value.split('/').map(Number);
      parts = [year, month, day];
    } else {
      const match = value.match(/^([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})$/i);
      if (!match) return '';
      parts = [Number(match[3]), monthNumbers.indexOf(match[1].slice(0, 3).toLowerCase()) + 1, Number(match[2])];
    }
    const [year, month, day] = parts;
    const iso = [year, String(month).padStart(2, '0'), String(day).padStart(2, '0')].join('-');
    const date = new Date(iso + 'T12:00:00');
    return year >= 1900 && !Number.isNaN(date.getTime()) && localDateString(date) === iso ? iso : '';
  }

  function parseConfirmation(automatic = false) {
    const text = confirmation.value.trim();
    if (!text) {
      pasteNote.textContent = 'Paste the part of the confirmation with your return details.';
      confirmation.focus();
      return;
    }
    const order = text.match(/\border\s*(?:number\s*:?\s*|id\s*:?\s*|#\s*|:\s*)#?\s*([a-z0-9-]{4,100})\b/i);
    const itemId = text.match(/\bitem\s*(?:number\s*:?\s*|id\s*:?\s*|#\s*)#?\s*([a-z0-9-]{4,100})\b/i);
    const reference = order?.[1] ?? itemId?.[1];
    const item = text.match(/(?:^|[\n·])\s*(?:item|product)\s*:\s*([^\n·]+)/i);
    const dates = [...text.matchAll(/\b(start(?: your| the)? return|ship(?: back)?|send (?:(?:the|your|this) item|it) back|drop[ -]off|return(?: your item)?)\s+by\s*:?\s*(\d{4}-\d{2}-\d{2}|\d{1,2}\/\d{1,2}\/\d{4}|[a-z]+\s+\d{1,2}(?:st|nd|rd|th)?,?\s+\d{4})\b/gi)];
    const date = dates.length === 1 ? parseDate(dates[0][2]) : '';
    if (automatic && !reference && !item && !date) return;
    pasteNote.textContent = '';
    for (const [name, control] of Object.entries(fields)) {
      control.value = editing?.[name] ?? (name === 'action' ? 'return' : '');
    }
    const sender = text.match(/^from:[^\n]*@([a-z0-9.-]+)(?=[> \t]*\r?$)/im)?.[1].toLowerCase();
    const leading = text.split(/[\n·]/, 1)[0].trim().toLowerCase();
    const match = emailRetailers.find(({ name, domain }) =>
      sender ? sender === domain || sender.endsWith('.' + domain) : leading === name.toLowerCase());
    const matchedStores = Object.keys(retailers).filter((store) => new RegExp('\\b' + store + '\\b', 'i').test(text));
    if (match) {
      selectRetailer(match.name);
    } else if (!sender && matchedStores.length === 1) {
      fields.retailer.value = matchedStores[0];
    }
    toggleOther();
    if (reference) fields.reference.value = reference;
    if (item) fields.item.value = item[1].trim().slice(0, 100);
    parsedDeadline = null;
    if (date) {
      const action = dates[0][1].toLowerCase().replace(/^send/, 'ship');
      fields.action.value = ['start', 'ship', 'drop'].find((kind) => action.startsWith(kind)) ?? 'return';
      fields.deadline.value = date;
      parsedDeadline = { date, action: fields.action.value };
    }
    importNote.textContent = date ? 'Review these details before saving.' : dates.length > 1
      ? 'Multiple deadlines found. Enter the date for this item below.'
      : 'Review these details. You can add the deadline later.';
    showEntry('review');
  }

  async function saveReturn(event) {
    event.preventDefault();
    if (isSaving()) return;
    const retailer = fields.retailer.value;
    const otherName = retailer === 'Other' ? fields.other.value.trim() : '';
    const item = fields.item.value.trim();
    const reference = fields.reference.value.trim();
    if (!retailer) {
      formError.textContent = 'Choose a retailer.';
      fields.retailer.focus();
      return;
    }
    if (retailer === 'Other' && !otherName) {
      formError.textContent = 'Enter the store name.';
      fields.other.focus();
      return;
    }
    if (!item && !reference) {
      formError.textContent = 'Enter an item name or an order or item ID.';
      fields.item.focus();
      return;
    }
    const data = {
      id: editing?.id ?? crypto.randomUUID(), retailer, other: otherName, item, reference,
      deadline: fields.deadline.value, action: fields.action.value, status: editing?.status ?? 'open',
      sample: editing?.sample ?? false, version: editing?.version ?? 0,
      deadlineSource: parsedDeadline?.date === fields.deadline.value && parsedDeadline.action === fields.action.value
        ? 'retailer_email' : 'manual'
    };
    const at = new Date().toISOString();
    data.activity = editing ? [...(editing.activity ?? [])] : initialActivity(data, at);
    if (editing && ((editing.deadline || '') !== data.deadline || (data.deadline && editing.action !== data.action))) {
      data.activity.push({ type: 'deadline', at, date: data.deadline, action: data.action });
    }
    const submit = event.submitter;
    if (submit) submit.disabled = true;
    const success = await commitItem(data, data.deadline || data.status !== 'open' ? 'Return saved.' : 'Return saved. Check the deadline when it’s available.', 'save');
    if (submit) submit.disabled = false;
    if (!success) {
      formError.textContent = getMessage();
      return;
    }
    dialog.close();
    onSave(data);
  }

  document.querySelector('#close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', stopForwardWatch);
  emailPlatform.addEventListener('change', updateGmailSearch);
  emailSearchPeriod.addEventListener('change', updateGmailSearch);
  loadEmailRetailers().then((entries) => {
    emailRetailers = entries;
    for (const { id, name } of entries) emailPlatform.add(new Option(name, id));
    selectDashboardRetailer();
    updateGmailSearch();
  }).catch(() => {
    const error = document.querySelector('#email-search-error');
    error.hidden = false;
    error.textContent = 'Couldn’t load the Gmail search. You can still paste a confirmation.';
  });
  findMail.addEventListener('click', () => {
    if (quickForward.hidden) {
      showGmailHandoff();
      return;
    }
    emailHandoff.hidden = true;
    uploadReturnEmail.hidden = false;
    findMailLabel.textContent = 'Find return in email';
    findMail.classList.replace('secondary', 'primary');
    copyForwardingAddress();
    watchForForward();
  });
  chooseFoundEmails.addEventListener('click', () => foundEmails.click());
  foundEmails.addEventListener('change', async () => {
    const files = [...foundEmails.files];
    if (!files.length || !getSession()?.username) return;
    chooseFoundEmails.disabled = true;
    foundEmailStatus.textContent = 'Reading your emails…';
    const result = await readReturnFiles(files, getSession());
    foundEmails.value = '';
    chooseFoundEmails.disabled = false;
    if (result.expired) {
      window.location.assign('account.html?expired&next=imports');
      return;
    }
    foundEmailStatus.textContent = result.message;
    if (result.drafts && !result.skipped && dialog.open && !pastePanel.hidden && !emailHandoff.hidden) {
      window.location.assign('email-imports.html#pending-emails');
    }
  });
  screenshotDrop.addEventListener('click', () => screenshotFiles.click());
  screenshotFiles.addEventListener('change', () => {
    uploadScreenshots([...screenshotFiles.files]);
    screenshotFiles.value = '';
  });
  bindReturnDrop(screenshotDrop, uploadScreenshots);

  async function uploadScreenshots(files) {
    if (!files.length || !getSession()?.username || screenshotDrop.disabled) return;
    screenshotDrop.disabled = true;
    screenshotStatus.textContent = 'Reading your screenshot…';
    const result = await readReturnFiles(files, getSession());
    screenshotDrop.disabled = false;
    if (result.expired) {
      window.location.assign('account.html?expired&next=imports');
      return;
    }
    screenshotStatus.textContent = result.message;
    if (result.drafts && !result.skipped && dialog.open && !pastePanel.hidden) {
      window.location.assign('email-imports.html#pending-emails');
    }
  }

  pasteFoundEmail.addEventListener('click', () => {
    pasteOptions.open = true;
    confirmation.focus();
  });
  gmailDraft.addEventListener('click', watchForForward);
  document.querySelector('#copy-forward-address').addEventListener('click', () => {
    copyForwardingAddress();
    watchForForward();
  });
  document.addEventListener('visibilitychange', checkForForward);
  choosePaste.addEventListener('click', () => showEntry('paste'));
  chooseManual.addEventListener('click', () => {
    importNote.textContent = '';
    showEntry('manual');
  });
  document.querySelector('#parse').addEventListener('click', () => parseConfirmation());
  confirmation.addEventListener('paste', () => requestAnimationFrame(() => {
    if (dialog.open && !pastePanel.hidden) parseConfirmation(true);
  }));
  fields.retailer.addEventListener('change', toggleOther);
  form.addEventListener('submit', saveReturn);

  return openForm;
}
````

## assets/deadline-calendar.js

````js
const monthLabel = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' });
const dayLabel = new Intl.DateTimeFormat('en-US', { dateStyle: 'full' });
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const dayMoves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

function monthAt(date, offset = 0) {
  return new Date(date.getFullYear(), date.getMonth() + offset, 1);
}

export function bindDeadlineCalendar(input, localDateString) {
  const calendar = document.querySelector('#deadline-calendar');
  const months = calendar.querySelector('.calendar-months');
  let center;

  function render(focusDate) {
    const today = localDateString(new Date());
    const selected = input.value;
    const dayButton = (date) => months.querySelector(`[data-date="${date}"]`);
    months.replaceChildren();
    for (const offset of [-1, 0, 1]) {
      const first = monthAt(center, offset);
      const month = document.createElement('section');
      const heading = document.createElement('h3');
      heading.textContent = monthLabel.format(first);
      const days = document.createElement('div');
      days.className = 'calendar-days';
      for (const label of weekdays) {
        const weekday = document.createElement('span');
        weekday.textContent = label;
        weekday.setAttribute('aria-hidden', 'true');
        days.append(weekday);
      }
      const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
      for (let day = 1; day <= last; day++) {
        const date = new Date(first.getFullYear(), first.getMonth(), day);
        const iso = localDateString(date);
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = day;
        button.dataset.date = iso;
        button.tabIndex = -1;
        button.setAttribute('aria-label', dayLabel.format(date));
        button.setAttribute('aria-pressed', String(iso === selected));
        if (iso === today) button.setAttribute('aria-current', 'date');
        if (day === 1) button.style.gridColumnStart = first.getDay() + 1;
        days.append(button);
      }
      month.append(heading, days);
      months.append(month);
    }
    const active = dayButton(focusDate || selected) || dayButton(today) || dayButton(localDateString(center));
    active.tabIndex = 0;    if (focusDate) active.focus();
  }

  function open() {
    center = monthAt(new Date());
    render();
  }

  calendar.querySelectorAll('[data-month]').forEach((button) => button.addEventListener('click', () => {
    center = monthAt(center, Number(button.dataset.month));
    render();
  }));
  calendar.querySelector('#calendar-today').addEventListener('click', () => {
    center = monthAt(new Date());
    render();
  });
  months.addEventListener('click', (event) => {
    const date = event.target.dataset.date;
    if (!date) return;
    input.value = date;
    render(date);
  });
  months.addEventListener('keydown', (event) => {
    const date = event.target.dataset.date;
    const step = dayMoves[event.key];
    if (!date || !step) return;
    event.preventDefault();
    const next = new Date(date + 'T12:00:00');
    next.setDate(next.getDate() + step);
    if (next < monthAt(center, -1) || next >= monthAt(center, 2)) center = monthAt(next);
    render(localDateString(next));
  });
  input.addEventListener('change', () => {
    if (center) render();
  });
  return { open };
}
````

## app.js

````js
import { actionLabels, mountReturnList, platformName, titleFor } from './assets/dashboard.js?v=1';
import { createReturnEntry } from './return-entry.js?v=4';
import './return-policy-dialog.js?v=1';

const retailers = {
  Amazon: { orders: 'https://www.amazon.com/gp/your-account/order-history', policy: 'amazon' },
  Walmart: { orders: 'https://www.walmart.com/orders', policy: 'walmart' },
  Target: { orders: 'https://www.target.com/orders', policy: 'target' },
  eBay: { orders: 'https://www.ebay.com/mye/myebay/purchase', policy: 'ebay' }
};
const storageKey = 'shopping-return-tracker-v1';
const list = document.querySelector('#return-list');
const renderReturnList = mountReturnList(list);
const message = document.querySelector('#message');
const signIn = document.querySelector('#sign-in');
const signOut = document.querySelector('#sign-out');
const guestGate = document.querySelector('#guest-gate');
const claimPanel = document.querySelector('#guest-claim');
const claimButton = document.querySelector('#claim-returns');
const platformFilter = document.querySelector('#return-platform');
const sorter = document.querySelector('#return-sort');
const tabs = [...document.querySelectorAll('[data-filter]')];
const platformOrder = new Intl.Collator('en-US', { sensitivity: 'base' });
let items = [];
let filter = 'open';
let session = null;
let saving = false;
let ready = false;

function readGuestItems() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    if (Array.isArray(saved)) return saved;
  } catch {
    message.textContent = 'Guest returns could not be loaded in this browser.';
  }
  return [];
}

function saveGuestItems(next) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    message.textContent = 'This browser could not save your changes. Check its storage settings.';
    return false;
  }
  return true;
}

function guestEntries() {
  return readGuestItems().filter((item) => item.id && !item.sample);
}

function renderGuestState() {
  const count = guestEntries().length;
  if (session?.username) {
    claimPanel.hidden = !count;
    document.querySelector('#claim-copy').textContent = count === 1
      ? 'Bring 1 guest return into your account.' : 'Bring ' + count + ' guest returns into your account.';
  } else {
    document.querySelector('#guest-copy').textContent = count === 0
      ? 'Add a return as a guest and save it here until you’re ready to sign in.'
      : 'Saved on this device. Sign in to bring your guest returns into your account.';
  }
}

async function commitItem(item, text, mode) {
  if (!ready || saving) return false;
  const existing = items.some((entry) => entry.id === item.id);
  const merge = (saved) => existing
    ? items.map((entry) => entry.id === item.id ? saved : entry)
    : [saved, ...items];
  if (!session?.username) {
    const success = saveGuestItems([item, ...readGuestItems()]);
    if (success) {
      message.textContent = 'Return saved on this device.';
      renderGuestState();
    }
    return success;
  }

  const endpoint = '/api/returns' + (existing ? '/' + item.id : '');
  const headers = { [session.csrfHeader]: session.csrfToken };
  saving = true;
  try {
    let response;
    if (mode === 'remove') {
      response = await fetch(endpoint + '?version=' + item.version, { method: 'DELETE', headers });
    } else {
      response = await fetch(endpoint + (mode === 'move' ? '/status' : ''), {
        method: mode === 'move' ? 'PATCH' : existing ? 'PUT' : 'POST',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, deadline: item.deadline || null })
      });
    }
    if (response.ok) {
      items = mode === 'remove' ? items.filter((entry) => entry.id !== item.id) : merge(await response.json());
      updatePlatformOptions();
      message.textContent = text;
      return true;
    }
    if (response.status === 401 || response.status === 403) {
      const result = await fetch('/api/session');
      if (result.ok && !(await result.json()).username) {
        window.location.assign('account.html?expired');
        return false;
      }
    }
    message.textContent = response.status === 409 ? 'This return changed. Refresh the page and try again.' : 'Couldn’t save the change. Please try again.';
  } catch {
    message.textContent = 'Couldn’t reach your account. Please try again.';
  } finally {
    saving = false;
  }
  return false;
}

function localDateString(date) {
  const pad = (number) => String(number).padStart(2, '0');
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-');
}

function dateAfter(days, from = new Date()) {
  const result = new Date(from);
  result.setDate(result.getDate() + days);
  return result;
}

function updatePlatformOptions() {
  const selected = platformFilter.value;
  const options = new Map(Object.keys(retailers).map((name) => [name.toLowerCase(), name]));
  for (const item of items) {
    const name = platformName(item);
    const key = name.toLowerCase();
    if (!options.has(key)) options.set(key, name);
  }
  const names = [...options].sort((a, b) => platformOrder.compare(a[1], b[1]));
  platformFilter.replaceChildren(new Option('All platforms', ''),
    ...names.map(([key, name]) => new Option(name, key)));
  platformFilter.value = options.has(selected) ? selected : '';
}

function render() {
  if (!ready || !session?.username) return;
  const selected = platformFilter.value;
  const matching = selected ? items.filter((item) => platformName(item).toLowerCase() === selected) : items;
  const today = localDateString(new Date());
  const week = localDateString(dateAfter(7));
  const dueSoon = matching.filter((item) =>
    item.status === 'open' && item.deadline >= today && item.deadline <= week).length;
  const shown = matching.filter((item) => item.status === filter);
  const summary = document.querySelector('#return-summary');
  if (filter === 'sent' && shown.length) {
    summary.textContent = 'Your money is waiting for you.';
  } else {
    summary.textContent = filter === 'open' && dueSoon ? dueSoon + ' due in the next 7 days' : '';
  }
  tabs.forEach((tab) => {
    tab.setAttribute('aria-pressed', String(tab.dataset.filter === filter));
    tab.querySelector('span').textContent = matching.filter((item) => item.status === tab.dataset.filter).length;
  });
  if (filter === 'open') {
    shown.sort((a, b) => (a.deadline || '9999-12-31').localeCompare(b.deadline || '9999-12-31'));
  }
  if (sorter.value === 'platform') {
    shown.sort((a, b) => platformOrder.compare(platformName(a), platformName(b)));
  }
  renderReturnList({
    items: shown, today, status: filter, retailers,
    selectedRetailer: selected ? platformFilter.selectedOptions[0].text : undefined,
    actions: { edit: openForm, move: moveItem, remove: removeItem, downloadCalendar },
    addReturn: () => openForm(),
    showAll: () => {
      platformFilter.value = '';
      render();
      platformFilter.focus();
    }
  });
}

async function moveItem(item, status, text) {
  const activityType = {
    open: { sent: 'sent' },
    sent: { open: 'reopened', done: 'refunded' },
    done: { sent: 'refund-reopened' }
  }[item.status][status];
  const activity = [...(item.activity ?? []), { type: activityType, at: new Date().toISOString() }];
  if (!await commitItem({ ...item, status, activity }, text, 'move')) return;
  filter = status;
  render();
  document.querySelector('[data-filter="' + status + '"]').focus();
}

async function removeItem(item) {
  if (!window.confirm('Remove ' + titleFor(item) + ' from this tracker?')) return;
  if (await commitItem(item, 'Return removed.', 'remove')) {
    render();
    document.querySelector('[data-filter="' + filter + '"]').focus();
  }
}

function calendarText(value) {
  return value.replaceAll('\\', '\\\\').replace(/\r\n|\r|\n/g, '\\n').replaceAll(';', '\\;').replaceAll(',', '\\,');
}

function foldCalendarLine(line) {
  const encoder = new TextEncoder();
  const parts = [];
  let part = '';
  let length = 0;
  for (const character of line) {
    const size = encoder.encode(character).length;
    if (length + size > 75) {
      parts.push(part);
      part = ' ';
      length = 1;
    }
    part += character;
    length += size;
  }
  parts.push(part);
  return parts.join('\r\n');
}

function downloadCalendar(item) {
  const compact = (date) => date.replaceAll('-', '');
  const title = actionLabels[item.action] + ': ' + titleFor(item);
  const marker = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
  const nextDay = localDateString(dateAfter(1, new Date(item.deadline + 'T12:00:00')));
  const content = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//returnsjar//EN',
    'BEGIN:VEVENT', 'UID:' + item.id + '@shopping-return-tracker.local',
    'DTSTAMP:' + marker, 'DTSTART;VALUE=DATE:' + compact(item.deadline),
    'DTEND;VALUE=DATE:' + compact(nextDay), 'SUMMARY:' + calendarText(title),
    'DESCRIPTION:' + calendarText(item.other || item.retailer),
    'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', 'DESCRIPTION:' + calendarText(title),
    'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''
  ].map(foldCalendarLine).join('\r\n');
  const url = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'return-deadline.ics';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  message.textContent = 'Open the calendar file and check that your reminder is enabled.';
}

const openForm = createReturnEntry({
  retailers, localDateString, commitItem,
  getSession: () => session,
  getPlatform: () => platformFilter.value,
  isReady: () => ready,
  isSaving: () => saving,
  getMessage: () => message.textContent,
  onSave: (item) => {
    filter = item.status;
    if (platformFilter.value !== platformName(item).toLowerCase()) platformFilter.value = '';
    render();
  }
});

document.querySelectorAll('[data-add]').forEach((control) => control.addEventListener('click', () => openForm()));

tabs.forEach((tab) => tab.addEventListener('click', () => {
  filter = tab.dataset.filter;
  render();
}));
platformFilter.addEventListener('change', render);
sorter.addEventListener('change', render);
document.addEventListener('click', (event) => {
  list.querySelectorAll('.card-options[open]').forEach((menu) => {
    if (!menu.contains(event.target)) menu.open = false;
  });
});
list.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  const menu = event.target.closest('.card-options[open]');
  if (!menu) return;
  menu.open = false;
  menu.querySelector('summary').focus();
});

signOut.addEventListener('click', async () => {
  if (saving) return;
  signOut.disabled = true;
  try {
    const response = await fetch('/api/logout', {
      method: 'POST', headers: { [session.csrfHeader]: session.csrfToken }
    });
    if (!response.ok) throw new Error();
    window.location.replace('account.html');
  } catch {
    message.textContent = 'Couldn’t sign out. Please try again.';
    signOut.disabled = false;
  }
});

function guestMilestone(item, type) {
  const entry = item.activity?.findLast((activity) => activity.type === type);
  const time = entry?.at ? new Date(entry.at) : null;
  return entry?.date ?? (time && !Number.isNaN(time.getTime()) ? localDateString(time) : null);
}

claimButton.addEventListener('click', async () => {
  if (saving || !session?.username) return;
  saving = true;
  claimButton.disabled = true;
  const saved = new Set();
  let incomplete = false;
  try {
    for (const item of guestEntries()) {
      const response = await fetch('/api/returns/guest', {
        method: 'POST',
        headers: { [session.csrfHeader]: session.csrfToken, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item.id, status: item.status, details: { ...item, deadline: item.deadline || null },
          sentOn: guestMilestone(item, 'sent'), refundReceivedOn: guestMilestone(item, 'refunded')
        })
      });
      if (!response.ok) {
        incomplete = true;
        if (response.status === 401 || response.status === 403) break;
        continue;
      }
      const result = await response.json();
      items = [result, ...items.filter((accountItem) => accountItem.id !== result.id)];
      saved.add(item.id);
      filter = result.status;
      if (platformFilter.value !== platformName(result).toLowerCase()) platformFilter.value = '';
    }
  } catch {
    incomplete = true;
  } finally {
    if (saved.size && !saveGuestItems(readGuestItems().filter((item) => !saved.has(item.id)))) incomplete = true;
    message.textContent = incomplete ? 'Some guest returns couldn’t finish saving. Try again.'
      : saved.size === 1 ? '1 return saved to your account.' : saved.size + ' returns saved to your account.';
    claimButton.disabled = false;
    saving = false;
    renderGuestState();
    updatePlatformOptions();
    render();
  }
});

async function initialize() {
  try {
    const response = await fetch('/api/session');
    if (response.ok) session = await response.json();
  } catch {
    // The standalone demo can still show its guest returns.
  }
  if (session?.username) {
    signOut.hidden = false;
    document.querySelector('#storage-text').textContent = 'Signed in as ' + session.username;
    try {
      const response = await fetch('/api/returns');
      if (response.status === 401) {
        window.location.replace('account.html?expired');
        return;
      }
      if (!response.ok) throw new Error();
      items = await response.json();
      updatePlatformOptions();
      filter = ['open', 'sent', 'done'].find((status) => items.some((item) => item.status === status)) ?? 'open';
    } catch {
      message.textContent = 'Couldn’t load your returns. Refresh the page to try again.';
      document.querySelector('[data-add]').disabled = true;
      return;
    }
    document.querySelector('#account-returns').hidden = false;
    document.querySelector('#dashboard-footer').hidden = false;
  } else {
    signIn.hidden = !session;
    guestGate.hidden = false;
    document.querySelector('#guest-sign-in').hidden = !session;
  }
  ready = true;
  document.querySelector('[data-add]').disabled = false;
  renderGuestState();
  render();
  if (new URLSearchParams(window.location.search).has('add')) {
    window.history.replaceState(null, '', window.location.pathname);
    openForm();
  }
}

window.addEventListener('pageshow', (event) => {
  if (event.persisted) window.location.reload();
});
window.addEventListener('storage', (event) => {
  if (event.key === storageKey || event.key === null) renderGuestState();
});
initialize();
````

## frontend/dashboard.tsx

````tsx
import { createRoot } from 'react-dom/client';
import { ReturnCard, type Retailers, type ReturnActions, type ReturnItem, type ReturnStatus } from './return-card';

export { actionLabels, platformName, titleFor } from './return-card';

const emptyCopy = {
  open: ['No open returns', 'Paste a confirmation or enter the item yourself.'],
  sent: ['No refunds pending', 'Items you mark as sent will appear here.'],
  done: ['No completed returns', 'Once you receive a refund, you can mark the return as complete.']
};

type DashboardProps = {
  items: ReturnItem[];
  today: string;
  status: ReturnStatus;
  selectedRetailer?: string;
  retailers: Retailers;
  actions: ReturnActions;
  showAll: () => void;
  addReturn: () => void;
};

function ReturnList({ items, today, status, selectedRetailer, retailers, actions, showAll, addReturn }: DashboardProps) {
  if (items.length) return items.map((item) => (
    <ReturnCard key={item.id} item={item} today={today} retailers={retailers} actions={actions} />
  ));
  if (selectedRetailer) return (
    <div className="empty">
      <h3>No {selectedRetailer} returns in this view</h3>
      <button type="button" className="button secondary" onClick={showAll}>Show all platforms</button>
    </div>
  );
  return (
    <div className="empty">
      <h3>{emptyCopy[status][0]}</h3>
      <p>{emptyCopy[status][1]}</p>
      {status === 'open' && <button type="button" className="button primary" onClick={addReturn}>Add your first return</button>}
    </div>
  );
}

export function mountReturnList(element: HTMLElement) {
  const root = createRoot(element);
  return (props: DashboardProps) => root.render(<ReturnList {...props} />);
}
````

## frontend/return-card.tsx

````tsx
export const actionLabels = { return: 'Return by', start: 'Start by', ship: 'Ship by', drop: 'Drop off by' };
const outcomeLabels: Record<string, string> = {
  refunded: 'Refund received', partial_refund: 'Partial refund received', exchange: 'Exchanged',
  kept: 'Item kept', cancelled: 'Return cancelled'
};
const activityLabels: Record<string, string> = {
  added: 'Return added', sent: 'Marked as sent',
  'refund-issued': 'Retailer issued a refund', 'refund-notice-removed': 'Refund notice removed',
  reopened: 'Return reopened', 'refund-reopened': 'Refund moved back to pending'
};
const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
const activityDateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short' });
const refundFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

type DeadlineAction = keyof typeof actionLabels;
export type ReturnStatus = 'open' | 'sent' | 'done';
type Activity = { type: string; at?: string | null; date?: string | null; action?: DeadlineAction | null };
export type ReturnItem = {
  id: string;
  retailer: string;
  other?: string | null;
  item?: string | null;
  reference?: string | null;
  deadline?: string | null;
  action?: DeadlineAction | null;
  status: ReturnStatus;
  outcome?: string | null;
  expectedRefundCents?: number | null;
  sample?: boolean;
  activity?: Activity[] | null;
};
export type Retailers = Record<string, { orders: string; policy: string }>;
export type ReturnActions = {
  edit: (item: ReturnItem, focusDeadline?: boolean) => void;
  move: (item: ReturnItem, status: ReturnStatus, message: string) => void;
  remove: (item: ReturnItem) => void;
  downloadCalendar: (item: ReturnItem) => void;
};

export const titleFor = (item: ReturnItem) => item.item || 'Order or item #' + item.reference;
export const platformName = (item: ReturnItem) => item.other || item.retailer;
const displayDate = (value: string) => dateFormat.format(new Date(value.length === 10 ? value + 'T12:00:00' : value));
const formatDeadline = (date: string, action: DeadlineAction | null | undefined) =>
  actionLabels[action ?? 'return'] + ' ' + displayDate(date);
const outcome = (item: ReturnItem) => outcomeLabels[item.outcome ?? ''] ?? 'Completed';

function deadlineBadge(item: ReturnItem, today: string): { label: string; urgent?: boolean } | null {
  if (item.status === 'sent') return { label: 'Refund pending' };
  if (item.status === 'done') return { label: outcome(item) };
  if (!item.deadline) return null;
  const days = (Date.parse(item.deadline) - Date.parse(today)) / 86_400_000;
  if (days < 0) return { label: 'Deadline passed', urgent: true };
  if (days === 0) return { label: 'Due today', urgent: true };
  if (days === 1) return { label: 'Due tomorrow', urgent: true };
  return days <= 7 ? { label: days + ' days left', urgent: true } : { label: 'Upcoming' };
}

type Milestone = {
  label: string; text: string; date?: string | null; state: 'current' | 'pending' | 'complete';
};

function ReturnTimeline({ item }: { item: ReturnItem }) {
  const activity = item.activity ?? [];
  const sent = activity.findLast((entry) => entry.type === 'sent');
  const refunded = activity.findLast((entry) => entry.type === item.outcome);
  const issue = activity.findLast((entry) => entry.type === 'refund-issued' || entry.type === 'refund-notice-removed');
  const issuedDate = issue?.type === 'refund-issued' ? issue.date : null;
  const refundOutcome = item.outcome === 'refunded' || item.outcome === 'partial_refund';
  const refundSteps: Record<ReturnStatus, Milestone> = {
    open: { label: 'Refund', text: 'Later', state: 'pending' },
    sent: { label: issuedDate ? 'Refund issued' : 'Refund', date: issuedDate, text: 'Pending', state: 'current' },
    done: {
      label: refundOutcome ? 'Refund' : 'Outcome', date: refundOutcome ? refunded?.date ?? refunded?.at : null,
      text: outcome(item), state: 'complete'
    }
  };
  const steps: Milestone[] = [
    {
      label: 'Deadline', date: item.deadline,
      text: item.deadline ? formatDeadline(item.deadline, item.action) : item.status === 'open' ? 'Check deadline' : 'Date unavailable',
      state: item.status === 'open' ? 'current' : 'complete'
    },
    {
      label: 'Sent', date: item.status === 'open' ? null : sent?.date ?? sent?.at,
      text: item.status === 'open' ? 'To send' : 'Date unavailable', state: item.status === 'open' ? 'pending' : 'complete'
    },
    refundSteps[item.status]
  ];
  return (
    <ol className="return-timeline" role="list" aria-label="Return timeline">
      {steps.map((step, index) => (
        <li key={step.label} className={`timeline-step ${step.state}`} aria-current={step.state === 'current' ? 'step' : undefined}>
          <strong>{step.label}</strong>
          {step.date ? <time dateTime={step.date}>{index === 0 ? step.text : displayDate(step.date)}</time> : <span>{step.text}</span>}
        </li>
      ))}
    </ol>
  );
}

function ActivityHistory({ activity }: { activity: Activity[] }) {
  return (
    <details className="return-activity">
      <summary>Activity history</summary>
      <ol>{activity.map((entry, index) => {
        const label = entry.type === 'deadline'
          ? entry.date ? formatDeadline(entry.date, entry.action) : 'Deadline removed'
          : activityLabels[entry.type] ?? outcomeLabels[entry.type];
        const date = entry.at ?? entry.date;
        return (
          <li key={index}>
            <span>{label}</span>
            {date && <time dateTime={date}>{entry.at ? activityDateFormat.format(new Date(entry.at)) : displayDate(date)}</time>}
          </li>
        );
      })}</ol>
    </details>
  );
}

function StatusActions({ item, actions }: { item: ReturnItem; actions: ReturnActions }) {
  if (item.status === 'sent') return <>
    <button type="button" className="button primary" onClick={() => actions.move(item, 'done', 'Refund marked as received.')}>Mark refund received</button>
    <button type="button" className="button secondary" onClick={() => actions.move(item, 'open', 'Return reopened.')}>Reopen return</button>
  </>;
  if (item.status === 'done') return (
    <button type="button" className="button secondary" onClick={() => actions.move(item, 'sent', 'Refund moved back to pending.')}>Move to refund pending</button>
  );
  return <>
    {!item.deadline && <button type="button" className="button primary" onClick={() => actions.edit(item, true)}>Add deadline</button>}
    <button type="button" className={item.deadline ? 'button primary' : 'button secondary'}
      onClick={() => actions.move(item, 'sent', 'Return marked as sent.')}>Mark as sent</button>
    {item.deadline && <button type="button" className="button secondary" onClick={() => actions.downloadCalendar(item)}>Add to calendar</button>}
  </>;
}

export function ReturnCard({ item, today, retailers, actions }: {
  item: ReturnItem; today: string; retailers: Retailers; actions: ReturnActions;
}) {
  const name = platformName(item);
  const retailer = Object.hasOwn(retailers, item.retailer) ? retailers[item.retailer] : null;
  const details = [name, item.item && item.reference, item.sample && 'Sample'].filter(Boolean).join(' · ');
  const badge = deadlineBadge(item, today);
  const refund = item.expectedRefundCents;
  return (
    <article className="return-card">
      <div className="return-head">
        <div className="return-identity">
          <span className="retailer-icon" aria-hidden="true">
            {name.charAt(0).toUpperCase()}
            {retailer && <img alt="" src={`assets/retailers/${retailer.policy}.png`} onError={(event) => { event.currentTarget.hidden = true; }} />}
          </span>
          <div>
            <h3>{titleFor(item)}</h3>
            <p className="return-meta">{details}</p>
            {refund != null && <p className="refund-estimate">
              <span>Expected refund {refundFormat.format(refund / 100)}</span>
              {refund > 10_000 && <span className="value-badge">High value</span>}
            </p>}
          </div>
        </div>
        {badge && <span className={badge.urgent ? 'return-badge urgent' : 'return-badge'}>{badge.label}</span>}
      </div>
      <ReturnTimeline item={item} />
      <div className="return-footer">
        <div className="return-actions"><StatusActions item={item} actions={actions} /></div>
        <details className="card-options">
          <summary>More</summary>
          <div className="option-list">
            {item.status === 'open' && retailer && <>
              <a className="text-button" href={retailer.orders} target="_blank" rel="noopener noreferrer">Open {item.retailer}</a>
              <a className="text-button" href={`return-policies.html#${retailer.policy}`} data-return-policy="" aria-haspopup="dialog">Return policy</a>
            </>}
            <button type="button" className="text-button" onClick={() => actions.edit(item)}>Edit</button>
            <button type="button" className="text-button" onClick={() => actions.remove(item)}>Remove</button>
          </div>
        </details>
      </div>
      {item.activity && item.activity.length > 0 && <ActivityHistory activity={item.activity} />}
    </article>
  );
}
````

## account.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f5f0">
  <link rel="icon" type="image/png" href="assets/returnsjar-mark.png">
  <link rel="stylesheet" href="styles.css?v=28">
  <title>Sign in | returnsjar</title>
  <script type="module" src="account.js?v=5"></script>
</head>
<body>
  <header class="site-header">
    <div class="shell header-content account-header">
      <a class="brand" href="./"><img class="brand-mark" src="assets/returnsjar-mark.png" alt="" width="36" height="36"> returnsjar</a>
      <a class="text-button" href="./?add">Add a return as guest</a>
      <a class="about-link" href="about.html" aria-label="About returnsjar" title="About returnsjar">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 11v5"/>
          <circle cx="12" cy="8" r="1" fill="currentColor" stroke="none"/>
        </svg>
      </a>
    </div>
  </header>
  <main class="account-shell">
    <section class="account-card" aria-labelledby="account-heading">
      <h1 id="account-heading">Sign in</h1>
      <p id="account-copy">Pick up where you left off with your returns and refunds.</p>
      <form id="account-form" class="entry-panel" method="post" action="/api/login">
        <div class="fields">
          <label>Username <input name="username" required maxlength="40" autocomplete="username" spellcheck="false" autocapitalize="none"></label>
          <div>
            <label for="account-password">Password</label>
            <div class="password-control">
              <input id="account-password" name="password" type="password" required maxlength="72" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" aria-describedby="password-note">
              <button type="button" id="password-toggle" class="button secondary" aria-label="Show password" aria-controls="account-password" hidden>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/>
                  <circle cx="12" cy="12" r="2.5"/>
                  <path id="password-toggle-slash" d="M4 4l16 16" hidden/>
                </svg>
              </button>
            </div>
            <span class="field-note" id="password-note" hidden>Use at least 12 characters.</span>
          </div>
        </div>
        <p class="form-error" role="alert" id="account-error"></p>
        <div class="dialog-footer"><button class="button primary" id="account-submit" type="submit" disabled>Sign in</button></div>
      </form>
      <div class="account-footer"><span id="switch-copy">New to returnsjar?</span> <a class="text-button" id="switch-mode" href="account.html?create">Create an account</a></div>
    </section>
  </main>
</body>
</html>
````

## account.js

````js
const page = new URLSearchParams(window.location.search);
const creating = page.has('create');
const returnToImports = page.get('next') === 'imports';
const destination = returnToImports ? 'email-imports.html' : './';
const form = document.querySelector('#account-form');
const error = document.querySelector('#account-error');
const submit = document.querySelector('#account-submit');
const password = form.elements.password;
const passwordToggle = document.querySelector('#password-toggle');
const passwordToggleSlash = document.querySelector('#password-toggle-slash');

function setPasswordVisible(visible) {
  password.type = visible ? 'text' : 'password';
  passwordToggle.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
  passwordToggleSlash.toggleAttribute('hidden', !visible);
}

passwordToggle.addEventListener('click', () => setPasswordVisible(password.type === 'password'));
passwordToggle.hidden = false;

if (creating) {
  document.title = 'Create account | returnsjar';
  document.querySelector('#account-heading').textContent = 'Create account';
  document.querySelector('#account-copy').textContent = 'Keep your deadlines and refunds in one place.';
  document.querySelector('#password-note').hidden = false;
  document.querySelector('#switch-copy').textContent = 'Already have an account?';
  const switchLink = document.querySelector('#switch-mode');
  switchLink.href = 'account.html';
  switchLink.textContent = 'Sign in';
  password.autocomplete = 'new-password';
  password.minLength = 12;
  submit.textContent = 'Create account';
} else if (page.has('expired')) {
  error.textContent = 'Your session ended. Sign in again to see your returns.';
}
if (returnToImports) document.querySelector('#switch-mode').href = creating ? 'account.html?next=imports' : 'account.html?create&next=imports';

let session;
try {
  const response = await fetch('/api/session');
  if (!response.ok) throw new Error();
  session = await response.json();
  if (session.username) window.location.replace(destination);
  else submit.disabled = false;
} catch {
  error.textContent = 'The account service is unavailable. Try refreshing this page.';
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (submit.disabled) return;
  error.textContent = '';
  const username = form.elements.username.value.trim();
  const value = password.value;
  setPasswordVisible(false);
  if (creating && !/^[A-Za-z0-9][A-Za-z0-9._-]{2,39}$/.test(username)) {
    error.textContent = 'Use 3 to 40 characters. Start with a letter or number, then use letters, numbers, dots, underscores, or hyphens.';
    form.elements.username.focus();
    return;
  }
  if (creating && new TextEncoder().encode(value).length > 72) {
    error.textContent = 'Use a shorter password. Some characters use more space than others.';
    password.focus();
    return;
  }
  submit.disabled = true;
  const headers = { [session.csrfHeader]: session.csrfToken };
  let created = false;
  try {
    if (creating) {
      const response = await fetch('/api/signup', {
        method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: value })
      });
      if (response.status === 409) {
        error.textContent = 'That username is taken. Try another or sign in.';
        return;
      }
      if (!response.ok) throw new Error();
      created = true;
    }
    const response = await fetch('/api/login', {
      method: 'POST', headers, body: new URLSearchParams({ username, password: value })
    });
    if (response.ok) {
      form.reset();
      window.location.replace(destination);
      return;
    }
    if (!created && response.status === 401) {
      error.textContent = 'The username or password is incorrect.';
      password.focus();
    } else {
      throw new Error();
    }
  } catch {
    error.textContent = created ? 'Your account was created. Use Sign in below to continue.' : 'We couldn’t continue. Try refreshing the page.';
  } finally {
    submit.disabled = false;
  }
});
````

## email-imports.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f5f0">
  <link rel="icon" type="image/png" href="assets/returnsjar-mark.png">
  <link rel="stylesheet" href="styles.css?v=29">
  <title>Review return emails | returnsjar</title>
  <script type="module" src="email-imports.js?v=7"></script>
</head>
<body>
  <header class="site-header">
    <div class="shell header-content">
      <a class="brand" href="./"><img class="brand-mark" src="assets/returnsjar-mark.png" alt="" width="36" height="36"> returnsjar</a>
      <a class="text-button" href="./">Back to returns</a>
    </div>
  </header>
  <main class="shell">
    <section class="intro" aria-labelledby="review-heading">
      <h1 id="review-heading">Review return emails</h1>
      <p class="return-summary">Check the details and save the returns you want to track.</p>
    </section>
    <p id="import-access" role="status" hidden></p>
    <section id="mail-workspace" class="mail-workspace" hidden>
      <p id="mail-status" role="status" tabindex="-1"></p>
      <section id="pending-emails" aria-label="Pending email items">
        <div class="import-toolbar" id="batch-review" hidden>
          <label class="import-selection"><input type="checkbox" id="select-imports"> Select all ready</label>
          <button type="button" class="button primary" id="save-imports" disabled>Save selected</button>
        </div>
        <div id="import-list"></div>
        <nav class="import-actions" aria-label="Pages" id="import-pagination" hidden>
          <button type="button" id="previous-imports" class="button secondary">Previous</button>
          <button type="button" id="next-imports" class="button secondary">Next</button>
        </nav>
      </section>
      <details class="return-card import-upload" id="upload-options">
        <summary>Upload emails or screenshots</summary>
        <form id="email-upload" class="entry-panel">
          <label for="email-file">Email files (.eml) or screenshots</label>
          <input id="email-file" type="file" accept=".eml,message/rfc822,image/png,image/jpeg" multiple required aria-describedby="upload-tip">
          <p id="upload-tip" class="field-note">Drop files here or choose up to 20 PNG, JPG, or .eml files, 2 MB each.</p>
          <div class="import-actions">
            <button type="submit" class="button secondary">Read emails</button>
            <a class="text-button" href="gmail-forwarding.html">Set up Gmail forwarding</a>
          </div>
        </form>
      </details>
    </section>
    <template id="import-card">
      <article class="return-card import-card">
        <div class="import-heading">
          <div>
            <p class="import-retailer"></p>
            <h2 class="import-title"></h2>
            <p class="field-note import-order"></p>
          </div>
          <label class="import-choice"><input type="checkbox" data-select-import></label>
        </div>
        <div class="import-facts">
          <p class="import-deadline"></p>
          <p class="import-refund"></p>
        </div>
        <details class="import-edit">
          <summary>Edit details</summary>
          <form class="entry-panel import-review-form">
            <p class="field-note import-metadata"></p>
            <div class="fields">
              <div class="field-pair">
                <label>Retailer<input name="retailer" required maxlength="70" list="retailer-suggestions"></label>
                <label>Save as<select name="target"><option value="">New return</option></select></label>
              </div>
              <div class="fields" data-new-only>
                <label>Item name<input name="item" maxlength="100"></label>
                <div class="field-pair">
                  <label>Order ID<input name="orderReference" maxlength="100"></label>
                  <label>Item ID<input name="reference" maxlength="100"></label>
                </div>
              </div>
              <div class="field-pair" data-import-deadline>
                <label>Deadline<input name="deadline" type="date"></label>
                <label>Action<select name="action"><option value="return">Return by</option><option value="start">Start return by</option><option value="ship">Ship by</option><option value="drop">Drop off by</option></select></label>
              </div>
              <label data-refund-estimate hidden>Expected refund (USD)
                <input name="expectedRefund" type="number" min="0" max="9999999999.99" step="0.01" inputmode="decimal">
              </label>
              <details class="deadline-fields" data-new-only>
                <summary>Purchase and delivery dates</summary>
                <div class="field-pair">
                  <label>Purchased<input name="purchasedOn" type="date"></label>
                  <label>Delivered<input name="deliveredOn" type="date"></label>
                </div>
              </details>
            </div>
            <p class="form-error" role="alert"></p>
            <div class="import-actions">
              <button type="submit" class="button primary">Save return</button>
              <button type="button" class="text-button" data-dismiss>Dismiss</button>
            </div>
          </form>
        </details>
      </article>
    </template>
    <datalist id="retailer-suggestions"><option value="eBay"><option value="Amazon"><option value="Walmart"><option value="Target"></datalist>
  </main>
</body>
</html>
````

## email-imports.js

````js
import { bindReturnDrop, readReturnFiles } from './email-upload.js?v=2';

const upload = document.querySelector('#email-upload');
const uploadOptions = document.querySelector('#upload-options');
const fileInput = document.querySelector('#email-file');
const list = document.querySelector('#import-list');
const status = document.querySelector('#mail-status');
const pagination = document.querySelector('#import-pagination');
const previous = document.querySelector('#previous-imports');
const next = document.querySelector('#next-imports');
const batchReview = document.querySelector('#batch-review');
const selectImports = document.querySelector('#select-imports');
const saveImports = document.querySelector('#save-imports');
const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium' });
const refundFormat = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const pageSize = 30;
const kindLabels = { purchase: 'Purchase email', deadline: 'Return deadline', shipment: 'Return shipment', refund_notice: 'Refund notice', unknown: 'Return email', screenshot: 'Screenshot' };
let session;
let returns = [];
let offset = 0;
let busy = false;
const reviewChoices = [];

async function api(path, options) {
  const response = await fetch('/api' + path, options);
  if (response.status === 401 || response.status === 403) window.location.assign('account.html?expired&next=imports');
  return response;
}

function renderCard(item) {
  const card = document.querySelector('#import-card').content.firstElementChild.cloneNode(true);
  const title = card.querySelector('.import-title');
  const retailer = card.querySelector('.import-retailer');
  const order = card.querySelector('.import-order');
  const deadline = card.querySelector('.import-deadline');
  const refund = card.querySelector('.import-refund');
  card.querySelector('.import-metadata').textContent = `${kindLabels[item.kind]} · ${dateFormat.format(new Date(item.receivedAt))}`;
  const form = card.querySelector('form');
  const fields = form.elements;
  const error = form.querySelector('.form-error');
  const save = form.querySelector('[type="submit"]');
  const dismiss = form.querySelector('[data-dismiss]');
  const select = card.querySelector('[data-select-import]');
  for (const name of ['retailer', 'item', 'orderReference', 'reference', 'deadline', 'purchasedOn', 'deliveredOn']) {    fields.namedItem(name).value = item[name] ?? '';
  }
  fields.action.value = item.action ?? 'return';
  card.querySelector('[data-refund-estimate]').hidden = item.expectedRefundCents == null;
  if (item.expectedRefundCents != null) fields.expectedRefund.value = (item.expectedRefundCents / 100).toFixed(2);

  const existingReturn = () => returns.find((candidate) => candidate.id === fields.target.value);
  const details = () => {
    const existing = existingReturn();
    const data = Object.fromEntries(['retailer', 'item', 'orderReference', 'reference', 'purchasedOn', 'deliveredOn']
      .map((key) => [key, fields.namedItem(key).value.trim() || null]));
    data.deadline = !existing || existing.status === 'open' ? fields.deadline.value || null : null;
    data.action = data.deadline ? fields.action.value : null;
    const expectedRefund = fields.expectedRefund.valueAsNumber;
    data.expectedRefundCents = Number.isFinite(expectedRefund) ? Math.round(expectedRefund * 100) : null;
    data.returnId = existing?.id ?? null;
    data.version = existing?.version ?? null;
    return data;
  };
  const updatePreview = () => {
    const data = details();
    const reference = data.orderReference || data.reference;
    title.textContent = data.item || (reference ? 'Order ' + reference : 'Return email');
    retailer.textContent = data.retailer || 'Retailer unknown';
    order.textContent = data.item && reference ? 'Order ' + reference : '';
    deadline.textContent = data.deadline
      ? `${fields.action.selectedOptions[0].textContent} ${dateFormat.format(new Date(data.deadline + 'T12:00:00'))}`
      : 'Deadline missing';
    refund.textContent = data.expectedRefundCents == null ? '' : `${refundFormat.format(data.expectedRefundCents / 100)} expected refund`;
    select.setAttribute('aria-label', 'Select ' + title.textContent);
    select.disabled = Boolean(data.returnId || !data.retailer || !(data.item || data.orderReference || data.reference)
      || [...fields].some((field) => field.willValidate && !field.validity.valid));
    if (select.disabled) select.checked = false;
    updateBatchReview();
  };
  reviewChoices.push({ id: item.id, select, details });
  select.addEventListener('change', updateBatchReview);
  form.addEventListener('input', updatePreview);

  const updateMode = () => {
    const existing = existingReturn();
    form.querySelectorAll('[data-new-only]').forEach((section) => { section.hidden = Boolean(existing); });
    form.querySelector('[data-import-deadline]').hidden = Boolean(existing && existing.status !== 'open');
    save.textContent = existing ? 'Link to return' : 'Save return';
    updatePreview();
  };
  const updateTargets = () => {
    fields.target.replaceChildren(new Option('New return', ''));
    const retailer = fields.retailer.value.trim().toLowerCase();
    for (const candidate of returns.filter((entry) => (entry.other || entry.retailer).toLowerCase() === retailer)) {
      fields.target.add(new Option(candidate.item || candidate.reference, candidate.id));
    }
    updateMode();
  };
  fields.retailer.addEventListener('input', updateTargets);
  fields.target.addEventListener('change', updateMode);
  updateTargets();

  const review = async (action, payload, text) => {
    if (busy) return;
    busy = true;
    updateBatchReview();
    save.disabled = true;
    dismiss.disabled = true;
    error.textContent = '';
    try {
      const headers = { [session.csrfHeader]: session.csrfToken };
      if (payload) headers['Content-Type'] = 'application/json';
      const response = await api(`/imports/items/${item.id}/${action}`, { method: 'POST', headers, body: payload && JSON.stringify(payload) });
      if (!response.ok) {
        error.textContent = response.status === 409 ? 'This item or return changed. Refresh and try again.' : 'Check the retailer, item, and dates.';
        return;
      }
      status.textContent = text;
      await loadPage();
    } catch {
      error.textContent = 'Couldn’t finish the review. Try again.';
    } finally {
      busy = false;
      save.disabled = false;
      dismiss.disabled = false;
      updateBatchReview();
    }
  };
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = details();
    if (!data.returnId && !data.item && !data.orderReference && !data.reference) {
      error.textContent = 'Enter an item name, order ID, or item ID.';
      fields.namedItem('item').focus();
      return;
    }
    review('approve', data, data.returnId ? 'Email linked to your return.' : 'Return saved.');
  });
  dismiss.addEventListener('click', () => review('dismiss', null, 'Email item dismissed.'));
  return card;
}

function updateBatchReview() {
  const eligible = reviewChoices.filter(({ select }) => !select.disabled);
  const selected = eligible.filter(({ select }) => select.checked).length;
  batchReview.hidden = !eligible.length;
  selectImports.checked = Boolean(eligible.length && selected === eligible.length);
  selectImports.indeterminate = selected > 0 && selected < eligible.length;
  saveImports.disabled = busy || !selected;
  saveImports.textContent = selected ? `Save selected (${selected})` : 'Save selected';
}

selectImports.addEventListener('change', () => {
  for (const { select } of reviewChoices) if (!select.disabled) select.checked = selectImports.checked;
  updateBatchReview();
});

saveImports.addEventListener('click', async () => {
  if (busy) return;
  const selected = reviewChoices.filter(({ select }) => select.checked && !select.disabled)
    .map(({ id, details }) => ({ id, details: details() }));
  if (!selected.length) return;
  busy = true;
  updateBatchReview();
  status.textContent = 'Saving selected returns…';
  try {
    const response = await api('/imports/approve', {
      method: 'POST', headers: { 'Content-Type': 'application/json', [session.csrfHeader]: session.csrfToken },
      body: JSON.stringify(selected)
    });
    if (!response.ok) {
      status.textContent = 'Couldn’t save this group. Check the selected returns and try again.';
      return;
    }
    status.textContent = selected.length === 1 ? '1 return saved.' : `${selected.length} returns saved.`;
    await loadPage();
    status.focus({ preventScroll: true });
  } catch {
    status.textContent = 'Couldn’t confirm the save. Try again.';
  } finally {
    busy = false;
    updateBatchReview();
  }
});

async function loadPage() {
  const [itemsResponse, returnsResponse] = await Promise.all([
    api(`/imports?limit=${pageSize}&offset=${offset}`), api('/returns')
  ]);
  if (!itemsResponse.ok || !returnsResponse.ok) throw new Error('Could not load return emails');
  const page = await itemsResponse.json();
  if (!page.items.length && offset > 0) {
    offset = Math.max(0, offset - pageSize);
    return loadPage();
  }
  returns = await returnsResponse.json();
  reviewChoices.length = 0;
  list.replaceChildren(...page.items.map(renderCard));
  updateBatchReview();
  if (!page.items.length) {
    const empty = document.createElement('p');
    empty.className = 'empty';
    empty.textContent = 'No emails to review. Forward a return email or upload the file below.';
    list.append(empty);
  }
  previous.disabled = offset === 0;
  next.disabled = !page.hasMore;
  pagination.hidden = offset === 0 && !page.hasMore;
}

async function movePage(direction) {
  if (busy) return;
  busy = true;
  const originalOffset = offset;
  offset += direction * pageSize;
  try {
    await loadPage();
  } catch {
    offset = originalOffset;
    status.textContent = 'Couldn’t load that page. Try again.';
  } finally {
    busy = false;
    updateBatchReview();
  }
}

previous.addEventListener('click', () => movePage(-1));
next.addEventListener('click', () => movePage(1));
upload.addEventListener('submit', async (event) => {
  event.preventDefault();
  uploadFiles([...fileInput.files]);
});
bindReturnDrop(upload, uploadFiles);

async function uploadFiles(files) {
  if (busy || !session?.username) return;
  const button = upload.querySelector('button[type="submit"]');
  busy = true;
  updateBatchReview();
  button.disabled = true;
  status.textContent = 'Reading your files…';
  try {
    const result = await readReturnFiles(files, session);
    if (result.expired) {
      window.location.assign('account.html?expired&next=imports');
      return;
    }
    status.textContent = result.message;
    if (!result.complete) return;
    fileInput.value = '';
    offset = 0;
    await loadPage();
  } catch {
    status.textContent = 'Couldn’t finish the upload. Try again.';
  } finally {
    busy = false;
    button.disabled = false;
    updateBatchReview();
  }
}

try {
  const response = await api('/session');
  if (!response.ok) throw new Error('Could not check session');
  session = await response.json();
  if (session.username) {
    document.querySelector('#mail-workspace').hidden = false;
    await loadPage();
    if (window.location.hash === '#email-upload') {
      uploadOptions.open = true;
      uploadOptions.scrollIntoView({ block: 'nearest' });
    }
  } else {
    window.location.replace('account.html?next=imports');
  }
} catch {
  const access = document.querySelector('#import-access');
  access.hidden = false;
  access.textContent = 'Couldn’t load the review queue. Refresh to try again.';
}
````

## email-upload.js

````js
const fileTypes = new Map([['eml', 'message/rfc822'], ['png', 'image/png'], ['jpg', 'image/jpeg'], ['jpeg', 'image/jpeg']]);
const typeOf = (file) => fileTypes.get(file.name.toLowerCase().split('.').at(-1));

export function bindReturnDrop(zone, useFiles) {
  zone.addEventListener('dragover', (event) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    zone.dataset.dragging = '';
  });
  zone.addEventListener('dragleave', () => delete zone.dataset.dragging);
  zone.addEventListener('drop', (event) => {
    if (!event.dataTransfer.types.includes('Files')) return;
    event.preventDefault();
    delete zone.dataset.dragging;
    useFiles([...event.dataTransfer.files]);
  });
}

export async function readReturnFiles(files, session) {
  if (!files.length || files.length > 20 || files.some((file) => !typeOf(file)
      || !file.size || file.size > 2 * 1024 * 1024)) {
    return { message: 'Choose up to 20 PNG, JPG, or .eml files, each up to 2 MB.' };
  }

  const hasImages = files.some((file) => typeOf(file).startsWith('image/'));
  let drafts = 0;
  let duplicates = 0;
  let skipped = 0;
  try {
    for (const file of files) {
      const type = typeOf(file);
      const endpoint = type.startsWith('image/') ? '/api/imports/screenshot' : '/api/imports/upload';
      const response = await fetch(endpoint, {
        method: 'POST',
        body: file,
        headers: { 'Content-Type': type, [session.csrfHeader]: session.csrfToken }
      });
      if (response.status === 401 || response.status === 403) return { expired: true };
      if (response.status === 503) return { message: 'Screenshot reading is busy or unavailable. Try again shortly.' };
      if (response.status === 422) {
        skipped++;
        continue;
      }
      if (!response.ok) throw new Error('Could not read email');
      const result = await response.json();
      drafts += result.drafts;
      duplicates += result.duplicates;
      skipped += result.skipped;
    }
  } catch {
    return { message: 'Couldn’t finish the upload. Try again.' };
  }

  let message = drafts ? `${drafts} ${drafts === 1 ? 'item' : 'items'} ready to review.`
    : duplicates ? (hasImages ? 'These files are already imported.' : 'These emails are already imported.')
      : 'Couldn’t find return details in the selected files.';
  if (skipped && (drafts || duplicates)) message += ` ${skipped} ${skipped === 1 ? 'file was' : 'files were'} skipped.`;
  return { complete: true, drafts, skipped, message };
}
````

## gmail-forwarding.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f5f0">
  <link rel="icon" type="image/png" href="assets/returnsjar-mark.png">
  <link rel="stylesheet" href="styles.css?v=28">
  <title>Gmail forwarding | returnsjar</title>
  <script type="module">
    import { initializeGmailForwarding } from './gmail-filter.js?v=9';
    initializeGmailForwarding();
  </script>
</head>
<body>
  <header class="site-header">
    <div class="shell header-content">
      <a class="brand" href="./"><img class="brand-mark" src="assets/returnsjar-mark.png" alt="" width="36" height="36"> returnsjar</a>
      <a class="text-button" href="./?add">Back to Add return</a>
    </div>
  </header>
  <main class="account-shell forwarding-shell">
    <section class="account-card" aria-labelledby="forwarding-heading">
      <h1 id="forwarding-heading">Forward return emails</h1>
      <p>Set up forwarding once in desktop Gmail. You’ll review and turn on the filter there.</p>
      <form id="gmail-filter-form" class="entry-panel">
        <div class="fields">
          <label for="forward-to" id="forward-address-label">Verified forwarding address</label>
          <input id="forward-to" type="email" required maxlength="254" autocomplete="off" spellcheck="false" placeholder="Enter your receiving address" aria-describedby="forward-address-note">
          <p class="field-note" id="forward-address-note">Use an address you’ve added and verified in <a href="https://mail.google.com/mail/u/0/#settings/fwdandpop" target="_blank" rel="noopener noreferrer">Gmail forwarding settings</a>. The local demo can prepare filters for your address.</p>
          <div class="import-actions" id="private-inbox-actions" hidden>
            <button type="button" class="button secondary" id="copy-inbox-address">Copy address</button>
            <button type="button" class="text-button" id="check-inbox-verification">Check for Gmail verification</button>
          </div>
          <p class="field-note" id="private-inbox-status" role="status"></p>
          <a class="button secondary" id="inbox-confirmation" target="_blank" rel="noopener noreferrer" hidden>Open Gmail verification</a>
          <details class="email-options">
            <summary>Choose retailers</summary>
            <fieldset class="retailer-options">
              <legend>Retailers to include</legend>
              <button type="button" id="select-all-retailers" class="text-button">Select all</button>
              <div class="retailer-choices"></div>
            </fieldset>
          </details>
          <p class="form-error" id="gmail-filter-error" role="alert"></p>
          <div class="forwarding-review" aria-labelledby="forwarding-review-heading">
            <h2 id="forwarding-review-heading">What Gmail will forward</h2>
            <p id="gmail-filter-review">Enter a receiving address to review your filter.</p>
            <p>Automatic forwarding imports returns when the email confirms they started within the last 30 days.</p>
          </div>
          <div class="forwarding-actions">
            <a class="button secondary" id="preview-gmail-filter" target="_blank" rel="noopener noreferrer" hidden>Preview matches in Gmail <span aria-hidden="true">↗</span></a>
            <button type="submit" class="button primary" id="download-gmail-filter" aria-describedby="gmail-download-note" disabled>Download filter &amp; open Gmail</button>
          </div>
          <p class="field-note" id="gmail-download-note">This downloads the filter file and opens Gmail settings in a new tab.</p>
        </div>
      </form>
      <div class="filter-next">
        <h2>Install the filter in Gmail</h2>
        <p>Check that Gmail is open to the account you want to use. In <a id="gmail-filter-settings" href="https://mail.google.com/mail/u/0/#settings/filters" target="_blank" rel="noopener noreferrer">Gmail filter settings</a>, choose <strong>Import filters</strong>, select the downloaded file, and click <strong>Create filters</strong>.</p>
        <p>Replace any older returnsjar filter. To catch up on existing emails, use <a href="./?add">Add return</a> to search the last 30 or 60 days, then forward selected emails as attachments.</p>
        <p class="stop-forwarding">To stop forwarding, delete the filter in Gmail’s <strong>Filters and Blocked Addresses</strong> settings.</p>
        <p id="gmail-filter-status" role="status"></p>
      </div>
    </section>
  </main>
</body>
</html>
````

## gmail-filter.js

````js
const retailerDomains = new Map();

export async function loadEmailRetailers() {
  const response = await fetch(new URL('./assets/email-retailers.json', import.meta.url));
  if (!response.ok) throw new Error('Couldn’t load the retailer list.');
  const entries = await response.json();
  for (const { id, domain } of entries) retailerDomains.set(id, domain);
  return entries.sort((a, b) => a.name.localeCompare(b.name, 'en-US'));
}

const returnStartSubjects = [
  'return request received', 'received your return request', 'return request submitted', 'return requested',
  'return initiated', 'return has been initiated', 'return started', 'return has been started', 'started your return'
];

const returnUpdateSubjects = [
  'return request', 'return confirmation', 'return approved', 'return has been approved', 'return label',
  'return instructions', 'return authorized', 'return authorization', 'return received', 'received your return',
  'refund issued', 'refund has been issued', 'refund processed', 'refund has been processed', 'refund confirmation',
  'refund for your order'
];

const allRetailerSubjects = [
  'return request', 'return requested', 'return started', 'return initiated', 'return approved',
  'return has been approved', 'return label', 'return confirmation', 'return instructions',
  'return received', 'send the item back', 'refund issued', 'refund processed', 'refund confirmation'
];

const platformLookupSubjects = new Map([
  ['amazon', ['return shipping label']],
  ['ebay', ['send the item back']],
  ['target', ['drive up return', 'return mailing label']],
  ['walmart', ['return barcode', 'return pickup']]
]);

export function gmailSenderDomain(store) {
  return retailerDomains.get(store) ?? '';
}

function gmailQuery(stores, phrases) {
  const senders = [...new Set(stores.map(gmailSenderDomain).filter(Boolean))];
  if (!senders.length) return '';
  const from = senders.map((domain) => 'from:' + domain).join(' ');
  const subjects = phrases.map((subject) => `subject:"${subject}"`).join(' ');
  return `{${from}} {${subjects}}`;
}

export function gmailReturnQuery(stores) {
  return gmailQuery(stores, returnStartSubjects);
}

export function gmailLookupQuery(store) {
  if (!store) return gmailQuery([...retailerDomains.keys()], allRetailerSubjects);
  return gmailQuery([store], [...returnStartSubjects, ...returnUpdateSubjects, ...(platformLookupSubjects.get(store) ?? [])]);
}

export function recentGmailSearch(query, days = 30) {
  return 'https://mail.google.com/mail/u/0/#search/' + encodeURIComponent(query + ' newer_than:' + days + 'd');
}

export async function ensureForwardingInbox(session) {
  const response = await fetch('/api/email-inbox', {
    method: 'POST', headers: { [session.csrfHeader]: session.csrfToken }
  });
  if (!response.ok) throw new Error('Could not load the forwarding address');
  return response.json();
}

function escapeXml(value) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;').replaceAll("'", '&apos;');
}

export function buildGmailFilter(stores, address) {
  const query = gmailReturnQuery(stores);
  const recipient = address.trim();
  const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i;
  if (!query || !emailPattern.test(recipient) || recipient.length > 254) {
    throw new Error('Choose a retailer and enter a valid forwarding address.');
  }
  const now = new Date();
  const updated = now.toISOString();
  const id = now.getTime();
  return `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xmlns:apps="http://schemas.google.com/apps/2006">
  <title>Mail Filters</title>
  <id>tag:mail.google.com,2008:filters:${id}</id>
  <updated>${updated}</updated>
  <author><name>returnsjar</name></author>
  <entry>
    <category term="filter"/>
    <title>Mail Filter</title>
    <id>tag:mail.google.com,2008:filter:${id}</id>
    <updated>${updated}</updated>
    <content/>
    <apps:property name="hasTheWord" value="${escapeXml(query)}"/>
    <apps:property name="forwardTo" value="${escapeXml(recipient)}"/>
  </entry>
</feed>
`;
}

export async function initializeGmailForwarding() {
  const form = document.querySelector('#gmail-filter-form');
  const address = document.querySelector('#forward-to');
  const preview = document.querySelector('#preview-gmail-filter');
  const submit = document.querySelector('#download-gmail-filter');
  const status = document.querySelector('#gmail-filter-status');
  const error = document.querySelector('#gmail-filter-error');
  const settings = document.querySelector('#gmail-filter-settings');
  const review = document.querySelector('#gmail-filter-review');
  const storeChoices = form.querySelector('.retailer-choices');
  let retailers;
  try {
    retailers = await loadEmailRetailers();
  } catch {
    error.textContent = 'Couldn’t load the retailer list. Refresh to try again.';
    return;
  }

  const requestedStore = new URLSearchParams(window.location.search).get('store');
  const preselectedStore = retailerDomains.has(requestedStore) ? requestedStore : '';
  const controls = retailers.map(({ id, name }) => {
    const label = document.createElement('label');
    const control = document.createElement('input');
    control.type = 'checkbox';
    control.name = 'store';
    control.value = id;
    control.checked = !preselectedStore || preselectedStore === id;
    label.append(control, name);
    storeChoices.append(label);
    return control;
  });

  const selectedStores = () => controls.filter((control) => control.checked);
  const update = () => {
    const stores = selectedStores();
    const query = gmailReturnQuery(stores.map((store) => store.value));
    preview.hidden = !query;
    if (query) preview.href = recentGmailSearch(query);
    submit.disabled = !query;
    const scope = stores.length === 1 ? stores[0].labels[0].textContent
      : stores.length === controls.length ? 'all supported retailers' : 'the retailers you selected';
    review.textContent = query
      ? `New return-start emails from ${scope} will go to ${address.validity.valid ? address.value.trim() : 'the forwarding address you enter'}.`
      : 'Choose at least one retailer to review your filter.';
    status.textContent = '';
    error.textContent = query ? '' : 'Choose at least one retailer.';
  };
  form.querySelector('#select-all-retailers').addEventListener('click', () => {
    controls.forEach((control) => { control.checked = true; });
    update();
  });
  form.addEventListener('input', update);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    status.textContent = '';
    error.textContent = '';
    let xml;
    try {
      xml = buildGmailFilter(selectedStores().map((store) => store.value), address.value);
    } catch (failure) {
      error.textContent = failure.message;
      return;
    }
    const download = document.createElement('a');
    const url = URL.createObjectURL(new Blob([xml], { type: 'application/xml' }));
    download.href = url;
    download.download = 'returnsjar-gmail-filter.xml';
    form.append(download);
    download.click();
    download.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    status.textContent = 'Your filter is ready to import into Gmail.';
    window.open(settings.href, '_blank', 'noopener,noreferrer');
  });
  update();
  loadPrivateInbox(address, update);
}

async function loadPrivateInbox(address, updateFilter) {
  try {
    const sessionResponse = await fetch('/api/session');
    if (!sessionResponse.ok) return;
    const session = await sessionResponse.json();
    if (!session.username) return;
    const inbox = await ensureForwardingInbox(session);
    const note = document.querySelector('#forward-address-note');
    const settings = note.querySelector('a');
    if (!inbox.enabled) {
      note.replaceChildren('This app has no receiving address configured. You can use an address you’ve verified in ', settings, '.');
      return;
    }
    if (!inbox.address) return;

    document.querySelector('#forward-address-label').textContent = 'Your private returnsjar address';
    note.replaceChildren('Add this address in ', settings, ', then check here for the confirmation.');
    address.value = inbox.address;
    address.readOnly = true;
    document.querySelector('#private-inbox-actions').hidden = false;
    const status = document.querySelector('#private-inbox-status');
    const confirmation = document.querySelector('#inbox-confirmation');
    const code = (result) => {
      confirmation.hidden = !result.verificationUrl;
      if (result.verificationUrl) confirmation.href = result.verificationUrl;
      else confirmation.removeAttribute('href');
      return result.verificationCode ? 'Gmail confirmation code: ' + result.verificationCode
        : result.verificationUrl ? 'Gmail sent a confirmation link.' : '';
    };
    status.textContent = code(inbox);
    updateFilter();
    document.querySelector('#copy-inbox-address').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(inbox.address);
        status.textContent = 'Forwarding address copied.';
      } catch {
        address.select();
        status.textContent = 'Copy the selected forwarding address.';
      }
    });
    document.querySelector('#check-inbox-verification').addEventListener('click', async () => {
      try {
        const result = await fetch('/api/email-inbox');
        if (!result.ok) throw new Error();
        status.textContent = code(await result.json()) || 'Waiting for Gmail’s confirmation email.';
      } catch {
        status.textContent = 'Couldn’t check verification. Try again.';
      }
    });
  } catch {
    // A standalone preview can still prepare a filter for a shopper-provided address.
  }
}
````

## return-policies.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f5f0">
  <link rel="icon" type="image/png" href="assets/returnsjar-mark.png">
  <link rel="stylesheet" href="styles.css?v=28">
  <title>Return policies | returnsjar</title>
</head>
<body>
  <header class="site-header">
    <div class="shell header-content">
      <a class="brand" href="./"><img class="brand-mark" src="assets/returnsjar-mark.png" alt="" width="36" height="36"> returnsjar</a>
      <a class="text-button" href="./">Back to returns</a>
    </div>
  </header>
  <main class="shell">
    <section class="intro" aria-labelledby="policy-heading">
      <h1 id="policy-heading">Return policies</h1>
      <p class="return-summary">General U.S. return windows. Check your order or return confirmation for your item’s exact deadline.</p>
    </section>
    <div class="policy-grid">
      <article class="return-card policy-card" id="amazon" aria-labelledby="amazon-heading">
        <div class="return-identity">
          <span class="retailer-icon" aria-hidden="true">A<img src="assets/retailers/amazon.png" alt=""></span>
          <h2 id="amazon-heading">Amazon</h2>
        </div>
        <strong>30 days from delivery for most items</strong>
        <p>Condition and product exceptions apply. Check eligibility in your order history.</p>
        <a class="text-button" href="https://digprjsurvey.amazon.com/csad/help/node/GKM69DUUYKQWKWX7?theme=light" target="_blank" rel="noopener noreferrer">Amazon policy <span aria-hidden="true">↗</span></a>
      </article>
      <article class="return-card policy-card" id="ebay" aria-labelledby="ebay-heading">
        <div class="return-identity">
          <span class="retailer-icon" aria-hidden="true">E<img src="assets/retailers/ebay.png" alt=""></span>
          <h2 id="ebay-heading">eBay</h2>
        </div>
        <strong>Return windows vary by seller</strong>
        <p>Check the listing in Purchases. Damaged items or items that differ from the listing may qualify for eBay buyer protection.</p>
        <a class="text-button" href="https://www.ebay.com/help/buying/returns/exchanges-returns-policy?id=4041" target="_blank" rel="noopener noreferrer">eBay policy <span aria-hidden="true">↗</span></a>
      </article>
      <article class="return-card policy-card" id="target" aria-labelledby="target-heading">
        <div class="return-identity">
          <span class="retailer-icon" aria-hidden="true">T<img src="assets/retailers/target.png" alt=""></span>
          <h2 id="target-heading">Target</h2>
        </div>
        <strong>90 days for most unopened items sold by Target</strong>
        <p>Target Plus usually allows 30 days for eligible unopened items. Check the item’s Shipping &amp; Returns details for exceptions.</p>
        <a class="text-button" href="https://www.target.com/help/article/000061980" target="_blank" rel="noopener noreferrer">Target policy <span aria-hidden="true">↗</span></a>
      </article>
      <article class="return-card policy-card" id="walmart" aria-labelledby="walmart-heading">
        <div class="return-identity">
          <span class="retailer-icon" aria-hidden="true">W<img src="assets/retailers/walmart.png" alt=""></span>
          <h2 id="walmart-heading">Walmart</h2>
        </div>
        <strong>90 days for most items sold by Walmart</strong>
        <p>Most Marketplace items have a 30-day window. Some categories, including phones and major appliances, have shorter windows.</p>
        <a class="text-button" href="https://corporate.walmart.com/policies#return-policy" target="_blank" rel="noopener noreferrer">Walmart policy <span aria-hidden="true">↗</span></a>
      </article>
    </div>
    <p class="field-note policy-reviewed">Policies checked <time datetime="2026-12-16">Dec 16, 2026</time>.</p>
  </main>
</body>
</html>
````

## return-policy-dialog.js

````js
const policyDialog = document.createElement('dialog');
policyDialog.id = 'policy-dialog';
policyDialog.setAttribute('aria-labelledby', 'policy-title');
policyDialog.innerHTML = `
  <div class="dialog-header">
    <h2 id="policy-title">Return policies</h2>
    <form method="dialog">
      <button class="icon-button" type="submit" aria-label="Close return policies" autofocus>×</button>
    </form>
  </div>
  <label class="return-select" for="policy-store">Choose a retailer
    <select id="policy-store"><option value="">Select a retailer</option></select>
  </label>
  <p id="policy-status" class="field-note" role="status"></p>
  <p id="policy-note" class="field-note"></p>
  <div id="policy-content"></div>`;
document.body.append(policyDialog);

const policyTitle = policyDialog.querySelector('#policy-title');
const policyStore = policyDialog.querySelector('#policy-store');
const policyStatus = policyDialog.querySelector('#policy-status');
const policyNote = policyDialog.querySelector('#policy-note');
const policyContent = policyDialog.querySelector('#policy-content');
let retailerList;
let policyPage;

async function loadRetailers() {
  retailerList ??= fetch('assets/email-retailers.json').then(async (response) => {
    if (!response.ok) throw new Error('Could not load retailers');
    return response.json();
  }).catch((error) => {
    retailerList = null;
    throw error;
  });
  const retailers = await retailerList;
  if (policyStore.options.length === 1) {
    for (const retailer of retailers) {
      policyStore.add(new Option(retailer.name, retailer.id));
    }
  }
  return retailers;
}

function showUnverifiedPolicy(retailer) {
  const card = document.createElement('article');
  card.className = 'return-card policy-card';
  const heading = document.createElement('h3');
  heading.textContent = retailer.name;
  const message = document.createElement('p');
  message.textContent = 'We don’t have a verified general policy summary for this retailer yet. Return eligibility and deadlines can vary by item, seller, and order. Check the return-by date in your order or return confirmation.';
  const link = document.createElement('a');
  link.className = 'text-button';
  link.href = `https://${retailer.domain}`;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = `Open ${retailer.name}`;
  card.append(heading, message, link);
  policyContent.replaceChildren(card);
}

async function showPolicy(store) {
  policyDialog.dataset.store = store;
  policyTitle.textContent = store ? 'Return policy' : 'Return policies';
  policyStatus.textContent = store ? 'Loading policy…' : '';
  policyNote.textContent = store ? '' : 'Choose a retailer to see its policy guidance.';
  policyContent.replaceChildren();
  if (!store) return;

  try {
    const [retailers, source] = await Promise.all([
      loadRetailers(),
      policyPage ??= fetch('return-policies.html').then(async (response) => {
        if (!response.ok) throw new Error('Could not load return policies');
        return new DOMParser().parseFromString(await response.text(), 'text/html');
      }).catch((error) => {
        policyPage = null;
        throw error;
      })
    ]);
    if (!policyDialog.open || policyDialog.dataset.store !== store) return;
    policyStore.value = store;
    const retailer = retailers.find((entry) => entry.id === store);
    const policy = source.getElementById(store);
    if (!retailer) throw new Error('Unknown retailer');
    policyNote.textContent = source.querySelector('.return-summary')?.textContent ?? '';
    if (policy) policyContent.replaceChildren(policy.cloneNode(true));
    else showUnverifiedPolicy(retailer);
    policyStatus.textContent = '';
  } catch {
    if (policyDialog.open && policyDialog.dataset.store === store) {
      policyStatus.textContent = 'Couldn’t load the policy. Close this window and try again.';
    }
  }
}

policyStore.addEventListener('change', () => showPolicy(policyStore.value));

document.addEventListener('click', async (event) => {
  const link = event.target.closest('a[data-return-policy]');
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const store = link.hash.slice(1);
  policyStore.value = store;
  policyStatus.textContent = 'Loading retailers…';
  policyDialog.showModal();
  try {
    await loadRetailers();
  } catch {
    policyStatus.textContent = 'Couldn’t load the retailer list. Close this window and try again.';
    return;
  }
  await showPolicy(store);
});
````

## about.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f4f5f0">
  <meta name="description" content="Learn how returnsjar tracks online shopping returns from deadline to refund.">
  <link rel="icon" type="image/png" href="assets/returnsjar-mark.png">
  <link rel="stylesheet" href="styles.css?v=28">
  <title>About returnsjar</title>
  <script type="module" src="return-policy-dialog.js?v=1"></script>
</head>
<body>
  <header class="site-header">
    <div class="shell header-content">
      <a class="brand" href="./"><img class="brand-mark" src="assets/returnsjar-mark.png" alt="" width="36" height="36"> returnsjar</a>
      <a class="text-button" href="./">Back to returns</a>
    </div>
  </header>
  <main class="shell">
    <section class="intro" aria-labelledby="about-heading">
      <h1 id="about-heading">About returnsjar</h1>
      <p class="return-summary">Keep your online shopping returns, deadlines, and refunds in one place.</p>
      <div class="about-actions">
        <a class="button primary" href="./?add">Add a return</a>
        <a class="text-button" href="return-policies.html" data-return-policy aria-haspopup="dialog">Check return policies</a>
      </div>
    </section>
    <section aria-labelledby="how-it-works">
      <h2 id="how-it-works">How it works</h2>
      <ol class="about-steps" role="list">
        <li class="return-card">
          <h3>To return</h3>
          <p>Start with the retailer. Paste the confirmation email or add the return by hand. Use the deadline shown on your order or in the email.</p>
        </li>
        <li class="return-card">
          <h3>Refund pending</h3>
          <p>After you ship or drop off an item, select <strong>Mark as sent</strong>. If your confirmation included a refund estimate, you can see the amount on the return card.</p>
        </li>
        <li class="return-card">
          <h3>Completed</h3>
          <p>Select <strong>Mark refund received</strong> when the money arrives. You can review the dates on your timeline.</p>
        </li>
      </ol>
      <p class="about-account">Use the Platform filter to focus on one retailer across all three tabs. <a href="account.html">Sign in to see your saved returns.</a></p>
    </section>
  </main>
</body>
</html>
````

## assets/email-retailers.json

````json
[
  {"id":"amazon","name":"Amazon","domain":"amazon.com"},
  {"id":"walmart","name":"Walmart","domain":"walmart.com"},
  {"id":"ebay","name":"eBay","domain":"ebay.com"},
  {"id":"target","name":"Target","domain":"target.com"},
  {"id":"temu","name":"Temu","domain":"temu.com"},
  {"id":"etsy","name":"Etsy","domain":"etsy.com"},
  {"id":"costco","name":"Costco","domain":"costco.com"},
  {"id":"home-depot","name":"The Home Depot","domain":"homedepot.com"},
  {"id":"apple","name":"Apple","domain":"apple.com"},
  {"id":"lowes","name":"Lowe's","domain":"lowes.com"},
  {"id":"nordstrom","name":"Nordstrom","domain":"nordstrom.com"},
  {"id":"best-buy","name":"Best Buy","domain":"bestbuy.com"},
  {"id":"wayfair","name":"Wayfair","domain":"wayfair.com"},
  {"id":"gap","name":"Gap","domain":"gap.com"},
  {"id":"macys","name":"Macy's","domain":"macys.com"},
  {"id":"kohls","name":"Kohl's","domain":"kohls.com"},
  {"id":"shein","name":"SHEIN","domain":"shein.com"},
  {"id":"aliexpress","name":"AliExpress","domain":"aliexpress.com"},
  {"id":"sams-club","name":"Sam's Club","domain":"samsclub.com"},
  {"id":"bh-photo","name":"B&H Photo","domain":"bhphotovideo.com"},
  {"id":"dell","name":"Dell","domain":"dell.com"},
  {"id":"newegg","name":"Newegg","domain":"newegg.com"},
  {"id":"nintendo","name":"Nintendo","domain":"nintendo.com"},
  {"id":"nike","name":"Nike","domain":"nike.com"},
  {"id":"adidas","name":"Adidas","domain":"adidas.com"},
  {"id":"lululemon","name":"lululemon","domain":"lululemon.com"},
  {"id":"dicks","name":"Dick's Sporting Goods","domain":"dickssportinggoods.com"},
  {"id":"rei","name":"REI","domain":"rei.com"},
  {"id":"zara","name":"Zara","domain":"zara.com"},
  {"id":"victorias-secret","name":"Victoria's Secret","domain":"victoriassecret.com"},
  {"id":"abercrombie","name":"Abercrombie & Fitch","domain":"abercrombie.com"},
  {"id":"american-eagle","name":"American Eagle","domain":"ae.com"},
  {"id":"jcrew","name":"J.Crew","domain":"jcrew.com"},
  {"id":"saks","name":"Saks Fifth Avenue","domain":"saksfifthavenue.com"},
  {"id":"ralph-lauren","name":"Ralph Lauren","domain":"ralphlauren.com"},
  {"id":"anthropologie","name":"Anthropologie","domain":"anthropologie.com"},
  {"id":"bloomingdales","name":"Bloomingdale's","domain":"bloomingdales.com"},
  {"id":"neiman-marcus","name":"Neiman Marcus","domain":"neimanmarcus.com"},
  {"id":"jcpenney","name":"JCPenney","domain":"jcpenney.com"},
  {"id":"coach","name":"Coach","domain":"coach.com"},
  {"id":"the-realreal","name":"The RealReal","domain":"therealreal.com"},
  {"id":"stockx","name":"StockX","domain":"stockx.com"},
  {"id":"poshmark","name":"Poshmark","domain":"poshmark.com"},
  {"id":"mercari","name":"Mercari","domain":"mercari.com"},
  {"id":"sephora","name":"Sephora","domain":"sephora.com"},
  {"id":"ulta","name":"Ulta Beauty","domain":"ulta.com"},
  {"id":"chewy","name":"Chewy","domain":"chewy.com"},
  {"id":"petco","name":"Petco","domain":"petco.com"},
  {"id":"ikea","name":"IKEA","domain":"ikea.com"},
  {"id":"williams-sonoma","name":"Williams Sonoma","domain":"williams-sonoma.com"}
]
````

## package.json

````json
{
  "name": "returnsjar-ui",
  "private": true,
  "scripts": {
    "build": "npm run typecheck && esbuild frontend/dashboard.tsx --bundle --minify --format=esm --target=es2022 --legal-comments=inline --outfile=target/generated-frontend/assets/dashboard.js",
    "typecheck": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^19.2.0",
    "react-dom": "^19.2.0"
  },
  "devDependencies": {
    "@types/react": "^19.2.0",
    "@types/react-dom": "^19.2.0",
    "esbuild": "^0.27.0",
    "typescript": "~5.9.3"
  }
}
````

## package-lock.json

````json
{
  "name": "returnsjar-ui",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "returnsjar-ui",
      "dependencies": {
        "react": "^19.2.0",
        "react-dom": "^19.2.0"
      },
      "devDependencies": {
        "@types/react": "^19.2.0",
        "@types/react-dom": "^19.2.0",
        "esbuild": "^0.27.0",
        "typescript": "~5.9.3"
      }
    },
    "node_modules/@esbuild/aix-ppc64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.27.7.tgz",
      "integrity": "sha512-EKX3Qwmhz1eMdEJokhALr0YiD0lhQNwDqkPYyPhiSwKrh7/4KRjQc04sZ8db+5DVVnZ1LmbNDI1uAMPEUBnQPg==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "aix"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.27.7.tgz",
      "integrity": "sha512-jbPXvB4Yj2yBV7HUfE2KHe4GJX51QplCN1pGbYjvsyCZbQmies29EoJbkEc+vYuU5o45AfQn37vZlyXy4YJ8RQ==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.27.7.tgz",
      "integrity": "sha512-62dPZHpIXzvChfvfLJow3q5dDtiNMkwiRzPylSCfriLvZeq0a1bWChrGx/BbUbPwOrsWKMn8idSllklzBy+dgQ==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/android-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.27.7.tgz",
      "integrity": "sha512-x5VpMODneVDb70PYV2VQOmIUUiBtY3D3mPBG8NxVk5CogneYhkR7MmM3yR/uMdITLrC1ml/NV1rj4bMJuy9MCg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "android"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.27.7.tgz",
      "integrity": "sha512-5lckdqeuBPlKUwvoCXIgI2D9/ABmPq3Rdp7IfL70393YgaASt7tbju3Ac+ePVi3KDH6N2RqePfHnXkaDtY9fkw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/darwin-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.27.7.tgz",
      "integrity": "sha512-rYnXrKcXuT7Z+WL5K980jVFdvVKhCHhUwid+dDYQpH+qu+TefcomiMAJpIiC2EM3Rjtq0sO3StMV/+3w3MyyqQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "darwin"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.27.7.tgz",
      "integrity": "sha512-B48PqeCsEgOtzME2GbNM2roU29AMTuOIN91dsMO30t+Ydis3z/3Ngoj5hhnsOSSwNzS+6JppqWsuhTp6E82l2w==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/freebsd-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.27.7.tgz",
      "integrity": "sha512-jOBDK5XEjA4m5IJK3bpAQF9/Lelu/Z9ZcdhTRLf4cajlB+8VEhFFRjWgfy3M1O4rO2GQ/b2dLwCUGpiF/eATNQ==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "freebsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.27.7.tgz",
      "integrity": "sha512-RkT/YXYBTSULo3+af8Ib0ykH8u2MBh57o7q/DAs3lTJlyVQkgQvlrPTnjIzzRPQyavxtPtfg0EopvDyIt0j1rA==",
      "cpu": [
        "arm"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.27.7.tgz",
      "integrity": "sha512-RZPHBoxXuNnPQO9rvjh5jdkRmVizktkT7TCDkDmQ0W2SwHInKCAV95GRuvdSvA7w4VMwfCjUiPwDi0ZO6Nfe9A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ia32": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.27.7.tgz",
      "integrity": "sha512-GA48aKNkyQDbd3KtkplYWT102C5sn/EZTY4XROkxONgruHPU72l+gW+FfF8tf2cFjeHaRbWpOYa/uRBz/Xq1Pg==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-loong64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.27.7.tgz",
      "integrity": "sha512-a4POruNM2oWsD4WKvBSEKGIiWQF8fZOAsycHOt6JBpZ+JN2n2JH9WAv56SOyu9X5IqAjqSIPTaJkqN8F7XOQ5Q==",
      "cpu": [
        "loong64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-mips64el": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.27.7.tgz",
      "integrity": "sha512-KabT5I6StirGfIz0FMgl1I+R1H73Gp0ofL9A3nG3i/cYFJzKHhouBV5VWK1CSgKvVaG4q1RNpCTR2LuTVB3fIw==",
      "cpu": [
        "mips64el"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-ppc64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.27.7.tgz",
      "integrity": "sha512-gRsL4x6wsGHGRqhtI+ifpN/vpOFTQtnbsupUF5R5YTAg+y/lKelYR1hXbnBdzDjGbMYjVJLJTd2OFmMewAgwlQ==",
      "cpu": [
        "ppc64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-riscv64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.27.7.tgz",
      "integrity": "sha512-hL25LbxO1QOngGzu2U5xeXtxXcW+/GvMN3ejANqXkxZ/opySAZMrc+9LY/WyjAan41unrR3YrmtTsUpwT66InQ==",
      "cpu": [
        "riscv64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-s390x": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.27.7.tgz",
      "integrity": "sha512-2k8go8Ycu1Kb46vEelhu1vqEP+UeRVj2zY1pSuPdgvbd5ykAw82Lrro28vXUrRmzEsUV0NzCf54yARIK8r0fdw==",
      "cpu": [
        "s390x"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/linux-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.27.7.tgz",
      "integrity": "sha512-hzznmADPt+OmsYzw1EE33ccA+HPdIqiCRq7cQeL1Jlq2gb1+OyWBkMCrYGBJ+sxVzve2ZJEVeePbLM2iEIZSxA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "linux"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.27.7.tgz",
      "integrity": "sha512-b6pqtrQdigZBwZxAn1UpazEisvwaIDvdbMbmrly7cDTMFnw/+3lVxxCTGOrkPVnsYIosJJXAsILG9XcQS+Yu6w==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/netbsd-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.27.7.tgz",
      "integrity": "sha512-OfatkLojr6U+WN5EDYuoQhtM+1xco+/6FSzJJnuWiUw5eVcicbyK3dq5EeV/QHT1uy6GoDhGbFpprUiHUYggrw==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "netbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.27.7.tgz",
      "integrity": "sha512-AFuojMQTxAz75Fo8idVcqoQWEHIXFRbOc1TrVcFSgCZtQfSdc1RXgB3tjOn/krRHENUB4j00bfGjyl2mJrU37A==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openbsd-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.27.7.tgz",
      "integrity": "sha512-+A1NJmfM8WNDv5CLVQYJ5PshuRm/4cI6WMZRg1by1GwPIQPCTs1GLEUHwiiQGT5zDdyLiRM/l1G0Pv54gvtKIg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openbsd"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/openharmony-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.27.7.tgz",
      "integrity": "sha512-+KrvYb/C8zA9CU/g0sR6w2RBw7IGc5J2BPnc3dYc5VJxHCSF1yNMxTV5LQ7GuKteQXZtspjFbiuW5/dOj7H4Yw==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "openharmony"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/sunos-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.27.7.tgz",
      "integrity": "sha512-ikktIhFBzQNt/QDyOL580ti9+5mL/YZeUPKU2ivGtGjdTYoqz6jObj6nOMfhASpS4GU4Q/Clh1QtxWAvcYKamA==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "sunos"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-arm64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.27.7.tgz",
      "integrity": "sha512-7yRhbHvPqSpRUV7Q20VuDwbjW5kIMwTHpptuUzV+AA46kiPze5Z7qgt6CLCK3pWFrHeNfDd1VKgyP4O+ng17CA==",
      "cpu": [
        "arm64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-ia32": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.27.7.tgz",
      "integrity": "sha512-SmwKXe6VHIyZYbBLJrhOoCJRB/Z1tckzmgTLfFYOfpMAx63BJEaL9ExI8x7v0oAO3Zh6D/Oi1gVxEYr5oUCFhw==",
      "cpu": [
        "ia32"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@esbuild/win32-x64": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.27.7.tgz",
      "integrity": "sha512-56hiAJPhwQ1R4i+21FVF7V8kSD5zZTdHcVuRFMW0hn753vVfQN8xlx4uOPT4xoGH0Z/oVATuR82AiqSTDIpaHg==",
      "cpu": [
        "x64"
      ],
      "dev": true,
      "license": "MIT",
      "optional": true,
      "os": [
        "win32"
      ],
      "engines": {
        "node": ">=18"
      }
    },
    "node_modules/@types/react": {
      "version": "19.3.4",
      "resolved": "https://registry.npmjs.org/@types/react/-/react-19.3.4.tgz",
      "integrity": "sha512-T+yZThgNTZ3fbdj82vUZZMO8JtHd6YiHXHhd65LkIyi8wrWmc3rMXgQsFM0M7AqNqkr+A0Yvvg9+Do6MlK5GbA==",
      "dev": true,
      "license": "MIT",
      "dependencies": {
        "csstype": "^3.2.2"
      }
    },
    "node_modules/@types/react-dom": {
      "version": "19.3.0",
      "resolved": "https://registry.npmjs.org/@types/react-dom/-/react-dom-19.3.0.tgz",
      "integrity": "sha512-ZI7bU42mZXXKHn/qNLEw2IrbiINU7X5+vfgdixBHkCNpYWXjKgfQ/P+uyGb5CjOLB9UcnTeg3rylQtV2hym44Q==",
      "dev": true,
      "license": "MIT",
      "peerDependencies": {
        "@types/react": "^19.3.0"
      }
    },
    "node_modules/csstype": {
      "version": "3.2.4",
      "resolved": "https://registry.npmjs.org/csstype/-/csstype-3.2.4.tgz",
      "integrity": "sha512-PoKaoPzQapnEoqUSnHx1u6W6ku8CVEgKsnpmmzU3m1nwkidpPBQ8V/Zq2+bWNrsOKoKLwTGdbx6xF7BXP1zLVQ==",
      "dev": true,
      "license": "MIT"
    },
    "node_modules/esbuild": {
      "version": "0.27.7",
      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.27.7.tgz",
      "integrity": "sha512-IxpibTjyVnmrIQo5aqNpCgoACA/dTKLTlhMHihVHhdkxKyPO1uBBthumT0rdHmcsk9uMonIWS0m4FljWzILh3w==",
      "dev": true,
      "hasInstallScript": true,
      "license": "MIT",
      "bin": {
        "esbuild": "bin/esbuild"
      },
      "engines": {
        "node": ">=18"
      },
      "optionalDependencies": {
        "@esbuild/aix-ppc64": "0.27.7",
        "@esbuild/android-arm": "0.27.7",
        "@esbuild/android-arm64": "0.27.7",
        "@esbuild/android-x64": "0.27.7",
        "@esbuild/darwin-arm64": "0.27.7",
        "@esbuild/darwin-x64": "0.27.7",
        "@esbuild/freebsd-arm64": "0.27.7",
        "@esbuild/freebsd-x64": "0.27.7",
        "@esbuild/linux-arm": "0.27.7",
        "@esbuild/linux-arm64": "0.27.7",
        "@esbuild/linux-ia32": "0.27.7",
        "@esbuild/linux-loong64": "0.27.7",
        "@esbuild/linux-mips64el": "0.27.7",
        "@esbuild/linux-ppc64": "0.27.7",
        "@esbuild/linux-riscv64": "0.27.7",
        "@esbuild/linux-s390x": "0.27.7",
        "@esbuild/linux-x64": "0.27.7",
        "@esbuild/netbsd-arm64": "0.27.7",
        "@esbuild/netbsd-x64": "0.27.7",
        "@esbuild/openbsd-arm64": "0.27.7",
        "@esbuild/openbsd-x64": "0.27.7",
        "@esbuild/openharmony-arm64": "0.27.7",
        "@esbuild/sunos-x64": "0.27.7",
        "@esbuild/win32-arm64": "0.27.7",
        "@esbuild/win32-ia32": "0.27.7",
        "@esbuild/win32-x64": "0.27.7"
      }
    },
    "node_modules/react": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react/-/react-19.3.1.tgz",
      "integrity": "sha512-QNhWdt7nrgVWWQG58QuGsAR3jv3Hbe4mb4vz7w2csnHavciZJgda1CPNaldF6eVxv90ud3jUXpKlHL69gO38yw==",
      "license": "MIT",
      "engines": {
        "node": ">=0.10.0"
      }
    },
    "node_modules/react-dom": {
      "version": "19.3.1",
      "resolved": "https://registry.npmjs.org/react-dom/-/react-dom-19.3.1.tgz",
      "integrity": "sha512-Y0bARz53lhEC1NMCASs0/j+faB/zqt3R8hpvg1e8+61ZVJ4UL0UdC4cBbXfZMcIuhrfgeILTLe+ZeBCavQPtKQ==",
      "license": "MIT",
      "dependencies": {
        "scheduler": "^0.28.0"
      },
      "peerDependencies": {
        "react": "^19.3.1"
      }
    },
    "node_modules/scheduler": {
      "version": "0.28.0",
      "resolved": "https://registry.npmjs.org/scheduler/-/scheduler-0.28.0.tgz",
      "integrity": "sha512-juorfCmIkIw8tT+p5BXSm6PJjQF/ycEYmKyzURCIt/RaZIhL+PulbQ9Yu2z1HdOJDdqDTlxA1+xKBmHXJsczAw==",
      "license": "MIT"
    },
    "node_modules/typescript": {
      "version": "5.9.3",
      "resolved": "https://registry.npmjs.org/typescript/-/typescript-5.9.3.tgz",
      "integrity": "sha512-jl1vZzPDinLr9eUt3J/t7V6FgNEw9QjvBPdysz9KfQDD41fQrC2Y4vKQdiaUpFT4bXlb1RHhLpp8wtm6M5TgSw==",
      "dev": true,
      "license": "Apache-2.0",
      "bin": {
        "tsc": "bin/tsc",
        "tsserver": "bin/tsserver"
      },
      "engines": {
        "node": ">=14.17"
      }
    }
  }
}
````

## tsconfig.json

````json
{
  "compilerOptions": {
    "target": "ES2023",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noEmit": true
  },
  "include": ["frontend/**/*.ts", "frontend/**/*.tsx"]
}
````

## coming-soon.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Returnjar tracks online shopping returns, deadlines, and refunds. Coming soon.">
  <title>Coming soon | returnjar</title>
  <link rel="icon" href="assets/returnsjar-mark.png" type="image/png">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      min-height: 100svh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: radial-gradient(ellipse at top, #e5eee4, #f4f5f0 68%);
      color: #172820;
      font: 1rem/1.55 "Avenir Next", system-ui, sans-serif;
    }
    main {
      width: min(100%, 64rem);
      padding: clamp(2rem, 8vw, 5rem) clamp(1.25rem, 6vw, 3rem);
      border: 1px solid #dce3da;
      border-radius: 24px;
      background: #fff;
      text-align: center;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: .55rem;
      font-size: 1.25rem;
      font-weight: 750;
      letter-spacing: -.035em;
    }
    .brand img { border-radius: 8px; }
    .status {
      margin: 1.75rem 0 1rem;
      color: #20513c;
      font-size: .8125rem;
      font-weight: 750;
      letter-spacing: .1em;
      text-transform: uppercase;
    }
    h1 {
      margin: 0;
      font: 500 clamp(2.5rem, 8vw, 4.5rem)/1.02 Georgia, serif;
      letter-spacing: -.055em;
      text-wrap: balance;
    }
    .description {
      max-width: 34ch;
      margin: 1.2rem auto 0;
      color: #536259;
      font-size: clamp(1rem, 2.5vw, 1.125rem);
    }
    .preview-link {
      display: inline-block;
      margin-top: 1.75rem;
      padding: .75rem 1.15rem;
      border-radius: .65rem;
      background: #20513c;
      color: #fff;
      font-weight: 700;
      text-decoration: none;
    }
    .preview-link:hover { background: #143c2b; }
    a:focus-visible { outline: 3px solid #408767; outline-offset: 4px; }
    .teasers {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 18rem), 1fr));
      gap: 1rem;
      margin-top: clamp(2rem, 6vw, 3.5rem);
      text-align: left;
    }
    .screen {
      display: block;
      padding: clamp(.8rem, 3vw, 1.25rem);
      border: 1px solid #dce3da;
      border-radius: 1rem;
      background: #f4f5f0;
      color: inherit;
      text-decoration: none;
    }
    .screen:hover { border-color: #408767; }
    .screen h2 { margin: .2rem 0 .9rem; font: 500 1.55rem/1.15 Georgia, serif; }
    .screen-label { color: #536259; font-size: .78rem; }
    .preview-list, .preview-timeline { margin: 0; }
    .preview-list { display: grid; gap: .4rem; padding: 0; list-style: none; }
    .preview-list li {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      gap: .15rem .5rem;
      padding: .45rem .6rem;
      border-radius: .45rem;
      background: #fff;
      font-size: .82rem;
    }
    .preview-list span { color: #536259; }
    .preview-list .urgent { color: #82320f; font-weight: 700; }
    .preview-timeline { padding-left: 1.3rem; font-size: .85rem; }
    .preview-timeline li + li { margin-top: .4rem; }
    .preview-timeline .next { color: #82320f; font-weight: 750; }
    .sample-note { margin: .65rem 0 0; color: #536259; font-size: .8rem; text-align: left; }
  </style>
</head>
<body>
  <main>
    <div class="brand">
      <img src="assets/returnsjar-mark.png" width="36" height="36" alt="">
      <span>returnjar</span>
    </div>
    <p class="status">Coming soon</p>
    <h1>Get your money back.</h1>
    <p class="description">Track your online shopping returns, see what’s due, and know which refunds you’re still waiting for.</p>
    <a class="preview-link" href="mock-dashboard.html">Preview the return tracker</a>
    <section class="teasers" aria-label="Returnjar teaser screens">
      <a class="screen" href="mock-dashboard.html" aria-label="Open the return dashboard preview">
        <span class="screen-label">Dashboard preview</span>
        <h2>Your returns</h2>
        <ul class="preview-list">
          <li><strong>To return</strong><span class="urgent">Due tomorrow</span></li>
          <li><strong>Refund pending</strong><span>$72.50 expected</span></li>
          <li><strong>Completed</strong><span>$44.00 refunded</span></li>
        </ul>
      </a>
      <a class="screen" href="mock-return-detail.html" aria-label="Open the return timeline preview">
        <span class="screen-label">Timeline preview · $129 high value return</span>
        <h2>Winter jacket</h2>
        <ol class="preview-timeline">
          <li>Return started · Size too small</li>
          <li class="next">Drop off by tomorrow</li>
          <li>Watch for your refund</li>
        </ol>
      </a>
    </section>
    <p class="sample-note">Previews use sample data.</p>
  </main>
</body>
</html>
````

## mock-dashboard.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Dashboard preview | returnjar</title>
  <link rel="stylesheet" href="mock-preview.css">
</head>
<body>
  <header>
    <div class="wrap header">
      <a class="brand" href="coming-soon.html"><img src="assets/returnsjar-mark.png" width="32" height="32" alt="">returnjar</a>
      <span class="note">Sample data</span>
    </div>
  </header>
  <main class="wrap">
    <p class="note">Dashboard preview</p>
    <h1>Your returns</h1>
    <p class="muted">See what needs action first and what money is still on its way.</p>
    <div class="board">
      <section class="lane" aria-labelledby="to-return">
        <h2 id="to-return">To return</h2>
        <article class="card">
          <p class="store"><img src="assets/retailers/amazon.png" width="24" height="24" alt="">Amazon</p>
          <h3>Winter jacket</h3>
          <div class="tags"><span class="tag urgent">Due tomorrow</span><span class="tag value">High value</span></div>
          <p>$129.00 expected refund</p>
          <a href="mock-return-detail.html">View return timeline</a>
        </article>
        <article class="card">
          <p class="store"><img src="assets/retailers/target.png" width="24" height="24" alt="">Target</p>
          <h3>Desk lamp</h3>
          <p class="muted">Due in 12 days · $34.99</p>
        </article>
      </section>
      <section class="lane" aria-labelledby="refund-pending">
        <h2 id="refund-pending">Refund pending</h2>
        <article class="card">
          <p class="store"><img src="assets/retailers/ebay.png" width="24" height="24" alt="">eBay</p>
          <h3>Trail shoes</h3>
          <p>$72.50 expected refund</p>
          <p class="muted">Dropped off 4 days ago</p>
        </article>
      </section>
      <section class="lane" aria-labelledby="completed">
        <h2 id="completed">Completed</h2>
        <article class="card">
          <p class="store"><img src="assets/retailers/walmart.png" width="24" height="24" alt="">Walmart</p>
          <h3>Coffee grinder</h3>
          <div class="tags"><span class="tag done">Refund received</span></div>
          <p>$44.00 refunded</p>
        </article>
      </section>
    </div>
  </main>
</body>
</html>
````

## mock-return-detail.html

````html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Return timeline preview | returnjar</title>
  <link rel="stylesheet" href="mock-preview.css">
</head>
<body>
  <header>
    <div class="wrap header">
      <a class="brand" href="coming-soon.html"><img src="assets/returnsjar-mark.png" width="32" height="32" alt="">returnjar</a>
      <span class="note">Sample data</span>
    </div>
  </header>
  <main class="wrap detail">
    <a href="mock-dashboard.html">← Back to your returns</a>
    <h1>Winter jacket</h1>
    <p class="store"><img src="assets/retailers/amazon.png" width="24" height="24" alt="">Amazon · $129.00 expected refund</p>
    <div class="tags"><span class="tag urgent">Due tomorrow</span><span class="tag value">High value</span></div>
    <section class="card">
      <h2>Next step</h2>
      <p>Drop off your jacket by tomorrow. Keep the receipt until the refund arrives.</p>
    </section>
    <section class="card">
      <h2>Return timeline</h2>
      <ol class="timeline">
        <li><strong>Return started</strong> <span class="muted">· 3 days ago · Size too small</span></li>
        <li aria-current="step"><strong>Drop off the item</strong> <span class="muted">· Due tomorrow</span></li>
        <li><strong>Refund pending</strong> <span class="muted">· After drop-off</span></li>
        <li><strong>Completed</strong> <span class="muted">· Once you receive your refund</span></li>
      </ol>
    </section>
  </main>
</body>
</html>
````

## mock-preview.css

````css
:root {
  color-scheme: light;
  font: 1rem/1.5 "Avenir Next", system-ui, sans-serif;
  color: #172820;
  background: #f4f5f0;
}
* { box-sizing: border-box; }
body, h1, h2, h3, p { margin: 0; }
a { color: #20513c; text-underline-offset: .2em; }
a:focus-visible { outline: 3px solid #408767; outline-offset: 4px; }
header { background: #fff; border-bottom: 1px solid #dce3da; }
.wrap { width: min(100% - 2rem, 70rem); margin-inline: auto; }
.header { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-block: .8rem; }
.brand { display: inline-flex; align-items: center; gap: .55rem; color: inherit; font-weight: 800; font-size: 1.2rem; text-decoration: none; }
.brand img { border-radius: 8px; }
.note, .muted { color: #536259; }
.note { font-size: .85rem; }
main { padding-block: clamp(2rem, 6vw, 4rem); }
h1 { margin-block: .4rem; font: 500 clamp(2.5rem, 7vw, 4rem)/1.05 Georgia, serif; letter-spacing: -.045em; }
h2 { font-size: 1.05rem; }
.board { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr)); gap: 1rem; margin-top: 2rem; }
.lane { min-width: 0; padding: 1rem; background: #e9eee7; border-radius: 1rem; }
.lane h2 { margin-bottom: .75rem; }
.card { display: grid; gap: .65rem; padding: 1rem; border: 1px solid #dce3da; border-radius: .8rem; background: #fff; }
.card + .card { margin-top: .65rem; }
.store { display: flex; align-items: center; gap: .5rem; font-size: .9rem; }
.store img { object-fit: contain; border-radius: .25rem; }
.tags { display: flex; align-items: center; flex-wrap: wrap; gap: .35rem; }
.tag { padding: .18rem .55rem; border-radius: 1rem; font-size: .81rem; font-weight: 700; }
.urgent { color: #82320f; background: #fbe8da; }
.value { color: #345260; background: #e8eff3; }
.done { color: #20513c; background: #e8f0e8; }
.card a { justify-self: start; font-weight: 700; }
.detail { max-width: 45rem; }
.detail .tags { margin-block: 1rem; }
.timeline { margin: .2rem 0 0; padding-left: 1.4rem; }
.timeline li { padding: .1rem 0 .9rem .35rem; }
.timeline li:last-child { padding-bottom: 0; }
.detail .card + .card { margin-top: 1rem; }
````
