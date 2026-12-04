import { generateCloudNoise } from './cloudNoise';

self.onmessage = (event: MessageEvent<{ size: number }>) => {
  const data = generateCloudNoise(event.data.size);
  (self as unknown as Worker).postMessage({ data }, [data.buffer]);
};
