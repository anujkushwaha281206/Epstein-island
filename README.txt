UNC RUN - where to edit

index.html   screens and buttons
css/         colours and layout
js/data/     default officer, voice lines, excuses
js/audio/    sound effects, voices, and prioritized audio loading
js/core/     setup, saved coins, game state
js/ui/       officer selection and portraits
js/gameplay/ controls, abilities, rules, spawning
js/render/   drawing the road and characters
js/main.js   buttons and game start
officers/    one file per officer

The script order in index.html matters. Keep main.js last.
To add an officer: put the file in officers/ and add its <script> line
in index.html above the game code.
Keep your IMGs/ and audio/ folders next to index.html.
Shared tracks load first, then officer packs round-robin; Play unlocks audio and prioritizes the selected officer.
