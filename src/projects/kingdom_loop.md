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
features to improve the game's visuals for release.

Constraints:

- No gameplay-related tasks.
- A very tight timeline of two months.
- No new assets could be added.

### Outline 

As more stylized look specific models required an outline.

#### Technical inputs

- only black color, no transparency
- fixed line width on the screen
- cheap
- can be added for any model in the game
- camera can zoom

#### Research

According to inputs I decided to use method with rendering a model second time
with different shader. It will color mesh to flat black color and grow mesh in 
normal direction. All calculation will be done in clip space to have consistent
width in pixels.

#### Mater Material for easy adjustments  

All outline rendering uses the same material so the only thing needed is to
add secondary material to MeshRenderer.
If for some reason any object will require different color, width, etc. 
then all we need is to make a child material.

![alt text]({{'/images/kingdom_loop/kingloop_outline_mm.png' | url}})

#### Fixing issues

First tests showed some expected issues.

I need smooth normals, but I cannot change the look of shading. So the only option
is to add secondary normals.

![alt text]({{'/images/kingdom_loop/kingloop_outline_compare.png' | url}})

#### Decide to make a Editor tool

Due to timeline I need a quick solution without reimporting all models to external
DCC tool like Blender. Even if I wrote a script and batch process all the assets,
the solution will be suboptimal. 

Much better is to make a small script which can bring new normal per asset it it has
issues. The best candidate is Unity Editortool + labels.
I used **Burst** compiled mutithreaded code so it will go through multiple assets
with a breeze!

Any artist can find an assets with problematic normals and then apply tool via
context menu : 

![alt text]({{'/images/kingdom_loop/kingloop_outline_context_menu.png' | url}})

#### Final boss

It turned out that game have a battle stage where perspective camera used for 
reasons known only to art department and will **NOT** change. So I had to go
through my shader and a quick hack to branch on different camera

```hlsl
offset *= IsPerspectiveProjection() ? positionHCS.w * _WidthNear : outlineWidthOrtho;
```

And now outline works as expected in any camera. The branching is not a problem 
due to coherent nature of this predicate. Later I've added separate parameters for 
width of outline for perspective in order to have indpendent adjustments.

![alt text]({{'/images/kingdom_loop/kingloop_outline_perspective_fix.png' | url}})


--- 

### Height Fog

The whole map is a big squre filled with tiles of different kinds. Then outside they
had mountain tiles as decoration. My task was to make a some kind of fog to make transition
less abrupt.

#### Requirements

- 

mesh solution
refine with noise  
add motion ?
fix for camera 

### URP hacks
request
found solution 
added documentation

### AO ?
request
reseacrch

### Water 
initial art 
restriction on new assets
inital version
refine
fix issues
add night version

## PSD LUT
art direct
exact match 
script for photoshop
