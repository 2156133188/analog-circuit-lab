const pixelsPerStep=12;
const radiansPerStep=2*Math.PI/32;

// The pointer offset is measured from the projected dial center in CSS pixels.
export function createDialDrag({x:startX=0,y:startY=0,radius=24}={}){
  const hubRadius=Math.max(2,Math.min(10,radius/4));
  let x=startX,y=startY,pending=0;
  let linear=Math.hypot(x,y)<hubRadius;
  let axisX=0,axisY=0;
  return (dx,dy)=>{
    const prevX=x,prevY=y;
    x+=dx;y+=dy;
    if(linear){
      // A center grab can start straight and then bend into a circular drag.
      const u=x-startX,v=y-startY,distance=Math.hypot(u,v);
      if(!axisX&&!axisY){
        if(distance<hubRadius)return 0;
        axisX=u/distance;axisY=v/distance;
        pending=u-v;
      }else if(Math.abs(axisX*v-axisY*u)>Math.max(4,distance*.25)){
        linear=false;pending=0;
      }else{
        // Ignore sideways motion until the bend is large enough to commit to rotation.
        pending+=(axisX*dx+axisY*dy)*(axisX-axisY);
      }
    }
    if(!linear){
      const cross=prevX*y-prevY*x,dot=prevX*x+prevY*y;
      // Re-anchor when the pointer enters or skips across the hub between events.
      if(Math.hypot(prevX,prevY)<hubRadius||Math.hypot(x,y)<hubRadius||
          (dot<0&&Math.abs(cross)<hubRadius*Math.hypot(dx,dy))){
        pending=0;
        return 0;
      }
      // Screen Y points down, so the signed shortest arc is positive clockwise.
      pending+=Math.atan2(cross,dot);
    }
    const step=linear?pixelsPerStep:radiansPerStep;
    // Allow for roundoff at exact detents, including a return to the starting point.
    const count=Math.trunc(pending/step+Math.sign(pending)*1e-10);
    pending-=count*step;
    return count;
  };
}
