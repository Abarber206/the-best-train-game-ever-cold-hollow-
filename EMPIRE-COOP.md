# Cold Hollow • Internet crews

## Friends on different networks

1. Both players open [Cold Hollow](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/). Keep using the address where you saved your railroad. A host using the updated Node server can also start an Internet room there.
2. For the starter railroad, open **Play with friends → Host Internet**. For Railroad Empire, open the company in Driver, park one spare engine per friend, then choose **Menu → Play with friends → Host Empire online**. A new company starts with just one engine.
3. Choose **Copy invite** and send the link privately. The guest opens it, enters a name and presses **Join**. Alternatively, the guest can enter the ten-character code in **Play with friends** from the main menu. Keep the host tab awake and in front. A host reload ends the room.
4. If a guest briefly drops, leave the page open for automatic recovery. The host can keep playing while a seat is reserved. The guest should check the brakes when reconnected.

Internet rooms use [PeerJS](https://peerjs.com/client/faq) loaded from jsDelivr when you connect. PeerJS Cloud handles signaling. WebRTC can reveal network addresses to other players. Only join friends you trust. No camera or microphone is used. A room supports eight people including the host, subject to host performance and upload speed. The host manages purchases and saves.

### If a direct connection fails

Try the [crew connection check](https://abarber206.github.io/the-best-train-game-ever-cold-hollow-/crew-check.html) on both devices. It tests two temporary peers on one device. Some firewalls, carriers and routers still prevent two different networks from connecting.

For a temporary test session via a relay, only the host needs these steps. This exposes the game and its crew endpoint at a temporary public URL through Cloudflare. Anyone with the complete invitation can join. The URL becomes invalid when the tunnel stops. [Quick Tunnels](https://developers.cloudflare.com/tunnel/get-started/quick-tunnels/) are intended for testing, have no uptime guarantee and may conflict with a local cloudflared config file.

1. Download **Code → Download ZIP** from [GitHub](https://github.com/Abarber206/the-best-train-game-ever-cold-hollow-) and extract it. Install [Node.js LTS](https://nodejs.org/) with npm and [cloudflared](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/) on the host. Make sure the cloudflared command is available. Stop any old Cold Hollow server first.
2. On Windows open **Start Internet Relay.cmd**. Elsewhere run `npm install --omit=dev` and `node server.mjs --internet`. Keep the terminal open. Only the game server is shared. No router ports need opening.
3. The launcher opens a private link to the regular GitHub Pages game on Windows. On other systems, open the private link printed in the terminal. Use the same browser profile you normally play in to see your saves. For a save made on localhost, use the local address in the terminal instead. Keep the launcher running. Only use a host link from your own launcher. It gives the tab permission to host, and is exchanged on first successful use. Restart the launcher for a fresh link if you reload.
4. Choose **Play with friends → Host via relay**. For Railroad Empire, load the company first, switch to Driver and park a spare locomotive. Send only the in-game **Copy invite** link. The guest opens it on GitHub Pages, picks a name and presses **Join**. It uses secure WebSockets through the temporary tunnel, so it can work when a direct WebRTC connection fails. No need to transfer the save or open a router port.
5. Keep the host tab and launcher open. The full invite is private and contains the guest ticket. If the relay restarts, create a new room and send a new invitation. Stop the launcher with Ctrl+C to end sharing.

## Local network option

Use the matching server for local rooms. Use **Start Cold Hollow.cmd** for local hosting, then choose **Host on this server**. Only use a local IP address for a guest on your home network. Export a backup before changing web addresses.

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
- Direct guests use a ten-character Internet code. Five-character server rooms require the matching server address.


## Local Railroad Empire setup

For a local server room, everyone opens the host’s server address.

1. Extract the ZIP. Install Node.js LTS with npm on the host. On Windows double-click Start Cold Hollow.cmd and leave the terminal open. On other systems use npm install --omit=dev followed by npm start in the folder containing `package.json`.
2. On the host, open http://localhost:8080 and start or resume Railroad empire. Use Driver mode, then Menu → Play with friends. To bring in an existing Empire from a different browser address, export a backup first and use the game's save import at the new address.
3. Park one unused locomotive for each guest. A new company has just one engine. The optional purchase button buys a GP9 with four hoppers for $25,000 of company funds after confirmation. It appears at Stonegate. The normal shop also works. Trains with hired crews, moving engines and wreckers are excluded from assignment.
4. Choose **Host on this server**. Copy the invitation or share the host computer's Wi-Fi address and five-character room code. Your friend opens that address in a browser on the same network and selects Play with friends → Join from the main menu. The first Empire map load can take a while.
5. The guest gets a train and a company panel. Use Set the switches to request a route for the current freight order. Check signals, switch positions and other trains before moving. Route setting does not reserve a section. Take turns on the single-track quarry branch. Stop with the hoppers alongside the quarry, wait for them to load and bring them to the stone works. Both players see the same balance and company delivery total.
6. The host manages construction, purchases, the company save and weather. Guests can drive, work freight and throw switches. In Surveyor, finish a section of track and release the mouse to share it. Return to Driver to finish syncing other scenery edits and enable route requests. Leave the host tab open and active. Use Save and exit on the host when done. Only the host keeps the Empire. Resume that save and open a new room to play again.

The starter purchase uses the through track first if available. If that track is occupied, the train may appear on a siding. Back clear of the switch before asking for a forward route. If a guest cannot join, check for a spare parked train and enough clear track. Do not send an address beginning with localhost to another player.

## Play

Open index.html for single-player. Start Fast.html reduces the startup resolution. For a close view of the steam drivers, open Motion Lab.html and choose Run wheels. Trackside Photos.html shows the track bed. Save PNG exports a picture without the toolbar.

In the game, Settings lets you change the renderer and quality. Auto starts conservatively, then adapts to frame time. Best and Ultra turn on additional depth-based fog and headlight scattering on supported hardware. If the graphics device resets, restart in Fast mode. Changing address or moving between a file and a server can change which browser saves are available. Export important maps before switching.

## Sandbox multiplayer on a trusted network

1. The host installs Node.js LTS with npm. On Windows open Start Cold Hollow.cmd. The first start uses the internet to install the ws package. On other systems open a terminal in the folder containing `package.json`, run npm install --omit=dev and then npm start.
2. Keep the terminal open and visit http://localhost:8080 on that computer. Choose Play with friends and select **Host on this server**. Start with the starter railroad.
3. Copy the invite and send it privately. If the computer has multiple network adapters, use the Wi-Fi address printed by the server and share the five-character code. Guests should open that address, choose Play with friends and join. Each driver needs a free train. A room supports up to eight people including the host.
4. Keep the host page active. Closing the host tab ends the session. Stop the server with Ctrl+C.

An always-on self-hosted relay needs a single Node instance with HTTPS, WebSocket upgrades at /crew and the original Host header preserved. Rooms live in memory. There is no account login or moderation.

## Graphics and track improvements

The browser renderer extends the game's Three.js engine. It adds changing light and clouds, wet surfaces, cab rain and weathering, plus details on headlamps and bridge bracing. Bridge generation checks the support footprint against lower roads and tracks. Obstructed positions move along the span or are omitted if no safe position is found. Ground textures start with procedural substitutes and the gravel shoulders extend into the bank.

## Optional relay check

With the dependencies installed, run `npm test` from this folder. It starts an isolated server on this computer, connects three test players, and checks dropped connections, a normal departure and the 30-second seat timeout. The check uses a separate room and leaves saves alone.
