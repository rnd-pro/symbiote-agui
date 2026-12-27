# Interactive media

Use `agui-ims` for galleries, before/after comparisons, 360-degree spinners, panoramas, 3D models, video, audio, and stories where hotspots on the picture open the next step. It needs no imports or scripts. For data on a map with tables and selection, use [agui-map](./charts.md) instead.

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
  <agui-ims id="story" label="Product" bind="$.value: APP/story; $.hotspots: APP/spots; $.texts: APP/imsTexts"></agui-ims>
</sym-context>
```

## Source data

`value` takes the data as state, `src` takes the URL of a JSON file. Set `imsType` and the main fields:

- `gallery`: `srcList`, optional `captions`.
- `diff`: `srcList` with two pictures, optional `startPosition` from 0 to 100.
- `spinner`: `srcList` with the frames in order.
- `pano`: `srcList` with one equirectangular picture.
- `model`: `srcList` with one GLB file.
- `video`: `sources` with `{ "src", "type" }`, or `hlsSrc`, or `youtubeId`; optional `coverUrl` and `tracks`.
- `audio`: `srcList` with one file, optional `coverUrl`.
- `map`: `center`, `zoom`, and `markers` with `lat`, `lng`, and `label`.

Other options are in the [IMS documentation](https://github.com/rnd-pro/interactive-media-spots/tree/main/docs). [Publish files as assets](./assets.md) first. Use `./_assets/...` URLs everywhere, also inside JSON files: they resolve against the page.

## Hotspots

- `x` and `y` are shares of the picture, from 0 to 1. In a panorama, on a 3D model, or on a map, use `anchor` instead: `{ "yaw", "pitch" }`, `{ "point": [x, y, z] }`, or `{ "lat", "lng" }`.
- `visible` limits a hotspot to a state, such as `{ "image": 0 }`, `{ "frame": [10, 25] }`, or `{ "time": [15, 30] }`.
- `targetSrcData` opens the next step from a JSON file, with its own hotspots in `targetHotspotsData`. The viewer adds back and home buttons. Do not build separate buttons for this navigation.
- `url` opens a web page. Use only `http:` and `https:` addresses, and check the ones that come from outside data.

## Reading the user's view

The page reports `ims-ready`, `ims-error`, and `ims-hotspot-click` as `agui:action` events. The `read_view` tool, with `ownerName` `agui-ims` and the authored ID, returns the media type and what the user looks at: image, frame, camera direction, or playback time.

Set the height with `--agui-ims-height`. Leave the IMS toolbars and hotspots in their own design. Viewers of a shared page see a still picture without hotspots; set `poster` for a map, or to choose the picture yourself. See the [media contract](https://github.com/rnd-pro/symbiote-agui/blob/main/uilib/widgets/ims/README.md).
