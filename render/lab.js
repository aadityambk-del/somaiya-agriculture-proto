import { WebGPUPathTracer, OIDNDenoiser } from 'three-gpu-pathtracer/webgpu';
import { initUNetFromURL } from 'oidn-webgpu';
import { THREE } from './kit.js';
import * as scenes from './scenes.js';
const wait = ms => new Promise(r => setTimeout(r, ms));
let rd, pt, W0, H0;
window.shot = async (name, opt = {}) => {
  const t0 = performance.now(), { scene, camera, w, h, spp = 200, exposure = 1, tone = 'agx', bounces = 6, denoise = true, meta } = await scenes[name](opt);
  if (!rd) { rd = new THREE.WebGPURenderer({ alpha: true, antialias: false, requiredLimits: { maxBufferSize: 2147483648, maxStorageBufferBindingSize: 2147483644 } }); await rd.init(); rd.setPixelRatio(1); document.body.append(rd.domElement); pt = new WebGPUPathTracer(rd); }
  rd.setSize(w, h); rd.toneMapping = { agx: THREE.AgXToneMapping, aces: THREE.ACESFilmicToneMapping, neutral: THREE.NeutralToneMapping, none: THREE.NoToneMapping }[tone]; rd.toneMappingExposure = exposure; rd.setClearColor(0, 0);
  pt.setDenoiser(denoise ? new OIDNDenoiser({ initUNetFromURL, auxWeightsUrl: '/node_modules/oidn-weights/rt_hdr_alb_nrm.tza' }) : null);
  pt.maxBounces = bounces; pt.maxSamples = opt.spp || spp; pt.renderDelay = 0; pt.fadeDuration = 0; pt.dynamicLowRes = false; pt.targetFrameTime = 60; pt.filterGlossyFactor = 1;
  camera.updateMatrixWorld(); scene.updateMatrixWorld(true); await pt.setScene(scene, camera);
  let done = false, err; pt.addEventListener('complete', () => { done = true; });
  while (!done && !err) { pt.renderSample(); await new Promise(r => requestAnimationFrame(r)); if (performance.now() - t0 > (opt.limit || 240000)) { err = 'time limit, samples ' + JSON.stringify(await pt.getSampleCountsAsync()); } }
  pt.renderSample(); const blob = await new Promise(r => rd.domElement.toBlob(r, 'image/png')); const b = new Uint8Array(await blob.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 32768) s += String.fromCharCode(...b.subarray(i, i + 32768));
  return { png: btoa(s), meta, err, ms: Math.round(performance.now() - t0) };
};
window.ready = true;
