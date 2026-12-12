/* MediaPipe runs off the scene's rendering thread. All assets are local. */
importScripts('./vision_bundle.js');
let landmarker;
self.onmessage = async ({data}) => {
  try {
    if (data.type === 'init') {
      const files = await Vision.FilesetResolver.forVisionTasks(new URL('./wasm', self.location.href).href);
      landmarker = await Vision.FaceLandmarker.createFromOptions(files, {
        baseOptions: {modelAssetPath: new URL('./face_landmarker.task', self.location.href).href, delegate: 'CPU'},
        runningMode: 'VIDEO', numFaces: 1, outputFacialTransformationMatrixes: true,
        minFaceDetectionConfidence: 0.6, minFacePresenceConfidence: 0.6, minTrackingConfidence: 0.6,
      });
      self.postMessage({type: 'ready'});
    } else if (data.type === 'frame') {
      try {
        const result = landmarker.detectForVideo(data.frame, data.timestamp);
        const face = result.faceLandmarks?.[0];
        const outline = [1, 10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288,
          397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58,
          132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
        self.postMessage({type: 'pose', matrix: result.facialTransformationMatrixes?.[0]?.data ?? null,
          face: face ? outline.map(index => [face[index].x, face[index].y]) : null});
      } finally {
        data.frame.close();
      }
    }
  } catch (error) {
    self.postMessage({type: 'error', message: error.message || 'Head tracking failed.'});
  }
};
