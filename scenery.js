// Decorative effects never consume the gameplay random stream.
window.AshesArt = (() => {
  const root = document.documentElement;
  const setting = document.getElementById("scene-motion");
  const preference = matchMedia("(prefers-reduced-motion: reduce)");
  const key = "ashes-motion";
  try { setting.checked = localStorage.getItem(key) !== "off"; } catch {}
  const sync = () => {
    root.dataset.motion = setting.checked && !preference.matches ? "on" : "off";
    document.getElementById("motion-hint").hidden = !preference.matches;
  };
  sync();
  preference.addEventListener?.("change", sync);
  setting.addEventListener("change", () => {
    sync();
    try { localStorage.setItem(key, setting.checked ? "on" : "off"); } catch {}
  });

  function layer(parent, name) {
    const node = document.createElement("span");
    node.className = name;
    node.setAttribute("aria-hidden", "true");
    parent.append(node);
    return node;
  }
  function atmosphere(scene, kind) {
    const field = layer(scene, "motes");
    const hearth = kind === "tavern";
    for (let i=0; i<(hearth ? 9 : 14); i++) {
      const mote = layer(field, "mote");
      const x = (i*37+7)%100, y = (i*61+13)%100;
      mote.style.left = (hearth ? 16+x*.11 : x)+"%";
      mote.style.top = (hearth ? 65+y*.05 : 40+y*.58)+"%";
      mote.style.animationDuration = (hearth ? 1.4+y*.019 : 6+y*.06)+"s";
      mote.style.animationDelay = -(i*1.73)+"s";
      mote.style.setProperty("--drift", (x-50)*(hearth ? .32 : .8)+"px");
    }
  }
  document.querySelectorAll(".vista").forEach(scene=>atmosphere(scene,scene.dataset.scene));
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries=>{
      for(const entry of entries) entry.target.classList.toggle("sleeping",!entry.isIntersecting);
    });
    document.querySelectorAll(".vista .motes").forEach(field=>observer.observe(field));
  }

  function burst(target, kind) {
    if (!target || root.dataset.motion !== "on" || document.hidden) return;
    target.querySelector(".spark-field")?.remove();
    const field = layer(target, "spark-field "+kind);
    const count = kind==="defeat" || kind==="heavy" ? 18 : 10;
    for(let i=0;i<count;i++){
      const dot=layer(field,"spark");
      const angle=i*2*Math.PI/count;
      const speed=(kind==="heavy" ? 64 : 43)+(i*17)%32;
      dot.style.setProperty("--dx",Math.cos(angle)*speed+"px");
      dot.style.setProperty("--dy",(kind==="heal" ? -speed : Math.sin(angle)*speed)+"px");
      dot.style.animationDelay=(i%4)*17+"ms";
    }
    setTimeout(()=>field.remove(),850);
  }
  function route(from,to) {
    const line=document.getElementById("journey-line");
    const point=id=>{
      const style=document.querySelector('[data-location="'+id+'"]').style;
      return ["--x","--y"].map(axis=>parseFloat(style.getPropertyValue(axis)));
    };
    const [x,y]=point(from), [u,v]=point(to);
    line.setAttribute("d",from===to?"":'M'+x+' '+y+' Q'+(x+u)/2+' '+(Math.min(y,v)-12)+' '+u+' '+v);
    document.querySelectorAll(".map-pin").forEach(pin=>pin.classList.toggle("here",pin.dataset.location===from));
  }
  return {atmosphere,burst,route};
})();
