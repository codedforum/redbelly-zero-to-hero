# Redbelly Zero-to-Hero Academy · learning portal

An interactive companion to this repository. It turns the five written modules into a
guided, step-by-step course: a learner lands on one page, connects their wallet to
Redbelly Testnet, reads each lesson, watches the walkthrough video, copies the code,
tracks their progress, and ends by driving a real tokenized asset from the live Module 5
dApp · zero to first deployed contract, in one place.

**Live:** https://redbelly.smartcodedbot.com

## What it does
- Renders each module's Markdown lesson with syntax-highlighted, copy-to-clipboard code.
- Embeds the part of the video walkthrough that matches each module.
- Tracks completion per module in the browser (progress bar · "X of 5").
- Connects MetaMask, adds/switches to Redbelly Testnet (chain 153), shows your RBNT balance.
- Module 5 embeds the actual dApp · read the token, mint (owner), and transfer, live on-chain.

## Run it locally
The lessons are read from `content/*.md`, which are copies of the module READMEs.

```bash
./sync-content.sh          # copy the 5 module READMEs into content/
python3 -m http.server 8080   # or any static file server
# open http://localhost:8080
```

That is all · it is plain static HTML, JavaScript and Markdown. No build step.

## Files
- `index.html` · the shell and styling
- `app.js` · rendering, routing, progress, wallet, and the Module 5 dApp logic
- `content/` · generated lesson Markdown (run `sync-content.sh` to refresh)
