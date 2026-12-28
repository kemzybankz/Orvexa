# How to remove location metadata from a photo before sharing it

**Revision:** /articles/how-to-recognise-risks-involving-photo-metadata-privacy
**Category:** Digital Safety
**Description:** Make a fresh image copy in your browser, inspect metadata and understand what the process cannot hide.

A picture may contain more than pixels. A camera or phone can save information such as capture time, device model and sometimes GPS coordinates. An image of a receipt may also reveal a name or address in the image itself. Removing file metadata does not remove that visible information.

## Make a clean copy

Use [Kloptic's photo metadata remover](/tools/photo-metadata-remover). Choose an ordinary non-sensitive photo first. The tool decodes the supported image in your browser and draws it to a canvas, then creates a fresh PNG using browser encoding. It does not upload the file. Your original remains unchanged.

1. Select a supported JPEG or PNG image within the displayed file limit.
2. Save the generated PNG as a new file. Do not overwrite the original.
3. Open the new copy to check orientation, dimensions and visible content.
4. Inspect the new file's properties before sharing it.

On Windows, right-click a file, choose Properties and then Details where available. Compare the original and new copy. A blank GPS field is useful but does not certify that all possible metadata is absent. Dedicated metadata readers can expose fields the operating system does not show.

## Try a reproducible comparison

Use a test photo of an object, not a private document. Create two filenames, original.jpg and cleaned.png. Record file size, dimensions, and any location information exposed by your inspector. If your original has no GPS metadata, do not claim that the test proves GPS removal. A synthetic or deliberately labelled test file is better for that specific experiment.

Canvas re-encoding normally does not copy the original photo's EXIF blocks, but its output can include encoder-generated information such as resolution. Browser encoding and image behaviour can vary. See [MDN's canvas export documentation](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob).

## What a metadata remover cannot fix

- An address, licence plate, ID card or screen notification visible in the image.
- A recognisable face or building.
- The location inferred from landmarks.
- Metadata added later by an editing or publishing application.
- The original file you previously sent.

Crop or redact genuinely sensitive areas before sharing. Check the final exported image at full size, including reflections and the background. If you want to share an animated image or specialised photo format, use a tool suited to that format rather than expecting a still PNG to preserve it.

The safer habit is to make a separate sharing copy, inspect that copy, and retain the original privately.

**Before publishing:** add your own screenshot of the tool and your completed comparison with a non-sensitive test photo. Confirm the download opens.
