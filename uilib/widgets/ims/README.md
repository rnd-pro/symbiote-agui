# Interactive media

Use `agui-ims` to show [Interactive Media Spots](https://github.com/rnd-pro/interactive-media-spots) (IMS): galleries, before/after comparisons, 360-degree spinners, panoramas, 3D models, video, audio, maps, and stories that link them with hotspots. Everything loads from the AGUI library when the first element initializes. No session imports, scripts, or CDN modules are needed.

```html
<sym-context ctx="APP">
  <script type="application/json">
    {
      "story": {
        "imsType": "gallery",
        "srcList": ["./_assets/media/front.jpg", "./_assets/media/back.jpg"]
      },
      "spots": {
        "spots": [
          {
            "id": "compare",
            "label": "Compare",
            "x": 0.5,
            "y": 0.4,
            "visible": { "image": 0 },
            "targetSrcData": "./_assets/media/compare.json"
          }
        ]
      },
      "imsTexts": {
        "loading": "Loading media...",
        "empty": "No media yet.",
        "invalidValue": "The media data must be an object.",
        "unsupported": "This media type is not supported.",
        "loadFailed": "The media library could not load. Reload to retry.",
        "mediaFailed": "This media could not be loaded.",
        "hotspotsFailed": "The hotspots could not be loaded."
      }
    }
  </script>
  <agui-ims label="Product" bind="$.value: APP/story; $.hotspots: APP/spots; $.texts: APP/imsTexts"></agui-ims>
</sym-context>
```

## Inputs

- `value` is IMS source data. `imsType` is `gallery`, `diff`, `spinner`, `pano`, `model`, `video`, `audio`, or `map`; the other options are described in the [IMS documentation](https://github.com/rnd-pro/interactive-media-spots/tree/main/docs). `src` takes the URL of such a JSON file instead; a nonempty `value` overrides it.
- `hotspots` is an object with `spots`, as in the [hotspot documentation](https://github.com/rnd-pro/interactive-media-spots/blob/main/docs/hotspots.md). `hotspots-src` takes a URL.
- `targetSrcData` and `targetHotspotsData` of a hotspot are always URLs, so the next steps of a story are separate JSON files. Relative URLs in all IMS data resolve against the page: use `./_assets/...`, also inside JSON files.
- `label`, `description`, `loading`, `error`, and `poster` accept attributes or property bindings. `texts` supplies the keys shown above. Missing copy stays empty.
- Publish pictures, audio, video, and 3D models as [session assets](../../../docs/assets.md), or use external URLs. 3D models need CORS access. Longer video usually exceeds the asset size limit.
- `--agui-ims-height` sets the height (default `24rem`). IMS toolbars and hotspots keep their own design.

Changed data replaces the media and restarts the story. Equal data does not. A failed step keeps the IMS toolbar visible, so the user can go back.

Treat hotspot and map marker `url` values as trusted markup: IMS opens them as they are. Accept only `http:` and `https:` addresses when they come from outside data.

## Actions and tools

Notifications use `ims-ready`, `ims-error` (with `message`), and `ims-hotspot-click` (with `spotId`, `label`, and `target`). Each has the widget ID, context, and media `type`. Long texts are shortened.

Discover `read_view` by `ownerName="agui-ims"` and authored ID. It returns the media `type`, its `source` URL (`null` for inline data), and the current `view`: `image`, `frame`, `share`, `time`, `yaw` and `pitch`, or `rotationX` and `rotationY`. It is available when the media is ready.

## Sharing

Viewers load no IMS code. They see a still picture that follows the user's view about every two seconds: the `poster`, a capture of the media, or the address of the shown picture when its site blocks reading. Without any of them, such as for a map without a `poster`, they see the label. Stills do not contain hotspots.

## Dependencies

The published package contains the built IMS modules, including Three.js, hls.js, and Leaflet, and loads only the ones that the media type needs. Projects that bundle the library sources themselves install the optional peer dependency `immersive-media-spots`. A map also loads the Leaflet stylesheet from a CDN, and tiles from its configured provider.
