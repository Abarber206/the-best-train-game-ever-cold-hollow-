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

[Open the game](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/) and choose **Play with friends → Host Internet**. For Railroad Empire, first open the company in Driver with a spare idle engine and choose **Host Empire online**. Send **Copy invite** privately. Your friend opens it, picks a name and presses **Join**. You can also enter the ten-character code in the same public game. No home server is required for direct connections.

Keep the host tab open. Invite trusted players only. A WebRTC connection may reveal IP addresses to other players. Direct connections depend on both networks and the PeerJS signaling service.

[Check the connection](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/crew-check.html) · [Relay fallback, local multiplayer and saves](EMPIRE-COOP.md)

## Startup and graphics recovery

[Fast mode](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/?light=1) opens the departures board over a still of Laurel Fork. The 3D scene starts when you choose an engine or enter the railroad. Crew invitations, touch devices, reduced motion and low memory also use the still. Desktop players can still watch the moving title sequence on the normal link.

If the browser interrupts graphics, leave the tab open. The game offers **Resume in Fast mode** or **Resume with crew** when the graphics device recovers. In multiplayer the game applies your engine and train brakes while it keeps the room running. Check your controls after resuming. Restarting the page ends the connection.

If direct multiplayer fails, [follow the relay guide](EMPIRE-COOP.md). The current launcher opens the regular game in the browser, so you can use your existing Empire save in the same profile. Keep the terminal link private. Only share **Copy invite** from the game.
