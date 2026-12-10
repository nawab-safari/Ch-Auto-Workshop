// Wait until pinning has settled; reparenting the scene can itself blur a heading.
export function createHeadingFocusTransfer(doc) {
  let heading=null, transfer=false, frame=null;
  return node=>{
    if (!node) {
      if(frame!==null)doc.defaultView.cancelAnimationFrame(frame);
      frame=null;transfer=!!heading && doc.activeElement===heading;heading=null;return;
    }
    heading=node;
    if (transfer) frame=doc.defaultView.requestAnimationFrame(()=>{
      frame=null;
      if (heading===node && node.isConnected && (doc.activeElement===doc.body || doc.activeElement===doc.documentElement)) node.focus({preventScroll:true});
    });
    transfer=false;
  };
}
