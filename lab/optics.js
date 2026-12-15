import {C,A,V,P,W,M,L,fmt,surface,min,max,cos,sin,TAU} from './draw.js'
import {critical} from './rays.js'

// One queued preview for the latest orientation, with a full-resolution
// followup after the pointer settles. The owner state disposes the worker.
function render(s,options){
  const camera=s.photo
  if(camera.pending){camera.queued=options;return}
  camera.pending=true
  camera.worker.postMessage(options)
}
function install(s){
  const worker=new Worker(new URL('./ray-worker.js',import.meta.url),{type:'module'})
  const photo=s.photo={worker}
  worker.onerror=()=>{photo.failed=true;s.repaint()}
  s.dispose=()=>{worker.terminate();clearTimeout(photo.timer)}
  worker.onmessage=({data:{options,rgba}})=>{
    const {w,h}=options
    const layer=surface(w,h)
    layer.putImageData(new ImageData(rgba,w,h),0,0)
    const halo=surface(w,h)
    halo.filter='blur(12px)';halo.drawImage(layer.canvas,0,0)
    layer.globalCompositeOperation='lighter';layer.globalAlpha=.42
    layer.drawImage(halo.canvas,0,0)
    photo.layer=layer.canvas;photo.pending=false
    if(photo.queued){const q=photo.queued;photo.queued=null;render(s,q)}
    s.repaint()
  }
  return photo
}
export function optics(d,s,p,t,lapse){
  const {X,Y,H,w,top,g,label,circle,line,glow,clock}=d
  const {pitch,yaw,zoom}=s.camera
  const photo=s.photo||install(s),key=[pitch,yaw,zoom,w,H].join(',')
  if(photo.key!==key){
    const quality=factor=>({w:Math.round(w*factor),h:Math.round(H*factor),pitch,yaw,zoom})
    if(photo.key)render(s,quality(.44))
    else render(s,quality(min(1,1520/w)))
    clearTimeout(photo.timer)
    if(photo.key)photo.timer=setTimeout(()=>render(s,quality(min(1,1520/w))),170)
    photo.key=key
  }
  const unit=min(w/23,H/14.7)*zoom
  g.canvas.dataset.rays=photo.layer?'ready':photo.failed?'failed':'pending'
  if(!photo.layer)label(photo.failed?'Unable to trace rays. Select Horizon.':'Tracing null geodesics…',X,Y,A,14)
  else{
    const layer=photo.layer
    glow([X,Y],unit*8,'#fb511c',.25)
    g.drawImage(layer,0,top,w,H)

    if(s.grid){
      const b=critical*unit
      g.setLineDash([2,6]);circle([X,Y],b,W+'72');g.setLineDash([])
      if(w>600){
        line([X+.707*b,Y+.707*b],[w*.696,top+H*.823],M,1)
        label('Capture boundary  ·  2.598 rₛ',w*.696,top+H*.845,W,12)
      }
    }
  }
  for(const [x,r,c,title] of [[.125,p.inner,C,'A'],[.875,p.outer,V,'B']]){
    const radius=min(w*.056,H*.084)
    clock([x*w,top+H*.168],radius,t*lapse(r),c,title+'  ·  '+fmt(r)+' rₛ','s')
  }
  label('At infinity   '+t.toFixed(1)+' s',X,top+18,W,14,'center','Consolas')
  label('Distant sky  ·  numerical rays, illustrative disk',X,top+H-13,A,13)
}
