import { photograph } from './rays.js'
self.onmessage = ({ data: options }) => {
  const rgba = photograph(options)
  postMessage({ options, rgba }, [rgba.buffer])
}
