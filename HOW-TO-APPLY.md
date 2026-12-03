# How to apply this to MoneyFlags on GitHub

This package contains `index.html`: her current MoneyFlags site plus the new Journal tab.
It replaces nothing else in the repo.

## Put it on GitHub (about 2 minutes)
1. Go to https://github.com/mathandmoney/MoneyFlags (signed in as the owner).
2. Click **Add file** > **Upload files**.
3. Drag `index.html` from this folder onto the page.
4. Under "Commit changes", leave the default message and click **Commit changes**.
5. Wait about one minute, then open https://mathandmoney.github.io/MoneyFlags/

## Check it works
- The page shows the title "Money Flags" and the tabs.
- Click **Try Shady Co. (lots of flags)**: the score should read -0.84, and the bankruptcy check 2.86 (grey zone).

## Do NOT open the file by double-clicking it
Finder's preview and Quick Look do not run the page's scripts, so the screen looks blank.
Use the live link above, or open the file in Chrome or Safari with a local web server.

## What changed from her live site
- One new tab: **Journal**. Notes are saved in the browser only (no login, nothing uploaded).
- Nothing else was changed.

## Not included
- Login, cross-device saving, and a custom domain for the journal. These need a sign-in service and a decision on the domain.
