export default `
:host{display:block;position:relative;contain:layout}
:host([hidden]){display:none!important}
:host([overlay]){position:fixed;inset:0;z-index:var(--qs-z,2147483000)}
*{box-sizing:border-box}
.root{position:relative;width:100%;height:100%;display:grid;place-items:center;overflow:hidden;container-type:size}
.bg{position:absolute;inset:0;pointer-events:none}
:host(:not([overlay])) .root{container-type:normal;overflow:visible;grid-template-columns:minmax(0,1fr)}
:host([overlay]) .root.iris{-webkit-mask:radial-gradient(circle at var(--ix) var(--iy),#0000 calc(var(--qs-iris)*1px),#000 calc(var(--qs-iris)*1px + 1.5px));mask:radial-gradient(circle at var(--ix) var(--iy),#0000 calc(var(--qs-iris)*1px),#000 calc(var(--qs-iris)*1px + 1.5px))}
.stack{position:relative;z-index:2;display:flex;flex-direction:column;align-items:center;max-width:100%;
  /* asked size, but never larger than the space there is */
  --_size:min(var(--_want,var(--qs-size,var(--_conf,clamp(120px,25vmin,190px)))),76cqw,58cqh)}
:host(:not([overlay])) .stack{--_size:var(--_want,var(--qs-size,96px))}
.mark{position:relative;width:var(--_size);max-width:100%;aspect-ratio:1;translate:var(--_shift) 0}
.mark>*{position:absolute;inset:0;width:100%;height:100%}
.mark img{display:block;pointer-events:none;user-select:none}
svg{overflow:visible}
.house{transform-origin:39% 47%}.hat{transform-origin:27% 24%}.body{transform-origin:39% 60%}

/* window panes sit behind the see-through window of the logo */
.pane{fill:#4A7413}
.lit{fill:#FFF7CC;opacity:0}
.halo{fill:url(#halo);opacity:0}
.charge{-webkit-mask:var(--_bodymask) 0 0/100% 100% no-repeat;mask:var(--_bodymask) 0 0/100% 100% no-repeat;overflow:hidden}
.charge i{position:absolute;left:0;right:0;top:0;height:30%;transform:translateY(270%);opacity:0;background:linear-gradient(#c9f24a00,#d8ff66cc 45%,#c9f24a00)}
.pulse path{fill:none;stroke-dasharray:15 300;stroke-dashoffset:-101;opacity:0}
.arc{fill:none;stroke:#8FBE1E;stroke-linecap:round;opacity:0;transform-box:view-box}
.dark .arc{stroke:#B9E03A}
.spark{stroke:#F6B90A;stroke-linecap:round;opacity:0}

/* idle loop: current runs up the cord, charges the plug, lights the window */
.live .pulse path{animation:run 2.4s linear infinite}
.live .charge i{animation:charge 2.4s ease-out infinite}
.live .halo{animation:halo 2.4s ease-in-out infinite}
.live .lit{animation:lit 2.4s linear infinite;animation-delay:calc(var(--i)*70ms)}
.live .arc{animation:arc 2.4s ease-out infinite;animation-delay:calc(var(--i)*130ms)}
.live .hat{animation:hop 2.4s cubic-bezier(.3,0,.3,1) infinite}
@keyframes run{0%{stroke-dashoffset:-100;opacity:0}4%{opacity:1}34%{opacity:1}38%,100%{stroke-dashoffset:15;opacity:0}}
@keyframes charge{0%,34%{transform:translateY(270%);opacity:0}38%{opacity:1}52%{opacity:1}58%,100%{transform:translateY(115%);opacity:0}}
@keyframes lit{0%,46%{opacity:0}49%{opacity:1}51%{opacity:.35}54%,90%{opacity:1}100%{opacity:0}}
@keyframes halo{0%,46%{opacity:0}58%,84%{opacity:.75}100%{opacity:0}}
@keyframes arc{0%,50%{opacity:0;transform:scale(.88)}60%{opacity:1}84%,100%{opacity:0;transform:scale(1.07)}}
@keyframes hop{0%,46%{transform:none}53%{transform:translateY(-3.5%) rotate(-3deg)}61%{transform:none}65%{transform:translateY(-.7%)}69%,100%{transform:none}}
.known .lit{animation:none!important;transition:opacity .35s ease-out}
.known .lit.on{opacity:1}
.known .halo{animation:none!important;transition:opacity .5s;opacity:calc(var(--p,0)*.75)}
.full .lit{animation:none!important;opacity:1}.full .halo{animation:none!important;opacity:.75}

.label{--_ink:#14502a;--_hot:#58a00c;position:relative;z-index:1;margin:calc(var(--_size)*.05) 0 0;padding:0 16px;max-width:min(100cqw,34em);text-align:center;text-wrap:balance;
  font:600 clamp(13px,calc(var(--_size)*.095),22px)/1.4 var(--qs-font,var(--_font,system-ui,sans-serif));letter-spacing:.005em;color:var(--qs-text,var(--_ink))}
.dark .label{--_ink:#e4f2df;--_hot:#c4ee3f}
.label[hidden]{display:none}
.label i{font-style:normal;animation:dot 1.2s linear infinite}
.label i:nth-of-type(2){animation-delay:.2s}.label i:nth-of-type(3){animation-delay:.4s}
@keyframes dot{0%,12%{opacity:.15}30%,70%{opacity:1}90%,100%{opacity:.15}}
/* the current reaches the words right after the window lights up */
.live .label span{background:linear-gradient(100deg,var(--qs-text,var(--_ink)) 42%,var(--_hot) 50%,var(--qs-text,var(--_ink)) 58%) 100% 0/300% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:sweep 2.4s linear infinite}
@keyframes sweep{0%,50%{background-position:100% 0}92%,100%{background-position:0 0}}
:host([mark-only]) .label{display:none}

/* any plain logo image */
.flat{object-fit:contain}
.flatcord{position:relative;width:calc(var(--_size)*.8);height:auto;margin-top:6px}
.flatcord .wire{fill:none;stroke:#137A2E;stroke-width:7;stroke-linecap:round}
.dark .flatcord .wire{stroke:#2FA04C}

.fx{position:absolute;inset:0;z-index:-1;pointer-events:none;overflow:hidden;container-type:size}
.fx.full{z-index:1}
.fx.logo{inset:auto;left:50%;top:calc(var(--_size)*.5);width:calc(var(--_size)*2.1);height:calc(var(--_size)*1.55);translate:-50% -50%;-webkit-mask:radial-gradient(closest-side,#000 50%,#0000);mask:radial-gradient(closest-side,#000 50%,#0000)}
.fx.front{z-index:3}
.p{position:absolute;top:0;left:var(--x);width:var(--s);height:var(--s);color:var(--c);opacity:var(--o);animation:fall var(--d) linear var(--w) infinite}
.p svg{display:block;width:100%;height:100%;animation:sway var(--sd,4s) ease-in-out infinite alternate}
.p.rain{width:max(1px,calc(var(--_size,200px)*.008));height:var(--s);border-radius:2px;background:linear-gradient(#0000,var(--c));animation-name:rain}
@keyframes fall{from{transform:translate3d(0,-14cqh,0)}to{transform:translate3d(var(--dx),112cqh,0)}}
@keyframes rain{from{transform:translate3d(0,-24cqh,0) rotate(8deg)}to{transform:translate3d(-16cqh,112cqh,0) rotate(8deg)}}
@keyframes sway{from{transform:translateX(-60%) rotate(var(--r0))}to{transform:translateX(60%) rotate(var(--r1))}}
.sun{position:absolute;left:39%;top:26%;width:118%;height:118%;inset:auto;translate:-50% -50%;left:39%;top:36%;color:var(--_c0)}
.sun g{transform-origin:100px 100px;animation:turn 40s linear infinite}
@keyframes turn{to{transform:rotate(1turn)}}
.puddle ellipse{fill:none;stroke:var(--_c0);stroke-width:1.4;transform-box:fill-box;transform-origin:center;animation:ripple 1.9s ease-out infinite;animation-delay:calc(var(--i)*-.63s)}
@keyframes ripple{from{transform:scale(.1);opacity:.9}to{transform:scale(1);opacity:0}}

.still *,.still{animation:none!important}
.still .fx,.still .puddle{display:none}
.still .lit{opacity:1}.still .halo{opacity:.6}
.still.known .lit:not(.on){opacity:0}
.still .label i{opacity:1}
`;
