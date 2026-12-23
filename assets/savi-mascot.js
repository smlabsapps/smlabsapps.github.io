// Savi's animated head: a port of the app's Mascot.kt, with the same moods and timings.
// Usage: <span class="savi-live" data-moods="happy,wink"><svg …still version…></svg></span>
(() => {
  const TAU = Math.PI * 2;
  const VIEW = { left:20, top:28, width:200, height:188 };
  const SAVED_JUMP = .35;
  const BITE = .9;
  const LENGTH = { happy:9, curious:7.2, excited:7.2, wink:5.5, thinking:7, love:7.8, saved:6.5, downloading:4.5 };
  const COLORS = { shell:"#1f7c74", face:"#0a1111", ink:"#b5f2ea", accent:"#62d9cd", onAccent:"#003732" };

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  const ramp = (t, from, to) => clamp((t - from) / (to - from), 0, 1);
  const smooth = (t, from, to) => { const u = ramp(t, from, to); return u * u * (3 - 2 * u); };
  const hold = (t, a, b, c, d) => smooth(t, a, b) * (1 - smooth(t, c, d));
  const wave = (t, period) => Math.sin(t / period * TAU);
  const springUp = (t, from) => t <= from ? 0 : 1 - Math.exp(-7 * (t - from)) * Math.cos(13 * (t - from));
  const wobble = (t, from, speed = 14, fade = 5) => t <= from ? 0 : Math.exp(-fade * (t - from)) * Math.sin(speed * (t - from));

  const rest = () => ({
    x:0, y:0, tilt:0, scaleX:1, scaleY:1, antenna:0, lookX:0, lookY:0, leftEye:1, rightEye:1,
    smilingEyes:0, heartEyes:1, wink:0, smile:1, mouthOpen:0, mouthRound:0, mouthX:0, cheeks:0
  });
  const squash = (p, amount) => { p.scaleY -= amount; p.scaleX += amount * .8; };
  const blink = (p, t, ...starts) => starts.forEach(start => {
    const closed = hold(t, start, start + .07, start + .1, start + .21) * .92;
    p.leftEye *= 1 - closed;
    p.rightEye *= 1 - closed;
  });
  // Crouch, flight and a landing that shakes the antenna.
  const hop = (p, t, start, height, air = .42) => {
    const strength = clamp(height / 12, .35, 1);
    const takeOff = start + .16;
    const landing = takeOff + air;
    if (t < start) return;
    if (t < takeOff) {
      squash(p, .10 * strength * smooth(t, start, takeOff));
      p.antenna -= 7 * strength * smooth(t, start, takeOff);
    } else if (t < landing) {
      const u = (t - takeOff) / air;
      p.y -= height * 4 * u * (1 - u);
      squash(p, strength * (u < .2 ? .10 - .17 * smooth(u, 0, .2) : -.07 * (1 - ramp(u, .2, 1))));
      p.antenna += strength * (-7 + 20 * smooth(u, .1, 1));
    } else {
      squash(p, .16 * strength * wobble(t, landing, 15, 7));
      p.antenna += strength * 13 * Math.exp(-4 * (t - landing)) * Math.cos(14 * (t - landing));
    }
  };

  const moods = {
    happy(p, t) {
      p.lookX = -hold(t, 1.1, 1.4, 2.5, 2.8) + hold(t, 2.6, 3, 4.1, 4.4);
      p.tilt = p.lookX * 3.5;
      p.antenna -= p.lookX * 5;
      blink(p, t, .6, 2.6, 4.2, 8.1);
      hop(p, t, 5.2, 9);
      hop(p, t, 5.95, 5, .32);
      p.smilingEyes = hold(t, 5.1, 5.3, 7.1, 7.4);
      p.mouthOpen = hold(t, 5.2, 5.4, 6.8, 7.2) * .85;
      p.cheeks = p.smilingEyes * .5;
      p.tilt += 5 * wobble(t, 6.45, 11, 3);
    },
    curious(p, t) {
      const left = hold(t, .4, .8, 3, 3.4);
      const right = hold(t, 3.8, 4.2, 6.4, 6.8);
      p.tilt = -10 * left + 10 * right + 3 * (wobble(t, .8) - wobble(t, 4.2));
      p.lookX = right - left;
      p.lookY = -.5 * (left + right) + .25 * wave(t, 1.8) * (left + right);
      p.leftEye = 1 + .22 * right - .18 * left;
      p.rightEye = 1 + .22 * left - .18 * right;
      p.antenna += 9 * (left - right) + 10 * (wobble(t, .8) - wobble(t, 4.2));
      p.mouthRound = 1 + .5 * (hold(t, 1, 1.2, 1.6, 1.9) + hold(t, 4.4, 4.6, 5, 5.3));
      blink(p, t, .2, 2.1, 3.5, 5.6);
    },
    excited(p, time) {
      const t = time % 3.6;
      p.smilingEyes = 1;
      hop(p, t, .3, 14, .46);
      hop(p, t, 1.05, 9, .36);
      const wiggle = wave(t - 1.6, .42) * hold(t, 1.6, 1.75, 2.4, 2.8);
      p.tilt = 6 * wiggle;
      p.x = 1.5 * wiggle;
      p.mouthOpen = .7 + .5 * hold(t, .4, .55, 1.6, 2);
      p.cheeks = .5 + .3 * hold(t, .4, .6, 2.6, 3.2);
    },
    wink(p, t) {
      blink(p, t, .5, 4.6);
      p.wink = hold(t, 1.4, 1.56, 2.7, 2.95);
      p.tilt = 8 * hold(t, 1.3, 1.6, 2.8, 3.2) + 3 * wobble(t, 1.6);
      p.y = -3 * hold(t, 1.3, 1.5, 1.6, 1.9);
      p.lookX = -.5 * hold(t, 1.3, 1.6, 2.8, 3.2);
      p.mouthX = 3 * p.wink;
      p.mouthOpen = .5 * p.wink;
      p.cheeks = .6 * p.wink;
      p.antenna += 14 * wobble(t, 1.5);
    },
    thinking(p, t) {
      const right = hold(t, .5, .9, 3.1, 3.5);
      const left = hold(t, 3.6, 4, 5.6, 6);
      p.lookX = right * .9 - left * .9;
      p.lookY = -.8 + .2 * wave(t, 1.7);
      p.tilt = 5 * right - 5 * left;
      p.antenna += -6 * right + 6 * left + 8 * (wobble(t, .9) - wobble(t, 4));
      p.mouthX = 3 * wave(t, 1.75);
      p.smile = .05 + .2 * wave(t, 3.5);
      p.leftEye = 1 - .22 * right;
      p.rightEye = 1 - .22 * left;
      blink(p, t, .35, 3.4, 6.2);
    },
    love(p, t) {
      const beat = t % 1.3;
      const pulse = hold(beat, 0, .09, .1, .26) + .65 * hold(beat, .28, .37, .38, .6);
      p.heartEyes = 1 + .26 * pulse;
      squash(p, -.025 * pulse);
      p.tilt = 5 * wave(t, 2.6);
      p.x = 2 * wave(t, 2.6);
      p.antenna -= 8 * wave(t - .25, 2.6);
      p.mouthOpen = .7 + .3 * pulse;
      p.cheeks = .65 + .35 * pulse;
    },
    downloading(p, t) {
      const step = t % BITE;
      const gulp = t > BITE ? wobble(step, 0, 13, 6) : 0;
      squash(p, .10 * gulp);
      p.antenna += 11 * gulp;
      p.lookX = .5;
      p.lookY = .45 * hold(step, .3, .7, .8, .9);
      p.tilt = 2.5 * wave(t, 3.6);
      p.smile = .3 + .7 * hold(step, 0, .12, .35, .6);
      blink(p, t % 4.1, 2.75);
    },
    saved(p, t) {
      p.smilingEyes = 1;
      hop(p, t, SAVED_JUMP, 13, .46);
      p.mouthOpen = hold(t, .4, .55, 1.7, 2.1);
      p.cheeks = .5 + .3 * hold(t, .4, .6, 2, 2.6);
      p.tilt = 4 * wave(t - 1.4, 1.5) * hold(t, 1.4, 1.8, 3.6, 4.1);
      p.antenna -= p.tilt;
      p.y += 3 * hold(t, 4.6, 4.75, 4.8, 5) + 3 * hold(t, 5.05, 5.2, 5.25, 5.45);
    }
  };

  // Complete, still poses for visitors who prefer reduced motion.
  const still = {
    happy:{}, curious:{ mouthRound:1 }, excited:{ smilingEyes:1, cheeks:.5, mouthOpen:1 }, wink:{ wink:1 },
    thinking:{ smile:0, lookY:-.8 }, love:{ mouthOpen:.8, cheeks:.8 }, downloading:{ smile:.3 }, saved:{ smilingEyes:1, cheeks:.5 }
  };

  const draw = (c, p, mood, t, motion, float, shade) => {
    const within = (alpha, action) => { c.save(); c.globalAlpha *= clamp(alpha, 0, 1); action(); c.restore(); };
    const stroke = (width, color) => { c.lineWidth = width; c.strokeStyle = color; c.stroke(); };
    const circle = (x, y, radius) => { c.beginPath(); c.arc(x, y, Math.max(0, radius), 0, TAU); };
    const oval = (x, y, width, height) => { c.beginPath(); c.ellipse(x + width / 2, y + height / 2, Math.max(0, width / 2), Math.max(0, height / 2), 0, 0, TAU); };
    const box = (x, y, width, height, radius, color) => { c.beginPath(); c.roundRect(x, y, width, height, radius); c.fillStyle = color; c.fill(); };
    const turn = (degrees, x, y) => { c.translate(x, y); c.rotate(degrees * TAU / 360); c.translate(-x, -y); };
    const arc = (x1, y1, cx, cy, x2, y2, width = 4.5) => { c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(cx, cy, x2, y2); stroke(width, COLORS.ink); };
    const heart = color => {
      c.beginPath(); c.moveTo(0, 9);
      c.bezierCurveTo(-18, -2, -8, -12, 0, -5); c.bezierCurveTo(8, -12, 18, -2, 0, 9);
      c.fillStyle = color; c.fill();
    };
    const confetti = u => {
      if (u <= 0 || u >= 1) return;
      const spread = 1 - (1 - u) ** 3;
      const palette = [float, "#acd1cb", COLORS.shell];
      for (let index = 0; index < 12; index++) {
        const angle = (-168 + 156 * index / 11) / 360 * TAU;
        const reach = 62 + 17 * Math.abs(Math.sin(index * 2.4));
        within(smooth(u, .05, .2) * (1 - smooth(u, .6, 1)), () => {
          c.translate(80 + Math.cos(angle) * reach * spread, 78 + Math.sin(angle) * reach * spread + 34 * u * u);
          c.rotate((index * 47 + 300 * u * (index % 2 ? -1 : 1)) * TAU / 360);
          if (index % 3 === 0) { circle(0, 0, 2.8); c.fillStyle = palette[index % 3]; c.fill(); }
          else box(-2.2, -4, 4.4, 8, 1.5, palette[index % 3]);
        });
      }
    };

    c.lineCap = c.lineJoin = "round";
    const height = Math.max(0, -p.y);
    const shadow = 78 * (1 - height / 45) * p.scaleX;
    within(shade * clamp(1 - height / 30, .2, 1), () => { oval(80 + p.x - shadow / 2, 139, shadow, 8); c.fillStyle = "#000"; c.fill(); });
    if (motion && mood === "excited") confetti((t % 3.6 - .5) / 1.2);
    if (motion && mood === "saved") confetti((t - SAVED_JUMP - .15) / 1.3);

    c.save();
    c.translate(p.x, p.y);
    turn(p.tilt, 80, 125);
    c.translate(80, 133); c.scale(p.scaleX, p.scaleY); c.translate(-80, -133);

    c.save();
    turn(p.antenna, 82, 43);
    c.beginPath(); c.moveTo(76, 43); c.bezierCurveTo(78, 29, 84, 20, 90, 18);
    c.lineTo(97, 23); c.bezierCurveTo(89, 29, 88, 35, 88, 44); c.closePath();
    c.fillStyle = COLORS.accent; c.fill();
    turn(p.antenna * .6, 88, 30);
    circle(94, 18, 8); c.fill();
    c.restore();

    box(23, 39, 114, 94, 34, COLORS.shell);
    box(31 + p.lookX * 1.8, 53 + p.lookY * 1.2, 98, 68, 25, COLORS.face);

    c.save();
    c.translate(p.lookX * 5.5, p.lookY * 4);
    if (p.cheeks > 0) within(p.cheeks * .4, () => { c.fillStyle = COLORS.ink; oval(39, 92, 15, 8); c.fill(); oval(106, 92, 15, 8); c.fill(); });
    const eye = (cx, open) => {
      const eyeHeight = Math.max(3, 19 * open);
      const width = 10 * (1 + (1 - Math.min(1, open)) * .25);
      box(cx - width / 2, 81.5 - eyeHeight / 2, width, eyeHeight, Math.min(width, eyeHeight) / 2, COLORS.ink);
    };
    if (mood === "love") {
      for (const cx of [59, 101]) { c.save(); c.translate(cx, 79); c.scale(p.heartEyes, p.heartEyes); heart(COLORS.ink); c.restore(); }
    } else if (p.smilingEyes > .5) {
      const bend = 15 * (p.smilingEyes - .5) * 2;
      arc(51, 82, 59.5, 82 - bend, 68, 82);
      arc(92, 82, 100.5, 82 - bend, 109, 82);
    } else {
      const narrowing = 1 - p.smilingEyes * 2;
      eye(59, p.leftEye * narrowing);
      if (p.wink > .5) {
        const fold = (p.wink - .5) * 2;
        c.beginPath(); c.moveTo(108, 81.5 - 6.5 * fold); c.lineTo(94, 81.5); c.lineTo(108, 81.5 + 6.5 * fold);
        stroke(4.5, COLORS.ink);
      } else eye(101, p.rightEye * narrowing * (1 - p.wink * 1.7));
    }
    const mouth = 80 + p.mouthX;
    if (p.mouthOpen > .06) {
      const half = 7.5 + 2.5 * p.mouthOpen;
      const depth = 14 * p.mouthOpen;
      c.beginPath(); c.moveTo(mouth - half, 96); c.quadraticCurveTo(mouth, 98, mouth + half, 96);
      c.bezierCurveTo(mouth + half, 96 + depth * .85, mouth + half * .5, 96 + depth, mouth, 96 + depth);
      c.bezierCurveTo(mouth - half * .5, 96 + depth, mouth - half, 96 + depth * .85, mouth - half, 96);
      c.closePath(); c.fillStyle = COLORS.ink; c.fill(); stroke(2.5, COLORS.ink);
    } else if (p.mouthRound > .1) {
      oval(mouth - 3.5, 99 - 3.7 * p.mouthRound, 7, 7.4 * p.mouthRound); stroke(3, COLORS.ink);
    } else arc(mouth - 7, 99 - 2 * p.smile, mouth, 99 + 5.5 * p.smile, mouth + 7, 99 - 2 * p.smile, 4);
    c.restore();

    if (mood === "downloading") {
      const step = motion ? t % BITE : 0;
      const pop = motion && t > BITE ? 1 + .14 * wobble(step, 0, 13, 7) : 1;
      c.save();
      c.translate(128, 125); c.scale(pop, pop);
      circle(0, 0, 16); c.fillStyle = COLORS.accent; c.fill();
      c.save();
      circle(0, 0, 14.5); c.clip();
      c.translate(0, motion ? -26 * (1 - smooth(step, 0, .34)) + 26 * smooth(step, .62, BITE) : 0);
      c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 2); c.moveTo(-5, -2); c.lineTo(0, 3); c.lineTo(5, -2); stroke(3.5, COLORS.onAccent);
      c.restore();
      c.beginPath(); c.moveTo(-6, 9); c.lineTo(6, 9); stroke(3, COLORS.onAccent);
      c.restore();
    }
    if (mood === "saved") {
      const size = motion ? springUp(t, .1) * (1 - smooth(t, 6.25, 6.5)) + .12 * hold(t, 4.6, 4.75, 4.8, 5.1) : 1;
      const ring = motion ? ramp(t, .3, 1) : 0;
      if (ring > 0 && ring < 1) within(.5 * (1 - ring), () => { circle(128, 125, 16 + 14 * ring); stroke(3 * (1 - ring) + .5, COLORS.accent); });
      if (size > 0) {
        const first = motion ? ramp(t, .32, .42) : 1;
        const second = motion ? ramp(t, .42, .6) : 1;
        c.save();
        c.translate(128, 125); c.scale(size, size);
        circle(0, 0, 16); c.fillStyle = COLORS.accent; c.fill();
        if (first > 0) {
          c.beginPath(); c.moveTo(-8, 0); c.lineTo(-8 + 6 * first, 5 * first);
          if (second > 0) c.lineTo(-2 + 10 * second, 5 - 11 * second);
          stroke(4, COLORS.onAccent);
        }
        c.restore();
      }
    }
    c.restore();

    if (mood === "thinking") {
      for (let index = 0; index < 2; index++) {
        const local = t % 3.5 - index * .45;
        const size = (motion ? Math.max(0, springUp(local, .3)) : 1) * (index ? .62 : 1);
        const leaving = motion ? smooth(local, 2.3, 2.95) : 0;
        if (size <= 0 || leaving >= 1) continue;
        within(1 - leaving, () => {
          c.translate(index ? 152 : 133, (index ? 27 : 40) - 12 * leaving);
          c.rotate(motion ? 9 * wave(t + index * .5, 1.9) * TAU / 360 : 0);
          c.scale(size, size);
          c.beginPath(); c.moveTo(-7, -15); c.bezierCurveTo(-7, -24, 7, -24, 7, -16); c.bezierCurveTo(7, -11, 0, -10, 0, -6);
          stroke(3.6, float);
          circle(0, 0, 2.2); c.fillStyle = float; c.fill();
        });
      }
    }
    if (mood === "love" && motion) {
      for (let index = 0; index < 4; index++) {
        const u = (t / 3.6 + index * .25) % 1;
        const side = index % 2 ? -1 : 1;
        const size = (.35 + .1 * (index % 3)) * springUp(u * 3.6, 0);
        if (size <= 0) continue;
        within(smooth(u, 0, .12) * (1 - smooth(u, .65, 1)), () => {
          c.translate(80 + side * (60 + 3.5 * index) + 4 * Math.sin(u * 8 + index), 78 - 66 * u);
          c.rotate((side * 12 + 8 * Math.sin(u * 8)) * TAU / 360);
          c.scale(size, size);
          heart(float);
        });
      }
    }
    if (mood === "wink" && motion) {
      const u = ramp(t, 1.5, 2.4);
      if (u > 0 && u < 1) {
        const eased = 1 - (1 - u) ** 2;
        const size = 9 * hold(u, 0, .3, .6, 1);
        c.save();
        c.translate(122 + 24 * eased, 72 - 34 * eased); c.rotate(120 * eased * TAU / 360);
        c.beginPath(); c.moveTo(0, -size);
        c.quadraticCurveTo(0, 0, size, 0); c.quadraticCurveTo(0, 0, 0, size);
        c.quadraticCurveTo(0, 0, -size, 0); c.quadraticCurveTo(0, 0, 0, -size);
        c.fillStyle = float; c.fill();
        c.restore();
      }
    }
  };

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const mount = host => {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context || !context.roundRect) return;
    const list = (host.dataset.moods || "").split(",").map(name => name.trim()).filter(name => moods[name]);
    if (!list.length) list.push("happy");
    canvas.setAttribute("aria-hidden", "true");
    host.append(canvas);
    host.classList.add("is-live");

    let index = 0;
    let time = 0;
    let reaction = Infinity;
    let last = 0;
    let frame = 0;
    let visible = false;
    let float = COLORS.accent;
    let shade = .35;

    const render = () => {
      const motion = !reduced.matches;
      const mood = list[motion ? index : 0];
      const pose = rest();
      if (motion) {
        const breath = wave(time, 3.1);
        pose.scaleY += breath * .012;
        pose.scaleX -= breath * .006;
        pose.antenna += wave(time, 2.3) * 2.5;
        moods[mood](pose, time);
        if (reaction < 2) {
          hop(pose, reaction, 0, 11, .38);
          pose.tilt += 7 * wobble(reaction, .1, 12, 3.5);
        }
      } else Object.assign(pose, still[mood]);
      const scale = canvas.width / VIEW.width;
      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.setTransform(scale, 0, 0, scale, VIEW.left * scale, VIEW.top * scale);
      draw(context, pose, mood, time, motion, float, shade);
    };
    const tick = now => {
      frame = requestAnimationFrame(tick);
      // After a pause it continues where it was instead of jumping ahead.
      const passed = last ? Math.min(.1, (now - last) / 1000) : 0;
      last = now;
      time += passed;
      reaction += passed;
      if (time >= LENGTH[list[index]]) {
        time = 0;
        index = (index + 1) % list.length;
      }
      render();
    };
    const update = () => {
      cancelAnimationFrame(frame);
      frame = last = 0;
      if (visible && !document.hidden && !reduced.matches) frame = requestAnimationFrame(tick);
      else render();
    };
    const resize = () => {
      const width = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio || 1));
      if (!width || width === canvas.width) return;
      canvas.width = width;
      canvas.height = Math.round(width * VIEW.height / VIEW.width);
      render();
    };
    const recolor = () => {
      // Loose pieces need contrast with the page; the head keeps the colors of the app icon.
      const style = getComputedStyle(host);
      float = style.getPropertyValue("--savi-float").trim() || COLORS.accent;
      shade = Number(style.getPropertyValue("--savi-shade")) || .35;
      render();
    };
    host.addEventListener("click", () => { reaction = 0; });
    document.addEventListener("savi-theme-change", recolor);
    document.addEventListener("visibilitychange", update);
    reduced.addEventListener("change", update);
    new ResizeObserver(resize).observe(canvas);
    resize();
    recolor();
    new IntersectionObserver(entries => { visible = entries[entries.length - 1].isIntersecting; update(); }).observe(host);
  };
  document.querySelectorAll(".savi-live").forEach(mount);
})();
