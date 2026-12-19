# RSVP backend (Google Apps Script)

GitHub Pages is static, so the site posts RSVPs to an Apps Script web app that writes to your private Google Sheet. The spreadsheet ID and Google credentials never reach the browser.

1. Open the existing response spreadsheet, then **Extensions → Apps Script**.
2. Replace the editor contents with `Code.gs` from this folder and save.
3. In **Project Settings → Script Properties**, add:
   - `SPREADSHEET_ID`: the ID between `/d/` and `/edit` in the spreadsheet URL.
   - `SHEET_NAME`: the exact name on the bottom tab containing the responses, not the spreadsheet title or table name.
4. Confirm the tab's first row has the pictured five columns in order: timestamp, name, attendance, guest count and message. The script checks for `Timestamp` and `Your Name?` in the first two cells and nonempty headers in the next three; it does not create or alter headers.
5. **Deploy → New deployment → Web app**: *Execute as* **Me**, *Who has access* **Anyone**. Authorize when prompted.
6. Copy the web app URL (ends in `/exec`).
7. Provide it to the build as `VITE_RSVP_ENDPOINT`:
   - Local: copy `.env.example` to `.env.local` and fill it in.
   - GitHub Pages: repo **Settings → Secrets and variables → Actions → Variables**, add `VITE_RSVP_ENDPOINT`.

For an existing deployment, update the script properties, then redeploy the updated code via **Deploy → Manage deployments → Edit → New version**. A missing tab or unexpected headers rejects the submission rather than creating a new sheet. Check Apps Script execution logs for configuration errors.

The script writes directly to the sheet; it does not create a Google Forms response. If the original Google Form remains in use, verify that submissions from both sources coexist safely in your sheet.

Protections: input validation and length caps server-side, formula-injection neutralisation, a honeypot field, and a script lock against concurrent writes. The endpoint URL is visible in the built site (unavoidable for a static page), so it can only *append* rows; it can't read the sheet.
