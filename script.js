const panels=[...document.querySelectorAll(".panel")];
const navLinks=[...document.querySelectorAll(".island-nav a")];
const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
    if(entry.isIntersecting&&entry.intersectionRatio>.45){
      panels.forEach(panel=>panel.classList.toggle("is-active",panel===entry.target));
      navLinks.forEach(link=>link.classList.toggle("active",link.getAttribute("href")===("#"+entry.target.id)));
    }
  }
},{threshold:[.45,.6,.8]});
panels.forEach(panel=>observer.observe(panel));
