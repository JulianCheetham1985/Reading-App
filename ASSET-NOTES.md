# Asset notes

The four PNG assets in `assets/` were generated for this project with the image-generation tool:

- `expedition-ground.png`: tileable coastal gravel/slate/moss colour surface, also used as a subtle terrain bump source.
- `world-keyart.png`: five equal world-selection panels matching the five existing themes.
- `cinema-keyart.png`: five equal panels for the five Big Screen City games.
- `arcade-keyart.png`: three equal panels for the three Arcade games.

They are original generated art, not downloaded franchise art or stock recordings. The runtime crops atlas panels with CSS; it does not fetch an image service. The original generated PNGs are also retained in the tool's generated-images folder. The earlier local SVG illustrations remain as editable lightweight artwork, but the world picker now uses the cinematic atlas.

`review/*.jpg` are actual browser captures, not generated gameplay images. Menu captures contain generated key art; gameplay captures show the running game. No new music, speech or sound assets were added.

The PNG assets total approximately 13 MB, loaded across their relevant screens. A production release should choose optimized encodings and confirm real-device load/frame-rate budgets; this local review does not claim those checks have passed.
