# Cold Hollow • Night Owl

[Play Cold Hollow](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/) · [Exhaust Lab](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/?photos&exhaust&still&shot&q=2) · [Weather Tour](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/?photos&weather&still&shot&q=2) · [Multiplayer setup](EMPIRE-COOP.md)

Drive steam and diesel locomotives, build a railroad in Surveyor, or run a freight company with friends in Railroad Empire.

## Night Owl

[Inspect the GP9 at Laurel Fork](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/?photos&nightshift&still&shot&q=1) or open **Night Owl.html** locally. Select **Across the tracks**, **Platform side** or **Steel in the rain**. This photo session runs on a separate copy of the starter route. Choose **Play** to leave the viewer.

- At night, look for the attendant with a lantern. Watch the body lean as a diesel enters a curve. Use Balanced or higher for moving rain trails on the paint.
- Check the flangeways and bolts at a crossing. At the quarry, stop an empty hopper beneath one of the three bins to see the stone fall during loading.
- Hosts should use this release’s **server.mjs** and **index.html** together. Guests can receive several small track edits between frames. The relay sends a heartbeat so a stalled connection can recover without refreshing the tab.

## More ways to play

- In **Exhaust Lab**, choose **Run exhaust** and toggle between idle and load. Use the view menu to look into Big Boy’s twin stacks or watch a GP9 and SD40-2 under load.
- In **Weather Tour**, choose **Run weather ×8** to watch a front roll in. In Driver, select **Weather → Changing** for the five-minute cycle. Wet rails can reduce traction after the rain stops.
- In **Settings**, choose **Remastered** and **Best** or **Ultra** for volumetric exhaust on supported hardware. Up to three nearby engines get 3D plumes. [Start Fast](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/?light=1&q=0) uses a lighter graphics setting.

## Play with friends

GitHub Pages runs the single-player game. For multiplayer, the host downloads the repository using **Code → Download ZIP**, extracts it and installs Node.js LTS with npm. On Windows, open **Start Cold Hollow.cmd**. On other systems, run `npm install --omit=dev` and then `npm start` in the extracted folder. Everyone plays at the host’s server address.

Both Sandbox and Railroad Empire use the included server. Keep the tab open during a brief connection loss. The server reserves the disconnected driver's seat for 30 seconds. The host can share small track edits while the crew is playing.

[Read the full guide](EMPIRE-COOP.md) for joining a room, moving saves and checking the server.
