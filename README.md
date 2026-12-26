# DreamMotion AI — private iPhone-first starter

This is a static Progressive Web App starter. It includes:
- Prompt-to-image, text-to-video, image-to-video and video-to-video interface modes
- Prompt and negative-prompt fields
- Upload previews in the current browser session
- Ratio, duration, quality and style selectors
- Saved prompt history in browser localStorage
- Responsive dark UI, PWA manifest and offline app shell

## Important
Real AI video generation is **not connected**. The Generate action saves the prompt and clearly reports that no inference provider is configured. It does not fabricate a generated video. A real model needs a reachable inference server; free unlimited hosted video generation cannot be assumed.

## Host for free
Deploy this folder as a static site on a static hosting service that supports HTTPS (for example, GitHub Pages or Cloudflare Pages). Upload the folder/repository and enable deployment. Once hosted, open the HTTPS URL in Safari on iPhone → Share → Add to Home Screen.

## Privacy and storage
This starter has no account backend. Prompt history is stored in the browser's localStorage on that device. Uploaded media is previewed locally and is not uploaded to a server. Do not treat this as a secured multi-device private account until authentication and private server storage are added.
