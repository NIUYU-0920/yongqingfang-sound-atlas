# Sound Atlas · Pages release candidate

This directory is separate from the desktop project. The Pages workflow assembles
the static release on pushes to main and supports manual dispatch. Select GitHub
Actions under Settings → Pages after the repository is created.

The two large runtime GLBs are split in the repository and joined for deployment.
The build excludes local saves, backups, training models and desktop packages.
The approved imported sounds are included as browser-compatible 24 kHz PCM WAV
with sanitized scene manifests. Verify all scenes over HTTPS with camera permission
after deployment.
Audio and visual edits in the Pages edition are saved per browser in IndexedDB.
