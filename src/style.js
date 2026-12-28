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
/* New Year: this hat tips from its low corner, so the roof never shows a gap */
.tip .hat{transform-origin:66% 34%}
.live.tip .hat{animation-name:tip}
@keyframes tip{0%,46%{transform:none}53%{transform:rotate(5deg)}61%{transform:none}65%{transform:rotate(1.2deg)}69%,100%{transform:none}}
/* the lit window sends up two rockets, and the logo's own fireworks open where they end */
.bow{transform-origin:47.3% 66.7%}.bow img{width:100%;height:100%}
.bow i{position:absolute;inset:0;-webkit-mask:var(--_bow) 0 0/100% 100% no-repeat;mask:var(--_bow) 0 0/100% 100% no-repeat;overflow:hidden}
.bow i::before{content:"";position:absolute;top:50%;height:36%;left:16%;width:14%;opacity:0;background:linear-gradient(100deg,#fff0,#fffbe6b8,#fff0)}
.rockets path{fill:none;stroke:#F2B21B;stroke-linecap:round;stroke-dasharray:22 300;stroke-dashoffset:22;opacity:0}
.live .fire{animation:burst 2.4s linear infinite;animation-delay:calc(var(--i)*170ms)}
.live .stars{animation:twinkle 2.4s ease-in-out infinite;animation-delay:calc((var(--i) - 2)*260ms)}
.live .rockets path{animation:rocket 2.4s cubic-bezier(.3,.1,.5,1) infinite;animation-delay:calc(var(--i)*170ms)}
.live .bow i::before{animation:gleam 2.4s ease-in-out infinite}
@keyframes burst{0%,12%{opacity:1;transform:none}30%{opacity:0;transform:translateY(2%) scale(1.05)}31%,57%{opacity:0;transform:scale(.06)}58%{opacity:1;transform:scale(.06);animation-timing-function:cubic-bezier(.12,.8,.25,1)}80%,100%{opacity:1;transform:none}}
@keyframes twinkle{0%,24%,100%{transform:none}12%{transform:scale(.45) rotate(40deg)}}
@keyframes rocket{0%,43%{stroke-dashoffset:22;opacity:0}45%{opacity:1}57%{stroke-dashoffset:-84;opacity:1}59%,100%{stroke-dashoffset:-100;opacity:0}}
@keyframes gleam{0%,36%{opacity:0;transform:translateX(0)}41%{opacity:1}56%{opacity:1}62%,100%{opacity:0;transform:translateX(290%)}}
/* Summer: the current passes the leaves and they perk up; when the window lights, the sun shines and the hat is tipped */
.sunny .hat,.hatback{transform-origin:17% 38%}
.sunny .light{opacity:.5}
.sunny .sun{position:absolute;inset:0;left:0;top:0;width:100%;height:100%;translate:none}
.live.sunny .hat,.live .hatback{animation:doff 2.4s cubic-bezier(.3,0,.3,1) infinite}
.live .sky.leaf{animation:perk 2.4s ease-in-out infinite;--t:calc((var(--i)*22 - 145)*1deg)}
.live.sunny .sun{animation:shine 2.4s ease-in-out infinite}
.live .ray{animation:ray 2.4s ease-in-out infinite;animation-delay:calc((var(--i) - 1)*55ms)}
.live .light{animation:light 2.4s ease-in-out infinite}
@keyframes doff{0%,47%{transform:none}56%{transform:rotate(-5.5deg)}66%{transform:rotate(1.2deg)}72%,100%{transform:none}}
@keyframes perk{0%,5%{transform:none}12%{transform:rotate(var(--t)) scale(1.06)}20%{transform:rotate(calc(var(--t)*-.4))}28%,58%{transform:none}74%{transform:rotate(calc(var(--t)*.25))}92%,100%{transform:none}}
@keyframes shine{0%,48%{transform:none}60%{transform:scale(1.07)}82%,100%{transform:none}}
@keyframes ray{0%,48%{transform:none}53%{transform:scale(.9)}62%{transform:scale(1.13)}76%,100%{transform:none}}
@keyframes light{0%,46%{opacity:.45}60%,74%{opacity:1}100%{opacity:.45}}
/* Monsoon: drops land on the cord, that starts the current; when the window lights the umbrella shakes itself dry */
.umbrella{transform-origin:45.9% 34.9%}
.water path{fill:none;stroke:#2F9FE6;stroke-linecap:round;opacity:0}.water .fling{fill:#2F9FE6;opacity:0}
.dark .water path{stroke:#7CC8F2}.dark .water .fling{fill:#7CC8F2}
.live .umbrella{animation:shake 2.4s ease-in-out infinite}
.live .drop{animation:drip 2.4s linear infinite;animation-delay:calc((var(--i) - 2)*80ms)}
.live .splash{animation:splash 2.4s ease-out infinite;animation-delay:calc((var(--i) - 2)*80ms)}
.live .fling{animation:fling 2.4s ease-out infinite}
.live .patter{animation:patter .9s ease-out infinite;animation-delay:calc(var(--i)*-.37s)}
@keyframes shake{0%,47%{transform:none}52%{transform:rotate(5deg)}57%{transform:rotate(-4deg)}62%{transform:rotate(2.6deg)}67%{transform:rotate(-1.2deg)}73%,100%{transform:none}}
@keyframes drip{0%,10%{opacity:0;transform:scale(.1)}11%{opacity:1;transform:scale(.1);animation-timing-function:cubic-bezier(.2,.9,.3,1.2)}26%,76%{opacity:1;transform:none;animation-timing-function:cubic-bezier(.5,0,.9,.6)}94%{opacity:1;transform:translateY(var(--f))}95%,100%{opacity:0;transform:translateY(var(--f))}}
@keyframes splash{0%,93%{opacity:0;transform:scale(.3)}94.5%{opacity:1}100%{opacity:0;transform:scale(1.25)}}
@keyframes fling{0%,50%{opacity:0;transform:none}53%{opacity:1}70%{opacity:.9}78%,100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.5)}}
@keyframes patter{0%{opacity:0;transform:scale(.3)}15%{opacity:.9}45%,100%{opacity:0;transform:scale(1.1)}}
.wet .p.rain{animation-name:shower}
@keyframes shower{from{transform:translate3d(0,-24cqh,0) rotate(6.7deg)}to{transform:translate3d(calc((var(--e) + 24)*-.118cqh),calc(var(--e)*1cqh - 100%),0) rotate(6.7deg)}}
.wet .fx.full .p.rain{animation-name:rain}
/* full screen: the rain keeps clear of the logo, which has its own sheltered rain */
.wet .fx.full{--_r:min(var(--_want,var(--qs-size,var(--_conf,clamp(120px,25vmin,190px)))),76cqw,58cqh);-webkit-mask:radial-gradient(circle at 50% calc(50% - 20px),#0000 calc(var(--_r)*.7),#000 calc(var(--_r)*1.15));mask:radial-gradient(circle at 50% calc(50% - 20px),#0000 calc(var(--_r)*.7),#000 calc(var(--_r)*1.15))}
/* Republic Day: the current turns the wheel, a gleam runs along the ribbon and out through the strokes, which wave like a flag */
.brush,.ribbon{transform-origin:58% 27%}.brush svg,.ribbon svg{position:absolute;inset:0;width:100%;height:100%}
.live .brush image,.live .ribbon image,.still .brush image,.still .ribbon image{mask:none}
.brush i,.ribbon i{position:absolute;inset:0;-webkit-mask:var(--_art) 0 0/100% 100% no-repeat;mask:var(--_art) 0 0/100% 100% no-repeat;overflow:hidden}
.brush i::before,.ribbon i::before{content:"";position:absolute;top:0;height:100%;left:0;width:24%;opacity:0;background:linear-gradient(90deg,#fff0,#fffbe6a0,#fff0)}
.live .chakra{animation:wheel 2.4s cubic-bezier(.45,0,.2,1) infinite}
.live .brush{animation:wave 2.4s ease-in-out infinite}
.live .ribbon i::before{animation:glint 2.4s ease-in-out infinite}
.live .brush i::before{animation:glint 2.4s ease-in-out .28s infinite}
@keyframes wheel{0%,32%{transform:none}84%,100%{transform:rotate(90deg)}}
@keyframes wave{0%,46%{transform:none}55%{transform:rotate(-4.5deg) skewY(-3deg) scaleX(1.05)}66%{transform:rotate(3deg) skewY(2.5deg) scaleX(.98)}77%{transform:rotate(-1.6deg) skewY(-1deg)}88%,100%{transform:none}}
@keyframes glint{0%,40%{opacity:0;transform:translateX(0)}45%{opacity:1}64%{opacity:1}70%,100%{opacity:0;transform:translateX(330%)}}

.known .lit{animation:none!important;transition:opacity .35s ease-out}
.known .lit.on{opacity:1}
.known .halo{animation:none!important;transition:opacity .5s;opacity:calc(var(--p,0)*.75)}
.full .lit{animation:none!important;opacity:1}.full .halo{animation:none!important;opacity:.75}

.label{--_ink:#14502a;--_hot:var(--_accent,#58a00c);position:relative;z-index:1;margin:calc(var(--_size)*.05) 0 0;padding:0 16px;max-width:min(100cqw,34em);text-align:center;text-wrap:balance;
  font:600 clamp(13px,calc(var(--_size)*.095),22px)/1.4 var(--qs-font,var(--_font,system-ui,sans-serif));letter-spacing:.005em;color:var(--qs-text,var(--_ink))}
.dark .label{--_ink:#e4f2df;--_hot:var(--_accent,#c4ee3f)}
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
.p.confetti svg{animation-name:flutter;animation-timing-function:linear;animation-direction:normal}
.p.mote{animation-name:rise}
.p.mote svg{animation-name:drift}
@keyframes rise{from{transform:translate3d(0,108cqh,0)}to{transform:translate3d(var(--dx),-14cqh,0)}}
@keyframes drift{from{transform:translateX(-90%) scale(.45);opacity:.35}to{transform:translateX(90%) scale(.9);opacity:1}}
@keyframes flutter{from{transform:rotate(var(--r0)) rotateX(0)}to{transform:rotate(calc(var(--r0) + 180deg)) rotateX(360deg)}}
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
