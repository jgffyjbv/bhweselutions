# BH immersive home

This folder holds the source for the WebGL scene that runs on the homepage. The served files are index.html, hp/depth.css, hp/depth.js and the local font in hp/assets. The static site needs no runtime packages or third-party graphics requests.

To rebuild the checked-in browser script, make three@0.170.0 resolvable by esbuild and run `sh .build/depth/build.sh` from the repository root. Set ESBUILD to the binary location if it is outside PATH. NODE_PATH can point to an existing node_modules directory. Keep both license files with the assets.

- main.js sets scroll positions in viewport heights and controls motion, camera and scene transitions.
- glass.js generates the BH monogram and twin strands.
- pelagic.js animates the jellyfish. water.js handles particles and lighting. objects.js contains the other sculptures and pointer trail.
- interface.js reads the existing portfolio links, sets the projected positions, handles controls and creates ambient audio on request.
- The standard homepage remains available through ?view=simple. It is the default for reduced motion, disabled JavaScript, unsupported WebGL and links to sections that only appear in the standard view.

Check the opening, project previews, Ask a question, quote form, slideshows, standard view and contact details on desktop and mobile after changes. The real site includes live message and order forms.
