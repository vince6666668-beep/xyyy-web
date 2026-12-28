/* 自适应缩放：让 430×932 手机壳按窗口高度等比适配；兼容不支持 CSS zoom:min() 的浏览器 */
(function () {
  function fitPhone() {
    var phone = document.querySelector('.phone');
    if (!phone) return;
    var pad = 8;
    var s = Math.min(1, (window.innerHeight - pad) / 932, (window.innerWidth - pad) / 430);
    if (!(s > 0) || !isFinite(s)) s = 1;
    phone.style.zoom = String(s);
  }
  fitPhone();
  window.addEventListener('resize', fitPhone);
  window.addEventListener('pageshow', fitPhone);
})();

/* 统一返回逻辑：优先返回上一页（history.back），没有站内历史时回退到按钮自带的 href */
(function () {
  function hasSameOriginReferrer() {
    var ref = document.referrer || '';
    if (!ref) return false;
    try {
      if (location.protocol === 'file:') return true;
      return new URL(ref).origin === location.origin;
    } catch (e) {
      return false;
    }
  }

  function canGoBack() {
    return window.history.length > 1 && hasSameOriginReferrer();
  }

  function fallbackOf(a) {
    var fb = a.getAttribute('data-back') || a.getAttribute('href') || '';
    if (!fb || fb.indexOf('javascript:') === 0) fb = 'home.html';
    return fb;
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    var a = t && t.closest ? t.closest('a.nav-back') : null;
    if (!a) return;
    e.preventDefault();
    if (a.hasAttribute('data-back-hard')) {
      window.location.href = fallbackOf(a);
      return;
    }
    if (canGoBack()) {
      window.history.back();
    } else {
      window.location.href = fallbackOf(a);
    }
  });
})();
