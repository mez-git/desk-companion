# Add a REAL walking Harry model

We cannot ship Warner Bros’ official Harry Potter files.
You add a free Mixamo character with a **Walk** animation that *looks* like him.

## Steps (about 5 minutes)

1. Open https://www.mixamo.com (Adobe account, free)
2. **Characters** → pick a young male (glasses optional)
3. **Animations** → search **Walking** → pick one, download:
   - Format: **FBX Binary**
   - Skin: **With Skin**
   - Frames per second: 30
4. Convert FBX → GLB (free):
   - https://products.aspose.app/3d/conversion/fbx-to-glb  
   - or https://modelviewer.dev/editor/ → open file → export GLB
5. Save the file as exactly:

```
src/renderer/public/models/harry.glb
```

6. Restart:

```bash
npm install
npm run dev
```

The app loads that file and plays the Walk animation when Harry enters/leaves.
Drink still says **500 points to Gryffindor!**

## Optional: closer face

On [Ready Player Me](https://readyplayer.me) make a lookalike, download `.glb`,
overwrite `harry.glb`, then re-add a Walk animation in Mixamo (upload character → Walking → download).
