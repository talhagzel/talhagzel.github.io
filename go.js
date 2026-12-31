// TikTok App Store'a giden her baglantiyi engelliyor (31.12'de iPhone'da denendi):
// orada yalniz "Tarayicida ac" adimi gosterilir. Tarayicida App Store kendiliginden denenir.
(function () {
  var ua = navigator.userAgent;
  var el = function (id) { return document.getElementById(id); };
  var button = el("open");
  var store = button.href;
  if (/Android/i.test(ua)) {
    button.hidden = true;
    el("android").hidden = false;
    return;
  }
  if (!/iPhone|iPad|iPod/i.test(ua)) return;
  if (/TikTok|musical_ly|trill|Bytedance/i.test(ua)) {
    button.hidden = true;
    el("steps").hidden = false;
    el("arrow").hidden = false;
    return;
  }
  if (/Instagram|FBAN|FBAV|FB_IAB/i.test(ua)) {
    button.href = store.replace("https://", "x-safari-https://");
    button.addEventListener("click", function () {
      setTimeout(function () {
        if (document.hidden) return;
        el("steps").hidden = false;
        el("arrow").hidden = false;
      }, 1500);
    });
    return;
  }
  button.target = "_blank";
  location.replace(store);
})();
