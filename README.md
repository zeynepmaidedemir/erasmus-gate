# Erasmus Gate

**Live: [erasmus-gate.vercel.app](https://erasmus-gate.vercel.app)**

An airport departures board for students in Turkey who go on Erasmus+. The student tells the desk where they stand, and their own AI writes their next steps on a split-flap board. It runs on [AI Connect](https://github.com/tensorpass/aiconnect), so each visitor's own ChatGPT, Claude, Gemini or OpenRouter account answers, and the site holds no provider key.

## The board refuses rows without a source

A wrong visa step can cost a student the place, so the page does not trust the model:

- A row must name the guide it comes from, and `search_guides` must have returned that guide in the same conversation. Otherwise the tool refuses the whole board and tells the model what to read first.
- The model never calculates a score. `calculate_score` does, and the tests check it against a real result from a university's list.

The check proves that the model received a passage of the guide. It does not prove that the row repeats it correctly, so every row links to its guide.

The 32 guides come from [erasmusrotasi.com](https://erasmusrotasi.com), where I write about my own Erasmus study period and traineeships.

## Run it

```bash
npm install
npm run dev     # http://localhost:4620
npm test        # the tools, with no AI
npm run e2e     # the page, in a browser
```

**Play an example** fills the board from a script through the real tools, with no AI account.

To ask your own question, connect AI Wallet or sign in with OpenRouter. For free answers and the TensorPass sign in, put a [site key](https://github.com/tensorpass/aiconnect#the-site-key) in `.env.local`, as `.env.example` shows.

## How it is built

| File | What it does |
| --- | --- |
| `src/desk.ts` | The three tools, their checks and the state the page draws |
| `src/search.ts` | BM25 search in the browser, with Turkish letters folded and words cut to a stem |
| `src/score.ts` | The application score |
| `src/Board.tsx` | The split-flap board |
| `src/main.tsx` | The AI Connect client and the page's language |
| `src/turkish.ts` | Turkish words for the SDK's connect window, account flow and common failures |
| `scripts/build-content.mjs` | Exports the guides from the site's public CMS dataset |

The tools run in the page as a `ToolSource`, so the site needs no server.

## AI models

Claude Opus 5.6: wrote the code, the tests and this README with me. The guides' content is from my own site.

## Licence

The code is under the MIT licence. The guides in `src/content` are © Zeynep Maide Demir, all rights reserved.
