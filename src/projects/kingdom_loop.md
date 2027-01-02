---
title: "Kingdom Loop"
summary: "Roguelike turn-based strategy game. Made outline shader, automated tools for meshes, height fog"
image: /images/kingdom_loop/heightfog_final.png
imageAlt: "Screenshots of Kingdom Loop"
tech:
  - "Unity"
  - "HLSL"
  - "Shader Graph"
  - "Blender"
  - "Python"
siteUrl: "#"
repoUrl: "#"
---

### Intro

I was employed as a Unity Technical Artist on the Kingdom Loop project. 
All feature requests came from the Art Director, who asked for a few new 
features to improve the games visuals for release.

Constraints:

- No gameplay-related tasks.
- A very tight timeline of two months.
- No new assets could be added.

### Outline 

As more stylized look specific models required an outline.

#### Technical inputs

- single (black) color, no transparency
- fixed line width on the screen
- cheap
- can be added for any model in the game
- camera can zoom

#### Research

According to inputs I decided to use method which renders our model second time
with different shader. It will use flat color and grow mesh in 
normal direction. All calculation will be done in clip space to have consistent
width in pixels.

#### Master Material   

All outline rendering uses the same material, so in order to enable outline artist
need to add **Outline** material instance as second material slot to MeshRenderer.
If for some reason any object will require different color, width, etc. 
then all we create a material variant with different color parameter.

![alt text](/images/kingdom_loop/kingloop_outline_mm.png){.project__image-rounded}

#### Fixing issues

First tests showed some issues.

I need smooth normals, but I cannot change the look of shading. So the only option
is to add secondary normals.

![alt text](/images/kingdom_loop/kingloop_outline_compare.png){.project__image-rounded}

#### Editor tool

Due to timeline I need a quick solution without exporting all models to external
DCC tool like Blender. Even if I wrote a script and batch process all the assets,
the solution will be suboptimal. 

Much better is to make a small script which can bring new normal per asset.
The best candidate is Unity Editortool + labels.
I used **Burst** compiled mutithreaded code so it will go through multiple assets
with a breeze!

Any artist can find an assets with problematic normals and then apply tool via
context menu : 

![alt text](/images/kingdom_loop/kingloop_outline_context_menu.png){.project__image-rounded}

#### Final boss

It turned out that game have a battle stage where perspective camera used for 
reasons known only to art department and will **NOT** change. So I had to go
through my shader and a quick hack to branch on different camera

```hlsl
offset *= IsPerspectiveProjection() ? positionHCS.w * _WidthNear : outlineWidthOrtho;
```

And now outline works as expected in any camera. The branching is not a problem 
due to coherent nature of this predicate. Later I added separate outline width 
parameters for perspective camera in order to have independent adjustments.


### Height Fog


The whole map is a big square filled with tiles of different kinds. Outside they
had mountain tiles as decoration. My task was to make a cool looking fog to make transition
less abrupt.

![alt text](/images/kingdom_loop/kingloop_map_far.png){.project__image-rounded}


#### Requirements

- Smooth transition
- Art directable
- Cheap 

#### Flat plane

I started by making a flat plane with custom shader which uses depth buffer to 
blend with solid geometry. It is similar to soft particles.

![alt text](/images/kingdom_loop/kingloop_heightfog_flat_plane.png){.project__image-rounded}

#### Deformation

To see game field we need to deform the plane in the middle. 
I decided to use ProBuilder because it is easy to work with. Since the game field has a fixed size, 
I didn't waste time making the mesh shape flexible

![alt text](/images/kingdom_loop/kingloop_heightfog_deformed_mesh.png){.project__image-rounded}

#### Color variation & vertex animation

The color of the fog should change at a lower frequency, so I can use 
vertex-interpolated noise samples to create a smoother look. 
The same samples are used to move vertices up and down.

![alt text](/images/kingdom_loop/kingloop_heightfog_color_variation.png){.project__image-rounded}

#### Fixing some bugs

It turned out that outline conflicts with fog mesh, but it was solved by using layers.

![alt text](/images/kingdom_loop/heightfog_final.png){.project__image-rounded}


### Shadow colors

One more small thing that was reqested is to make shadow color adjustable, and yet again,
it should work across the whole project. 
This task leans toward Unity hacks, cuz shadow color only supported in HDRP.
Of course I can rewrite all the shaders and make custom calculation for shadows, 
but that would be to much work.

My approach was to dig deep inside the guts of the URP package and make few small changes.
I used a setting called "Realtime Shadow Color", which is not used in URP and saved per scene!
It passed to all shaders as unniform.

![alt text](/images/kingdom_loop/kingloop_urp_hack.png){.project__image-rounded}

So in shadow calculation I added this global uniform to final color of shadowed areas.
This color could be also changed via c#.
Et voila!

![alt text](/images/kingdom_loop/kingloop_shadowcol.gif){.project__image-rounded}

### AO 

Next stop is AO. The SSAO was expensive and have some visual artifacts.
AO can be painted into basemap, but we have a "couple" of tiles to work on.

![alt text](/images/kingdom_loop/kingloog_ao_all_tiles.png){.project__image-rounded}

So I wrote a script which bakes AO into vertex color, then applied in shader.

![alt text](/images/kingdom_loop/kingloop_ao_bake.png){.project__image-rounded}

This way, I saved a lot of time for artists and changes can easily be made later.

![alt text](/images/kingdom_loop/kingloog_ao_compare.png){.project__image-rounded}


### Water 

The game has stylized graphics, so the water needed to match that style. 
They also asked for shore foam and small ripples.

Initially there was an attempt to paint all water surfaces, but
fortunately it was abandoned quickly.

#### UV

My approach was to add a plane with custom shader to each tile with water.
I used world-aligned UVs, so no matter the transform of the tiles, the look stays the same.

#### Shore foam

This is a depth based effect.  I check how far the tile mesh is behind the water plane 
and then determine the output color.

![alt text](/images/kingdom_loop/kingloop_water_initial.png){.project__image-rounded}

#### Tile gap

There was a gap between tiles. The initial thought was to make custom water mesh for each 
water tile, but it is too much work and does not scale well. Simple scale of 1.01 did the trick

![alt text](/images/kingdom_loop/kingloop_water_tilegap.png){.project__image-rounded}

#### Night version

In game there was a dark side. Different tile prefabs used for that, so I made another
instance of water material with dark color.

![alt text](/images/kingdom_loop/kingloop_water_final.png){.project__image-rounded}

### LUT

Unity have very robust post-processing stack, however it involves some training on my
end or adjusting by myself. This is far from perfect.
Most artist are very comfortable with Photoshop for color correction, so I decided to
try LUT workflow.

I wrote a small JSX script for Photoshop which extracts LUT from psd file.
All that required from artist is to make a screenshot of the game and apply anything 
they wanted and color will match in game!

![alt text](/images/kingdom_loop/kingloop_lut.png){.project__image-rounded}

### Clouds

Many times I have to deal with third party assets. This time some artist 
brought clouds asset from previous project. It worked fine there but now blending looks
dirty.


![alt text](/images/kingdom_loop/kingloop_clouds_initial.png){.project__image-rounded}

I changed how fake shadows applied and added some morphing of cloud shape with time.

![alt text](/images/kingdom_loop/kingloop_clouds_fix.png){.project__image-rounded}

### In summary

With my help, the team saved a ton of time, shipped new features, and upgraded 
the visuals without breaking the frame time bank.
