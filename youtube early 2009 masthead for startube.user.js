// ==UserScript==
// @name         youtube early 2009 masthead for startube
// @namespace    yt-e2009
// @version      1.0.0
// @description  please set your layout to early 2009 for the best experience
// @author       sammie
// @license      MIT
// @match        https://www.youtube.com/*
// @icon         https://www.youtube.com/s/desktop/71ca99b3/img/logos/favicon.ico
// @icon64       https://www.youtube.com/s/desktop/daa4e47c/img/logos/favicon_96x96.png
// @run-at       document-idle
// @noframes
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_unregisterMenuCommand
// ==/UserScript==

(function () {
  'use strict';

  const NAME_GAP = 4;

  const ENV_READ = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAA4AAAAPCAYAAADUFP50AAAA+ElEQVR42tWSIW6FUBBFD00F9lkkSCzBgMQi+5cAC8Ci8AQNW0C+vwQkW4AtjEBAMK+i6fv9ScUvrpNcczMnM3MzjjGGK/XGxfpH4DtAWZZ/Sqjve8cpisIopaiq6iWobVtE5GvVMAxp2/YlKAzDx41JkpBlGXVds23br2qahizLSJLkAYoISinSNKXrOkTkSV3XEccxSilE5BkUEe5ac54nwzBYbxgGzvPkrrX1bKrHcaC15uN2w3VdpmliHEcAu8lxHIzjSJ7nADhFURgA3/cJgsAGMc8zAFEUWW9ZFtZ1fUwE8DyPfd9t03d6Pz3P8yzoGGMuPcAn6SmL1DNbaLAAAAAASUVORK5CYII=';
  const ENV_UNREAD = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABUAAAAPCAYAAAALWoRrAAAB/ElEQVR42qWSP2gaYRjGf3d1MCRUjiIN55DckUDpbeFw0dFAMjjWJdndI2YSIVKyBHUMHmTKloyXQVzicKN7CymGUIVaA4c14HGCX4f0pIn5U+kLD3w8D9/ve1++FyEE/6NJvS4ee3MB/E5nCvi5syP8Tkd80bQZqMyc9X1jQ/QqFdFrNvmRTjPp9+mWSuKrrotxtysAJCHEXND+7q7oNZvIg8HDYHubj2dn0lzQXqUiRvU6b25vGV5dzeRyNEp4bY2Fra17aDab/SdyMRZjcHT0bB7J54kVi1Iom80KRVHI5XKvQv3j42ez0d0dkaBrAMMwKJfLLwInp6eMHQc5Gn0SuKhpjB2HXqUiZIBEIkEqlaJQKDAcDp/U5+trvu3vMzHNKSgQwMQ0WW00pPd7e5IM4LouiqKQTCapVqu4rvtA1WqVeDxOfH0dudUiks8DsKhpACwfHCC3Wvy6uRHT8YPLF7aN7/tYljX1LMvC930ubBuAjmVR6nZ5t7mJennJwtISsWJR+tBuS29XViSAEIDnedi2zadMhnA4jOM4nJ+fA0wn8DyP/OEh6XQagNVGQwKInpzMbI4MYNs2uq4TPGCaJoqioCgKpmnieR4Auq5j/+k4qGgmIz2GhoKDqqqMRqNpYBjG/Yf85amqSrvdfnX15lr+oGq1mvRS/htP82eZQRUBNAAAAABJRU5ErkJggg==';

  const LINKS = [
    { text: 'Account', href: '/account' },
    { text: 'QuickList', href: '/playlist?list=WL', count: '(0)' },
    { text: 'Help', href: 'https://support.google.com/youtube' },
    { text: 'Sign Out', href: '/logout' },
  ];

  let hideAvatar = GM_getValue('hideAvatar', true);
  let menuId;

  function css(el, props) {
    for (const name in props) el.style.setProperty(name, props[name], 'important');
  }

  const isClear = (color) => color === 'transparent' || /,\s*0\)$/.test(color);

  function registerMenu() {
    if (menuId !== undefined) GM_unregisterMenuCommand(menuId);
    const state = hideAvatar ? 'hidden' : 'shown';
    menuId = GM_registerMenuCommand(`Profile picture: ${state} (click to toggle)`, () => {
      hideAvatar = !hideAvatar;
      GM_setValue('hideAvatar', hideAvatar);
      run();
      registerMenu();
    });
  }

  function styleMasthead() {
    const box = document.getElementById('yt-masthead-user');
    if (!box) return;
    css(box, { display: 'flex', 'align-items': 'center' });

    const name = document.getElementById('yt-masthead-user-displayname');
    if (name) {
      css(name, {
        order: '2',
        margin: '0',
        color: '#039',
        'font-size': '13px',
        'font-weight': 'bold',
        'text-decoration': 'none',
      });
    }

    const arrow = document.getElementById('yt-masthead-dropdown');
    if (arrow) {
      for (const prop of ['border', 'border-top-color', 'border-bottom-color']) arrow.style.removeProperty(prop);
      const page = getComputedStyle(arrow);
      const up = isClear(page.borderTopColor) && !isClear(page.borderBottomColor);
      css(arrow, {
        order: '3',
        position: 'relative',
        top: up ? '-3px' : '2px',
        display: 'inline-block',
        'margin-left': '4px',
        border: '5px solid transparent',
        [up ? 'border-bottom-color' : 'border-top-color']: '#039',
        cursor: 'pointer',
      });
    }

    document.querySelectorAll('#yt-masthead-user .yt-masthead-user-icon').forEach((icon) => {
      if (hideAvatar) css(icon, { display: 'none' });
      else css(icon, { display: 'inline-block', order: '0', 'margin-right': '10px' });
    });
  }

  function addLinks() {
    const box = document.getElementById('yt-masthead-user');
    const arrow = document.getElementById('yt-masthead-dropdown');
    if (!box || !arrow || box.querySelector('.yt09-link')) return;

    let prev = arrow;
    LINKS.forEach((link, i) => {
      const a = document.createElement('a');
      a.className = 'yt09-link';
      a.href = link.href;
      a.textContent = link.text;
      css(a, {
        order: '4',
        display: 'inline-block',
        'margin-left': i === 0 ? '9px' : '6px',
        'padding-left': '6px',
        'border-left': '1px solid #aaa',
        color: '#039',
        'font-size': '13px',
        'font-weight': 'normal',
        'line-height': '15px',
        'text-decoration': 'none',
        'white-space': 'nowrap',
      });
      a.addEventListener('mouseenter', () => css(a, { 'text-decoration': 'underline' }));
      a.addEventListener('mouseleave', () => css(a, { 'text-decoration': 'none' }));

      if (link.count) {
        const count = document.createElement('span');
        count.textContent = ' ' + link.count;
        css(count, { color: '#333' });
        a.appendChild(count);
      }

      prev.parentNode.insertBefore(a, prev.nextSibling);
      prev = a;
    });
  }

  function fitName(btn, env) {
    const name = document.getElementById('yt-masthead-user-displayname');
    if (!name) return;
    const gap = name.getBoundingClientRect().left - env.getBoundingClientRect().right;
    css(btn, { 'margin-right': `${Math.max(-30, Math.min(30, NAME_GAP - gap))}px` });
  }

  function styleNotify() {
    const btn = document.getElementById('sb-button-notify');
    if (!btn) return;

    const unread = btn.classList.contains('sb-notif-on');
    const wrap = btn.querySelector('.yt-uix-button-icon-wrapper');
    const badge = btn.querySelector('.yt-uix-button-content');

  css(btn, {
    display: 'inline-flex',
    'align-items': 'center',
    order: '1',
    margin: '0',
    padding: '0',
    position: 'relative',
    overflow: 'visible',
    width: 'auto',
    'min-width': '0',
    visibility: 'visible',
    opacity: '1',
    });

    // hide the page's own bell and red count, draw our own envelope inside the button
    if (wrap) css(wrap, { display: 'none' });
    if (badge) css(badge, { display: 'none' });

    let env = btn.querySelector('.yt09-env');
    if (!env) {
      env = document.createElement('span');
      env.className = 'yt09-env';
      btn.appendChild(env);
   }
   css(env, {
   display: 'block',
   order: unread ? '2' : '1',
   width: unread ? '21px' : '14px',
   height: '15px',
   'margin-top': '-3px',
   padding: '0',
   border: '0',
   background: `url("${unread ? ENV_UNREAD : ENV_READ}") no-repeat 0 0`,
});

    let count = btn.querySelector('.yt09-unread');
    if (!unread) {
      if (count) css(count, { display: 'none' });
      fitName(btn, env);
      return;
    }

    if (!count) {
      count = document.createElement('span');
      count.className = 'yt09-unread';
      btn.appendChild(count);
    }
    css(count, {
     order: '1',
     position: 'static',
     height: '15px',
     margin: '3px 2px 0 0',
     padding: '0',
     background: 'none',
     border: '0',
     color: '#666',
     'font-size': '13px',
     'font-weight': 'normal',
     'line-height': '15px',
     'pointer-events': 'none',
});

    const num = /\d+/.exec(badge ? badge.textContent : '');
    count.textContent = num ? `(${num[0]})` : '';
    fitName(btn, env);
  }

  const WATCH = { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] };
  let root = null;
  let runs = 0;

  const observer = new MutationObserver(() => {
    if (++runs <= 20) run();
  });

  function run() {
    observer.disconnect();
    try {
      styleMasthead();
      addLinks();
      styleNotify();
      const box = document.getElementById('yt-masthead-user');
      root = box && (box.closest('.stargazer-toplinks') || box.parentElement || box);
    } finally {
      if (root) observer.observe(root, WATCH);
    }
  }

  registerMenu();
  run();
  setInterval(() => {
    runs = 0;
    run();
  }, 1000);
})();
