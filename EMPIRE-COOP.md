# Cold Hollow • Empire Co-op

[Play Cold Hollow](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/) in a desktop browser with WebGL 2. To play together, download the repository with **Code → Download ZIP** and run the included server.

## Run Railroad Empire together

Use this version of the game and its matching server on the host. Everyone joins through the same server address. A browser opened directly from disk or GitHub Pages alone cannot run the relay.

1. Extract the ZIP. Install Node.js LTS with npm on the host. On Windows double-click Start Cold Hollow.cmd and leave the terminal open. On other systems use npm install --omit=dev followed by npm start in the folder containing `package.json`.
2. On the host, open http://localhost:8080 and start or resume Railroad empire. Use Driver mode, then Menu → Play with friends. To bring in an existing Empire from a different browser address, export a backup first and use the game's save import at the new address.
3. Park one unused locomotive for each guest. A new company has just one engine. The optional purchase button buys a GP9 with four hoppers for $25,000 of company funds after confirmation. It appears at Stonegate. The normal shop also works. Trains with hired crews, moving engines and wreckers are excluded from assignment.
4. Choose Host Empire. Copy the invitation or share the host computer's Wi-Fi address and five-character room code. Your friend opens that address in a browser on the same network and selects Play with friends → Join from the main menu. The first Empire map load can take a while.
5. The guest gets a train and a company panel. Use Set the switches to request a route for the current freight order. Check signals, switch positions and other trains before moving. Route setting does not reserve a section. Take turns on the single-track quarry branch. Stop with the hoppers alongside the quarry, wait for them to load and bring them to the stone works. Both players see the same balance and company delivery total.
6. The host manages construction, purchases, the company save and weather. Guests can drive, work freight and throw switches. In Surveyor, finish edits and return to Driver to share the revised layout. Leave the host tab open and active. Use Save and exit on the host when done. Only the host keeps the Empire. Resume that save and open a new room to play again.

The starter purchase uses the through track first if available. If that track is occupied, the train may appear on a siding. Back clear of the switch before asking for a forward route. If a guest cannot join, check for a spare parked train and enough clear track. Do not send an address beginning with localhost to another player.

## Play

Open index.html to play. Start Fast.html reduces startup resolution. Compare Graphics.html opens the photo viewer with 26 camera positions. Motion Lab.html starts at the Big Boy drivers with controls for stepping the wheels, applying brakes and operating cylinder drains. Trackside Photos.html opens the track details. Use Save PNG to capture the view without the toolbar.

In Astra and Remastered modes, road dust and exhaust soot build up separately on each locomotive. Rain washes off dust faster than soot. The host saves these values and shares them with guests.

In the game, Settings lets you change the renderer and quality. Auto starts conservatively, then adapts to frame time. Best and Ultra turn on additional depth-based fog and headlight scattering on supported hardware. If the graphics device resets, restart in Fast mode. Changing address or moving between a file and a server can change which browser saves are available. Export important maps before switching.

## Sandbox multiplayer on a trusted network

1. The host installs Node.js LTS with npm. On Windows open Start Cold Hollow.cmd. The first start uses the internet to install the ws package. On other systems open a terminal in the folder containing `package.json`, run npm install --omit=dev and then npm start.
2. Keep the terminal open and visit http://localhost:8080 on that computer. Choose Play with friends and host a room. Start with the starter railroad.
3. Copy the invite and send it privately. If the computer has multiple network adapters, use the Wi-Fi address printed by the server and share the five-character code. Guests should open that address, choose Play with friends and join. Each driver needs a free train. A room supports up to eight people including the host.
4. Keep the host page active. Closing the host tab ends the session. Stop the server with Ctrl+C.

For internet play the server needs a single Node service with HTTPS, WebSocket upgrades at /crew, and the original Host header preserved. Set PORT as needed. Static GitHub Pages alone cannot run the relay. Rooms live in memory and use a shared invite code. Play with trusted people. This build has no account login or moderation.

## Graphics and track improvements

The browser renderer extends the game's Three.js engine. It adds changing light and clouds, wet surfaces, cab rain and weathering, plus details on headlamps and bridge bracing. Bridge generation checks the support footprint against lower roads and tracks. Obstructed positions move along the span or are omitted if no safe position is found. Ground textures start with procedural substitutes and the gravel shoulders extend into the bank.
