# Cold Hollow • Passing Storm

This release pairs the game with its updated multiplayer server. Extract the ZIP into a new folder. Close the previous server, then start the new one. Everyone should open the host’s server address and refresh the game. Using the same hostname and port lets the host reuse existing browser saves. Export a backup before trying an existing Empire.

## Exhaust Lab and weather

For a quick look, open **Exhaust Lab.html** and select **Run exhaust**. Switch between **Idle** and **Apply load** or use the view list for Big Boy's twin outlets, GP9 or SD40-2. This stationary demonstration uses the locomotive's exhaust system with a simulated engine load. **Original** and **Astra** show the particle version. **Remastered** restores the 3D effect on compatible hardware. Choose **Save PNG** for a clean capture.

For normal play, open **index.html**. In Settings choose **Remastered** with **Best** or **Ultra**. A WebGL 2 device with floating-point render targets is needed for the full effect. The three nearest visible exhaust sources get individual 3D fields, one per engine. Farther engines, mirrors, VR and lower settings use lighter rendering. The 3D effect is limited to the region around the stack and fades into particles downstream. Sparks, whistles and cylinder drains remain particles. The stack has a recessed throat. The sealed smokebox interior is not a fluid simulation.

Nearby stack smoke checks road and rail bridge spans and large static building surfaces, including shed roofs, beams and loading structures. It can slide under an overhang. Fine trim, moving objects, distant smoke and some edges can still show overlap.

In Driver, choose **Weather** and pick Clear, Rain, Valley fog, Storm or Changing. Changing runs a five-minute cycle. Expect wind before the downpour and reduced adhesion while rails dry. The host chooses conditions in multiplayer. **Weather Tour.html** opens six preset scenes. Select **Run weather ×8** or **Next phase** to move through a front. The tours do not autosave.

## What to expect in a crew

- If a connection drops, keep the tab open. The game will try to reconnect automatically. The server holds your seat for 30 seconds after detecting a lost connection. The host applies the missing driver’s brakes. Check the controls and release the brakes before moving again.
- A guest who loses the host link will see **Waiting for host** while the host reconnects. If the room expires, an offline message appears with a chance to rejoin. A disconnected copy cannot advance the host’s company.
- Choosing **Leave the room** releases the seat right away. Choosing **Close the room** ends the session for everyone. Reloading the page, restarting the server or closing a tab loses the automatic reconnect information. A disconnected seat may take 30 seconds to clear.
- When the host lays or removes track, guests see **Track updated** after a small edit arrives. A large change, a missed update, or track work under a train may cause a longer layout reload. Let the host finish before driving over new track. Road, terrain and scenery edits can still require switching back to Driver.
- Use the matching server included in this release for multiplayer. GitHub Pages runs the single-player game and the tours.


## Run Railroad Empire together

Use this version of the game and its matching server on the host. Everyone joins through the same server address. A browser opened directly from disk or GitHub Pages alone cannot run the relay.

1. Extract the ZIP. Install Node.js LTS with npm on the host. On Windows double-click Start Cold Hollow.cmd and leave the terminal open. On other systems use npm install --omit=dev followed by npm start in the folder containing `package.json`.
2. On the host, open http://localhost:8080 and start or resume Railroad empire. Use Driver mode, then Menu → Play with friends. To bring in an existing Empire from a different browser address, export a backup first and use the game's save import at the new address.
3. Park one unused locomotive for each guest. A new company has just one engine. The optional purchase button buys a GP9 with four hoppers for $25,000 of company funds after confirmation. It appears at Stonegate. The normal shop also works. Trains with hired crews, moving engines and wreckers are excluded from assignment.
4. Choose Host Empire. Copy the invitation or share the host computer's Wi-Fi address and five-character room code. Your friend opens that address in a browser on the same network and selects Play with friends → Join from the main menu. The first Empire map load can take a while.
5. The guest gets a train and a company panel. Use Set the switches to request a route for the current freight order. Check signals, switch positions and other trains before moving. Route setting does not reserve a section. Take turns on the single-track quarry branch. Stop with the hoppers alongside the quarry, wait for them to load and bring them to the stone works. Both players see the same balance and company delivery total.
6. The host manages construction, purchases, the company save and weather. Guests can drive, work freight and throw switches. In Surveyor, finish a section of track and release the mouse to share it. Return to Driver to finish syncing other scenery edits and enable route requests. Leave the host tab open and active. Use Save and exit on the host when done. Only the host keeps the Empire. Resume that save and open a new room to play again.

The starter purchase uses the through track first if available. If that track is occupied, the train may appear on a siding. Back clear of the switch before asking for a forward route. If a guest cannot join, check for a spare parked train and enough clear track. Do not send an address beginning with localhost to another player.

## Play

Open index.html for single-player. Start Fast.html reduces the startup resolution. For a close view of the steam drivers, open Motion Lab.html and choose Run wheels. Trackside Photos.html shows the track bed. Save PNG exports a picture without the toolbar.

In the game, Settings lets you change the renderer and quality. Auto starts conservatively, then adapts to frame time. Best and Ultra turn on additional depth-based fog and headlight scattering on supported hardware. If the graphics device resets, restart in Fast mode. Changing address or moving between a file and a server can change which browser saves are available. Export important maps before switching.

## Sandbox multiplayer on a trusted network

1. The host installs Node.js LTS with npm. On Windows open Start Cold Hollow.cmd. The first start uses the internet to install the ws package. On other systems open a terminal in the folder containing `package.json`, run npm install --omit=dev and then npm start.
2. Keep the terminal open and visit http://localhost:8080 on that computer. Choose Play with friends and host a room. Start with the starter railroad.
3. Copy the invite and send it privately. If the computer has multiple network adapters, use the Wi-Fi address printed by the server and share the five-character code. Guests should open that address, choose Play with friends and join. Each driver needs a free train. A room supports up to eight people including the host.
4. Keep the host page active. Closing the host tab ends the session. Stop the server with Ctrl+C.

For internet play the server needs a single Node service with HTTPS, WebSocket upgrades at /crew, and the original Host header preserved. Set PORT as needed. Static GitHub Pages alone cannot run the relay. Rooms live in memory and use a shared invite code. Play with trusted people. This build has no account login or moderation.

## Graphics and track improvements

The browser renderer extends the game's Three.js engine. It adds changing light and clouds, wet surfaces, cab rain and weathering, plus details on headlamps and bridge bracing. Bridge generation checks the support footprint against lower roads and tracks. Obstructed positions move along the span or are omitted if no safe position is found. Ground textures start with procedural substitutes and the gravel shoulders extend into the bank.

## Optional relay check

With the dependencies installed, run `npm test` from this folder. It starts an isolated server on this computer, connects three test players, and checks dropped connections, a normal departure and the 30-second seat timeout. The check uses a separate room and leaves saves alone.
